/** The picture on each article's card.
 *
 *  A cover is a small SVG drawn from the article's own subject: the number line with π and √2, the square on the
 *  hypotenuse, a tangent line to a parabola, the product-rule rectangle. It is built here as a string rather than a
 *  React tree so that the same drawing serves two places: the running list page (which puts the string in a
 *  wrapper) and the build step that writes the static HTML of the list (`tools/prerender-articles.mjs`), which
 *  cannot render React. Colors are classes (`sa`, `pb`, ...) defined in styles.css, so a cover follows the light and
 *  dark theme like every figure does. Text inside a cover is symbols and numbers only, so it needs no translation.
 *
 *  Add a cover for a new article by adding its id to COVERS; an article without one gets the plain `generic` drawing. */

const W = 400
const H = 200

const n1 = (x: number): string => String(Math.round(x * 10) / 10)

const line = (x1: number, y1: number, x2: number, y2: number, cls: string, w = 3, dash = ''): string =>
  `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" class="${cls}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`

const poly = (pts: [number, number][], cls: string): string => `<polygon points="${pts.map(([x, y]) => `${n1(x)},${n1(y)}`).join(' ')}" class="${cls}"/>`
const rect = (x: number, y: number, w: number, h: number, cls: string, r = 3): string => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" class="${cls}"/>`
const dot = (x: number, y: number, cls: string, r = 5.5): string => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="${cls}"/>`
const path = (d: string, cls: string, w = 3, dash = ''): string => `<path d="${d}" class="${cls}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
const text = (x: number, y: number, s: string, size = 16, cls = '', anchor = 'middle'): string =>
  `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" text-anchor="${anchor}" class="${cls}">${s}</text>`

/** The graph of f as a path over [x0, x1], through the maps X and Y, skipping what leaves the picture. */
function curve(f: (x: number) => number, x0: number, x1: number, X: (x: number) => number, Y: (y: number) => number, cls: string, w = 3.2, n = 90, dash = ''): string {
  let d = ''
  let pen = false
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n
    const y = Y(f(x))
    if (!Number.isFinite(y) || y < -20 || y > H + 20) {
      pen = false
      continue
    }
    d += `${pen ? 'L' : 'M'}${n1(X(x))},${n1(y)}`
    pen = true
  }
  return path(d, cls, w, dash)
}

/** A tick-marked horizontal axis from x1 to x2 at height y. */
const axis = (x1: number, x2: number, y: number): string => line(x1, y, x2, y, 'sm', 2)

/* ------------------------------------------------------------------ the covers */

const realNumbers = (): string => {
  const X = (v: number) => 44 + v * 74
  const y = 118
  let s = axis(20, 380, y) + path(`M372,${y - 6}L382,${y}L372,${y + 6}`, 'sm', 2)
  for (let v = 0; v <= 4; v++) s += line(X(v), y - 7, X(v), y + 7, 'sm', 2) + text(X(v), y + 28, String(v), 15, 'tm')
  const marks: [number, string, string, number][] = [
    [0.5, '½', 'fc', 42],
    [Math.SQRT2, '√2', 'fa', 70],
    [Math.E, 'e', 'fr', 42],
    [Math.PI, 'π', 'fb', 70],
  ]
  for (const [v, label, cls, up] of marks) s += line(X(v), y, X(v), y - up + 14, 'sm', 1.4, '3 3') + dot(X(v), y, cls, 6) + text(X(v), y - up, label, 22, '')
  return s
}

const chineseNumbers = (): string => {
  const chars = ['一', '二', '三', '四', '五']
  let s = ''
  chars.forEach((c, i) => {
    const cx = 56 + i * 72
    s += `<text x="${cx}" y="112" font-size="60" text-anchor="middle" class="zh" lang="zh-Hans">${c}</text>`
    for (let k = 0; k <= i; k++) s += line(cx - 22 + k * 11, 138, cx - 22 + k * 11, 172, 'sb', 4)
  })
  return s
}

const exponents = (): string => {
  const X = (x: number) => 70 + x * 92
  const Y = (y: number) => 172 - y * 50
  return axis(50, 360, 172) + line(70, 190, 70, 14, 'sm', 2) + line(X(0), Y(0), X(3), Y(3), 'sm', 2, '6 5') + curve((x) => x * x, 0, 1.76, X, Y, 'sa') + curve(Math.sqrt, 0, 3, X, Y, 'sb') + text(X(1.55), Y(2.7) - 4, 'x²', 20, '') + text(X(2.75), Y(1.5), '√x', 20, '')
}

const algebra = (): string => {
  const x0 = 96
  const y0 = 28
  const wx = 132
  const w3 = 72
  const hx = 92
  const h2 = 52
  return (
    rect(x0, y0, wx, hx, 'pa') +
    rect(x0 + wx, y0, w3, hx, 'pb') +
    rect(x0, y0 + hx, wx, h2, 'pb') +
    rect(x0 + wx, y0 + hx, w3, h2, 'pc') +
    text(x0 + wx / 2, y0 + hx / 2 + 8, 'x²', 26) +
    text(x0 + wx + w3 / 2, y0 + hx / 2 + 7, '3x', 22) +
    text(x0 + wx / 2, y0 + hx + h2 / 2 + 7, '2x', 22) +
    text(x0 + wx + w3 / 2, y0 + hx + h2 / 2 + 7, '6', 22) +
    text(x0 + wx / 2, y0 - 8, 'x', 17, 'tm') +
    text(x0 + wx + w3 / 2, y0 - 8, '+3', 17, 'tm') +
    text(x0 - 14, y0 + hx / 2 + 6, 'x', 17, 'tm') +
    text(x0 - 22, y0 + hx + h2 / 2 + 6, '+2', 17, 'tm')
  )
}

const integers = (): string => {
  const X = (v: number) => 200 + v * 34
  const y = 124
  let s = axis(20, 380, y)
  for (let v = -5; v <= 5; v++) s += line(X(v), y - 7, X(v), y + 7, v === 0 ? 'st' : 'sm', v === 0 ? 3 : 2) + (v % 5 === 0 ? text(X(v), y + 28, String(v), 15, 'tm') : '')
  s += path(`M${X(-3)},${y - 8}Q${(X(-3) + X(2)) / 2},${y - 92} ${X(2)},${y - 8}`, 'sb', 3.4)
  s += path(`M${X(2) - 9},${y - 24}L${X(2)},${y - 8}L${X(2) - 17},${y - 10}`, 'sb', 3)
  return s + dot(X(-3), y, 'fr', 6.5) + dot(X(2), y, 'fa', 6.5) + text((X(-3) + X(2)) / 2, y - 70, '+5', 20, '') + text(X(-3), y + 28, '−3', 15, 'tm') + text(X(2), y + 28, '2', 15, 'tm')
}

const rationals = (): string => {
  let s = ''
  const rows: [number, number, string][] = [
    [2, 1, '½'],
    [4, 2, '2/4'],
    [6, 3, '3/6'],
  ]
  rows.forEach(([parts, filled, label], i) => {
    const y = 28 + i * 52
    const w = 270
    const x0 = 44
    for (let k = 0; k < parts; k++) s += rect(x0 + (k * w) / parts + 1.5, y, w / parts - 3, 36, k < filled ? 'pa' : 'pm', 4)
    s += text(354, y + 26, label, 21, '')
  })
  return s
}

const irrational = (): string => {
  const x0 = 96
  const yb = 160
  const u = 104
  let s = axis(48, 370, yb) + rect(x0, yb - u, u, u, 'pa', 2)
  s += line(x0, yb, x0 + u, yb - u, 'sr', 4)
  s += path(`M${n1(x0 + u)},${yb - u}A${n1(u * Math.SQRT2)},${n1(u * Math.SQRT2)} 0 0 1 ${n1(x0 + u * Math.SQRT2)},${yb}`, 'sr', 2.4, '5 4')
  s += dot(x0, yb, 'fm', 4.5) + dot(x0 + u, yb, 'fm', 4.5) + dot(x0 + u * Math.SQRT2, yb, 'fr', 7)
  return s + text(x0, yb + 26, '0', 15, 'tm') + text(x0 + u, yb + 26, '1', 15, 'tm') + text(x0 + u * Math.SQRT2 + 6, yb + 28, '√2', 19, '') + text(x0 + u / 2 - 14, yb - u / 2 - 4, '√2', 18, '')
}

const binary = (): string => {
  const bits = [1, 0, 1, 1, 0, 1, 0, 0]
  const vals = [128, 64, 32, 16, 8, 4, 2, 1]
  let s = ''
  bits.forEach((b, i) => {
    const x = 28 + i * 44
    s += rect(x, 58, 38, 52, b ? 'pa' : 'pm', 6) + text(x + 19, 94, String(b), 30, '') + text(x + 19, 130, String(vals[i]), 13, 'tm')
  })
  return s + text(200, 172, '128 + 32 + 16 + 4 = 180', 17, 'tm')
}

const arithmetic = (): string => {
  let s = axis(30, 372, 182)
  const pts: string[] = []
  for (let i = 0; i < 7; i++) {
    const h = 26 + i * 20
    const x = 48 + i * 48
    s += rect(x, 182 - h, 30, h, 'pa', 3)
    pts.push(`${n1(x + 15)},${n1(182 - h)}`)
  }
  s += path(`M${pts.join('L')}`, 'sr', 2.6, '2 6')
  return s + pts.map((p) => dot(Number(p.split(',')[0]), Number(p.split(',')[1]), 'fr', 4.5)).join('')
}

const geometric = (): string => {
  let s = axis(30, 372, 182)
  const pts: [number, number][] = []
  for (let i = 0; i < 5; i++) {
    const h = 10 * 2 ** i
    const x = 56 + i * 66
    s += rect(x, 182 - h, 42, h, 'pb', 3)
    pts.push([x + 21, 182 - h])
  }
  return s + curve((x) => 10 * 2 ** x, 0, 4, (x) => 77 + x * 66, (y) => 182 - y, 'sa', 3, 60) + pts.map(([x, y]) => dot(x, y, 'fa', 4.5)).join('')
}

const quadrilaterals = (): string => {
  const at = (cx: number, pts: [number, number][], cls: string) => poly(pts.map(([x, y]) => [cx + x, 100 + y] as [number, number]), cls)
  return (
    at(48, [[-26, -26], [26, -26], [26, 26], [-26, 26]], 'pa') +
    at(124, [[-34, -22], [34, -22], [34, 22], [-34, 22]], 'pb') +
    at(200, [[-30, 24], [14, 24], [34, -24], [-10, -24]], 'pc') +
    at(276, [[-34, 24], [34, 24], [18, -24], [-18, -24]], 'pr') +
    at(352, [[0, -36], [26, -8], [0, 36], [-26, -8]], 'pm')
  )
}

const triangles = (): string => {
  const A: [number, number] = [78, 162]
  const B: [number, number] = [322, 162]
  const C: [number, number] = [190, 30]
  const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const G: [number, number] = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]
  const mAB = mid(A, B)
  const mBC = mid(B, C)
  const mCA = mid(C, A)
  return (
    poly([A, B, C], 'pa') +
    line(C[0], C[1], mAB[0], mAB[1], 'sb', 2.4, '6 5') +
    line(A[0], A[1], mBC[0], mBC[1], 'sb', 2.4, '6 5') +
    line(B[0], B[1], mCA[0], mCA[1], 'sb', 2.4, '6 5') +
    dot(G[0], G[1], 'fr', 7) +
    text(A[0] - 12, A[1] + 6, 'A', 17) +
    text(B[0] + 12, B[1] + 6, 'B', 17) +
    text(C[0], C[1] - 10, 'C', 17)
  )
}

const circles = (): string => {
  const cx = 170
  const cy = 100
  const r = 72
  const a = (30 * Math.PI) / 180
  const P: [number, number] = [cx + r * Math.cos(a), cy - r * Math.sin(a)]
  const d: [number, number] = [Math.sin(a), Math.cos(a)]
  const Q1: [number, number] = [cx + r * Math.cos((165 * Math.PI) / 180), cy - r * Math.sin((165 * Math.PI) / 180)]
  const Q2: [number, number] = [cx + r * Math.cos((285 * Math.PI) / 180), cy - r * Math.sin((285 * Math.PI) / 180)]
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" class="pa"/>` +
    line(P[0] - 110 * d[0], P[1] - 110 * d[1], P[0] + 110 * d[0], P[1] + 110 * d[1], 'sr', 3) +
    line(cx, cy, P[0], P[1], 'sb', 3) +
    line(Q1[0], Q1[1], Q2[0], Q2[1], 'sm', 2.4, '6 5') +
    dot(cx, cy, 'fm', 4.5) +
    dot(P[0], P[1], 'fr', 6.5) +
    text(cx - 12, cy + 24, 'O', 16, 'tm') +
    text(P[0] + 16, P[1] - 10, 'P', 17)
  )
}

