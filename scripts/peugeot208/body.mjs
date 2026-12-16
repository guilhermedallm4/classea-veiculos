// Carroceria: loft único (tampa traseira, teto, para-brisa, capô, laterais) com recortes.
import { patch, roundedPoly, lerp } from '../hilux/lib.mjs'
import * as S from './shape.mjs'

const { LREF, XCAP, XRC, AXF, AXR, WR, ARCH_R, CLAD } = S

function archPoly(cx, r) {
  const o = []
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * Math.PI * 2
    const x = cx + Math.cos(a) * r, y = WR + Math.sin(a) * r
    o.push([x, LREF * S.cabTofY(x, y)])
  }
  return o
}
const nearArch = (p) => [AXF, AXR].some((cx) => Math.abs(Math.hypot(p[0] - cx, p[1] - WR) - ARCH_R) < 0.015)

// ---------- janelas laterais (vista lateral x,y) ----------
export const dloBot = (x) => S.beltY(x) + 0.022
export const dloTop = (x) => S.Y2(x) - 0.082 - 0.075 * (1 - Math.min(1, Math.max(0, (x + 1.15) / 0.85))) ** 2
function findTip(bot, top) {
  let a = 0.2, b = 1.0
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (top(m) > bot(m)) a = m; else b = m }
  return a
}
function pane(xlBot, xlTop, xr, bot, top, rl = 0.06, rr = 0.03) {
  const tip = findTip(bot, top)
  const pts = [], rad = []
  const xe = Math.min(xr, tip - 0.01)
  const n = Math.max(2, Math.ceil((xe - xlBot) / 0.04))
  for (let i = 0; i <= n; i++) { pts.push([lerp(xlBot, xe, i / n), bot(lerp(xlBot, xe, i / n))]); rad.push(i === 0 ? rl : i === n ? rr : 0) }
  const m = Math.max(2, Math.ceil((xe - xlTop) / 0.04))
  for (let i = 0; i <= m; i++) { const x = lerp(xe, xlTop, i / m); pts.push([x, top(x)]); rad.push(i === 0 ? rr : i === m ? rl * 1.3 : 0) }
  return roundedPoly(pts, rad, 0.012)
}
export const DLO_XB = -1.1, DLO_XT = -0.9
export const DLO = () => pane(DLO_XB, DLO_XT, 2, dloBot, dloTop, 0.03, 0.012)
const inB = (x) => dloBot(x) + 0.012, inT = (x) => dloTop(x) - 0.018
export const BP = -0.17 // coluna B
export const PANE_REAR = () => pane(-0.975, -0.865, BP - 0.035, inB, inT, 0.035, 0.02)
export const PANE_FRONT = () => pane(BP + 0.045, BP + 0.045, 0.5, inB, inT, 0.02, 0.02)

// ---------- vidros em planta (x,z) ----------
function planPoly(xa, xb, sweep, ins, zmax, rad, margin = 0.07) {
  const N = 14
  const edge = (x0, sgn) => {
    const o = []
    for (let k = 0; k <= N; k++) {
      const qp = k / N
      let x = x0, z = 0
      for (let it = 0; it < 5; it++) { const z2 = S.cabSec(x).z2; z = qp * (Math.min(z2 - margin, zmax) - ins); const q = z / z2; x = x0 - sweep * q * q + sgn * ins }
      o.push([x, z])
    }
    return o
  }
  const front = edge(xa, -1), back = edge(xb, 1)
  const pts = [[front[0][0], -0.04], ...front, ...back.reverse(), [back[back.length - 1][0], -0.04]]
  const r = pts.map(() => 0)
  r[N + 1] = rad; r[N + 2] = rad
  return roundedPoly(pts, r, 0.012).map(([x, z]) => [x, LREF * S.cabTofZ(x, z)])
}
const wsPoly = (ins) => planPoly(S.COWL, S.HEADER, S.WSWEEP, ins, 9, 0.05)
const rgPoly = (ins, zmax = 0.6, margin = 0.07) => planPoly(-1.45, -1.755, -S.RSWEEP, ins, zmax, 0.06, margin)
const topMap = (poly) => poly.map(([x, z]) => [x, LREF * S.cabTofZ(x, z)])

