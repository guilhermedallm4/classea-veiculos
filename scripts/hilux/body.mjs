// Carroceria: loft da dianteira + cabine, loft da caçamba, fundo da cabine.
import { patch, roundedPoly, offsetPoly, lerp } from './lib.mjs'
import * as S from './shape.mjs'

const { LREF, XCAP, XCB, XBF, XBR, AXF, AXR, WR, ARCH_R } = S

function archPoly(cx, tOfY) {
  const o = []
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const x = cx + Math.cos(a) * ARCH_R, y = WR + Math.sin(a) * ARCH_R
    o.push([x, LREF * tOfY(x, y)])
  }
  return o
}
const nearArch = (p) => [AXF, AXR].some((cx) => Math.abs(Math.hypot(p[0] - cx, p[1] - WR) - ARCH_R) < 0.015)

// ---------- janelas laterais (vista lateral x,y) ----------
export const dloBot = (x) => S.beltY(x) + 0.026
export const dloTop = (x) => S.Y2(x) - 0.09
function findTip(bot, top) {
  let a = 0.5, b = 1.3
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (top(m) > bot(m)) a = m; else b = m }
  return a
}
/** Polígono de janela entre duas curvas; borda traseira inclinada; frente em ponta ou reta. */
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
export const DLO = () => pane(-0.74, -0.61, 2, dloBot, dloTop, 0.07, 0.012)
const inB = (x) => dloBot(x) + 0.014, inT = (x) => dloTop(x) - 0.02
export const PANE_REAR = () => pane(-0.715, -0.595, -0.015, inB, inT, 0.055, 0.02)
export const PANE_FRONT = () => pane(0.075, 0.075, 0.8, inB, inT, 0.02, 0.02)

// ---------- para-brisa (planta x,z) ----------
function wsPoly(ins) {
  const N = 14
  const edge = (x0, sgn) => {
    const o = []
    for (let k = 0; k <= N; k++) {
      const qp = k / N
      let x = x0, z = 0
      for (let it = 0; it < 5; it++) { const z2 = 0.5 * (S.cabSec(x).z2 + S.cabSec(x).z2); z = qp * (z2 - 0.068 - ins); const q = z / z2; x = x0 - 0.1 * q * q + sgn * ins }
      o.push([x, z])
    }
    return o
  }
  const cowl = edge(1.127, -1), head = edge(0.585, 1)
  const pts = [[cowl[0][0], -0.04], ...cowl, ...head.reverse(), [head[head.length - 1][0], -0.04]]
  const rad = pts.map(() => 0)
  rad[N + 1] = 0.05; rad[N + 2] = 0.05
  return roundedPoly(pts, rad, 0.012).map(([x, z]) => [x, LREF * S.cabTofZ(x, z)])
}