const pythagoras = (): string => {
  const dx = 95
  const u = 15
  const X = (x: number) => x + dx
  const C: [number, number] = [125, 128]
  const B: [number, number] = [C[0] + 4 * u, C[1]]
  const A: [number, number] = [C[0], C[1] - 3 * u]
  const n: [number, number] = [3 * u, -4 * u]
  const P = (pts: [number, number][]) => pts.map(([x, y]) => [X(x), y] as [number, number])
  return (
    poly(P([C, B, [B[0], B[1] + 4 * u], [C[0], C[1] + 4 * u]]), 'pb') +
    poly(P([A, C, [C[0] - 3 * u, C[1]], [A[0] - 3 * u, A[1]]]), 'pa') +
    poly(P([A, B, [B[0] + n[0], B[1] + n[1]], [A[0] + n[0], A[1] + n[1]]]), 'pr') +
    poly(P([C, B, A]), 'pm') +
    text(X(C[0] + 2 * u), C[1] + 2 * u + 8, '4²', 21) +
    text(X(C[0] - 1.5 * u), C[1] - 1.5 * u + 8, '3²', 21) +
    text(X(A[0] + 2 * u + 1.5 * u), A[1] + 1.5 * u - 2 * u + 4, '5²', 21)
  )
}

const tangentLines = (): string => {
  const X = (x: number) => 84 + (x + 2) * 58
  const Y = (y: number) => 178 - y * 28
  const q = 2.2
  return (
    axis(40, 370, 178) +
    curve((x) => x * x, -1.9, 2.55, X, Y, 'sa') +
    curve((x) => (Math.pow(q, 2) - 1) / (q - 1) * (x - 1) + 1, 0.1, 2.5, X, Y, 'sb', 2.6, 10, '7 5') +
    curve((x) => 2 * x - 1, -0.5, 2.1, X, Y, 'sr', 3.4, 10) +
    dot(X(1), Y(1), 'fr', 7) +
    dot(X(q), Y(q * q), 'fb', 5.5) +
    text(X(1) - 14, Y(1) + 8, 'P', 17) +
    text(X(q) + 14, Y(q * q) - 6, 'Q', 17)
  )
}

const derivativeFunction = (): string => {
  const panel = (x0: number): string => rect(x0, 14, 176, 172, 'pm', 8)
  const XL = (x: number) => 24 + (x + 2.2) * (168 / 4.4)
  const YL = (y: number) => 100 - y * 17
  const XR = (x: number) => 208 + (x + 2.2) * (168 / 4.4)
  const YR = (y: number) => 158 - (y + 3) * 8.4
  return (
    panel(16) +
    panel(200) +
    curve((x) => x ** 3 - 3 * x, -2.2, 2.2, XL, YL, 'sa') +
    curve((x) => 3 * x * x - 3, -2.2, 2.2, XR, YR, 'sb') +
    line(XR(-2.2), YR(0), XR(2.2), YR(0), 'sm', 1.6, '4 4') +
    dot(XL(-1), YL(2), 'fr', 5.5) +
    dot(XL(1), YL(-2), 'fr', 5.5) +
    dot(XR(-1), YR(0), 'fr', 5.5) +
    dot(XR(1), YR(0), 'fr', 5.5) +
    text(104, 36, 'f', 19) +
    text(288, 36, "f′", 19)
  )
}

const differentiationRules = (): string => {
  const x0 = 78
  const yb = 150
  const w = 150
  const h = 84
  const dw = 44
  const dh = 32
  return (
    rect(x0, yb - h, w, h, 'pa', 2) +
    rect(x0 + w, yb - h, dw, h, 'pb', 2) +
    rect(x0, yb - h - dh, w, dh, 'pc', 2) +
    rect(x0 + w, yb - h - dh, dw, dh, 'pr', 2) +
    text(x0 + w / 2, yb - h / 2 + 8, 'uv', 28) +
    text(x0 + w + dw / 2, yb - h / 2 + 5, 'vΔu', 14) +
    text(x0 + w / 2, yb - h - dh / 2 + 6, 'uΔv', 16) +
    text(x0 + w / 2, yb + 26, '(uv)′ = u′v + uv′', 18, 'tm')
  )
}

const rateOfChange = (): string => {
  const X = (t: number) => 44 + t * 31
  const Ys = (s: number) => 92 - s * 0.55
  const Yv = (v: number) => 148 - v * 0.62
  return (
    line(X(0), Ys(0), X(10), Ys(0), 'sm', 2) +
    line(X(0), Yv(0), X(10), Yv(0), 'sm', 2) +
    line(X(5), Ys(122.5), X(5), Yv(-49), 'sm', 1.6, '4 4') +
    curve((t) => 49 * t - 4.9 * t * t, 0, 10, X, Ys, 'sa', 3.4) +
    curve((t) => 49 - 9.8 * t, 0, 10, X, Yv, 'sb', 3.4, 10) +
    dot(X(5), Ys(122.5), 'fr', 6.5) +
    dot(X(5), Yv(0), 'fr', 6.5) +
    text(362, 36, 's', 20) +
    text(362, 172, 'v', 20)
  )
}

const trigonometry = (): string => {
  const X = (x: number) => 24 + x * (352 / (2 * Math.PI))
  const Y = (y: number) => 100 - y * 62
  const a = 0.95
  const m = Math.cos(a)
  return (
    axis(16, 384, Y(0)) +
    curve(Math.sin, 0, 2 * Math.PI, X, Y, 'sa', 3.4, 120) +
    curve(Math.cos, 0, 2 * Math.PI, X, Y, 'sb', 3, 120, '7 5') +
    curve((x) => Math.sin(a) + m * (x - a), a - 0.6, a + 0.6, X, Y, 'sr', 3.2, 10) +
    line(X(a), Y(Math.sin(a)), X(a), Y(m), 'sm', 1.5, '3 3') +
    dot(X(a), Y(Math.sin(a)), 'fr', 6.5) +
    dot(X(a), Y(m), 'fr', 5) +
    text(X(2.5), Y(1) - 12, 'sin', 17) +
    text(X(5.3), Y(1) - 12, 'cos', 17)
  )
}

const chainRule = (): string => {
  const cx = [78, 200, 322]
  const y = 76
  const arrow = (x1: number, x2: number): string => line(x1, y, x2, y, 'st', 2.6) + path(`M${x2 - 9},${y - 7}L${x2},${y}L${x2 - 9},${y + 7}`, 'st', 2.6)
  return (
    dot(cx[0], y, 'pa', 36) +
    dot(cx[1], y, 'pb', 36) +
    dot(cx[2], y, 'pr', 36) +
    arrow(cx[0] + 40, cx[1] - 40) +
    arrow(cx[1] + 40, cx[2] - 40) +
    text(cx[0], y + 9, 'x', 28) +
    text(cx[1], y + 9, 'u', 28) +
    text(cx[2], y + 9, 'y', 28) +
    text((cx[0] + cx[1]) / 2, y - 14, 'g', 19, 'tm') +
    text((cx[1] + cx[2]) / 2, y - 14, 'f', 19, 'tm') +
    path('M78,128C120,150 280,150 322,128', 'sm', 2, '5 5') +
    text(200, 176, 'dy/dx = dy/du · du/dx', 19)
  )
}

const implicitDifferentiation = (): string => {
  const X = (x: number) => 54 + x * 36
  const Y = (y: number) => 176 - y * 31
  // the folium of Descartes, x³ + y³ = 9xy, drawn from its parametrization t = tan φ
  let d = ''
  for (let i = 0; i <= 160; i++) {
    const t = Math.tan((i / 160) * 1.5707)
    const x = (9 * t) / (1 + t ** 3)
    const y = (9 * t * t) / (1 + t ** 3)
    d += `${i ? 'L' : 'M'}${n1(X(x))},${n1(Y(y))}`
  }
  return (
    line(20, Y(0), 380, Y(0), 'sm', 2) +
    line(X(0), 190, X(0), 12, 'sm', 2) +
    path(d, 'sa', 3.6) +
    line(X(0.2), Y(4 + 0.8 * -1.8), X(4.2), Y(4 + 0.8 * 2.2), 'sb', 3) +
    line(X(0.8), Y(4 - 1.25 * -1.2), X(3.2), Y(4 - 1.25 * 1.2), 'sr', 3, '7 5') +
    dot(X(2), Y(4), 'fr', 6.5) +
    text(330, 78, 'y′', 46) +
    text(330, 112, 'x³+y³=9xy', 16, 'tm')
  )
}

const inverseLogarithms = (): string => {
  const X = (x: number) => 200 + x * 52
  const Y = (y: number) => 100 - y * 52
  return (
    line(24, Y(0), 376, Y(0), 'sm', 2) +
    line(X(0), 190, X(0), 10, 'sm', 2) +
    line(X(-2.4), Y(-2.4), X(2.4), Y(2.4), 'sm', 1.6, '6 5') +
    curve(Math.exp, -2.4, 1.85, X, Y, 'sa', 3.6, 100) +
    curve(Math.log, 0.09, 3.4, X, Y, 'sb', 3.6, 100) +
    dot(X(1), Y(Math.E), 'fr', 6) +
    dot(X(Math.E), Y(1), 'fr', 6) +
    text(X(1.35) + 8, Y(2.9), 'eˣ', 22) +
    text(X(3.1), Y(0.75) + 12, 'ln x', 20)
  )
}

const inverseTrig = (): string => {
  // y = arctan x with its two horizontal asymptotes, and the right triangle that defines it
  const X = (x: number) => 150 + x * 26
  const Y = (y: number) => 100 - y * 46
  return (
    line(20, Y(0), 380, Y(0), 'sm', 2) +
    line(X(0), 190, X(0), 10, 'sm', 2) +
    line(20, Y(Math.PI / 2), 380, Y(Math.PI / 2), 'sm', 1.6, '6 5') +
    line(20, Y(-Math.PI / 2), 380, Y(-Math.PI / 2), 'sm', 1.6, '6 5') +
    curve(Math.atan, -5.6, 5.6, X, Y, 'sa', 3.6, 100) +
    poly([[274, 150], [374, 150], [374, 92]], 'pb') +
    path('M300,150 A26,26 0 0 0 297,139', 'sr', 3) +
    text(311, 143, 'θ', 17) +
    dot(X(1), Y(Math.PI / 4), 'fr', 5.5) +
    text(86, Y(Math.PI / 2) - 8, 'π/2', 16, 'tm')
  )
}

const relatedRates = (): string =>
  // a ladder leaning on a wall: the foot slides out, the top slides down, and the triangle x, y, L that ties the two
  line(70, 26, 70, 172, 'sm', 3) +
  line(70, 172, 370, 172, 'sm', 3) +
  poly([[70, 52], [70, 172], [236, 172]], 'pb') +
  line(70, 52, 236, 172, 'sa', 5) +
  line(236, 172, 312, 172, 'sr', 3.4) +
  poly([[308, 163], [326, 172], [308, 181]], 'fr') +
  line(70, 52, 70, 108, 'sr', 3.4) +
  poly([[61, 104], [70, 122], [79, 104]], 'fr') +
  dot(70, 52, 'fr', 6) +
  dot(236, 172, 'fr', 6) +
  text(153, 194, 'x', 17) +
  text(50, 118, 'y', 17) +
  text(176, 104, 'L', 17)

