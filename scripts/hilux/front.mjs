// Máscara frontal: grade, faróis, para-choque — campo de altura x = f(z, y) sobre o contorno do loft.
import * as THREE from 'three'
import { patch, roundedPoly, offsetPoly, ellipsePoly, polyDist, pointInPoly, curve, lerp, sstep, sweep, rrect } from './lib.mjs'
import * as S from './shape.mjs'

const { XCAP } = S
const Y0C = S.Y0(XCAP)
// contorno do loft em x = XCAP
const T2 = S.cabT2(XCAP)
const zCorner = S.cabP(XCAP, T2)[2]
const yCorner = S.cabP(XCAP, T2)[1]
const wTab = [], tTab = []
for (let i = 0; i <= 160; i++) { const y = lerp(Y0C, yCorner, i / 160); wTab.push([y, S.cabP(XCAP, Math.max(0, S.cabTofY(XCAP, y)))[2]]) }
for (let i = 0; i <= 100; i++) { const z = lerp(0, zCorner, i / 100); tTab.push([z, S.cabP(XCAP, S.cabTofZ(XCAP, Math.max(z, 1e-6)))[1]]) }
const wOut = curve(wTab), yTopOut = curve(tTab)
export const HT = yTopOut(0)

const depth = curve([[0.42, 0.19], [0.47, 0.238], [0.53, 0.256], [0.62, 0.258], [0.7, 0.25], [0.8, 0.236], [0.92, 0.224], [1.02, 0.212], [1.1, 0.2], [1.2, 0.19]])
const E = (q) => (q <= -1 ? -1 : q < 0 ? -Math.sqrt(1 - (1 + q) * (1 + q)) : q >= 1 ? 1 : Math.sqrt(1 - (1 - q) * (1 - q)))

// ---------- contornos (z, y) ----------
const GT = HT - 0.07, GB = 0.512
const GO = roundedPoly([[-0.425, GT], [0.425, GT], [0.585, 0.7], [0.5, GB], [-0.5, GB], [-0.585, 0.7]], 0.03, 0.01)
const GI = offsetPoly(GO, -0.034)
const LT = S.LAMP_T, LB = S.LAMP_B
const LAMP = roundedPoly([[0.452, LT - 0.006], [1.0, LT], [1.0, LB], [0.62, LB - 0.024], [0.508, LB - 0.027]], [0.012, 0, 0, 0.05, 0.012], 0.008)
const DRL = roundedPoly([[0.538, LB - 0.008], [0.86, LB + 0.014], [0.86, LB + 0.027], [0.553, LB + 0.008], [0.502, LT - 0.022], [0.488, LT - 0.026]], 0.004, 0.006)
const PROJ = [ellipsePoly(0.61, (LT + LB) / 2 + 0.012, 0.025, 0.025, 24), ellipsePoly(0.68, (LT + LB) / 2 + 0.014, 0.022, 0.022, 24)]
const FOG = roundedPoly([[0.655, 0.515], [0.85, 0.54], [0.85, 0.74], [0.73, 0.82], [0.64, 0.72]], 0.028, 0.01)
const FOGL = ellipsePoly(0.75, 0.615, 0.042, 0.042, 28)
const VAL = [[-0.1, 0.3], [1.2, 0.3], [1.2, 0.497], [-0.1, 0.497]]
const SKID = roundedPoly([[-0.44, 0.4], [0.44, 0.4], [0.37, 0.49], [-0.37, 0.49]], 0.012, 0.01)

function baseX(z, y) {
  z = Math.abs(z)
  const rz = lerp(0.2, 0.34, sstep(0.66, 1.0, y))
  const u = (wOut(y) - z) / rz, v = (yTopOut(Math.min(z, zCorner)) - y) / 0.055, w = (y - Y0C) / 0.05
  const eu = E(u), ev = E(v), ew = E(w)
  const pr = (eu < 0 || ev < 0 || ew < 0) ? -Math.abs(eu * ev * ew) : eu * ev * ew
  return XCAP + depth(y) * pr * (1 - 0.07 * (z / 0.8) ** 2)
}
export function faceX(z, y) {
  let x = baseX(z, y)
  const az = Math.abs(z)
  const dI = polyDist(GI, z, y)
  if (dI < 0) x -= 0.05 * sstep(0, 0.02, -dI)
  else { const dO = polyDist(GO, z, y); if (dO < 0) x += 0.007 * Math.sin((Math.PI * dI) / (dI - dO)) }
  const dF = polyDist(FOG, az, y)
  if (dF < 0) x -= 0.028 * sstep(0, 0.022, -dF)
  const dL = polyDist(FOGL, az, y)
  if (dL < 0) x += 0.012 * sstep(0, 0.02, -dL)
  const dS = polyDist(SKID, z, y)
  if (dS < 0) x += 0.008 * sstep(0, 0.012, -dS)
  return x
}

