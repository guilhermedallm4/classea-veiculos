// Forma da carroceria da Hilux: medidas e superfícies analíticas (loft de seções transversais).
import { clamp, lerp, sstep, band, curve, rounded } from './lib.mjs'

// ---------- medidas principais (m) ----------
export const L = 5.33
export const XF = L / 2, XR = -L / 2
export const AXF = 1.675 // eixo dianteiro (balanço dianteiro ~0,99 m)
export const AXR = AXF - 3.085 // entre-eixos 3,085 m
export const WR = 0.3875 // raio do pneu 265/60 R18
export const TRACK = 0.77 // meia bitola
export const ARCH_R = 0.462 // raio da abertura da caixa de roda
export const XCAP = 2.4 // onde o loft da cabine encontra a máscara frontal
export const XCB = -0.985 // fundo da cabine
export const XBF = -1.02 // frente da caçamba
export const XBR = -2.585 // face traseira (tampa)
export const RAIL = 1.315 // altura da borda da caçamba
export const BEDFLOOR = 0.86
export const LREF = 2.3 // escala do parâmetro t no domínio
export const LAMP_T = 1.098, LAMP_B = 1.006 // faixa vertical do farol na quina do para-lama

const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h) }

// ---------- perfil superior (linha de centro): teto, para-brisa, capô ----------
const topLine = rounded(
  [[-1.2, 1.772], [-0.25, 1.818], [0.5, 1.778], [1.14, 1.25], [2.7, 1.155]],
  [0, 3.2, 0.24, 0.035, 0],
)
function topLineY(x) {
  let a = 0, b = topLine.len
  for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (topLine.at(m)[0] < x) a = m; else b = m }
  return topLine.at((a + b) / 2)[1]
}
/** Altura do capô/para-brisa/teto na linha de centro. */
export function yTop(x) {
  let y = topLineY(x)
  if (x > 1.14) y += 0.016 * Math.sin((Math.PI * clamp((x - 1.14) / (XCAP + 0.1 - 1.14), 0, 1)) ** 1) // capô levemente abaulado
  return y
}
const SWEEP = 0.1 // quanto o para-brisa "recua" nas laterais (curvatura em planta)
const DROP = 0.05 // queda do teto/capô do centro para as bordas
const dropAt = (x) => lerp(DROP, 0.022, sstep(0.9, 1.25, x))
/** Ressalto central do capô (duas nervuras). */
function hoodBulge(x, z) {
  if (x < 1.0) return 0
  const k = sstep(1.08, 1.3, x) * (1 - 0.45 * sstep(1.9, XCAP + 0.15, x))
  const zb = 0.31 + 0.13 * clamp((XCAP - x) / 1.3, 0, 1)
  return 0.02 * k * (1 - sstep(zb, zb + 0.085, Math.abs(z)))
}
/** Superfície superior alvo y(x, q) com q = z / z2. */
function topTarget(x, q, z2) {
  const qq = Math.min(1, Math.abs(q))
  return yTop(x + SWEEP * qq * qq) - dropAt(x) * qq * qq + hoodBulge(x, qq * z2)
}

// ---------- curvas de controle ao longo de x ----------
const Z2 = curve([[-1.2, 0.665], [-0.2, 0.662], [0.4, 0.645], [1.04, 0.775], [1.3, 0.772], [2.0, 0.748], [2.4, 0.73], [2.7, 0.73]])
const Z1 = curve([[-1.2, 0.87], [0.9, 0.87], [1.3, 0.862], [1.9, 0.852], [2.2, 0.842], [2.4, 0.836], [2.7, 0.836]])
const BELT = curve([[-1.2, 1.31], [-0.6, 1.295], [0.2, 1.268], [0.9, 1.247], [1.3, 1.235]])
export const Y2 = (x) => topTarget(x, 1, 1)
export const beltY = (x) => smin(BELT(x), Y2(x) - 0.04, 0.03)
/** Borda inferior da lateral (soleira / para-choque). */
export const Y0 = curve([[-2.7, 0.6], [-2.35, 0.57], [-1.95, 0.5], [-1.6, 0.44], [-0.8, 0.43], [1.2, 0.43], [2.1, 0.43], [2.4, 0.44], [2.7, 0.45]])
/** Linha do vinco de caráter na lateral. */
export const creaseY = curve([[-2.7, 1.13], [-1.0, 1.115], [1.0, 1.075], [1.9, 1.045], [2.45, 1.035]])

/** Alargador dos para-lamas + vincos da lateral: deslocamento em z. */
export function sideOff(x, y) {
  let f = 0
  for (const cx of [AXF, AXR]) {
    const d = Math.hypot(x - cx, y - WR) - ARCH_R
    f = Math.max(f, 1 - sstep(0.05, 0.12, d))
  }
  let o = 0.034 * f
  const yc = creaseY(x)
  // ombro: abaixo do vinco a chapa fica mais "cheia"
  o += 0.012 * (1 - sstep(yc - 0.012, yc + 0.035, y)) * (1 - 0.9 * f)
  // escavado suave na parte baixa das portas
  const ys = 0.7 + 0.04 * clamp((1 - x) / 2, 0, 1)
  o -= 0.012 * band(ys - 0.03, ys + 0.05, 0.1, y) * band(-0.75, 0.95, 0.25, x) * (1 - f)
  return o
}