const linearization = (): string => {
  // y = sqrt(x) with its tangent line at x = 4, and the rise dy next to the true change
  const X = (x: number) => 40 + x * 62
  const Y = (y: number) => 176 - y * 62
  const f = Math.sqrt
  const L = (x: number) => 2 + (x - 4) / 4
  return (
    line(20, Y(0), 380, Y(0), 'sm', 2) +
    line(X(0), 190, X(0), 10, 'sm', 2) +
    line(X(0.6), Y(L(0.6)), X(5.7), Y(L(5.7)), 'sr', 3, '8 5') +
    curve(f, 0.05, 5.8, X, Y, 'sa', 3.6, 100) +
    line(X(4), Y(2), X(5), Y(2), 'sm', 2.4, '5 4') +
    line(X(5), Y(2), X(5), Y(L(5)), 'sr', 4) +
    line(X(5), Y(L(5)), X(5), Y(f(5)), 'sm', 4) +
    dot(X(4), Y(2), 'fr', 6) +
    dot(X(5), Y(f(5)), 'fr', 5)
  )
}

const extremeValues = (): string => {
  // y = x^3 - 3x on [-2, 3]: the largest and the smallest value, taken at the right end and at two places
  const X = (x: number) => 50 + (x + 2) * 60
  const Y = (y: number) => 172 - (y + 2) * 7.6
  const f = (x: number) => x ** 3 - 3 * x
  return (
    line(X(-2), 16, X(-2), 188, 'sm', 2, '6 5') +
    line(X(3), 16, X(3), 188, 'sm', 2, '6 5') +
    line(30, Y(18), X(3), Y(18), 'sr', 2.4, '8 5') +
    line(30, Y(-2), X(3), Y(-2), 'sr', 2.4, '8 5') +
    curve(f, -2, 3, X, Y, 'sa', 3.8, 100) +
    dot(X(3), Y(18), 'fr', 6.5) +
    dot(X(1), Y(-2), 'fr', 6.5) +
    dot(X(-2), Y(-2), 'fr', 6.5) +
    dot(X(-1), Y(2), 'fr', 4.5) +
    text(X(3) + 20, Y(18) + 5, 'M', 16) +
    text(X(3) + 20, Y(-2) + 5, 'm', 16)
  )
}

const cylinderCover = (): string => {
  // a cylinder with its top ellipse and the back half of the bottom dashed, and beside it the sphere and the cone inside a cylinder (Archimedes)
  const cx = 118
  const rx = 62
  const ry = 18
  const yt = 42
  const yb = 168
  let s = `<path d="M${cx - rx},${yt} L${cx - rx},${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb} L${cx + rx},${yt} Z" class="pa"/>`
  s += `<ellipse cx="${cx}" cy="${yt}" rx="${rx}" ry="${ry}" class="pc" stroke-width="2.5"/>`
  s += `<path d="M${cx - rx},${yb} A${rx},${ry} 0 0 1 ${cx + rx},${yb}" class="sm" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`
  s += `<path d="M${cx - rx},${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb}" class="st" stroke-width="3" fill="none"/>`
  s += line(cx - rx, yt, cx - rx, yb, 'st', 3) + line(cx + rx, yt, cx + rx, yb, 'st', 3) + line(cx, yt, cx + rx, yt, 'sr', 2.5)
  // Archimedes: a square (the cylinder from the side), the circle and the triangle in it
  const x0 = 236
  const side = 128
  const y0 = 36
  s += rect(x0, y0, side, side, 'sc', 2)
  s += `<circle cx="${x0 + side / 2}" cy="${y0 + side / 2}" r="${side / 2}" class="pb"/>`
  s += poly([[x0, y0 + side], [x0 + side, y0 + side], [x0 + side / 2, y0]], 'pd')
  return s
}

const sphereCover = (): string => {
  // a ball with its equator (back half dashed) and a radius, and beside it a stack of oranges: a row of three with two in the hollows above and one on top
  const cx = 112
  const cy = 100
  const R = 74
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="pa"/>`
  s += `<path d="M${cx - R},${cy} A${R},${R * 0.28} 0 0 1 ${cx + R},${cy}" class="sm" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`
  s += `<path d="M${cx - R},${cy} A${R},${R * 0.28} 0 0 0 ${cx + R},${cy}" class="st" stroke-width="3" fill="none"/>`
  s += line(cx, cy, cx + R * 0.7, cy - R * 0.7, 'sr', 2.5)
  const r = 24
  const h = r * Math.sqrt(3)
  for (const [x, y] of [[250, 166], [298, 166], [346, 166], [274, 166 - h], [322, 166 - h], [298, 166 - 2 * h]] as [number, number][]) s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="pb"/>`
  return s
}

const eulerCover = (): string => {
  // the dodecahedron flattened through one face (a Schlegel diagram): the outer pentagon is the face taken out, 20 corners and
  // 30 edges inside it; beside it the formula with the dodecahedron's counts
  const cx = 108
  const cy = 102
  const at = (r: number, deg: number): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)]
  const outer = [0, 1, 2, 3, 4].map((k) => at(88, -90 + 72 * k))
  const ring = [0, 1, 2, 3, 4].map((k) => at(54, -90 + 72 * k))
  const mid = [0, 1, 2, 3, 4].map((k) => at(54, -54 + 72 * k))
  const inner = [0, 1, 2, 3, 4].map((k) => at(24, -54 + 72 * k))
  let s = poly(outer, 'pa') + poly(inner, 'pb')
  for (let k = 0; k < 5; k++) {
    const j = (k + 1) % 5
    s += line(outer[k][0], outer[k][1], ring[k][0], ring[k][1], 'sa', 2.5)
    s += line(ring[k][0], ring[k][1], mid[k][0], mid[k][1], 'sa', 2.5)
    s += line(mid[k][0], mid[k][1], ring[j][0], ring[j][1], 'sa', 2.5)
    s += line(mid[k][0], mid[k][1], inner[k][0], inner[k][1], 'sa', 2.5)
  }
  for (const [x, y] of [...outer, ...ring, ...mid, ...inner]) s += dot(x, y, 'fa', 3.6)
  s += text(300, 92, 'V − E + F = 2', 26, '')
  s += text(300, 130, '20 − 30 + 12', 20, 'tm')
  return s
}

const quadraticCover = (): string => {
  // the parabola y = x² − 2x − 3 on axes: its two roots on the x-axis, the vertex and the dashed axis of symmetry; beside it the formula
  const X = (x: number) => 30 + (x + 2.2) * 26
  const Y = (y: number) => 112 - 17 * y
  let s = line(X(-2.2), Y(0), X(4.3), Y(0), 'sm', 2) + line(X(0), Y(5.6), X(0), Y(-4.6), 'sm', 2)
  s += line(X(1), Y(5.6), X(1), Y(-4.6), 'sm', 2, '6 4')
  const pts: string[] = []
  for (let i = 0; i <= 60; i++) {
    const x = 1 - 3.08 + (6.16 * i) / 60
    pts.push(`${i ? 'L' : 'M'}${n1(X(x))},${n1(Y(x * x - 2 * x - 3))}`)
  }
  s += `<path d="${pts.join(' ')}" class="sa" stroke-width="3.5" fill="none"/>`
  s += dot(X(-1), Y(0), 'fr', 6) + dot(X(3), Y(0), 'fr', 6) + dot(X(1), Y(-4), 'fa', 5)
  s += text(300, 92, 'ax² + bx + c = 0', 19, '')
  s += text(300, 128, 'x = (−b ± √D) / 2a', 15, 'tm')
  return s
}

const logCover = (): string => {
  // a slide rule set to 2 × 3: the C scale slid along the D scale by log 2, the cursor over 6, and under it
  // the two lengths log 2 and log 3 that add up to log 6
  const x0 = 34
  const len = 332
  const sh = len * Math.log10(2)
  const X = (v: number, shift = 0): number => x0 + shift + len * Math.log10(v)
  let s = text(200, 34, 'log a + log b = log ab', 18, '')
  s += rect(x0 - 12, 58, len + 24, 42, 'pm', 4)
  s += rect(x0 + sh - 12, 102, len - sh + 24, 42, 'pb', 4)
  for (let k = 10; k <= 100; k += 5) {
    const v = k / 10
    const major = k % 10 === 0
    s += line(X(v), 100, X(v), 100 - (major ? 14 : 8), 'sm', major ? 2 : 1.2)
    if (major) s += text(X(v), 78, String(v), 13, '')
    if (X(v, sh) <= x0 + len + 1) {
      s += line(X(v, sh), 102, X(v, sh), 102 + (major ? 14 : 8), 'sb', major ? 2 : 1.2)
      if (major) s += text(X(v, sh), 136, String(v), 13, '')
    }
  }
  s += line(X(6), 50, X(6), 152, 'sa', 3.2)
  s += line(X(1), 166, X(2), 166, 'sc', 5) + line(X(2), 166, X(6), 166, 'sb', 5)
  s += text((X(1) + X(2)) / 2, 190, 'log 2', 14, '') + text((X(2) + X(6)) / 2, 190, 'log 3', 14, '')
  s += dot(X(6), 166, 'fa', 5.5)
  return s
}

const ellipseCover = (): string => {
  // the gardener's ellipse: two pins at the foci, the string from each pin to the pencil, and the sum that never changes
  const cx = 200
  const cy = 98
  const a = 160
  const b = 74
  const c = Math.sqrt(a * a - b * b)
  const pts: string[] = []
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * 2 * Math.PI
    pts.push(`${i ? 'L' : 'M'}${n1(cx + a * Math.cos(t))},${n1(cy - b * Math.sin(t))}`)
  }
  const t = (52 * Math.PI) / 180
  const px = cx + a * Math.cos(t)
  const py = cy - b * Math.sin(t)
  let s = path(pts.join(' ') + 'Z', 'sa', 3.5)
  s += line(cx - c, cy, px, py, 'sb', 3) + line(cx + c, cy, px, py, 'sc', 3)
  s += line(cx - a, cy, cx + a, cy, 'sm', 1.4, '4 5')
  s += dot(cx - c, cy, 'fr', 6) + dot(cx + c, cy, 'fr', 6) + dot(px, py, 'fa', 6.5)
  s += text(cx - c, cy + 24, 'F₁', 15, '') + text(cx + c, cy + 24, 'F₂', 15, '') + text(px + 12, py - 10, 'P', 15, '', 'start')
  s += text(cx, cy + 46, 'PF₁ + PF₂ = 2a', 17, '')
  return s
}

const qiblaCover = (): string => {
  // a globe seen from above the Indian Ocean with its grid, the great circle from Jakarta to the Kaaba, and beside it a compass card
  // with the qibla arrow at 295° and the 25° turn from west
  const D = Math.PI / 180
  const cx = 112
  const cy = 100
  const R = 80
  const lat0 = 12 * D
  const lon0 = 75 * D
  const proj = (lat: number, lon: number): [number, number] | null => {
    const f = lat * D
    const l = lon * D - lon0
    const z = Math.sin(lat0) * Math.sin(f) + Math.cos(lat0) * Math.cos(f) * Math.cos(l)
    if (z < 0) return null
    return [cx + R * Math.cos(f) * Math.sin(l), cy - R * (Math.cos(lat0) * Math.sin(f) - Math.sin(lat0) * Math.cos(f) * Math.cos(l))]
  }
  const trace = (pts: [number, number][], cls: string, w: number, dash = ''): string => {
    let d = ''
    let pen = false
    for (const [la, lo] of pts) {
      const p = proj(la, lo)
      if (!p) {
        pen = false
        continue
      }
      d += `${pen ? 'L' : 'M'}${n1(p[0])},${n1(p[1])}`
      pen = true
    }
    return `<path d="${d}" class="${cls}" stroke-width="${w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
  }
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="pa"/>`
  for (let lat = -60; lat <= 60; lat += 30) s += trace(Array.from({ length: 73 }, (_, i): [number, number] => [lat, i * 5]), 'sm', lat === 0 ? 1.6 : 1)
  for (let lon = 0; lon < 360; lon += 30) s += trace(Array.from({ length: 37 }, (_, i): [number, number] => [-90 + i * 5, lon]), 'sm', 1)
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" class="sm" stroke-width="2" fill="none"/>`
  // the great circle from Jakarta to the Kaaba, by spherical interpolation
  const v = (la: number, lo: number) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)]
  const a = v(-6.2088, 106.8456)
  const b = v(21.4225, 39.8262)
  const w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
  const arc: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    const s1 = Math.sin((1 - t) * w) / Math.sin(w)
    const s2 = Math.sin(t * w) / Math.sin(w)
    const p = [0, 1, 2].map((k) => s1 * a[k] + s2 * b[k])
    arc.push([Math.atan2(p[2], Math.hypot(p[0], p[1])) / D, Math.atan2(p[1], p[0]) / D])
  }
  s += trace(arc, 'sa', 3.5)
  const pj = proj(-6.2088, 106.8456) as [number, number]
  const pk = proj(21.4225, 39.8262) as [number, number]
  s += dot(pj[0], pj[1], 'fr', 5.5) + rect(pk[0] - 6, pk[1] - 6, 12, 12, 'fa', 1)
  // the compass card
  const kx = 300
  const ky = 100
  const kr = 62
  s += `<circle cx="${kx}" cy="${ky}" r="${kr}" class="sm" stroke-width="2" fill="none"/>`
  for (let az = 0; az < 360; az += 30) {
    const [sx, sy] = [Math.sin(az * D), -Math.cos(az * D)]
    s += line(kx + sx * kr, ky + sy * kr, kx + sx * (kr - (az % 90 ? 6 : 11)), ky + sy * (kr - (az % 90 ? 6 : 11)), 'sm', az % 90 ? 1.4 : 2.2)
  }
  s += text(kx, ky - kr - 7, 'N', 15, 'tm')
  const q = 295.15 * D
  s += line(kx, ky, kx - 46, ky, 'sm', 1.6, '4 3')
  s += path(`M${n1(kx - 30)},${n1(ky)} A30,30 0 0 1 ${n1(kx + 30 * Math.sin(q))},${n1(ky - 30 * Math.cos(q))}`, 'sc', 2.4).replace('/>', ' fill="none"/>')
  s += line(kx, ky, kx + (kr - 8) * Math.sin(q), ky - (kr - 8) * Math.cos(q), 'sa', 4)
  s += dot(kx + (kr - 8) * Math.sin(q), ky - (kr - 8) * Math.cos(q), 'fa', 5) + dot(kx, ky, 'fr', 4)
  s += text(kx, ky + kr + 22, '295.15°', 16, '')
  return s
}