export function buildFront(B) {
  const out = []
  for (let i = 0; i <= 120; i++) { const q = S.cabP(XCAP, i / 120); out.push([q[2], q[1]]) }
  out[out.length - 1][0] = 0
  out.push([0, Y0C])
  const p = patch({
    outer: out, h: 0.014, outerStep: 0.008, base: 'paint', flip: true,
    fine: [{ poly: [[-0.1, HT - 0.11], [1, HT - 0.11], [1, HT + 0.1], [-0.1, HT + 0.1]], h: 0.008 }],
    regions: [
      { name: 'plastic', poly: VAL },
      { name: 'satin', poly: SKID },
      { name: 'chrome', poly: GO },
      { name: 'under', poly: GI },
      { name: 'lampDark', poly: LAMP },
      { name: 'drl', poly: DRL },
      { name: 'lens', poly: PROJ[0] }, { name: 'lens', poly: PROJ[1] },
      { name: 'plastic', poly: FOG },
      { name: 'lens', poly: FOGL },
    ],
    map: (u, v) => [u > 1e-4 && v > Y0C + 1e-4 && Math.abs(polyDist(out, u, v)) < 2e-5 ? XCAP : faceX(u, v), v, u],
    eps: 0.0015,
  })
  for (const r of ['paint', 'plastic', 'satin', 'chrome', 'under', 'lampDark', 'drl', 'lens']) p.emit(B, r, r, { mirror: true })
  p.wall(B, ['paint', 'plastic', 'satin'], 'under', () => [-0.25, 0, 0], { mirror: true, filter: (q) => q[1] < Y0C + 0.002 })

  // barras horizontais da grade
  const yA = GB + 0.034, yB = GT - 0.034
  const NB = 6
  for (let k = 0; k < NB; k++) {
    const y = lerp(yA, yB, (k + 0.5) / NB)
    let zb = 0
    while (pointInPoly(GI, zb + 0.005, y)) zb += 0.005
    zb -= 0.004
    const path = []
    const n = Math.ceil((2 * zb) / 0.03)
    for (let i = 0; i <= n; i++) { const z = lerp(-zb, zb, i / n); path.push([baseX(z, y) - 0.03, y, z]) }
    B.addGeo('gloss', sweep(path, rrect(0.036, 0.034, 0.008, 2), { up: [0, 1, 0], crease: 0.7 }))
  }
  // emblema Toyota (três elipses)
  const ey = yB - 0.19, ex = baseX(0, ey) - 0.006
  const ring = (rz, ry, tube, dy = 0, dx = 0) => {
    const g = new THREE.TorusGeometry(1, tube / Math.min(rz, ry), 8, 48)
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, rz), new THREE.Vector3(0, ry, 0), new THREE.Vector3(-Math.min(rz, ry), 0, 0)).setPosition(ex + dx, ey + dy, 0)
    B.addGeo('chrome', g, { matrix: m })
  }
  ring(0.088, 0.058, 0.0085)
  ring(0.058, 0.021, 0.006, 0.026, 0.002)
  ring(0.026, 0.05, 0.006, 0.0, 0.004)
  { // fundo do emblema
    const g = new THREE.CylinderGeometry(1, 1, 1, 40)
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 0.09), new THREE.Vector3(0.02, 0, 0), new THREE.Vector3(0, 0.06, 0)).setPosition(ex - 0.012, ey, 0)
    B.addGeo('gloss', g, { matrix: m })
  }
  // suporte da placa
  { const g = new THREE.BoxGeometry(0.02, 0.15, 0.43); g.translate(S.XF - 0.01, 0.562, 0); B.addGeo('plastic', g) }
}
