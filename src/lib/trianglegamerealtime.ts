/** The real `Bus` for Triangles: a Supabase Realtime Broadcast channel per room, the same kind Math Domino and the Houses use (no table, no SQL, no account). */

import { openChannel, randomId } from './dominorealtime'
import { ClientSession, HostSession, newRoomCode, parseMsg, parseRoomCode, probeRoom, realClock, type Bus, type Msg, type Session } from './trianglegamenet'
import type { SizeId } from './trianglegame'

export { onlineAvailable } from './dominorealtime'
export { randomId }

export const realtimeBus = (code: string): Promise<Bus> => openChannel<Msg>(`nunada-triangles-${code}`, parseMsg)

/** Make a room: find a code nobody is hosting, and become its host. */
export async function hostRoom(name: string, size: SizeId, me = randomId()): Promise<{ code: string; session: HostSession }> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = newRoomCode()
    const bus = await realtimeBus(code)
    if (await probeRoom(bus, realClock)) {
      bus.close()
      continue
    }
    return { code, session: new HostSession(me, name, bus, realClock, size) }
  }
  throw new Error('no-free-code')
}

/** Join the room with this code (as typed). Returns null when the code is not a code. The session says by itself if the room is not there. */
export async function joinRoom(codeText: string, name: string, me = randomId()): Promise<{ code: string; session: Session } | null> {
  const code = parseRoomCode(codeText)
  if (!code) return null
  const bus = await realtimeBus(code)
  return { code, session: new ClientSession(me, name, bus, realClock) }
}