const moonCover = (): string => {
  // Earth with the Moon at eight places on its orbit, the Sun's light from the right lighting the right half of each Moon,
  // and on each Moon the mark that always faces Earth; beside it the two months
  const ex = 130
  const ey = 100
  const R = 72
  const r = 11
  let s = `<circle cx="${ex}" cy="${ey}" r="${R}" class="sm" stroke-width="1.4" fill="none" stroke-dasharray="4 5"/>`
  for (let i = 0; i < 3; i++) s += line(392, 52 + i * 48, 330, 52 + i * 48, 'sc', 2.4, '7 6')
  s += dot(ex, ey, 'pa', 17)
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4
    const mx = ex + R * Math.cos(t)
    const my = ey - R * Math.sin(t)
    s += dot(mx, my, 'pm', r)
    s += path(`M${n1(mx)},${n1(my - r)} A${r},${r} 0 0 1 ${n1(mx)},${n1(my + r)} Z`, 'fc', 0)
    s += dot(mx - (r - 3.5) * Math.cos(t), my + (r - 3.5) * Math.sin(t), 'fb', 3)
  }
  s += text(272, 84, '27.32 d', 17, '') + text(272, 128, '29.53 d', 17, 'tm')
  return s
}

const hilalCover = (): string => {
  // the western horizon at sunset: the Sun just below it, the thin young crescent above it turned toward the Sun,
  // the 3° altitude line of MABIMS and the 5° line of KHGT, and the elongation from the Sun to the Moon
  const yH = 150
  const k = 12
  const sx = 118
  const sy = yH + 8
  const mx = 214
  const my = yH - 5.4 * k
  const r = 17
  let s = dot(sx, sy, 'pc', 22)
  s += rect(0, yH, W, H - yH, 'pm', 0)
  s += line(0, yH, W, yH, 'sm', 2)
  s += line(0, yH - 3 * k, W, yH - 3 * k, 'sa', 2, '7 6') + text(392, yH - 3 * k - 6, '3°', 16, '', 'end')
  s += line(0, yH - 5 * k, W, yH - 5 * k, 'sc', 2, '7 6') + text(392, yH - 5 * k - 6, '5°', 16, '', 'end')
  s += line(sx, sy, mx, my, 'sm', 1.6, '3 4') + text((sx + mx) / 2 - 18, (sy + my) / 2 - 8, '6.4°', 16, 'tm')
  const turn = (Math.atan2(sy - my, sx - mx) * 180) / Math.PI
  s += dot(mx, my, 'pm', r)
  s += `<path d="M0,${-r} A${r},${r} 0 0 1 0,${r} A${n1(0.72 * r)},${r} 0 0 0 0,${-r} Z" class="fc" transform="translate(${n1(mx)} ${n1(my)}) rotate(${n1(turn)})"/>`
  return s
}

const coneCover = (): string => {
  // a cone with its base ellipse (back half dashed) and a tilted cut drawn as an ellipse on it, and beside it the net: a sector touching a circle
  const cx = 112
  const rx = 66
  const ry = 18
  const ya = 26
  const yb = 168
  let s = `<path d="M${cx},${ya} L${cx - rx},${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb} Z" class="pa"/>`
  s += `<path d="M${cx - rx},${yb} A${rx},${ry} 0 0 1 ${cx + rx},${yb}" class="sm" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`
  s += `<path d="M${cx - rx},${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb}" class="st" stroke-width="3" fill="none"/>`
  s += line(cx, ya, cx - rx, yb, 'st', 3) + line(cx, ya, cx + rx, yb, 'st', 3)
  // the cut: a tilted plane z = z0 + m·x through the cone, so the ellipse meets both slant sides. In the drawing a
  // height z sits at yb − z, and a point (x, y) of a circle at cx + x, yb + y·ry/rx (y > 0 is the front)
  const H = yb - ya
  const z0 = 62
  const m = 0.42
  const cut = Array.from({ length: 73 }, (_, i) => {
    const t = (i / 72) * 2 * Math.PI
    const z = (z0 + m * rx * Math.cos(t)) / (1 + (m * rx * Math.cos(t)) / H)
    const r = rx * (1 - z / H)
    return { x: cx + r * Math.cos(t), y: yb - z + (r * Math.sin(t) * ry) / rx }
  })
  // points 0..36 have sin t ≥ 0 (the front half), 36..72 the back half
  const arc = (front: boolean) =>
    (front ? cut.slice(0, 37) : cut.slice(36)).map((p, i) => `${i ? 'L' : 'M'}${n1(p.x)},${n1(p.y)}`).join(' ')
  s += `<path d="${arc(false)}" class="sr" stroke-width="2" stroke-dasharray="5 4" fill="none" opacity="0.7"/>`
  s += `<path d="${arc(true)}" class="sr" stroke-width="2.5" fill="none"/>`
  // the net: a sector of 130 degrees opening downwards from (300, 28), radius 100, and the base circle under its arc
  const ax = 302
  const ay = 22
  const R = 96
  const half = (65 * Math.PI) / 180
  const p1: [number, number] = [ax - R * Math.sin(half), ay + R * Math.cos(half)]
  const p2: [number, number] = [ax + R * Math.sin(half), ay + R * Math.cos(half)]
  s += `<path d="M${ax},${ay} L${n1(p1[0])},${n1(p1[1])} A${R},${R} 0 0 0 ${n1(p2[0])},${n1(p2[1])} Z" class="pc"/>`
  const rb = (R * 130) / 360
  s += `<circle cx="${ax}" cy="${ay + R + rb}" r="${n1(rb)}" class="pb"/>`
  return s
}

const pyramidCover = (): string => {
  // a square pyramid from the front and above, its hidden edges dashed, the height dashed in orange, and beside it the three pyramids that fill a cube
  const P = (x: number, y: number, z: number): [number, number] => [130 + x * 62 + y * 28, 176 - z * 62 - y * 22]
  const corners: [number, number, number][] = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]]
  const apex = P(0, 0, 2.2)
  const c = corners.map(([x, y, z]) => P(x, y, z))
  let s = poly([c[0], c[1], apex], 'pa') + poly([c[1], c[2], apex], 'pb')
  s += line(c[3][0], c[3][1], c[0][0], c[0][1], 'sm', 2, '5 4') + line(c[2][0], c[2][1], c[3][0], c[3][1], 'sm', 2, '5 4') + line(c[3][0], c[3][1], apex[0], apex[1], 'sm', 2, '5 4')
  s += line(c[0][0], c[0][1], c[1][0], c[1][1], 'st', 3) + line(c[1][0], c[1][1], c[2][0], c[2][1], 'st', 3)
  for (const k of [0, 1, 2]) s += line(c[k][0], c[k][1], apex[0], apex[1], 'st', 3)
  const foot = P(0, 0, 0)
  s += line(apex[0], apex[1], foot[0], foot[1], 'sr', 2.5, '6 4') + dot(apex[0], apex[1], 'fr', 5.5)
  // the cube cut into three: its outline and the three edges from the corner that is the common apex
  const Q = (x: number, y: number, z: number): [number, number] => [282 + x * 60 + y * 26, 168 - z * 60 - y * 20]
  const v = (x: number, y: number, z: number) => Q(x, y, z)
  const box = [[0, 0, 0, 1, 0, 0], [1, 0, 0, 1, 1, 0], [1, 1, 0, 0, 1, 0], [0, 1, 0, 0, 0, 0], [0, 0, 1, 1, 0, 1], [1, 0, 1, 1, 1, 1], [1, 1, 1, 0, 1, 1], [0, 1, 1, 0, 0, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [1, 1, 0, 1, 1, 1], [0, 1, 0, 0, 1, 1]]
  for (const [a, b, d, e, f, g] of box) {
    const p = v(a, b, d)
    const q = v(e, f, g)
    s += line(p[0], p[1], q[0], q[1], 'sm', 2)
  }
  const top = v(0, 0, 1)
  for (const [a, b, d] of [[1, 1, 0], [1, 0, 0], [0, 1, 0], [1, 1, 1]]) {
    const q = v(a, b, d)
    s += line(top[0], top[1], q[0], q[1], 'sb', 2.5)
  }
  s += dot(top[0], top[1], 'fb', 5)
  return s
}

const antiderivativesCover = (): string => {
  // the slope field of dy/dx = x^2 - 1, the family y = x^3/3 - x + C, and the one curve through a chosen point
  const X = (x: number) => 200 + x * 68
  const Y = (y: number) => 100 - y * 30
  let s = ''
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 6; j++) {
      const x = -2.6 + i * 0.433
      const y = -2.6 + j * 1.04
      const m = (x * x - 1) * (30 / 68)
      const len = 7 / Math.hypot(1, m)
      s += line(X(x) - len, Y(y) + m * len, X(x) + len, Y(y) - m * len, 'sm', 2)
    }
  const F = (x: number) => (x * x * x) / 3 - x
  for (const C of [-1.6, -0.8, 0.8, 1.6]) s += curve((x) => F(x) + C, -2.8, 2.8, X, Y, 'sb', 2.2, 90, '6 5')
  s += curve(F, -2.8, 2.8, X, Y, 'sa', 3.8, 100)
  s += dot(X(1), Y(F(1)), 'fr', 6.5)
  return s
}

const meanValue = (): string => {
  // a curve, the secant through its two ends, and the tangent parallel to it where the theorem puts the point c
  const f = (x: number) => 0.55 * x + 0.9 * Math.sin(1.25 * x) + 0.8
  const df = (x: number) => 0.55 + 1.125 * Math.cos(1.25 * x)
  const X = (x: number) => 36 + x * 84
  const Y = (y: number) => 176 - y * 38
  const a = 0.3
  const b = 3.9
  const m = (f(b) - f(a)) / (b - a)
  let c = a
  for (let i = 1; i <= 2000; i++) {
    const x0 = a + ((b - a) * (i - 1)) / 2000
    const x1 = a + ((b - a) * i) / 2000
    if ((df(x0) - m) * (df(x1) - m) <= 0) {
      c = (x0 + x1) / 2
      break
    }
  }
  const L = (x: number) => f(a) + m * (x - a)
  const T = (x: number) => f(c) + m * (x - c)
  return (
    axis(20, 390, 182) +
    line(X(a), Y(f(a)), X(a), 182, 'sm', 2, '5 4') +
    line(X(b), Y(f(b)), X(b), 182, 'sm', 2, '5 4') +
    line(X(a - 0.15), Y(L(a - 0.15)), X(b + 0.15), Y(L(b + 0.15)), 'sb', 3) +
    line(X(c - 1.5), Y(T(c - 1.5)), X(c + 1.5), Y(T(c + 1.5)), 'sr', 3, '8 5') +
    curve(f, 0, 4.1, X, Y, 'sa', 3.8, 100) +
    dot(X(a), Y(f(a)), 'fb', 6) +
    dot(X(b), Y(f(b)), 'fb', 6) +
    dot(X(c), Y(f(c)), 'fr', 6.5) +
    text(X(a) - 4, 198, 'a', 15) +
    text(X(b) + 4, 198, 'b', 15) +
    text(X(c) + 14, Y(f(c)) + 22, 'c', 16)
  )
}

