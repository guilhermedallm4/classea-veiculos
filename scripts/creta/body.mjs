// Carroceria: um loft único (capô, cabine, colunas, traseira) com recortes de vidros, teto preto e revestimentos.
import { patch, roundedPoly, offsetPoly, lerp } from '../hilux/lib.mjs'
import * as S from './shape.mjs'

const { LREF, XCAP, XRC, AXF, AXR } = S

function archPoly(cx, r = S.ARCH_R) {
  const o = []
  for (let i = 0; i < 80; i++) {
    const [x, y] = S.archPt(cx, (i / 80) * Math.PI * 2, r)
    const xc = Math.min(XCAP + 0.2, Math.max(XRC - 0.2, x))
    o.push([x, LREF * S.cabTofY(Math.min(XCAP, Math.max(XRC, xc)), y)])
  }
  return o
}
const nearArch = (p) => [AXF, AXR].some((cx) => Math.abs(S.archD(p[0], p[1], cx)) < 0.012)

// ---------- janelas laterais (vista lateral x,y) ----------
export const dloBot = (x) => S.beltY(x) + 0.022
export const dloTop = (x) => S.Y2(x) - 0.085
function findTip(bot, top) {
  let a = 0.3, b = 1.2
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (top(m) > bot(m)) a = m; else b = m }
  return a
}
export const TIP = findTip(dloBot, dloTop)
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
// contorno geral dos vidros: a borda traseira sobe em diagonal (vidro fixo triangular da coluna C)
export const QX0 = -1.2, QX1 = -1.52
export const DLO = () => pane(QX0, QX1, 2, dloBot, dloTop, 0.05, 0.012)
const inB = (x) => dloBot(x) + 0.012, inT = (x) => dloTop(x) - 0.018
export const XB = -0.1 // coluna B
export const PANE_FRONT = () => pane(XB + 0.055, XB + 0.055, 2, inB, inT, 0.02, 0.012)
export const PANE_REAR = () => pane(-1.155, -1.175, XB - 0.055, inB, inT, 0.03, 0.02)
export const slantY = (x) => lerp(dloBot(QX0), dloTop(QX1), (QX0 - x) / (QX0 - QX1))
export function PANE_QUARTER() {
  const xa = QX0 - 0.045
  const yl = (x) => slantY(x) + 0.03
  let xb = xa
  while (yl(xb) < inT(xb) - 0.004 && xb > -1.7) xb -= 0.004
  const pts = [[xa, yl(xa)], [xb, yl(xb)]]
  const n = Math.ceil((xa - xb) / 0.04)
  for (let i = 1; i <= n; i++) { const x = lerp(xb, xa, i / n); pts.push([x, inT(x)]) }
  const rad = pts.map(() => 0); rad[0] = 0.02; rad[1] = 0.012; rad[pts.length - 1] = 0.025
  return roundedPoly(pts, rad, 0.012)
}

// ---------- para-brisa e vidro traseiro (planta x,z) ----------
export const WS_COWL = 0.95, WS_HEAD = 0.365, RG_TOP = -1.78, RG_BOT = -2.02
function topGlassPoly(xa, xb, ins, margin) {
  const N = 14
  const edge = (x0, sgn) => {
    const o = []
    for (let k = 0; k <= N; k++) {
      const qp = k / N
      let x = x0, z = 0
      for (let it = 0; it < 6; it++) { const z2 = S.Z2(x); z = qp * (z2 - margin - ins); const q = z / z2; x = x0 - S.sweepAt(x0) * q * q + sgn * ins }
      o.push([x, z])
    }
    return o
  }
  const a = edge(xa, -1), b = edge(xb, 1)
  const pts = [[a[0][0], -0.04], ...a, ...b.reverse(), [b[b.length - 1][0], -0.04]]
  const rad = pts.map(() => 0)
  rad[N + 1] = 0.05; rad[N + 2] = 0.05
  return roundedPoly(pts, rad, 0.012).map(([x, z]) => [x, LREF * S.cabTofZ(x, z)])
}