// ---------- loft dianteira + cabine ----------
/** Arredondamento de borda: recuo r - sqrt(r² - (r-u)²), com extensão ímpar para u < 0 (normais corretas na borda). */
const edgeInset = (u, r) => (u >= r ? 0 : u >= 0 ? r - Math.sqrt(Math.max(0, r * r - (r - u) * (r - u))) : r + Math.sqrt(Math.max(0, r * r - (r + Math.max(u, -r)) ** 2)))
const cabInset = (x) => edgeInset(x - XCB, 0.035)
export function cabSec(x) {
  const ins = cabInset(x)
  const z2 = Z2(x)
  const g1 = topTarget(x, 1, z2)
  const dg = (topTarget(x, 1, z2) - topTarget(x, 0.98, z2)) / 0.02
  const y2 = g1
  const y1 = beltY(x)
  const y0 = Y0(x)
  const hood = sstep(1.0, 1.25, x)
  const pts = [[0.835 - ins, y0], [0.887 - ins, y0 + 0.2], [Z1(x) - ins, y1], [z2 - ins, y2 - ins], [0, y2 - dg - ins]]
  const R = rounded(pts, [0, 0.1, lerp(0.04, 0.05, hood), lerp(0.075, 0.06, hood), 0])
  return { R, z2, g1, dg, ins }
}
export function cabP(x, t) {
  const S = cabSec(x)
  const q = S.R.at(t * S.R.len)
  let z = q[0], y = q[1]
  const nz = q[3], ny = -q[2]
  if (nz > 0.05) z += sideOff(x, y) * sstep(0.05, 0.75, nz)
  if (ny > 0 && z < S.z2 - S.ins) {
    const qq = z / (S.z2 - S.ins)
    y += topTarget(x, qq, S.z2) - (S.g1 + S.dg * (qq - 1))
  }
  return [x, y, z]
}
/** t do canto do teto (P2) e do cinto (P1). */
export const cabT2 = (x) => { const S = cabSec(x); return S.R.cornerS[3] / S.R.len }
export const cabT1 = (x) => { const S = cabSec(x); return S.R.cornerS[2] / S.R.len }
function solve(f, a, b, target, incr) {
  for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if ((f(m) < target) === incr) a = m; else b = m }
  return (a + b) / 2
}
/** Inverte: t para uma altura y na lateral (entre soleira e canto do teto). */
export function cabTofY(x, y) {
  const y0 = cabP(x, 0)[1]
  if (y <= y0) return (y - y0) / LREF
  return solve((t) => cabP(x, t)[1], 0, cabT2(x), y, true)
}
/** Inverte: t para um z no vão superior (teto/para-brisa/capô). */
export function cabTofZ(x, z) {
  if (z <= 0) return 1 + -z / LREF
  return solve((t) => cabP(x, t)[2], cabT2(x), 1, z, false)
}
/** Ponto + normal na lateral para (x, y). */
export function cabSide(x, y) { return cabP(x, cabTofY(x, y)) }
export function cabTopPt(x, z) { return cabP(x, cabTofZ(x, z)) }

// ---------- loft da caçamba ----------
const bedInset = (x) => edgeInset(Math.min(x - XBR, XBF - x), 0.022)
export const BED_IN = 0.79 // meia largura interna
export function bedSec(x) {
  const ins = bedInset(x)
  const y0 = Y0(x)
  const pts = [[0.835 - ins, y0], [0.887 - ins, y0 + 0.2], [0.874 - ins, RAIL - ins], [BED_IN, RAIL - ins], [BED_IN - 0.012, BEDFLOOR], [0, BEDFLOOR]]
  const R = rounded(pts, [0, 0.1, 0.028, 0.014, 0.03, 0])
  return { R, ins }
}
export function bedP(x, t) {
  const S = bedSec(x)
  const q = S.R.at(t * S.R.len)
  let z = q[0]
  const y = q[1]
  const nz = q[3]
  if (nz > 0.05 && t < 0.5) z += sideOff(x, y) * sstep(0.05, 0.75, nz)
  return [x, y, z]
}
export const bedT = (x, i) => { const S = bedSec(x); return S.R.cornerS[i] / S.R.len }
export function bedTofY(x, y) {
  const y0 = bedP(x, 0)[1]
  if (y <= y0) return (y - y0) / LREF
  return solve((t) => bedP(x, t)[1], 0, bedT(x, 2), y, true)
}
export function bedSide(x, y) { return bedP(x, bedTofY(x, y)) }

/** Lateral genérica (cabine ou caçamba) para decalques e peças aplicadas. */
export function sidePt(x, y) { return x < (XCB + XBF) / 2 ? bedSide(x, y) : cabSide(x, y) }
export function sideNormal(x, y) {
  const e = 0.003
  const a = sidePt(x + e, y), b = sidePt(x - e, y), c = sidePt(x, y + e), d = sidePt(x, y - e)
  const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const l = Math.hypot(...n)
  return [n[0] / l, n[1] / l, n[2] / l]
}