const monotonic = (): string => {
  // y = x^3 - 12x - 5: dark where it rises, orange where it falls, a dot at each turning point and the signs of f'
  const f = (x: number) => x ** 3 - 12 * x - 5
  const X = (x: number) => 200 + x * 46
  const Y = (y: number) => 95 - y * 3.4
  return (
    axis(20, 390, Y(0)) +
    line(X(-2), 24, X(-2), 188, 'sm', 2, '6 5') +
    line(X(2), 24, X(2), 188, 'sm', 2, '6 5') +
    line(X(-2) - 34, Y(f(-2)), X(-2) + 34, Y(f(-2)), 'sr', 3) +
    line(X(2) - 34, Y(f(2)), X(2) + 34, Y(f(2)), 'sr', 3) +
    curve(f, -4, -2, X, Y, 'sa', 4, 40) +
    curve(f, -2, 2, X, Y, 'sb', 4, 60) +
    curve(f, 2, 4, X, Y, 'sa', 4, 40) +
    dot(X(-2), Y(f(-2)), 'fr', 6.5) +
    dot(X(2), Y(f(2)), 'fr', 6.5) +
    text(X(-3), 190, '+', 20) +
    text(X(0), 190, '\u2212', 20) +
    text(X(3), 190, '+', 20)
  )
}

const concavityCover = (): string => {
  // y = x^3/4 + x/2: concave down (orange) before the inflection point and concave up (dark) after it, with the tangent that the curve crosses
  const f = (x: number) => x ** 3 / 4 + x / 2
  const X = (x: number) => 200 + x * 58
  const Y = (y: number) => 100 - y * 9
  const m = 0.5
  return (
    axis(20, 390, Y(0)) +
    line(X(0), 20, X(0), 188, 'sm', 2, '6 5') +
    line(X(-2.7), Y(-2.7 * m), X(2.7), Y(2.7 * m), 'sr', 3, '8 5') +
    curve(f, -3, 0, X, Y, 'sb', 4.2, 50) +
    curve(f, 0, 3, X, Y, 'sa', 4.2, 50) +
    dot(X(0), Y(0), 'fr', 7) +
    text(X(-1.7), Y(f(-1.7)) - 18, '\u2212', 20) +
    text(X(1.7), Y(f(1.7)) + 30, '+', 20)
  )
}

const lhopitalCover = (): string => {
  // y = sin x / x: the 0/0 form at the origin is a hole, filled by the limit 1; the curve's two sides are dark, the limit line orange
  const f = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x)
  const X = (x: number) => 200 + x * 24
  const Y = (y: number) => 160 - y * 100
  return (
    axis(20, 390, Y(0)) +
    line(X(0), 20, X(0), 188, 'sm', 2, '6 5') +
    line(20, Y(1), 390, Y(1), 'sr', 2.5, '8 5') +
    curve(f, -7.5, -0.12, X, Y, 'sa', 4.2, 90) +
    curve(f, 0.12, 7.5, X, Y, 'sa', 4.2, 90) +
    dot(X(0), Y(1), 'fr', 8) +
    dot(X(0), Y(1), 'bg', 4.2) +
    text(X(0) + 20, Y(1) - 10, '1', 17)
  )
}

const optimizationCover = (): string => {
  // A(r) = 2 pi r^2 + 2000 / r, the metal in a one-liter can: the dark curve falls, reaches its lowest point (orange) where the tangent is flat, and rises again
  const f = (x: number) => 2 * x * x + 6 / x
  const X = (x: number) => 40 + x * 108
  const Y = (y: number) => 192 - y * 11.2
  const xm = Math.cbrt(1.5)
  return (
    axis(20, 390, 192) +
    line(X(xm), 20, X(xm), 192, 'sm', 2, '6 5') +
    line(X(xm) - 78, Y(f(xm)), X(xm) + 78, Y(f(xm)), 'sr', 3, '8 5') +
    curve(f, 0.58, 2.98, X, Y, 'sa', 4.2, 80) +
    dot(X(xm), Y(f(xm)), 'fr', 7.5)
  )
}

const newtonCover = (): string => {
  // y = x^3 - x - 1: Newton's method from x0 = 2.4 (orange: the tangent lines going down to the axis, the dark curve above) with the root marked where the steps end
  const f = (x: number) => x * x * x - x - 1
  const df = (x: number) => 3 * x * x - 1
  const X = (x: number) => 70 + x * 112
  const Y = (y: number) => 150 - y * 9
  let art = axis(20, 390, Y(0)) + curve(f, 0.35, 2.55, X, Y, 'sa', 4.2, 80)
  let x = 2.4
  for (let i = 0; i < 3; i++) {
    const next = x - f(x) / df(x)
    art += line(X(x), Y(0), X(x), Y(f(x)), 'sm', 2, '5 4') + line(X(x), Y(f(x)), X(next), Y(0), 'sr', 3) + dot(X(x), Y(0), 'fb', 5.5)
    x = next
  }
  return art + dot(X(1.3247), Y(0), 'fr', 7)
}

const floatCover = (): string => {
  // the numbers of a tiny format on a line: crowded near zero, twice as far apart at every power of two, alternating colours by binade
  const vals: { v: number; k: number }[] = []
  for (let k = 0; k < 7; k++)
    for (let m = 0; m < 4; m++) vals.push({ v: (4 + m) * 2 ** (k - 2 - 2), k })
  const X = (v: number) => 30 + (v / 14) * 350
  let art = axis(20, 390, 120)
  for (const q of vals) art += dot(X(q.v), 120, q.k % 2 === 0 ? 'fa' : 'fr', 5.2)
  for (let k = 0; k <= 3; k++) art += line(X(2 ** k), 98, X(2 ** k), 142, 'sm', 2, '5 4')
  return art + dot(X(0), 120, 'fb', 5.2) + text(X(1) - 4, 172, '1', 16) + text(X(8) - 4, 172, '8', 16)
}

const bigOCover = (): string => {
  // the growth classes on one picture: log n and n (dark and blue), n log n, n^2 (orange) and 2^n (red) leaving the frame one after another
  const X = (x: number) => 40 + x * 66
  const Y = (y: number) => 188 - y * 16
  return (
    axis(20, 390, 188) +
    curve((x) => Math.log2(x + 1) * 1.2, 0, 5.3, X, Y, 'sm', 3.4, 60) +
    curve((x) => x * 0.9, 0, 5.3, X, Y, 'sb', 3.6, 40) +
    curve((x) => (x * Math.log2(x + 1)) * 0.55, 0, 5.3, X, Y, 'sa', 3.8, 60) +
    curve((x) => (x * x) * 0.32, 0, 5.3, X, Y, 'sr', 3.8, 60) +
    curve((x) => 2 ** x * 0.18, 0, 5.3, X, Y, 'sr', 4.4, 80, '9 6')
  )
}

const sortingCover = (): string => {
  // twelve bars in order, the search window around the middle bar (orange), the bars already thrown away faint
  const hs = [18, 26, 34, 44, 52, 62, 72, 84, 96, 108, 122, 136]
  const lo = 3
  const hi = 8
  const mid = 5
  const X = (i: number) => 28 + i * 29
  let art = axis(16, 384, 176)
  hs.forEach((h, i) => {
    const inside = i >= lo && i <= hi
    art += rect(X(i), 176 - h, 22, h, i === mid ? 'fr' : inside ? 'fb' : 'pb', 3)
  })
  art += line(X(lo) - 3.5, 30, X(lo) - 3.5, 176, 'sm', 2, '5 4') + line(X(hi) + 25.5, 30, X(hi) + 25.5, 176, 'sm', 2, '5 4')
  art += path(`M${n1(X(lo) - 3.5)},38L${n1(X(mid) + 11)},22L${n1(X(hi) + 25.5)},38`, 'sa', 2.4)
  return art
}

const fibonacciCover = (): string => {
  // squares of side 1, 1, 2, 3, 5, 8 laid around each other, and the quarter circles that make the spiral
  const k = 15
  const X = (x: number) => 200 + (x - 3.5) * k
  const Y = (y: number) => 100 + (y - 2) * k
  const squares: [number, number, number, string][] = [
    [0, 0, 1, 'pr'],
    [1, 0, 1, 'pa'],
    [0, -2, 2, 'pb'],
    [-3, -2, 3, 'pc'],
    [-3, 1, 5, 'pa'],
    [2, -2, 8, 'pb'],
  ]
  let art = ''
  for (const [x, y, s, cls] of squares) art += rect(X(x), Y(y), s * k, s * k, cls, 2)
  const arcs: [number, number, number, number, number][] = [
    [0, 0, 1, 1, 1],
    [1, 1, 2, 0, 1],
    [2, 0, 0, -2, 2],
    [0, -2, -3, 1, 3],
    [-3, 1, 2, 6, 5],
    [2, 6, 10, -2, 8],
  ]
  let d = `M${n1(X(arcs[0][0]))},${n1(Y(arcs[0][1]))}`
  for (const [, , x2, y2, r] of arcs) d += `A${n1(r * k)},${n1(r * k)} 0 0 0 ${n1(X(x2))},${n1(Y(y2))}`
  return art + path(d, 'st', 3.2)
}

const hanoiCover = (): string => {
  // three pegs in the middle of a solution: the largest disc alone on the first, the smallest on the second, three on the third
  const base = 172
  const xs = [76, 200, 324]
  const width = (k: number) => 28 + k * 17
  const cls = ['pr', 'pa', 'pb', 'pc', 'pa']
  let art = line(20, base, 380, base, 'sm', 3)
  for (const x of xs) art += line(x, base, x, 44, 'sm', 4)
  const stacks: number[][] = [[5], [1], [4, 3, 2]]
  stacks.forEach((discs, p) => {
    discs.forEach((k, i) => {
      const w = width(k - 1)
      art += rect(xs[p] - w / 2, base - 20 * (i + 1), w, 18, cls[k - 1], 5)
    })
  })
  // the next move, a dashed arc from the top of the second peg to the top of the third
  art += path(`M${xs[1]},${base - 28}Q${(xs[1] + xs[2]) / 2},${base - 100} ${xs[2]},${base - 88}`, 'sr', 3, '7 6')
  art += path(`M${xs[2] - 9},${base - 98}L${xs[2]},${base - 88}L${xs[2] - 12},${base - 82}`, 'sr', 3)
  return art
}

const latexCover = (): string => {
  // a typeset page: a title bar, lines of text, and the displayed formula  ∑ 1/k² = π²/6
  let art = rect(64, 16, 272, 168, 'pm', 6)
  art += line(96, 40, 304, 40, 'sm', 5) + line(96, 58, 262, 58, 'sm', 3) + line(96, 70, 290, 70, 'sm', 3)
  art += text(116, 128, '∑', 58)
  art += text(116, 82, '∞', 15) + text(116, 152, 'k=1', 14)
  art += text(170, 106, '1', 22) + line(158, 112, 182, 112, 'st', 2.4) + text(170, 134, 'k²', 22)
  art += text(206, 120, '=', 26)
  art += text(246, 106, 'π²', 22) + line(232, 112, 262, 112, 'st', 2.4) + text(246, 134, '6', 22)
  art += line(96, 164, 250, 164, 'sm', 3)
  return art
}

