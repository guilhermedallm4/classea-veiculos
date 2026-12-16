// Máscara frontal: grade sem moldura, faróis, "dentes de sabre" em LED, para-choque — campo de altura x = f(z, y).
import fs from 'node:fs'
import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { patch, roundedPoly, offsetPoly, ellipsePoly, polyDist, pointInPoly, curve, lerp, sstep } from '../hilux/lib.mjs'
import * as S from './shape.mjs'

const font = new FontLoader().parse(JSON.parse(fs.readFileSync(new URL('../hilux/helvetiker_bold.typeface.json', import.meta.url))))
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

const depth = curve([[0.2, 0.2], [0.25, 0.262], [0.32, 0.29], [0.42, 0.2975], [0.55, 0.2975], [0.64, 0.288], [0.7, 0.27], [0.76, 0.255], [0.82, 0.235], [0.95, 0.21]])
const E = (q) => (q <= -1 ? -1 : q < 0 ? -Math.sqrt(1 - (1 + q) * (1 + q)) : q >= 1 ? 1 : Math.sqrt(1 - (1 - q) * (1 - q)))

// ---------- contornos (z, y) ----------
const LT = S.LAMP_T, LB = S.LAMP_B
const GT = 0.69, GB = 0.255
const GO = roundedPoly([[-0.4, GT], [0.4, GT], [0.438, 0.6], [0.335, 0.3], [0.27, GB], [-0.27, GB], [-0.335, 0.3], [-0.438, 0.6]], [0.015, 0.015, 0.03, 0.03, 0.02, 0.02, 0.03, 0.03], 0.01)
const LAMP = roundedPoly([[0.385, GT + 0.008], [0.5, LT - 0.04], [0.64, LT - 0.008], [1.0, LT], [1.0, LB], [0.72, LB - 0.012], [0.52, GT - 0.014]], [0.006, 0.06, 0.2, 0, 0, 0.12, 0.05], 0.008)
// três garras em LED dentro do farol
const CLAWS = [0, 1, 2].map((k) => { const z = 0.588 + k * 0.052, yb = LB + 0.017 - k * 0.003, yt = LT - 0.023 + k * 0.003; return roundedPoly([[z, yb], [z + 0.017, yb], [z + 0.04, yt], [z + 0.023, yt]], 0.003, 0.006) })
const PROJ = [ellipsePoly(0.515, GT + 0.027, 0.026, 0.026, 24)]
// dente de sabre: desce do farol até o para-choque, inclinando para dentro
const FANG = roundedPoly([[0.668, LB - 0.012], [0.712, LB - 0.014], [0.7, 0.5], [0.658, 0.385], [0.602, 0.3], [0.594, 0.306], [0.636, 0.395], [0.664, 0.5]], [0.004, 0.004, 0.2, 0.2, 0.002, 0.002, 0.2, 0.2], 0.008)
const BLADE = offsetPoly(FANG, 0.009)
const SCOOP = roundedPoly([[0.36, 0.262], [0.6, 0.262], [0.575, 0.298], [0.38, 0.305]], 0.012, 0.01)
const VAL = [[-0.1, 0.1], [1.2, 0.1], [1.2, 0.226], [-0.1, 0.226]]

function baseX(z, y) {
  z = Math.abs(z)
  const rz = lerp(0.3, 0.36, sstep(0.55, 0.75, y))
  const u = (wOut(y) - z) / rz, v = (yTopOut(Math.min(z, zCorner)) - y) / 0.06, w = (y - Y0C) / 0.05
  const eu = E(u), ev = E(v), ew = E(w)
  const pr = (eu < 0 || ev < 0 || ew < 0) ? -Math.abs(eu * ev * ew) : eu * ev * ew
  return XCAP + depth(y) * pr * (1 - 0.13 * (z / 0.8) ** 2)
}
export function faceX(z, y) {
  let x = baseX(z, y)
  const az = Math.abs(z)
  const dG = polyDist(GO, z, y)
  if (dG < 0) x -= 0.01 * sstep(0, 0.03, -dG)
  const dS = polyDist(SCOOP, az, y)
  if (dS < 0) x -= 0.022 * sstep(0, 0.02, -dS)
  const dB = polyDist(BLADE, az, y)
  if (dB < 0) x -= 0.004 * sstep(0, 0.008, -dB)
  // vinco horizontal do para-choque
  x += 0.005 * (1 - sstep(0, 0.02, Math.abs(y - 0.245))) * sstep(0.3, 0.4, az)
  return x
}

