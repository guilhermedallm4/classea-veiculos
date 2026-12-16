// Forma da carroceria do Hyundai Creta (2ª geração, Brasil): medidas e superfícies analíticas.
// Um único loft de seções transversais (x constante) vai da máscara dianteira (XCAP) até a traseira (XRC);
// a linha de centro do topo percorre capô -> para-brisa -> teto -> vidro traseiro.
import { clamp, lerp, sstep, band, curve, rounded } from '../hilux/lib.mjs'

// ---------- medidas principais (m) ----------
export const L = 4.33
export const XF = L / 2, XR = -L / 2
export const AXF = 1.285 // eixo dianteiro
export const AXR = AXF - 2.61 // entre-eixos 2,610 m
export const WR = 0.345 // raio do pneu 215/55 R18
export const TRACK = 0.783 // meia bitola
export const ARCH_R = 0.405 // "raio" da abertura da caixa de roda
export const ARCH_N = 2.7 // expoente da superelipse (caixa de roda levemente quadrada)
export const XCAP = 1.93 // onde o loft encontra a máscara frontal
export const XRC = -2.04 // onde o loft encontra a máscara traseira
export const LREF = 2.1 // escala do parâmetro t no domínio

const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h) }

// ---------- perfil superior (linha de centro) ----------
export const GS = 1.6 // inclinação do vidro traseiro (dy/dx)
export const XROOF_END = -1.78, YROOF_END = 1.565
const topLine = rounded(
  [[-2.4, YROOF_END - 0.6 * GS], [XROOF_END, YROOF_END], [-0.5, 1.6], [0.3, 1.555], [0.98, 1.085], [2.4, 1.01]],
  [0, 0.1, 9, 0.3, 0.04, 0],
)
function topLineY(x) {
  let a = 0, b = topLine.len
  for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (topLine.at(m)[0] < x) a = m; else b = m }
  return topLine.at((a + b) / 2)[1]
}
export function yTop(x) {
  let y = topLineY(x)
  if (x > 0.98) y += 0.014 * Math.sin(Math.PI * clamp((x - 0.98) / (XCAP + 0.1 - 0.98), 0, 1))
  return y
}
/** Curvatura em planta: para-brisa recua nas laterais (+), vidro traseiro avança (-). */
export const sweepAt = (x) => lerp(-0.03, 0.12, sstep(-1.3, -0.3, x))
const dropAt = (x) => lerp(0.02, lerp(0.05, 0.028, sstep(0.75, 1.05, x)), sstep(-1.95, -1.7, x))
function hoodBulge(x, z) {
  if (x < 0.9) return 0
  const k = sstep(1.0, 1.2, x) * (1 - 0.4 * sstep(1.6, XCAP + 0.1, x))
  const zb = 0.34 + 0.12 * clamp((XCAP - x) / 1.0, 0, 1)
  return 0.013 * k * (1 - sstep(zb, zb + 0.08, Math.abs(z)))
}
function topTarget(x, q, z2) {
  const qq = Math.min(1, Math.abs(q))
  return yTop(x + sweepAt(x) * qq * qq) - dropAt(x) * qq * qq + hoodBulge(x, qq * z2)
}

// ---------- curvas de controle ao longo de x ----------
const Z1 = curve([[-2.04, 0.822], [-1.75, 0.848], [-1.2, 0.858], [0.9, 0.858], [1.5, 0.85], [1.93, 0.822]])
const BELT = curve([[-2.1, 1.12], [-1.3, 1.1], [-0.9, 1.075], [0, 1.035], [0.95, 1.01], [1.3, 1.0]])
export const Y2 = (x) => topTarget(x, 1, 1)
export const beltY = (x) => smin(BELT(x), Y2(x) - 0.06, 0.03)
export const Y0 = curve([[-2.04, 0.36], [-1.8, 0.3], [-1.3, 0.26], [-0.8, 0.245], [0.8, 0.245], [1.3, 0.25], [1.7, 0.26], [1.93, 0.27]])
/** Topo do revestimento plástico inferior. */
export const cladY = curve([[-2.04, 0.5], [-1.76, 0.47], [-0.85, 0.4], [0.8, 0.4], [1.72, 0.44], [1.93, 0.46]])
export const creaseY = curve([[-2.04, 1.0], [-1.0, 0.97], [0.5, 0.93], [1.5, 0.9], [1.93, 0.89]])