const anglesCover = (): string => {
  // two rays from a vertex with the angle shaded and marked, and a square right angle beside it
  const O = { x: 96, y: 152 }
  const at = (r: number, deg: number): [number, number] => [O.x + r * Math.cos((deg * Math.PI) / 180), O.y - r * Math.sin((deg * Math.PI) / 180)]
  const [tx, ty] = at(170, 58)
  const [wx, wy] = at(64, 58)
  let art = line(40, O.y, 240, O.y, 'st', 4) + line(O.x, O.y, tx, ty, 'sr', 4)
  art += path(`M${n1(O.x)},${n1(O.y)}L${n1(O.x + 64)},${n1(O.y)}A64,64 0 0 0 ${n1(wx)},${n1(wy)}Z`, 'pa')
  art += path(`M${n1(O.x + 92)},${n1(O.y)}A92,92 0 0 0 ${n1(at(92, 58)[0])},${n1(at(92, 58)[1])}`, 'sb', 2.5, '5 5')
  art += dot(O.x, O.y, 'fr', 6)
  art += text(O.x + 40, O.y - 20, 'θ', 24)
  // the right angle: two perpendicular sides and the little square
  art += line(290, 40, 290, 152, 'sm', 4) + line(290, 152, 372, 152, 'sm', 4) + rect(290, 134, 18, 18, 'pb', 1)
  art += text(330, 130, '90°', 16, 'tm')
  return art
}

const constructionsCover = (): string => {
  // the lens of a perpendicular bisector: a segment AB, an arc around each end through the other, and the line through the crossings
  const A = { x: 140, y: 118 }
  const B = { x: 260, y: 118 }
  const r = 90
  const at = (c: { x: number; y: number }, deg: number): string => `${n1(c.x + r * Math.cos((deg * Math.PI) / 180))},${n1(c.y + r * Math.sin((deg * Math.PI) / 180))}`
  let art = path(`M${at(A, -64)}A${r},${r} 0 0 1 ${at(A, 64)}`, 'sb', 3) + path(`M${at(B, 244)}A${r},${r} 0 0 0 ${at(B, 116)}`, 'sa', 3)
  art += line(200, 22, 200, 196, 'sr', 3.5, '8 6') + line(A.x, A.y, B.x, B.y, 'st', 5)
  art += rect(200, 104, 14, 14, 'pb', 1)
  art += dot(A.x, A.y, 'fr', 6) + dot(B.x, B.y, 'fr', 6) + dot(200, 118, 'fa', 6) + dot(200, 51, 'fb', 5.5) + dot(200, 185, 'fb', 5.5)
  art += text(A.x - 14, A.y + 24, 'A', 18) + text(B.x + 14, B.y + 24, 'B', 18) + text(222, 46, 'P', 18) + text(222, 196, 'Q', 18)
  return art
}

const basicTrigCover = (): string => {
  // the unit circle with a right triangle (cos along the axis, sin upright) and, beside it, the sine wave with the same height marked
  const O = { x: 104, y: 118 }
  const r = 78
  const deg = 40
  const px = O.x + r * Math.cos((deg * Math.PI) / 180)
  const py = O.y - r * Math.sin((deg * Math.PI) / 180)
  let art = line(20, O.y, 196, O.y, 'sm', 2) + line(O.x, 28, O.x, 208, 'sm', 2)
  art += `<circle cx="${O.x}" cy="${O.y}" r="${r}" class="sm" fill="none" stroke-width="2.5"/>`
  art += path(`M${n1(O.x + 30)},${n1(O.y)}A30,30 0 0 0 ${n1(O.x + 30 * Math.cos((deg * Math.PI) / 180))},${n1(O.y - 30 * Math.sin((deg * Math.PI) / 180))}`, 'sa', 3)
  art += line(O.x, O.y, px, py, 'st', 4) + line(px, py, px, O.y, 'sr', 5) + line(O.x, O.y, px, O.y, 'sb', 5)
  art += dot(px, py, 'fr', 6.5) + text(O.x + 44, O.y - 8, 'θ', 17)
  // the wave: x from 232 to 384 is one full turn, height the same scale as the circle
  const X = (a: number) => 232 + (a / 360) * 152
  const Y = (v: number) => O.y - v * r
  art += line(222, O.y, 392, O.y, 'sm', 2) + curve((a) => Math.sin((a * Math.PI) / 180), 0, 360, X, Y, 'sr', 4, 90)
  art += line(X(deg), Y(Math.sin((deg * Math.PI) / 180)), X(deg), O.y, 'sr', 2.4, '5 4') + line(px, py, X(deg), Y(Math.sin((deg * Math.PI) / 180)), 'sm', 1.6, '4 4')
  art += dot(X(deg), Y(Math.sin((deg * Math.PI) / 180)), 'fr', 6)
  return art
}

const identitiesCover = (): string => {
  // sin x (red) and cos x (blue) added: the sum, thick, is one wave of height √2 shifted by 45°, with the equation under it
  const X = (a: number) => 28 + (a / 360) * 344
  const Y = (v: number) => 98 - v * 62
  const s = (a: number) => Math.sin((a * Math.PI) / 180)
  const c = (a: number) => Math.cos((a * Math.PI) / 180)
  let art = line(18, Y(0), 384, Y(0), 'sm', 2) + line(X(0), 20, X(0), 176, 'sm', 2)
  art += curve(s, 0, 360, X, Y, 'sr', 3, 90, '7 5') + curve(c, 0, 360, X, Y, 'sb', 3, 90, '7 5')
  art += curve((a) => s(a) + c(a), 0, 360, X, Y, 'st', 5.5, 120)
  art += dot(X(45), Y(Math.SQRT2), 'fr', 6.5) + text(X(45) + 16, Y(Math.SQRT2) - 10, '√2', 20)
  art += text(200, 190, 'sin x + cos x = √2 sin(x + 45°)', 15, 'tm')
  return art
}

const equationsCover = (): string => {
  // sin 2x (thick) cut by the line y = 1/2: four crossings in one turn, the ones a hasty solution misses
  const X = (a: number) => 28 + (a / 360) * 344
  const Y = (v: number) => 92 - v * 62
  const s = (a: number) => Math.sin((a * Math.PI) / 180)
  let art = line(18, Y(0), 384, Y(0), 'sm', 2) + line(X(0), 20, X(0), 170, 'sm', 2)
  art += curve((a) => s(a), 0, 360, X, Y, 'sm', 3, 90, '7 5')
  art += line(X(0), Y(0.5), X(360), Y(0.5), 'sr', 3, '8 6')
  art += curve((a) => s(2 * a), 0, 360, X, Y, 'st', 5.5, 140)
  for (const a of [15, 75, 195, 255]) art += dot(X(a), Y(0.5), 'fr', 6.5)
  art += text(200, 190, 'sin 2x = 1/2', 16, 'tm')
  return art
}

const graphsCover = (): string => {
  // the tangent in thick branches between dashed asymptotes, over a thin dashed sine wave
  const X = (a: number) => 200 + (a / 360) * 330
  const Y = (v: number) => 98 - v * 30
  const s = (a: number) => Math.sin((a * Math.PI) / 180)
  const t = (a: number) => Math.tan((a * Math.PI) / 180)
  let art = line(18, Y(0), 384, Y(0), 'sm', 2) + line(X(0), 14, X(0), 184, 'sm', 2)
  for (const a of [-90, 90]) art += line(X(a), 12, X(a), 186, 'sr', 2.4, '7 5')
  art += curve(s, -180, 180, X, Y, 'sb', 2.6, 120, '6 5')
  art += curve(t, -84, 84, X, Y, 'st', 5.5, 140)
  for (const a of [-45, 0, 45]) art += dot(X(a), Y(t(a)), 'fr', 6)
  art += text(200, 192, 'tan x', 16, 'tm')
  return art
}

const lawOfSinesCover = (): string => {
  // a triangle inscribed in its circle: a / sin A = b / sin B = c / sin C = 2R
  const cx = 200
  const cy = 90
  const R = 70
  const at = (deg: number): [number, number] => [cx + R * Math.cos((deg * Math.PI) / 180), cy - R * Math.sin((deg * Math.PI) / 180)]
  const A = at(215)
  const B = at(-40)
  const C = at(95)
  let art = path(`M${cx - R},${cy}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0`, 'sm', 2.4, '7 5')
  art += poly([A, B, C], 'fa')
  art += line(A[0], A[1], B[0], B[1], 'st', 4.5) + line(B[0], B[1], C[0], C[1], 'st', 4.5) + line(C[0], C[1], A[0], A[1], 'st', 4.5)
  for (const p of [A, B, C]) art += dot(p[0], p[1], 'fr', 6.5)
  art += text(200, 190, 'a / sin A = b / sin B = 2R', 15, 'tm')
  return art
}

const lawOfCosinesCover = (): string => {
  // two sides opening like a hinge from the vertex C, the third side dashed between their ends, with the law under it
  const C: [number, number] = [120, 140]
  const a = 170
  const b = 120
  const ang = (62 * Math.PI) / 180
  const B: [number, number] = [C[0] + a, C[1]]
  const A: [number, number] = [C[0] + b * Math.cos(ang), C[1] - b * Math.sin(ang)]
  let art = poly([C, B, A], 'fa')
  art += line(C[0], C[1], B[0], B[1], 'st', 5) + line(C[0], C[1], A[0], A[1], 'st', 5) + line(A[0], A[1], B[0], B[1], 'sr', 4.5, '9 6')
  art += path(`M${C[0] + 36},${C[1]}A36,36 0 0,0 ${C[0] + 36 * Math.cos(ang)},${C[1] - 36 * Math.sin(ang)}`, 'sb', 3.5)
  for (const p of [C, B, A]) art += dot(p[0], p[1], 'fr', 6.5)
  art += text(200, 184, 'c² = a² + b² − 2ab cos C', 15, 'tm')
  return art
}

const linearSystemCover = (): string => {
  // two lines crossing at the solution, the point marked and the system written under them
  const X = (x: number) => 110 + x * 22
  const Y = (y: number) => 150 - y * 12
  let art = axis(70, 330, Y(0)) + line(X(0), 14, X(0), 158, 'sm', 2)
  art += line(X(1), Y(9), X(11), Y(-1), 'sr', 5) + line(X(1), Y(-1), X(11), Y(9), 'st', 5)
  art += line(X(6), Y(4), X(6), Y(0), 'sm', 1.8, '5 5') + line(X(6), Y(4), X(0), Y(4), 'sm', 1.8, '5 5')
  art += dot(X(6), Y(4), 'fr', 7.5) + text(X(6) + 12, Y(4) - 10, '(6, 4)', 15, 'tm', 'start')
  art += text(200, 190, 'x + y = 10   x − y = 2', 14, 'tm')
  return art
}

const cubeCover = (): string => {
  // an oblique cube with a face diagonal and the space diagonal, and the two formulas under it
  const P = (x: number, y: number, z: number): [number, number] => [100 + 100 * x + 55 * y, 160 - 100 * z - 44 * y]
  const [a0, a1, a2, a3] = [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)]
  let art = poly([a0, a1, a2, a3], 'fa')
  const edges: [[number, number, number], [number, number, number], boolean][] = [
    [[0, 0, 0], [1, 0, 0], false], [[1, 0, 0], [1, 0, 1], false], [[1, 0, 1], [0, 0, 1], false], [[0, 0, 1], [0, 0, 0], false],
    [[0, 1, 0], [1, 1, 0], true], [[0, 1, 0], [0, 1, 1], true], [[0, 1, 0], [0, 0, 0], true],
    [[1, 1, 0], [1, 1, 1], false], [[0, 1, 1], [1, 1, 1], false], [[1, 1, 0], [1, 0, 0], false], [[1, 1, 1], [1, 0, 1], false], [[0, 1, 1], [0, 0, 1], false],
  ]
  for (const [p, q, hidden] of edges) {
    const [x1, y1] = P(...p)
    const [x2, y2] = P(...q)
    art += line(x1, y1, x2, y2, hidden ? 'sm' : 'st', hidden ? 2 : 4.5, hidden ? '5 5' : '')
  }
  const [fx, fy] = P(1, 0, 1)
  const [sx, sy] = P(1, 1, 1)
  const [ox, oy] = P(0, 0, 0)
  art += line(ox, oy, fx, fy, 'sr', 4) + line(ox, oy, sx, sy, 'sb', 4)
  for (const [x, y] of [[ox, oy], [fx, fy], [sx, sy]]) art += dot(x, y, 'fr', 5.5)
  art += text(300, 70, 'S = 6a²', 18, 'tm', 'start') + text(300, 100, 'V = a³', 18, 'tm', 'start') + text(300, 130, 'd = a√3', 18, 'tm', 'start')
  return art
}

