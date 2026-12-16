// Forma da carroceria do Peugeot 208 (2ª geração): medidas e superfícies analíticas (loft de seções transversais).
// Um único loft vai da junção com a máscara traseira (XRC) até a junção com a máscara frontal (XCAP):
// tampa/vidro traseiro, teto, para-brisa e capô fazem parte da mesma superfície.
import { clamp, lerp, sstep, band, curve, rounded } from '../hilux/lib.mjs'

// ---------- medidas principais (m) ----------
export const L = 4.055
export const XF = L / 2, XR = -L / 2
export const AXF = 1.21 // eixo dianteiro
export const AXR = AXF - 2.54 // entre-eixos 2,540 m
export const WR = 0.31 // raio do pneu 205/45 R17
export const TRACK = 0.752 // meia bitola
export const ARCH_R = 0.352 // raio da abertura da caixa de roda
export const CLAD = 0.045 // largura da moldura preta da caixa de roda
export const XCAP = 1.73 // onde o loft encontra a máscara frontal
export const XRC = -1.78 // onde o loft encontra a máscara traseira
export const LREF = 2.0 // escala do parâmetro t no domínio
export const LAMP_T = 0.79, LAMP_B = 0.665 // faixa vertical do farol na quina do para-lama
export const STRIP_T = 0.972, STRIP_B = 0.872 // faixa preta das lanternas
export const COWL = 0.775, HEADER = 0.15 // base e topo do para-brisa (linha de centro)
export const WSWEEP = 0.11, RSWEEP = 0.05

const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h) }

// ---------- perfil superior (linha de centro): vidro traseiro, teto, para-brisa, capô ----------
const topLine = rounded(
  [[-2.1, 0.832], [-1.4, 1.403], [-0.42, 1.472], [0.13, 1.433], [0.8, 0.985], [2.1, 0.8]],
  [0, 0.05, 3.5, 0.3, 0.05, 0],
)
function topLineY(x) {
  let a = 0, b = topLine.len
  for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (topLine.at(m)[0] < x) a = m; else b = m }
  return topLine.at((a + b) / 2)[1]
}
/** Altura na linha de centro. */
export function yTop(x) {
  let y = topLineY(x)
  if (x > 0.8) y += 0.014 * Math.sin(Math.PI * clamp((x - 0.8) / (XCAP + 0.15 - 0.8), 0, 1)) // capô abaulado
  return y
}
/** Curvatura em planta: para-brisa recua nas laterais; vidro traseiro avança nas laterais. */
export const sweepAt = (x) => lerp(-RSWEEP, WSWEEP, sstep(-1.1, -0.4, x))
const dropAt = (x) => lerp(0.03, lerp(0.045, 0.03, sstep(0.5, 0.85, x)), sstep(-1.75, -1.4, x))
/** Ressalto central do capô. */
function hoodBulge(x, z) {
  if (x < 0.7) return 0
  const k = sstep(0.78, 0.98, x) * (1 - 0.5 * sstep(1.4, XCAP + 0.15, x))
  const zb = 0.27 + 0.2 * clamp((XCAP - x) / 0.95, 0, 1)
  return 0.017 * k * (1 - sstep(zb, zb + 0.045, Math.abs(z)))
}
function topTarget(x, q, z2) {
  const qq = Math.min(1, Math.abs(q))
  return yTop(x + sweepAt(x) * qq * qq) - dropAt(x) * qq * qq + hoodBulge(x, qq * z2)
}

