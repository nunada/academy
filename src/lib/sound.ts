/** Short sounds for the games, made on the spot with the Web Audio API: no audio files to download.
 *
 *  `sfx(name)` plays one. The on/off choice is kept in localStorage; sounds are on until the player turns them
 *  off with the button on the game page. Browsers only allow sound after the player has touched the page, so the
 *  AudioContext is made at the first sound, which always follows a click or a key. */

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

export type Sfx = 'tap' | 'place' | 'remove' | 'good' | 'bad' | 'win' | 'lose' | 'turn'

/** every sound, for the checker and the list in the docs */
export const SFX_NAMES: readonly Sfx[] = ['tap', 'place', 'remove', 'good', 'bad', 'win', 'lose', 'turn']

const KEY = 'nunada.sound'
const listeners = new Set<() => void>()

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSoundOn(on: boolean): void {
  try {
    if (on) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, 'off')
  } catch {
    // a private window can refuse storage: the choice then lasts until the page closes
    memory = on
  }
  listeners.forEach((l) => l())
  if (on) sfx('tap')
}
let memory: boolean | null = null

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
const snapshot = () => (memory ?? soundOn())

/** whether sounds are on, and a setter; re-renders every button when either changes */
export function useSound(): { on: boolean; setOn: (on: boolean) => void } {
  const on = useSyncExternalStore(subscribe, snapshot, () => true)
  const setOn = useCallback((v: boolean) => setSoundOn(v), [])
  return { on, setOn }
}

let ctx: AudioContext | null = null
const audio = (): AudioContext | null => {
  if (ctx) return ctx
  const AC = typeof window === 'undefined' ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
  if (!AC) return null
  try {
    ctx = new AC()
  } catch {
    return null
  }
  return ctx
}

/** one note: a frequency (or a slide from one to another), its wave, when it starts after now, how long, how loud */
interface Note {
  f: number
  to?: number
  wave?: OscillatorType
  at?: number
  len: number
  vol?: number
}

const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5

const SOUNDS: Record<Sfx, Note[]> = {
  // a light click: a button, a cell, a step
  tap: [{ f: 880, wave: 'sine', len: 0.05, vol: 0.12 }],
  // something put down: a number, a bridge, a line, a tile
  place: [{ f: 520, to: 700, wave: 'triangle', len: 0.08, vol: 0.2 }],
  // something taken back
  remove: [{ f: 600, to: 420, wave: 'triangle', len: 0.08, vol: 0.16 }],
  // a right answer: two notes up
  good: [
    { f: E5, wave: 'triangle', len: 0.09, vol: 0.22 },
    { f: G5 * 1.33, wave: 'triangle', at: 0.08, len: 0.14, vol: 0.22 },
  ],
  // a mistake: a low soft buzz, not harsh
  bad: [{ f: 196, to: 150, wave: 'sawtooth', len: 0.2, vol: 0.09 }],
  // solved or won: a short fanfare, three quick notes up, a repeated high note, and a held major chord
  win: [
    { f: C5, wave: 'square', len: 0.11, vol: 0.09 },
    { f: E5, wave: 'square', at: 0.11, len: 0.11, vol: 0.09 },
    { f: G5, wave: 'square', at: 0.22, len: 0.11, vol: 0.09 },
    { f: C6, wave: 'square', at: 0.33, len: 0.16, vol: 0.09 },
    { f: G5, wave: 'square', at: 0.5, len: 0.1, vol: 0.08 },
    { f: C6, wave: 'triangle', at: 0.62, len: 0.75, vol: 0.26 },
    { f: E5 * 2, wave: 'triangle', at: 0.62, len: 0.75, vol: 0.18 },
    { f: G5, wave: 'triangle', at: 0.62, len: 0.75, vol: 0.18 },
    { f: C5, wave: 'sine', at: 0.62, len: 0.8, vol: 0.2 },
  ],
  // lost: the sad trombone, three falling notes and a last one that sags
  lose: [
    { f: 392, wave: 'sawtooth', len: 0.3, vol: 0.12 },
    { f: 370, wave: 'sawtooth', at: 0.32, len: 0.3, vol: 0.12 },
    { f: 349, wave: 'sawtooth', at: 0.64, len: 0.3, vol: 0.12 },
    { f: 330, to: 262, wave: 'sawtooth', at: 0.96, len: 0.8, vol: 0.13 },
    { f: 165, to: 131, wave: 'sine', at: 0.96, len: 0.8, vol: 0.2 },
  ],
  // the other player moved: your turn
  turn: [
    { f: 660, wave: 'sine', len: 0.07, vol: 0.14 },
    { f: 990, wave: 'sine', at: 0.07, len: 0.1, vol: 0.12 },
  ],
}

/** Play a sound, if sounds are on. Safe to call anywhere: without Web Audio it does nothing. */
export function sfx(name: Sfx): void {
  if (!snapshot()) return
  const a = audio()
  if (!a) return
  if (a.state === 'suspended') void a.resume()
  const now = a.currentTime + 0.01
  for (const n of SOUNDS[name]) {
    const start = now + (n.at ?? 0)
    const osc = a.createOscillator()
    const gain = a.createGain()
    osc.type = n.wave ?? 'sine'
    osc.frequency.setValueAtTime(n.f, start)
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, start + n.len)
    const v = n.vol ?? 0.2
    // a quick rise and a smooth fall, so no note clicks
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(v, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + n.len)
    // a sawtooth is softened by a low-pass filter, so a buzz sounds like a muted brass note, not a harsh one
    if (osc.type === 'sawtooth') {
      const lp = a.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1400
      osc.connect(lp).connect(gain).connect(a.destination)
    } else osc.connect(gain).connect(a.destination)
    osc.start(start)
    osc.stop(start + n.len + 0.02)
  }
}

/** Play a sound when a value turns true (a puzzle becomes solved, a game is won), not when the page opens with it
 *  already true. */
export function useSfxWhen(cond: boolean, name: Sfx): void {
  const was = useRef(cond)
  useEffect(() => {
    if (cond && !was.current) sfx(name)
    was.current = cond
  }, [cond, name])
}