const cuboidCover = (): string => {
  // an oblique box, longer than it is high, with the space diagonal, and its three formulas
  const P = (x: number, y: number, z: number): [number, number] => [60 + 120 * x + 50 * y, 150 - 70 * z - 40 * y]
  const front = [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)] as [number, number][]
  let art = poly(front, 'fa')
  const edges: [[number, number, number], [number, number, number], boolean][] = [
    [[0, 0, 0], [1, 0, 0], false], [[1, 0, 0], [1, 0, 1], false], [[1, 0, 1], [0, 0, 1], false], [[0, 0, 1], [0, 0, 0], false],
    [[0, 1, 0], [1, 1, 0], true], [[0, 1, 0], [0, 1, 1], true], [[0, 1, 0], [0, 0, 0], true],
    [[1, 1, 0], [1, 1, 1], false], [[0, 1, 1], [1, 1, 1], false], [[1, 1, 0], [1, 0, 0], false], [[1, 1, 1], [1, 0, 1], false], [[0, 1, 1], [0, 0, 1], false],
  ]
  for (const [p, q, hidden] of edges) {
    const [x1, y1] = P(...p)
    const [x2, y2] = P(...q)
    art += line(x1, y1, x2, y2, hidden ? 'sm' : 'st', hidden ? 2 : 4.5, hidden ? '5 5' : '')
  }
  const [ox, oy] = P(0, 0, 0)
  const [sx, sy] = P(1, 1, 1)
  art += line(ox, oy, sx, sy, 'sr', 4) + dot(ox, oy, 'fr', 5.5) + dot(sx, sy, 'fr', 5.5)
  art += text(255, 60, 'V = lwh', 17, 'tm', 'start') + text(255, 92, 'S = 2(lw+lh+wh)', 15, 'tm', 'start') + text(255, 124, 'd = √(l²+w²+h²)', 15, 'tm', 'start')
  return art
}

const prismCover = (): string => {
  // a hexagonal prism seen from above and the front, with the three formulas of the right prism
  const cx = 120
  const R = 62
  const flat = 0.38
  const h = 78
  const vx = (k: number): number => cx + R * Math.cos((k * Math.PI) / 3)
  const vy = (k: number, z: number): number => 118 + flat * R * Math.sin((k * Math.PI) / 3) - z
  const topPoly = Array.from({ length: 6 }, (_, k) => [vx(k), vy(k, h)] as [number, number])
  let art = poly([[vx(0), vy(0, 0)], [vx(1), vy(1, 0)], [vx(2), vy(2, 0)], [vx(3), vy(3, 0)], [vx(3), vy(3, h)], [vx(2), vy(2, h)], [vx(1), vy(1, h)], [vx(0), vy(0, h)]], 'fa')
  art += poly(topPoly, 'fb')
  for (const k of [3, 4, 5]) art += line(vx(k), vy(k, 0), vx((k + 1) % 6), vy((k + 1) % 6, 0), 'sm', 2, '5 5')
  for (const k of [4, 5]) art += line(vx(k), vy(k, 0), vx(k), vy(k, h), 'sm', 2, '5 5')
  for (const k of [0, 1, 2]) art += line(vx(k), vy(k, 0), vx(k + 1), vy(k + 1, 0), 'st', 4.5)
  for (const k of [0, 1, 2, 3]) art += line(vx(k), vy(k, 0), vx(k), vy(k, h), 'st', 4.5)
  for (let k = 0; k < 6; k++) art += line(vx(k), vy(k, h), vx((k + 1) % 6), vy((k + 1) % 6, h), 'st', 4.5)
  art += text(262, 62, 'V = B·h', 18, 'tm', 'start') + text(262, 94, 'S = 2B + P·h', 16, 'tm', 'start') + text(262, 126, 'V − E + F = 2', 16, 'tm', 'start')
  return art
}

const rubikCover = (): string => {
  // an isometric cube with its three visible faces cut into 3 × 3 stickers, scrambled, and two numbers beside it
  const C: [number, number] = [150, 180]
  const up: [number, number] = [0, -80]
  const a: [number, number] = [69, -40]
  const b: [number, number] = [-69, -40]
  const add = (p: [number, number], v: [number, number], k = 1): [number, number] => [p[0] + k * v[0], p[1] + k * v[1]]
  const kinds = ['fa', 'fb', 'fc', 'fr', 'fm']
  const face = (o: [number, number], u: [number, number], v: [number, number], seed: number, centre: string): string => {
    let out = ''
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const cls = i === 1 && j === 1 ? centre : kinds[(i * 2 + j * 3 + seed * 5 + i * j) % 5]
        const c = add(add(o, u, (i + 0.5) / 3), v, (j + 0.5) / 3)
        const corner = (di: number, dj: number): [number, number] => add(add(c, u, (di * 0.42) / 3), v, (dj * 0.42) / 3)
        out += poly([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], cls)
      }
    return out
  }
  const top = add(C, up)
  let art = face(top, a, b, 1, 'fm') + face(C, b, up, 2, 'fa') + face(C, a, up, 3, 'fr')
  for (const [p, q] of [
    [C, add(C, up)], [C, add(C, a)], [C, add(C, b)],
    [add(C, a), add(add(C, a), up)], [add(C, b), add(add(C, b), up)],
    [add(top, a), add(add(top, a), b)], [add(top, b), add(add(top, a), b)], [top, add(top, a)], [top, add(top, b)],
  ] as [[number, number], [number, number]][]) art += line(p[0], p[1], q[0], q[1], 'st', 2)
  art += text(270, 78, '4.3×10¹⁹', 24, 'tm', 'start') + text(270, 112, '1260', 20, 'tm', 'start') + text(270, 146, 'God’s number 20', 15, 'tm', 'start')
  return art
}

/* the tilted Earth on both sides of the Sun: the axis keeps its direction all the way round */
const earthCover = (): string => {
  const earth = (cx: number, sunRight: boolean): string => {
    const cy = 108
    const r = 25
    const dx = r * 1.6 * Math.sin((23.44 * Math.PI) / 180)
    const dy = r * 1.6 * Math.cos((23.44 * Math.PI) / 180)
    return (
      dot(cx, cy, 'fa', r) +
      path(`M${cx},${cy - r}A${r},${r} 0 0 ${sunRight ? 0 : 1} ${cx},${cy + r}Z`, 'fm', 1) +
      line(cx - dx, cy + dy, cx + dx, cy - dy, 'sb', 3) +
      dot(cx + dx, cy - dy, 'fb', 3.5)
    )
  }
  let s = path('M54,108A146,58 0 1 0 346,108A146,58 0 1 0 54,108', 'sm', 1.6, '5 5')
  s += path('M196,160L210,166L196,172', 'sm', 2.4)
  s += dot(200, 108, 'fc', 24)
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4
    s += line(200 + 30 * Math.cos(a), 108 + 30 * Math.sin(a), 200 + 38 * Math.cos(a), 108 + 38 * Math.sin(a), 'sc', 2.4)
  }
  s += earth(54, true) + earth(346, false)
  s += text(54, 178, '21·06', 15, 'tm') + text(346, 178, '22·12', 15, 'tm') + text(200, 34, '23.44°', 20, '')
  return s
}

/* the Sun through one day: the horizon, the twilight angles and the moments that open the prayers */
const prayerCover = (): string => {
  const H = 122
  const Y = (x: number) => H + 62 * Math.cos(((x - 20) / 360) * 2 * Math.PI)
  const at = (below: number) => 20 + (360 * Math.acos(below / 62)) / (2 * Math.PI)
  const fajr = at(26)
  const isha = 400 - at(22)
  let s = poly([[20, H], [380, H], [380, 196], [20, 196]], 'fm')
  s += line(20, H, 380, H, 'st', 2)
  s += line(20, H + 26, 200, H + 26, 'sa', 1.8, '5 4') + line(200, H + 22, 380, H + 22, 'sb', 1.8, '5 4')
  s += curve((x) => Y(x), 20, 380, (x) => x, (y) => y, 'sc')
  // a stick and its shadow, with the ray from the afternoon Sun
  s += line(250, Y(250), 200, 96, 'sc', 1.4, '3 3') + line(200, 96, 128, H, 'sc', 1.4, '3 3')
  s += line(200, H, 200, 96, 'st', 4) + line(200, H, 128, H, 'st', 6)
  s += dot(fajr, Y(fajr), 'fa', 5) + dot(110, H, 'fr', 5) + dot(200, Y(200), 'fr', 5) + dot(290, H, 'fr', 5) + dot(isha, Y(isha), 'fb', 5)
  s += dot(250, Y(250), 'fc', 11)
  s += text(48, H + 44, '−20°', 15, '') + text(352, H + 40, '−18°', 15, '') + text(200, 45, '12:10', 18, '') + text(292, 76, '15:25', 15, 'tm')
  s += text(80, H - 8, '05:54', 14, 'tm') + text(322, H - 8, '18:20', 14, 'tm')
  return s
}

/* rectangles at the midpoints under a falling parabola */
const finiteSumCover = (): string => {
  const X = (x: number) => 62 + x * 92
  const Y = (y: number) => 172 - y * 16
  const f = (x: number) => 9 - x * x
  let s = ''
  for (let k = 0; k < 6; k++) s += rect(X(k / 2), Y(f(k / 2 + 0.25)), 46, 172 - Y(f(k / 2 + 0.25)), k % 2 ? 'pb' : 'pa', 0)
  s += axis(40, 372, 172) + line(62, 188, 62, 14, 'sm', 2)
  s += curve(f, 0, 3, X, Y, 'sc')
  for (let k = 0; k < 6; k++) s += dot(X(k / 2 + 0.25), Y(f(k / 2 + 0.25)), 'fr', 4)
  s += text(300, 52, 'Σ f(c)Δx', 22, '') + text(320, 82, '18', 22, 'tm')
  return s
}

/* the square of side 1 + 2 + 3 + 4 cut into the strips of areas 1, 8, 27 and 64, beside the sigma */
const sigmaCover = (): string => {
  let s = ''
  const u = 16
  for (const k of [4, 3, 2, 1]) {
    const side = ((k * (k + 1)) / 2) * u
    s += rect(190, 180 - side, side, side, k % 2 ? 'pa' : 'pb', 0)
  }
  s += text(96, 118, 'Σ', 92, '') + text(98, 40, 'n', 20, 'tm') + text(98, 150, 'k = 1', 18, 'tm') + text(150, 106, 'k³', 22, '')
  s += text(378, 40, '10²', 20, 'tm', 'end')
  return s
}

/* y = x - 1 from 0 to 3: the small triangle below the axis and the large one above it */
const defintCover = (): string => {
  const X = (x: number) => 40 + x * 82
  const Y = (y: number) => 128 - y * 48
  let s = poly([[X(0), Y(0)], [X(1), Y(0)], [X(0), Y(-1)]], 'pb') + poly([[X(1), Y(0)], [X(3), Y(0)], [X(3), Y(2)]], 'pa')
  s += axis(24, 310, Y(0)) + line(X(0), 18, X(0), 190, 'sm', 2)
  s += line(X(0), Y(-1), X(3), Y(2), 'sc')
  s += text(324, 76, '∫', 70, '') + text(356, 28, 'b', 18, 'tm') + text(314, 106, 'a', 18, 'tm') + text(364, 70, 'f dx', 22, '')
  s += text(350, 158, '2 − ½', 22, 'tm')
  return s
}