/** Distância (aprox.) à borda da caixa de roda superelíptica centrada em cx. */
export function archD(x, y, cx) {
  const dx = Math.abs(x - cx), dy = Math.abs(y - WR)
  return (dx ** ARCH_N + dy ** ARCH_N) ** (1 / ARCH_N) - ARCH_R
}
export function archPt(cx, a, r = ARCH_R) {
  const c = Math.cos(a), s = Math.sin(a)
  const k = r / (Math.abs(c) ** ARCH_N + Math.abs(s) ** ARCH_N) ** (1 / ARCH_N)
  return [cx + c * k, WR + s * k]
}

/** Alargadores + vincos da lateral: deslocamento em z. */
export function sideOff(x, y) {
  let f = 0
  for (const cx of [AXF, AXR]) f = Math.max(f, 1 - sstep(0.06, 0.15, archD(x, y, cx)))
  let o = 0.028 * f
  const yc = creaseY(x)
  o += 0.012 * (1 - sstep(yc - 0.04, yc + 0.075, y)) * (1 - 0.9 * f)
  // escavado na parte baixa das portas
  const ys = 0.56 + 0.05 * clamp((0.8 - x) / 1.7, 0, 1)
  o -= 0.013 * band(ys - 0.03, ys + 0.06, 0.1, y) * band(-0.75, 0.7, 0.22, x) * (1 - f)
  return o
}

// ---------- loft ----------
let _cx = NaN, _cs = null
export function cabSec(x) {
  if (x === _cx) return _cs
  const g1 = topTarget(x, 1, 1)
  const dg = (g1 - topTarget(x, 0.98, 1)) / 0.02
  const y2 = g1, y1 = beltY(x), y0 = Y0(x), z1 = Z1(x)
  const fr = clamp((y2 - 1.07) / (1.53 - 1.07), 0, 1)
  const z2 = z1 - 0.065 - 0.158 * fr
  const pts = [[z1 - 0.03, y0], [z1 + 0.012, y0 + 0.26], [z1, y1], [z2, y2], [0, y2 - dg]]
  const R = rounded(pts, [0, 0.12, lerp(0.05, 0.1, fr), lerp(0.06, 0.085, fr), 0])
  _cx = x; _cs = { R, z2, g1, dg, fr }
  return _cs
}
export const Z2 = (x) => cabSec(x).z2
export function cabP(x, t) {
  const S = cabSec(x)
  const q = S.R.at(t * S.R.len)
  let z = q[0], y = q[1]
  const nz = q[3], ny = -q[2]
  if (nz > 0.05) z += sideOff(x, y) * sstep(0.05, 0.75, nz)
  if (ny > 0 && z < S.z2) {
    const qq = z / S.z2
    y += topTarget(x, qq, S.z2) - (S.g1 + S.dg * (qq - 1))
  }
  return [x, y, z]
}
export const cabT2 = (x) => { const S = cabSec(x); return S.R.cornerS[3] / S.R.len }
export const cabT1 = (x) => { const S = cabSec(x); return S.R.cornerS[2] / S.R.len }
function solve(f, a, b, target, incr) {
  for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if ((f(m) < target) === incr) a = m; else b = m }
  return (a + b) / 2
}
export function cabTofY(x, y) {
  const y0 = cabP(x, 0)[1]
  if (y <= y0) return (y - y0) / LREF
  return solve((t) => cabP(x, t)[1], 0, cabT2(x), y, true)
}
export function cabTofZ(x, z) {
  if (z <= 0) return 1 + -z / LREF
  return solve((t) => cabP(x, t)[2], cabT2(x), 1, z, false)
}
export function sidePt(x, y) { return cabP(x, cabTofY(x, y)) }
export function cabTopPt(x, z) { return cabP(x, cabTofZ(x, z)) }
/** Normal do loft em (x, t). */
export function cabN(x, t) {
  const a = cabP(x, t + 0.002), b = cabP(x, t - 0.002), c = cabP(x + 0.003, t), d = cabP(x - 0.003, t)
  const u = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], v = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const l = Math.hypot(...n)
  return [n[0] / l, n[1] / l, n[2] / l]
}
export function sideNormal(x, y) { return cabN(x, cabTofY(x, y)) }
// faixa vertical das lanternas traseiras
export const TAIL_B = 0.85, TAIL_T = 1.045