export function buildBody(B) {
  const sideMap = (poly) => poly.map(([x, y]) => [x, LREF * S.cabTofY(x, y)])
  const regions = []
  // revestimento plástico inferior (soleiras e para-choques)
  {
    const pts = [[XRC - 0.1, -0.3], [XCAP + 0.1, -0.3]]
    for (let x = XCAP + 0.1; x >= XRC - 0.1001; x -= 0.07) { const xc = Math.min(XCAP, Math.max(XRC, x)); pts.push([x, LREF * S.cabTofY(xc, S.cladY(xc))]) }
    regions.push({ name: 'plastic', poly: pts })
  }
  for (const cx of [AXF, AXR]) regions.push({ name: 'plastic', poly: archPoly(cx, S.ARCH_R + 0.058) })
  for (const cx of [AXF, AXR]) regions.push({ name: null, poly: archPoly(cx) })
  // teto e colunas A em preto (bicolor)
  {
    const XE = -1.745
    const pts = []
    for (let x = XE; x < TIP + 0.02; x += 0.05) pts.push([x, LREF * S.cabTofY(x, dloTop(x) + 0.016)])
    for (let k = 12; k >= 0; k--) {
      let z = 0, xk = 0.975
      for (let it = 0; it < 5; it++) { const z2 = S.Z2(xk); z = (k / 12) * (z2 - 0.032); xk = 0.975 - S.sweepAt(0.975) * (z / z2) ** 2 }
      pts.push([xk, LREF * S.cabTofZ(xk, Math.max(z, 1e-5))])
    }
    pts.push([0.975, LREF * 1.03], [XE, LREF * 1.03])
    regions.push({ name: 'roofBlack', poly: pts })
  }
  // arco prateado sobre os vidros, descendo pela coluna C
  const dlo = DLO()
  regions.push({ name: 'satin', poly: sideMap(offsetPoly(dlo, 0.012).map(([x, y]) => [x - 0.1, y + 0.016])) })
  regions.push({ name: 'gloss', poly: sideMap(dlo) })
  for (const pn of [PANE_FRONT(), PANE_REAR(), PANE_QUARTER()]) regions.push({ name: 'glass', poly: sideMap(pn) })
  // grade do limpador (entre capô e para-brisa)
  {
    const a = [], b = []
    for (let k = 0; k <= 12; k++) {
      const x0 = 0.975
      let z = 0, xk = x0
      for (let it = 0; it < 5; it++) { const z2 = S.Z2(xk); z = (k / 12) * (z2 - 0.04); xk = x0 - S.sweepAt(x0) * (z / z2) ** 2 }
      a.push([xk - 0.03, LREF * S.cabTofZ(xk - 0.03, Math.max(z, 1e-5))])
      b.push([xk + 0.03, LREF * S.cabTofZ(xk + 0.03, Math.max(z, 1e-5))])
    }
    regions.push({ name: 'plastic', poly: [[a[0][0], LREF * 1.02], ...a, ...b.reverse(), [b[b.length - 1][0], LREF * 1.02]] })
  }
  regions.push({ name: 'gloss', poly: topGlassPoly(WS_COWL, WS_HEAD, 0, 0.07) })
  regions.push({ name: 'glass', poly: topGlassPoly(WS_COWL, WS_HEAD, 0.022, 0.07) })
  regions.push({ name: 'gloss', poly: topGlassPoly(RG_TOP, RG_BOT, 0, 0.075) })
  regions.push({ name: 'glass', poly: topGlassPoly(RG_TOP + 0.03, RG_BOT, 0.02, 0.075) })
  // parte da lanterna traseira que avança sobre a lateral (ponta do "bumerangue")
  {
    const lamp = roundedPoly([[XRC - 0.05, S.TAIL_B], [XRC + 0.05, S.TAIL_B], [XRC + 0.25, S.TAIL_T - 0.05], [XRC + 0.25, S.TAIL_T], [XRC - 0.05, S.TAIL_T]], [0, 0.02, 0.012, 0.012, 0], 0.01)
    regions.push({ name: 'tailDark', poly: sideMap(lamp) })
    regions.push({ name: 'tailRed', poly: sideMap(offsetPoly(lamp, -0.011)) })
    regions.push({ name: 'tailDark', poly: sideMap(offsetPoly(lamp, -0.03)) })
  }
  const p = patch({
    outer: [[XRC, 0], [XCAP, 0], [XCAP, LREF], [XRC, LREF]],
    regions, h: 0.03, outerStep: 0.01, base: 'paint',
    fine: [
      { poly: [[XRC - 0.01, -0.1], [XRC + 0.3, -0.1], [XRC + 0.3, LREF + 0.1], [XRC - 0.01, LREF + 0.1]], h: 0.016 },
      { poly: [[XCAP - 0.05, -0.1], [XCAP + 0.01, -0.1], [XCAP + 0.01, LREF + 0.1], [XCAP - 0.05, LREF + 0.1]], h: 0.014 },
    ],
    map: (u, v) => S.cabP(u, v / LREF),
  })
  for (const r of ['paint', 'roofBlack', 'satin', 'gloss', 'glass', 'plastic', 'tailDark', 'tailRed']) p.emit(B, r, r, { mirror: true })
  // forro interno (fecha a vista através dos vidros)
  const inCab = (x) => x < 0.93 && x > -1.99
  p.emit(B, 'paint', 'cabin', { mirror: true, inward: true, offset: -0.03, filter: (x, y) => inCab(x) && y > 0.5 })
  p.emit(B, 'roofBlack', 'headliner', { mirror: true, inward: true, offset: -0.03, filter: (x) => x < 0.8 })
  p.emit(B, 'gloss', 'cabin', { mirror: true, inward: true, offset: -0.03 })
  p.emit(B, 'satin', 'cabin', { mirror: true, inward: true, offset: -0.03 })
  // lábio das caixas de roda e soleira
  p.wall(B, ['paint', 'plastic'], 'plastic', () => [0, 0, -0.06], { mirror: true, filter: (q) => nearArch(q) })
  p.wall(B, ['paint', 'plastic'], 'plastic', () => [0, 0.0, -0.14], { mirror: true, filter: (q, uv) => uv[1] < 1e-6 })
}