// ---------- curvas de controle ao longo de x ----------
const Z2 = curve([[-1.9, 0.765], [-1.78, 0.75], [-1.6, 0.675], [-1.4, 0.592], [-0.9, 0.58], [-0.2, 0.578], [0.15, 0.575], [0.5, 0.645], [0.8, 0.735], [1.2, 0.742], [1.73, 0.7], [1.9, 0.69]])
const Z1 = curve([[-1.9, 0.803], [-1.78, 0.804], [-1.6, 0.82], [-1.3, 0.833], [-0.5, 0.836], [0.6, 0.836], [1.2, 0.828], [1.55, 0.802], [1.73, 0.787], [1.9, 0.786]])
const BELT = curve([[-1.9, 1.0], [-1.78, 1.0], [-1.3, 0.992], [-0.9, 0.975], [0, 0.945], [0.75, 0.925], [1.0, 0.915]])
export const Y2 = (x) => topTarget(x, 1, 1)
export const beltY = (x) => smin(BELT(x), Y2(x) - 0.04, 0.03)
/** Borda inferior da lateral (soleira / para-choques). */
export const Y0 = curve([[-1.9, 0.3], [-1.78, 0.275], [-1.62, 0.2], [-1.0, 0.185], [0.9, 0.185], [1.5, 0.19], [1.73, 0.2], [1.9, 0.2]])
/** Vinco de caráter na lateral (sobe para a traseira). */
export const creaseY = curve([[-1.9, 0.91], [-1.3, 0.895], [0, 0.835], [1.0, 0.79], [1.73, 0.735]])

/** Alargador dos para-lamas + molduras + vincos: deslocamento em z. */
export function sideOff(x, y) {
  let f = 0, cl = 0
  for (const cx of [AXF, AXR]) {
    const d = Math.hypot(x - cx, y - WR) - ARCH_R
    f = Math.max(f, 1 - sstep(0.04, 0.17, d))
    cl = Math.max(cl, 1 - sstep(CLAD - 0.004, CLAD + 0.004, d))
  }
  let o = 0.024 * f + 0 * cl
  const yc = creaseY(x)
  o += 0.011 * (1 - sstep(yc - 0.01, yc + 0.03, y)) * (1 - 0.9 * f)
  // escavado na parte baixa das portas (sobe para trás)
  const ys = 0.42 + 0.07 * clamp((0.8 - x) / 1.8, 0, 1)
  o -= 0.014 * band(ys - 0.02, ys + 0.06, 0.1, y) * band(-0.8, 0.7, 0.22, x) * (1 - f)
  // vidros laterais levemente abaulados
  const yb = beltY(x), yt = Y2(x)
  if (y > yb && yt - yb > 0.1) o += 0.016 * sstep(0.1, 0.25, yt - yb) * Math.sin(Math.PI * clamp((y - yb) / (yt - yb), 0, 1)) ** 2
  return o
}

// ---------- loft ----------
export function cabSec(x) {
  const z2 = Z2(x)
  const g1 = topTarget(x, 1, z2)
  const dg = (topTarget(x, 1, z2) - topTarget(x, 0.98, z2)) / 0.02
  const y2 = g1
  const y1 = beltY(x)
  const y0 = Y0(x)
  const z1 = Z1(x)
  const low = sstep(0.75, 1.0, x) + (1 - sstep(-1.75, -1.5, x)) // capô / tampa traseira
  const pts = [[z1 - 0.05, y0], [z1 + 0.008, y0 + 0.17], [z1, y1], [z2, y2], [0, y2 - dg]]
  const R = rounded(pts, [0, 0.09, lerp(0.035, 0.05, low), lerp(0.07, 0.05, low), 0])
  return { R, z2, g1, dg, ins: 0 }
}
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
export function cabSide(x, y) { return cabP(x, cabTofY(x, y)) }
export function cabTopPt(x, z) { return cabP(x, cabTofZ(x, z)) }
export const sidePt = cabSide
function normalAt(f, a, b, e1 = 0.003, e2 = 0.003) {
  const p = f(a + e1, b), q = f(a - e1, b), c = f(a, b + e2), d = f(a, b - e2)
  const u = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const l = Math.hypot(...n)
  return [n[0] / l, n[1] / l, n[2] / l]
}
export const sideNormal = (x, y) => normalAt(sidePt, x, y)
/** Normal da superfície superior (aponta para cima). */
export const topNormal = (x, z) => { const n = normalAt(cabTopPt, x, z); return n[1] < 0 ? n.map((v) => -v) : n }