/** Emblema em escudo com a cabeça do leão (simplificada). dir = +1 frente, -1 traseira. */
export function shieldEmblem(B, x, y, w, dir = 1) {
  const mk = (pts, depth, mat, s = 1, bevel = 0.0012) => {
    const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a * w * s, b * w * s)))
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 6 })
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -dir), new THREE.Vector3(0, 1, 0), new THREE.Vector3(dir, 0, 0)).setPosition(x, y, 0)
    B.addGeo(mat, g, { matrix: m, crease: 0.6 })
  }
  const shield = [[-0.5, 0.6], [0.5, 0.6], [0.5, 0.0], [0.42, -0.26], [0.25, -0.47], [0, -0.62], [-0.25, -0.47], [-0.42, -0.26], [-0.5, 0.0]]
  mk(shield, 0.006, 'chrome')
  mk(shield, 0.008, 'gloss', 0.88, 0)
  const lion = [[-0.3, 0.14], [-0.24, 0.3], [-0.08, 0.42], [0.1, 0.44], [0.16, 0.34], [0.3, 0.36], [0.24, 0.22], [0.36, 0.14], [0.26, 0.04], [0.36, -0.1], [0.22, -0.14], [0.26, -0.32], [0.08, -0.28], [0.0, -0.42], [-0.08, -0.22], [-0.2, -0.2], [-0.1, -0.08], [-0.02, 0.0], [-0.14, 0.02], [-0.26, -0.04], [-0.22, 0.06], [-0.34, 0.06]]
  mk(lion, 0.0105, 'chrome', 0.92, 0.0008)
}

export function buildFront(B, root, anchors) {
  const out = []
  for (let i = 0; i <= 120; i++) { const q = S.cabP(XCAP, i / 120); out.push([q[2], q[1]]) }
  out[out.length - 1][0] = 0
  out.push([0, Y0C])
  const p = patch({
    outer: out, h: 0.012, outerStep: 0.008, base: 'paint', flip: true,
    fine: [{ poly: [[0.36, 0.62], [1, 0.62], [1, 0.8], [0.36, 0.8]], h: 0.007 }, { poly: [[0.57, 0.28], [0.74, 0.28], [0.74, 0.62], [0.57, 0.62]], h: 0.007 }],
    regions: [
      { name: 'plastic', poly: VAL },
      { name: 'plastic', poly: SCOOP },
      { name: 'grille', poly: GO },
      { name: 'gloss', poly: BLADE },
      { name: 'drl', poly: FANG },
      { name: 'lampDark', poly: LAMP },
      ...CLAWS.map((poly) => ({ name: 'drl', poly })),
      { name: 'lens', poly: PROJ[0] },
    ],
    map: (u, v) => [u > 1e-4 && v > Y0C + 1e-4 && Math.abs(polyDist(out, u, v)) < 2e-5 ? XCAP : faceX(u, v), v, u],
    eps: 0.0015,
  })
  for (const r of ['paint', 'plastic', 'under', 'gloss', 'lampDark', 'drl', 'lens']) p.emit(B, r, r, { mirror: true })
  p.emit(B, 'grille', 'gloss', { mirror: true })
  p.wall(B, ['paint', 'plastic', 'under'], 'under', () => [-0.25, 0, 0], { mirror: true, filter: (q) => q[1] < Y0C + 0.002 })

  // ---------- placa ----------
  const PY = 0.4, PX = faceX(0, PY) + 0.01
  anchors.plate_front = [PX, PY]
  { const g = new THREE.BoxGeometry(0.03, 0.15, 0.43); g.translate(PX - 0.015, PY, 0); B.addGeo('plastic', g) }

  // ---------- padrão da grade: fileiras de pequenos traços cromados ----------
  const EY = 0.59, EW = 0.1
  {
    const rows = 17
    for (let k = 0; k < rows; k++) {
      const y = lerp(GB + 0.028, GT - 0.022, k / (rows - 1))
      const dz = 0.04
      for (let z = (k % 2 ? dz / 2 : 0); z < 0.45; z += dz) {
        if (polyDist(GO, z, y) > -0.018) continue
        if (Math.abs(y - PY) < 0.09 && z < 0.235) continue
        if (Math.abs(y - EY) < EW * 0.72 && z < EW * 0.62) continue
        const len = lerp(0.024, 0.012, sstep(0.05, 0.42, z))
        for (const zz of z === 0 ? [0] : [z, -z]) {
          const g = new THREE.BoxGeometry(0.006, 0.006, len)
          const a = Math.atan2(faceX(zz + 0.01, y) - faceX(zz - 0.01, y), 0.02)
          g.rotateY(a)
          g.translate(faceX(zz, y) + 0.001, y, zz)
          B.addGeo('chrome', g)
        }
      }
    }
  }
  // emblema
  shieldEmblem(B, faceX(0, EY) - 0.002, EY, EW, 1)
  // "208" no nariz do capô
  {
    const g = new TextGeometry('208', { font, size: 0.03, depth: 0.004, curveSegments: 3, bevelEnabled: false })
    g.computeBoundingBox()
    const w = g.boundingBox.max.x - g.boundingBox.min.x
    const y = GT + 0.034
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(Math.max(faceX(0, y), faceX(0, y + 0.03)) - 0.0015, y, w / 2)
    B.addGeo('chrome', g, { matrix: m })
  }
  void offsetPoly; void pointInPoly
}
