// Máscara frontal do Creta: painel preto com barra de LED (DRL) de lado a lado, grade "parametric jewel",
// faróis principais baixos nos cantos do para-choque, entrada de ar e protetor prateado.
import * as THREE from 'three'
import { patch, roundedPoly, offsetPoly, polyDist, curve, lerp, sstep } from '../hilux/lib.mjs'
import * as S from './shape.mjs'

const { XCAP } = S
const Y0C = S.Y0(XCAP)
const T2 = S.cabT2(XCAP)
const zCorner = S.cabP(XCAP, T2)[2]
const yCorner = S.cabP(XCAP, T2)[1]
const wTab = [], tTab = []
for (let i = 0; i <= 160; i++) { const y = lerp(Y0C, yCorner, i / 160); wTab.push([y, S.cabP(XCAP, Math.max(0, S.cabTofY(XCAP, y)))[2]]) }
for (let i = 0; i <= 100; i++) { const z = lerp(0, zCorner, i / 100); tTab.push([z, S.cabP(XCAP, S.cabTofZ(XCAP, Math.max(z, 1e-6)))[1]]) }
const wOut = curve(wTab), yTopOut = curve(tTab)
export const HT = yTopOut(0)

const depth = curve([[0.27, 0.15], [0.33, 0.195], [0.42, 0.224], [0.55, 0.235], [0.72, 0.232], [0.85, 0.218], [0.95, 0.196], [1.03, 0.17]])
const E = (q) => (q <= -1 ? -1 : q < 0 ? -Math.sqrt(1 - (1 + q) * (1 + q)) : q >= 1 ? 1 : Math.sqrt(1 - (1 - q) * (1 - q)))

// ---------- contornos (z, y) ----------
const PT = HT - 0.058
const CLAD = S.cladY(XCAP)
const PANEL = roundedPoly([[-0.785, PT], [0.785, PT], [0.78, 0.8], [0.66, 0.73], [0.46, CLAD - 0.004], [-0.46, CLAD - 0.004], [-0.66, 0.73], [-0.78, 0.8]], 0.02, 0.01)
const DRL = roundedPoly([[-0.735, PT - 0.014], [0.735, PT - 0.014], [0.735, 0.835], [0.695, 0.835], [0.68, PT - 0.032], [-0.68, PT - 0.032], [-0.695, 0.835], [-0.735, 0.835]], 0.006, 0.008)
const GT = PT - 0.05
const GI = roundedPoly([[-0.635, GT], [0.635, GT], [0.62, 0.745], [0.435, 0.482], [-0.435, 0.482], [-0.62, 0.745]], 0.02, 0.008)
const LAMP = roundedPoly([[0.585, 0.5], [0.83, 0.535], [0.84, 0.775], [0.7, 0.745]], 0.026, 0.008)
const BEZEL = offsetPoly(LAMP, 0.014)
const LENS = [
  roundedPoly([[0.7, 0.685], [0.795, 0.697], [0.798, 0.75], [0.713, 0.737]], 0.012, 0.006),
  roundedPoly([[0.672, 0.62], [0.792, 0.635], [0.795, 0.685], [0.694, 0.672]], 0.012, 0.006),
  roundedPoly([[0.645, 0.556], [0.789, 0.574], [0.792, 0.623], [0.667, 0.607]], 0.012, 0.006),
]
const TURN = roundedPoly([[0.622, 0.524], [0.786, 0.546], [0.788, 0.562], [0.636, 0.542]], 0.006, 0.006)
const VAL = [[-0.1, 0.1], [1.2, 0.1], [1.2, CLAD], [-0.1, CLAD]]
const INTAKE = roundedPoly([[-0.5, 0.352], [0.5, 0.352], [0.56, 0.432], [-0.56, 0.432]], 0.012, 0.01)
const SKID = roundedPoly([[-0.52, 0.278], [0.52, 0.278], [0.45, 0.338], [-0.45, 0.338]], 0.012, 0.01)
const SIDEV = roundedPoly([[0.63, 0.36], [0.8, 0.37], [0.8, 0.425], [0.64, 0.43]], 0.015, 0.01) // nicho lateral