const ftcCover = (): string => {
  // a hump f on the left with the area up to x shaded, the area function F on the right with its tangent at x
  const f = (t: number) => Math.exp(-((t - 1.5) ** 2) * 1.5)
  const x0 = 0.25
  const x1 = 1.65
  const X = (t: number) => 28 + t * 58
  const Y = (v: number) => 148 - v * 84
  const area = (t: number) => {
    let s = 0
    const n = 200
    for (let i = 0; i < n; i++) s += f(x0 + ((t - x0) * (i + 0.5)) / n)
    return (s * (t - x0)) / n
  }
  const X2 = (t: number) => 226 + t * 52
  const Y2 = (v: number) => 148 - v * 62
  const pts: [number, number][] = [[X(x0), Y(0)]]
  for (let i = 0; i <= 40; i++) {
    const t = x0 + ((x1 - x0) * i) / 40
    pts.push([X(t), Y(f(t))])
  }
  pts.push([X(x1), Y(0)])
  let s = poly(pts, 'pa') + axis(20, 206, Y(0)) + line(28, 18, 28, 152, 'sm', 2) + axis(218, 388, Y2(0)) + line(226, 18, 226, 152, 'sm', 2)
  s += curve(f, 0, 3, X, Y, 'sa', 3.4) + line(X(x1), Y(0), X(x1), Y(f(x1)), 'sm', 1.6, '4 4')
  s += curve((t) => (t <= x0 ? 0 : area(t)), 0, 3, X2, Y2, 'sc', 3.4)
  const slope = (-f(x1) * 62) / 52
  const px = X2(x1)
  const py = Y2(area(x1))
  s += line(px - 40, py - 40 * slope, px + 40, py + 40 * slope, 'sm', 2.2, '5 4') + dot(px, py, 'fc', 5.5)
  s += text(40, 36, 'f', 22, '') + text(240, 36, 'F', 22, '') + text(204, 182, 'F′ = f', 22, 'tm')
  return s
}

const substCover = (): string => {
  // the area under 2x cos(x²) on the left becomes the area under cos u on the right, with an arrow marked u = x²
  const f = (t: number) => 2 * t * Math.cos(t * t)
  const x1 = 1.2
  const X = (t: number) => 26 + t * 56
  const Y = (v: number) => 128 - v * 34
  const U = (t: number) => 236 + t * 40
  const YU = (v: number) => 128 - v * 62
  const pts: [number, number][] = [[X(0), Y(0)]]
  for (let i = 0; i <= 40; i++) {
    const t = (x1 * i) / 40
    pts.push([X(t), Y(f(t))])
  }
  pts.push([X(x1), Y(0)])
  const u1 = x1 * x1
  const pu: [number, number][] = [[U(0), YU(0)]]
  for (let i = 0; i <= 40; i++) {
    const t = (u1 * i) / 40
    pu.push([U(t), YU(Math.cos(t))])
  }
  pu.push([U(u1), YU(0)])
  let s = poly(pts, 'pa') + poly(pu, 'pa') + axis(18, 196, Y(0)) + line(26, 20, 26, 150, 'sm', 2) + axis(228, 392, YU(0)) + line(236, 20, 236, 150, 'sm', 2)
  s += curve(f, 0, 1.35, X, Y, 'sa', 3.4) + curve(Math.cos, 0, 1.9, U, YU, 'sa', 3.4)
  s += line(200, 90, 226, 90, 'sc', 3.4) + poly([[226, 90], [216, 83], [216, 97]], 'fc')
  s += text(213, 76, 'u = x²', 17, 'tm') + text(56, 40, 'dx', 20, '') + text(262, 40, 'du', 20, '')
  s += text(204, 182, '∫ f(g(x)) g′(x) dx = ∫ f(u) du', 17, 'tm')
  return s
}

const areaBetweenCover = (): string => {
  // the lens between y = √x and y = x², cut into upright strips, with the formula under it
  const X = (t: number) => 90 + t * 220
  const Y = (v: number) => 152 - v * 112
  const top = Math.sqrt
  const bot = (t: number) => t * t
  const outline: [number, number][] = []
  for (let i = 0; i <= 60; i++) outline.push([X(i / 60), Y(top(i / 60))])
  for (let i = 60; i >= 0; i--) outline.push([X(i / 60), Y(bot(i / 60))])
  let s = poly(outline, 'pa')
  const n = 10
  for (let i = 0; i < n; i++) {
    const m = (i + 0.5) / n
    s += line(X(m), Y(top(m)), X(m), Y(bot(m)), 'sm', 2)
  }
  s += axis(70, 336, Y(0)) + line(90, 26, 90, 160, 'sm', 2)
  s += curve(top, 0, 1, X, Y, 'sa', 3.6) + curve(bot, 0, 1, X, Y, 'sc', 3.6)
  s += text(200, 190, 'A = ∫ (top − bottom) dx', 17, 'tm')
  return s
}

const volumesCover = (): string => {
  // y = √x turned about the x axis, with disks across it and one of them picked out
  const X = (t: number) => 62 + t * 62
  const cy = 90
  const R = (t: number) => Math.sqrt(t) * 36
  const disk = (t: number, cls: string, w = 2) => {
    const rx = R(t) * 0.28
    return path(`M${n1(X(t) - rx)},${cy}a${n1(rx)},${n1(R(t))} 0 1,0 ${n1(2 * rx)},0a${n1(rx)},${n1(R(t))} 0 1,0 ${n1(-2 * rx)},0`, cls, w)
  }
  const outline: [number, number][] = []
  for (let i = 0; i <= 60; i++) outline.push([X((4 * i) / 60), cy - R((4 * i) / 60)])
  for (let i = 60; i >= 0; i--) outline.push([X((4 * i) / 60), cy + R((4 * i) / 60)])
  let s = poly(outline, 'pa')
  s += line(36, cy, 364, cy, 'sm', 2, '7 4')
  for (const t of [0.8, 1.6, 3.2, 4]) s += disk(t, 'sa', 2)
  s += disk(2.4, 'sc', 4) + line(X(2.4), cy, X(2.4), cy - R(2.4), 'sc', 3) + text(X(2.4) + 22, cy - 26, 'R', 18, '')
  s += curve(Math.sqrt, 0, 4, X, (v) => cy - v * 36, 'sa', 3.6) + curve(Math.sqrt, 0, 4, X, (v) => cy + v * 36, 'sa', 3.6)
  s += text(200, 190, 'V = π ∫ R² dx', 18, 'tm')
  return s
}

const shellsCover = (): string => {
  // a parabola turned about a vertical line, with three nested shells and one of them picked out
  const cx = 200
  const base = 152
  const squash = 0.26
  const height = (r: number) => 96 * Math.sin((Math.PI * (r - 24)) / 118)
  const ring = (r: number, y: number, cls: string, w: number) => path(`M${n1(cx - r)},${n1(y)}a${n1(r)},${n1(r * squash)} 0 1,0 ${n1(2 * r)},0a${n1(r)},${n1(r * squash)} 0 1,0 ${n1(-2 * r)},0`, cls, w)
  const shell = (r: number, cls: string, w: number) => ring(r, base, cls, w) + ring(r, base - height(r), cls, w) + line(cx - r, base, cx - r, base - height(r), cls, w) + line(cx + r, base, cx + r, base - height(r), cls, w)
  let s = line(cx, 190 - 12, cx, 22, 'sm', 2, '7 4')
  for (const r of [46, 120]) s += shell(r, 'sa', 2)
  s += shell(83, 'sc', 3.6)
  s += line(cx, base - 100, cx + 83, base - 100, 'sc', 2) + text(cx + 42, base - 108, 'r', 18, '') + text(cx + 98, base - 44, 'h', 18, '')
  s += text(70, 36, 'V = ∫ 2πrh dx', 17, 'tm')
  return s
}

const arcCover = (): string => {
  // a curve measured by four straight segments, with the small right triangle of one of them
  const X = (x: number) => 52 + x * 74
  const Y = (y: number) => 156 - y * 30
  const f = (x: number) => 0.2 + 3.6 * Math.sin((x * Math.PI) / 5.4) ** 2
  const pts: [number, number][] = [0, 1, 2, 3, 4].map((x) => [X(x), Y(f(x))])
  let s = axis(36, 374, 166)
  s += curve(f, 0, 4, X, Y, 'sa', 6)
  for (let i = 1; i < pts.length; i++) s += line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i === 2 ? 'sc' : 'sm', i === 2 ? 4 : 2.4)
  const [p, q] = [pts[1], pts[2]]
  s += line(p[0], p[1], q[0], p[1], 'sc', 2, '5 4') + line(q[0], p[1], q[0], q[1], 'sc', 2, '5 4')
  s += text((p[0] + q[0]) / 2, p[1] + 18, 'dx', 17, '') + text(q[0] + 16, (p[1] + q[1]) / 2 + 4, 'dy', 17, '')
  for (const [x, y] of pts) s += dot(x, y, 'pa', 4)
  s += text(320, 36, 'L = ∫ ds', 20, 'tm')
  return s
}

const generic = (): string => {
  const X = (x: number) => 60 + x * 70
  const Y = (y: number) => 160 - y * 60
  return axis(40, 370, 160) + line(60, 184, 60, 20, 'sm', 2) + curve((x) => Math.sqrt(Math.max(x, 0)) * 1.2 + 0.1, 0, 4, X, Y, 'sa')
}

const COVERS: Record<string, () => string> = {
  'rubiks-cube': rubikCover,
  prism: prismCover,
  cuboid: cuboidCover,
  cube: cubeCover,
  'linear-systems-two-variables': linearSystemCover,
  'law-of-cosines': lawOfCosinesCover,
  'law-of-sines': lawOfSinesCover,
  'trigonometric-graphs': graphsCover,
  'trigonometric-equations': equationsCover,
  'trigonometric-identities': identitiesCover,
  'basic-trigonometry': basicTrigCover,
  'constructing-segments-and-angles': constructionsCover,
  angles: anglesCover,
  latex: latexCover,
  'tower-of-hanoi': hanoiCover,
  'fibonacci-numbers': fibonacciCover,
  'binary-search-and-sorting': sortingCover,
  'big-o-notation': bigOCover,
  'floating-point-numbers': floatCover,
  'newtons-method': newtonCover,
  'applied-optimization': optimizationCover,
  'indeterminate-forms-and-lhopitals-rule': lhopitalCover,
  'real-numbers': realNumbers,
  'chinese-numbers': chineseNumbers,
  'exponents-and-radicals': exponents,
  'algebraic-expressions': algebra,
  integers,
  'rational-numbers': rationals,
  'irrational-numbers': irrational,
  'binary-numbers': binary,
  'arithmetic-sequences-and-series': arithmetic,
  'geometric-sequences-and-series': geometric,
  quadrilaterals,
  triangles,
  circles,
  'pythagorean-theorem': pythagoras,
  'tangent-lines-and-derivative-at-a-point': tangentLines,
  'the-derivative-as-a-function': derivativeFunction,
  'differentiation-rules': differentiationRules,
  'the-derivative-as-a-rate-of-change': rateOfChange,
  'derivatives-of-trigonometric-functions': trigonometry,
  'the-chain-rule': chainRule,
  'implicit-differentiation': implicitDifferentiation,
  'derivatives-of-inverse-functions-and-logarithms': inverseLogarithms,
  'inverse-trigonometric-functions': inverseTrig,
  'related-rates': relatedRates,
  'linearization-and-differentials': linearization,
  'extreme-values-on-closed-intervals': extremeValues,
  'the-mean-value-theorem': meanValue,
  antiderivatives: antiderivativesCover,
  pyramid: pyramidCover,
  cylinder: cylinderCover,
  cone: coneCover,
  sphere: sphereCover,
  'euler-polyhedron-formula': eulerCover,
  'quadratic-equations': quadraticCover,
  'qibla-direction': qiblaCover,
  logarithms: logCover,
  ellipse: ellipseCover,
  'moon-rotation-and-revolution': moonCover,
  'start-of-ramadan': hilalCover,
  'earth-rotation-and-revolution': earthCover,
  'prayer-times': prayerCover,
  'area-and-estimating-with-finite-sums': finiteSumCover,
  'sigma-notation-and-limits-of-finite-sums': sigmaCover,
  'definite-integral': defintCover,
  'fundamental-theorem-of-calculus': ftcCover,
  'integration-by-substitution': substCover,
  'area-between-curves': areaBetweenCover,
  'volumes-using-cross-sections': volumesCover,
  'volumes-using-cylindrical-shells': shellsCover,
  'arc-length': arcCover,
  'concavity-and-curve-sketching': concavityCover,
  'monotonic-functions-and-the-first-derivative-test': monotonic,
}

/** Ids that have their own drawing, for the checker. */
export const coverIds = (): string[] => Object.keys(COVERS)

/** The whole `<svg>` of an article's cover, as markup. Decorative: the card already carries the title. */
export function coverSvg(id: string): string {
  const art = (COVERS[id] ?? generic)()
  return `<svg class="cv" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" class="bg"/>${art}</svg>`
}