export function buildBody(B) {
  const sideMap = (poly) => poly.map(([x, y]) => [x, LREF * S.cabTofY(x, y)])
  // ================= dianteira + cabine =================
  {
    const regions = [
      { name: null, poly: archPoly(AXF, S.cabTofY) },
      { name: null, poly: archPoly(AXR, S.cabTofY) },
      { name: 'gloss', poly: sideMap(DLO()) },
      { name: 'glass', poly: sideMap(PANE_REAR()) },
      { name: 'glass', poly: sideMap(PANE_FRONT()) },
      { name: 'gloss', poly: wsPoly(0) },
      { name: 'glass', poly: wsPoly(0.022) },
    ]
    // faixa preta da grade do limpador (entre capô e para-brisa)
    {
      const a = [], b = []
      for (let k = 0; k <= 12; k++) {
        const z = (k / 12) * 0.735, q = z / 0.775
        const xk = 1.14 - 0.1 * q * q
        a.push([xk - 0.012, LREF * S.cabTofZ(xk - 0.012, z)])
        b.push([xk + 0.05, LREF * S.cabTofZ(xk + 0.05, z)])
      }
      regions.splice(5, 0, { name: 'plastic', poly: [[a[0][0], LREF * 1.02], ...a, ...b.reverse(), [b[b.length - 1][0], LREF * 1.02]] })
    }
    // ponta do farol que avança sobre o para-lama
    regions.push({ name: 'lampDark', poly: sideMap(roundedPoly([[2.5, S.LAMP_B], [2.5, S.LAMP_T], [2.3, S.LAMP_T + 0.004], [2.12, S.LAMP_T - 0.012], [2.3, S.LAMP_B + 0.03]], [0, 0, 0.05, 0.012, 0.08], 0.01)) })
    const p = patch({
      outer: [[XCB, 0], [XCAP, 0], [XCAP, LREF], [XCB, LREF]],
      regions, h: 0.03, outerStep: 0.01, base: 'paint',
      fine: [{ poly: [[XCB - 0.01, -0.1], [XCB + 0.05, -0.1], [XCB + 0.05, LREF + 0.1], [XCB - 0.01, LREF + 0.1]], h: 0.012 }],
      map: (u, v) => S.cabP(u, v / LREF),
    })
    for (const r of ['paint', 'gloss', 'glass', 'plastic', 'lampDark']) p.emit(B, r, r, { mirror: true })
    // forro interno da cabine (fecha a vista através dos vidros)
    p.emit(B, 'paint', 'cabin', { mirror: true, inward: true, offset: -0.03, filter: (x, y) => x < 1.2 && y < 1.3 })
    p.emit(B, 'paint', 'headliner', { mirror: true, inward: true, offset: -0.03, filter: (x, y) => x < 1.2 && y >= 1.3 })
    p.emit(B, 'gloss', 'cabin', { mirror: true, inward: true, offset: -0.03 })
    // lábio das caixas de roda e soleira
    p.wall(B, ['paint'], 'paint', () => [0, 0, -0.05], { mirror: true, filter: (q) => nearArch(q) })
    p.wall(B, ['paint'], 'plastic', () => [0, 0.0, -0.14], { mirror: true, filter: (q, uv) => uv[1] < 1e-6 })
  }
  // ================= fundo da cabine (vigia) =================
  {
    const out = []
    const N = 90
    for (let i = 0; i <= N; i++) { const q = S.cabP(XCB, i / N); out.push([q[2], q[1]]) }
    out[out.length - 1][0] = 0
    out.push([0, out[0][1]])
    const win = roundedPoly([[-0.1, 1.345], [0.53, 1.345], [0.5, 1.665], [-0.1, 1.665]], 0.05, 0.012)
    const p = patch({
      outer: out, h: 0.045, base: 'paint',
      regions: [{ name: 'gloss', poly: offsetPoly(win, 0.022) }, { name: 'glass', poly: win }],
      map: (u, v) => [XCB, v, u],
    })
    for (const r of ['paint', 'gloss', 'glass']) p.emit(B, r, r, { mirror: true })
    p.emit(B, 'paint', 'cabin', { mirror: true, inward: true, offset: -0.03 })
  }
  // ================= caçamba =================
  {
    const railLine = []
    for (let x = XBR - 0.1; x <= XBF + 0.1001; x += 0.1) railLine.push([x, LREF * S.bedT(x, 2)])
    const regions = [
      { name: null, poly: archPoly(AXR, S.bedTofY) },
      { name: 'plastic', poly: [...railLine, [XBF + 0.1, LREF * 1.05], [XBR - 0.1, LREF * 1.05]] },
      { name: 'tailRed', poly: roundedPoly([[XBR - 0.05, 0.925], [XBR + 0.105, 0.925], [XBR + 0.09, 1.288], [XBR - 0.05, 1.288]], [0, 0.03, 0.03, 0], 0.01).map(([x, y]) => [x, LREF * S.bedTofY(x, y)]) },
    ]
    const p = patch({
      outer: [[XBR, 0], [XBF, 0], [XBF, LREF], [XBR, LREF]],
      regions, h: 0.032, outerStep: 0.01, base: 'paint',
      fine: [[XBR - 0.01, XBR + 0.035], [XBF - 0.035, XBF + 0.01]].map(([a, b]) => ({ poly: [[a, -0.1], [b, -0.1], [b, LREF * 0.48], [a, LREF * 0.48]], h: 0.011 })),
      map: (u, v) => S.bedP(u, v / LREF),
    })
    for (const r of ['paint', 'plastic', 'tailRed']) p.emit(B, r, r, { mirror: true })
    p.wall(B, ['paint'], 'paint', () => [0, 0, -0.05], { mirror: true, filter: (q) => nearArch(q) })
    p.wall(B, ['paint'], 'plastic', () => [0, 0.0, -0.14], { mirror: true, filter: (q, uv) => uv[1] < 1e-6 })
    // frente da caçamba (voltada para a cabine)
    const out = []
    const tEnd = S.bedT(XBF, 2)
    for (let i = 0; i <= 50; i++) { const q = S.bedP(XBF, (i / 50) * tEnd); out.push([q[2], q[1]]) }
    out.push([0, out[out.length - 1][1]], [0, out[0][1]])
    const c = patch({ outer: out, h: 0.09, base: 'paint', flip: true, map: (u, v) => [XBF, v, u] })
    c.emit(B, 'paint', 'paint', { mirror: true })
  }
}