function baseX(z, y) {
  z = Math.abs(z)
  const rz = lerp(0.3, 0.26, sstep(0.7, 1.0, y))
  const u = (wOut(y) - z) / rz, v = (yTopOut(Math.min(z, zCorner)) - y) / 0.085, w = (y - Y0C) / 0.05
  const eu = E(u), ev = E(v), ew = E(w)
  const pr = (eu < 0 || ev < 0 || ew < 0) ? -Math.abs(eu * ev * ew) : eu * ev * ew
  return XCAP + depth(y) * pr * (1 - 0.1 * (z / 0.8) ** 2)
}
/** relevo "parametric jewel": losangos facetados */
function jewel(z, y) {
  const a = Math.abs(z) / 0.085 + y / 0.052, b = Math.abs(z) / 0.085 - y / 0.052
  const fa = Math.abs(a - Math.floor(a) - 0.5), fb = Math.abs(b - Math.floor(b) - 0.5)
  return 1 - 2 * Math.max(fa, fb)
}
export function faceX(z, y) {
  let x = baseX(z, y)
  const az = Math.abs(z)
  const dI = polyDist(GI, z, y)
  if (dI < 0) x += -0.024 * sstep(0, 0.014, -dI) + 0.016 * jewel(z, y) * sstep(0.004, 0.02, -dI)
  const dD = polyDist(DRL, z, y)
  if (dD < 0) x += 0.004 * sstep(0, 0.006, -dD)
  const dL = polyDist(LAMP, az, y)
  if (dL < 0) {
    x -= 0.016 * sstep(0, 0.012, -dL)
    for (const l of LENS) { const d = polyDist(l, az, y); if (d < 0) x += 0.01 * sstep(0, 0.014, -d) }
  }
  const dN = polyDist(INTAKE, z, y)
  if (dN < 0) x -= 0.022 * sstep(0, 0.016, -dN)
  const dS = polyDist(SKID, z, y)
  if (dS < 0) x += 0.008 * sstep(0, 0.012, -dS)
  const dV = polyDist(SIDEV, az, y)
  if (dV < 0) x -= 0.014 * sstep(0, 0.014, -dV)
  return x
}
export const PLATE_FRONT = [faceX(0, 0.55) + 0.013, 0.548]

export function buildFront(B) {
  const out = []
  for (let i = 0; i <= 120; i++) { const q = S.cabP(XCAP, i / 120); out.push([q[2], q[1]]) }
  out[out.length - 1][0] = 0
  out.push([0, Y0C])
  const p = patch({
    outer: out, h: 0.014, outerStep: 0.008, base: 'paint', flip: true,
    fine: [{ poly: [[-0.1, 0.47], [0.66, 0.47], [0.66, GT + 0.01], [-0.1, GT + 0.01]], h: 0.0075 }],
    regions: [
      { name: 'plastic', poly: VAL },
      { name: 'under', poly: INTAKE },
      { name: 'under', poly: SIDEV },
      { name: 'satin', poly: SKID },
      { name: 'gloss', poly: PANEL },
      { name: 'grille', poly: GI, step: 0.008 },
      { name: 'drl', poly: DRL },
      { name: 'gloss', poly: BEZEL },
      { name: 'lampDark', poly: LAMP },
      ...LENS.map((l) => ({ name: 'lens', poly: l })),
      { name: 'amber', poly: TURN },
    ],
    map: (u, v) => [u > 1e-4 && v > Y0C + 1e-4 && Math.abs(polyDist(out, u, v)) < 2e-5 ? XCAP : faceX(u, v), v, u],
    eps: 0.0012,
  })
  for (const r of ['paint', 'plastic', 'satin', 'gloss', 'grille', 'under', 'lampDark', 'drl', 'lens', 'amber']) p.emit(B, r, r, { mirror: true })
  p.wall(B, ['paint', 'plastic', 'satin'], 'under', () => [-0.25, 0, 0], { mirror: true, filter: (q) => q[1] < Y0C + 0.002 })

  // emblema Hyundai (elipse inclinada + "H" itálico) no alto da grade
  hyundaiLogo(B, baseX(0, GT - 0.055) - 0.004, GT - 0.055, 1, 1)
  // suporte da placa
  { const g = new THREE.BoxGeometry(0.02, 0.15, 0.44); g.translate(PLATE_FRONT[0] - 0.0105, PLATE_FRONT[1], 0); B.addGeo('plastic', g) }
}

/** Emblema Hyundai centrado em (x, y, 0); dir = +1 (frente) ou -1 (traseira). */
export function hyundaiLogo(B, x, y, dir, k = 1) {
  const rz = 0.075 * k, ry = 0.04 * k
  const basis = (sz, sy, sx) => new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, sz), new THREE.Vector3(0, sy, 0), new THREE.Vector3(sx, 0, 0))
  const ring = new THREE.TorusGeometry(1, 0.1, 8, 48)
  B.addGeo('chrome', ring, { matrix: basis(rz, ry, dir * ry).setPosition(x + dir * 0.002, y, 0) })
  const disc = new THREE.CylinderGeometry(1, 1, 1, 40)
  B.addGeo('gloss', disc, { matrix: new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, rz), new THREE.Vector3(dir * 0.012, 0, 0), new THREE.Vector3(0, ry, 0)).setPosition(x - dir * 0.006, y, 0) })
  // "H" inclinado: duas hastes + travessa
  const bar = (cz, cy, w, h, shear) => {
    const g = new THREE.BoxGeometry(0.008, h, w)
    const m = new THREE.Matrix4().set(1, 0, 0, x + dir * 0.002, 0, 1, 0, y + cy, 0, -shear * dir, 1, cz * dir, 0, 0, 0, 1)
    B.addGeo('chrome', g, { matrix: m })
  }
  bar(-0.026 * k, 0, 0.014 * k, 0.058 * k, 0.32)
  bar(0.026 * k, 0, 0.014 * k, 0.058 * k, 0.32)
  bar(0, 0, 0.05 * k, 0.012 * k, 0.32)
}