export function buildBody(B) {
  const sideMap = (poly) => poly.map(([x, y]) => [x, LREF * S.cabTofY(x, y)])
  const regions = [
    // soleira preta
    { name: 'clad', poly: sideMap(roundedPoly([[AXR + 0.2, 0.05], [AXF - 0.2, 0.05], [AXF - 0.2, 0.243], [AXR + 0.2, 0.243]], 0, 0.02)) },
    { name: 'clad', poly: archPoly(AXF, ARCH_R + CLAD) },
    { name: 'clad', poly: archPoly(AXR, ARCH_R + CLAD) },
    { name: null, poly: archPoly(AXF, ARCH_R) },
    { name: null, poly: archPoly(AXR, ARCH_R) },
    { name: 'gloss', poly: sideMap(DLO()) },
    { name: 'glass', poly: sideMap(PANE_REAR()) },
    { name: 'glass', poly: sideMap(PANE_FRONT()) },
    // teto panorâmico preto brilhante
    { name: 'gloss', poly: topMap(roundedPoly([[0.06, -0.04], [0.06, 0.47], [-1.375, 0.5], [-1.375, -0.04]], [0, 0.06, 0.04, 0], 0.012)) },
    { name: 'gloss', poly: wsPoly(0) },
    { name: 'glass', poly: wsPoly(0.022) },
    { name: 'gloss', poly: rgPoly(0, 9, 0.04) },
    { name: 'glass', poly: rgPoly(0.022) },
  ]
  // grade do limpador (entre capô e para-brisa)
  {
    const a = [], b = []
    for (let k = 0; k <= 12; k++) {
      const z = (k / 12) * 0.7, q = z / 0.735
      const xk = S.COWL - S.WSWEEP * q * q
      a.push([xk - 0.01, LREF * S.cabTofZ(xk - 0.01, z)])
      b.push([xk + 0.04, LREF * S.cabTofZ(xk + 0.04, z)])
    }
    regions.push({ name: 'plastic', poly: [[a[0][0], LREF * 1.02], ...a, ...b.reverse(), [b[b.length - 1][0], LREF * 1.02]] })
  }
  // ponta do farol que avança sobre o para-lama
  regions.push({ name: 'lampDark', poly: sideMap(roundedPoly([[XCAP + 0.1, S.LAMP_B], [XCAP + 0.1, S.LAMP_T], [1.6, S.LAMP_T + 0.014], [1.4, S.LAMP_T + 0.03], [1.58, S.LAMP_B + 0.055]], [0, 0, 0.05, 0.012, 0.1], 0.01)) })
  // faixa preta / lanterna que avança sobre a lateral traseira
  regions.push({ name: 'gloss', poly: sideMap(roundedPoly([[XRC - 0.1, S.STRIP_B], [-1.68, S.STRIP_B + 0.004], [-1.535, S.STRIP_T - 0.03], [-1.6, S.STRIP_T - 0.004], [XRC - 0.1, S.STRIP_T - 0.004]], [0, 0.05, 0.01, 0.04, 0], 0.01)) })
  regions.push({ name: 'tailDark', poly: sideMap(roundedPoly([[XRC - 0.1, S.STRIP_B + 0.01], [-1.69, S.STRIP_B + 0.014], [-1.575, S.STRIP_T - 0.034], [-1.62, S.STRIP_T - 0.014], [XRC - 0.1, S.STRIP_T - 0.014]], [0, 0.04, 0.008, 0.03, 0], 0.01)) })
  regions.push({ name: 'tailRed', poly: sideMap(roundedPoly([[-1.765, S.STRIP_B + 0.02], [-1.735, S.STRIP_B + 0.02], [-1.665, S.STRIP_T - 0.03], [-1.695, S.STRIP_T - 0.03]], 0.004, 0.008)) })

  // linhas de malha alinhadas às quinas (cintura e teto) — evita reflexos serrilhados
  const lines = []
  for (const [ci, ks] of [[2, [-1.4, -0.5, 0.5, 1.4]], [3, [-1.5, -0.5, 0.5, 1.5]], [1, [-1.5, 0, 1.5]]]) for (const k of ks) {
    const l = []
    for (let x = XRC + 0.03; x <= XCAP - 0.03 + 1e-6; x += 0.02) { const R = S.cabSec(x).R; l.push([x, (LREF * (R.cornerS[ci] + k * 0.02)) / R.len]) }
    lines.push(l)
  }
  for (const dy of [-0.012, 0.01, 0.032]) {
    const l = []
    for (let x = XRC + 0.03; x <= XCAP - 0.03 + 1e-6; x += 0.02) l.push([x, LREF * S.cabTofY(x, S.creaseY(x) + dy)])
    lines.push(l)
  }
  const p = patch({
    lines,
    outer: [[XRC, 0], [XCAP, 0], [XCAP, LREF], [XRC, LREF]],
    regions, h: 0.023, outerStep: 0.01, base: 'paint',
    map: (u, v) => S.cabP(u, v / LREF),
  })
  for (const r of ['paint', 'gloss', 'glass', 'plastic', 'lampDark', 'tailDark', 'tailRed']) p.emit(B, r, r, { mirror: true })
  p.emit(B, 'clad', 'plastic', { mirror: true })
  // forro interno (fecha a vista através dos vidros)
  const inCab = (x) => x < 0.8 && x > -1.76
  p.emit(B, 'paint', 'cabin', { mirror: true, inward: true, offset: -0.028, filter: (x, y) => inCab(x) && y > 0.3 })
  p.emit(B, 'gloss', 'cabin', { mirror: true, inward: true, offset: -0.028, filter: (x) => inCab(x) })
  // lábio das caixas de roda e soleira
  p.wall(B, ['clad', 'paint'], 'plastic', () => [0, 0, -0.06], { mirror: true, filter: (q) => nearArch(q) })
  p.wall(B, ['paint', 'clad'], 'plastic', () => [0, 0.0, -0.14], { mirror: true, filter: (q, uv) => uv[1] < 1e-6 })
}
