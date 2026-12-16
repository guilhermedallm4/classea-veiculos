// Traseira: tampa, faixa preta brilhante com lanternas de três garras, para-choque, emblemas.
import fs from 'node:fs'
import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { patch, roundedPoly, polyDist, curve, lerp, clamp, sstep } from '../hilux/lib.mjs'
import * as S from './shape.mjs'

const { XRC, STRIP_T, STRIP_B } = S
const E = (q) => (q <= -1 ? -1 : q < 0 ? -Math.sqrt(1 - (1 + q) * (1 + q)) : q >= 1 ? 1 : Math.sqrt(1 - (1 - q) * (1 - q)))
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h) }
const font = new FontLoader().parse(JSON.parse(fs.readFileSync(new URL('../hilux/helvetiker_bold.typeface.json', import.meta.url))))

const Y0R = S.Y0(XRC)
const T2 = S.cabT2(XRC)
const zCorner = S.cabP(XRC, T2)[2]
const yCorner = S.cabP(XRC, T2)[1]
const wTab = [], tTab = []
for (let i = 0; i <= 160; i++) { const y = lerp(Y0R, yCorner, i / 160); wTab.push([y, S.cabP(XRC, Math.max(0, S.cabTofY(XRC, y)))[2]]) }
for (let i = 0; i <= 100; i++) { const z = lerp(0, zCorner, i / 100); tTab.push([z, S.cabP(XRC, S.cabTofZ(XRC, Math.max(z, 1e-6)))[1]]) }
const wOut = curve(wTab), yTopOut = curve(tTab)
export const HTR = yTopOut(0)
// inclinação do vidro traseiro na junção (dx/dy)
const SL = (() => { const a = S.yTop(XRC + 0.02), b = S.yTop(XRC + 0.06); return 0.04 / (b - a) })()

const depth = curve([[0.275, 0.17], [0.32, 0.225], [0.38, 0.2475], [0.5, 0.2475], [0.58, 0.24], [0.68, 0.212], [0.8, 0.192], [STRIP_B, 0.176], [STRIP_T, 0.128], [1.05, 0.128]])

const INSERT = roundedPoly([[-0.46, 0.535], [0.46, 0.535], [0.6, 0.41], [0.63, 0.248], [-0.63, 0.248], [-0.6, 0.41]], [0.03, 0.03, 0.05, 0, 0, 0.05], 0.01)
const PLATE = roundedPoly([[-0.28, 0.345], [0.28, 0.345], [0.28, 0.515], [-0.28, 0.515]], 0.02, 0.01)
const PY = 0.43
const STRIP = [[-0.1, STRIP_B], [1.2, STRIP_B], [1.2, STRIP_T], [-0.1, STRIP_T]]
const LAMP = roundedPoly([[0.4, STRIP_B + 0.01], [1.2, STRIP_B + 0.01], [1.2, STRIP_T - 0.01], [0.45, STRIP_T - 0.01]], [0.012, 0, 0, 0.012], 0.008)
const CLAWS = [0, 1, 2].map((k) => { const z = 0.455 + k * 0.105; return roundedPoly([[z, STRIP_B + 0.02], [z + 0.034, STRIP_B + 0.02], [z + 0.07, STRIP_T - 0.02], [z + 0.036, STRIP_T - 0.02]], 0.004, 0.007) })
const REFL = roundedPoly([[0.4, 0.262], [0.57, 0.262], [0.57, 0.284], [0.4, 0.284]], 0.006, 0.008)

function baseD(z, y) {
  const az = Math.abs(z)
  const top = yTopOut(Math.min(az, zCorner))
  const lin = SL * (top - y)
  const d = lin <= 0 ? lin : smin(depth(y), lin, 0.035)
  const rz = 0.24
  const u = (wOut(y) - az) / rz, w = (y - Y0R) / 0.05
  const eu = E(u), ew = E(w)
  const pr = (eu < 0 || ew < 0) ? -Math.abs(eu * ew) : eu * ew
  return d * pr * (1 - 0.1 * (az / 0.8) ** 2)
}
const DPLATE = baseD(0, 0.5) - 0.014
export function rearX(z, y) {
  let d = baseD(z, y)
  const az = Math.abs(z)
  if (y > STRIP_B - 0.02 && y < STRIP_T + 0.02) d -= 0.005 * sstep(STRIP_B - 0.006, STRIP_B + 0.004, y) * (1 - sstep(STRIP_T - 0.004, STRIP_T + 0.006, y))
  for (const c of CLAWS) { const dc = polyDist(c, az, y); if (dc < 0) d += 0.007 * sstep(0, 0.006, -dc) }
  const di = polyDist(INSERT, z, y)
  if (di < 0) d -= 0.012 * sstep(0, 0.015, -di)
  const dp = polyDist(PLATE, z, y)
  if (dp < 0) d = lerp(d, DPLATE, sstep(0, 0.02, -dp))
  // tampa levemente côncava abaixo da faixa
  d -= 0.006 * sstep(0.62, 0.7, y) * (1 - sstep(STRIP_B - 0.06, STRIP_B - 0.005, y)) * (1 - sstep(0.5, 0.68, az))
  return XRC - d
}

export function buildRear(B, root, anchors) {
  const out = []
  for (let i = 0; i <= 120; i++) { const q = S.cabP(XRC, i / 120); out.push([q[2], q[1]]) }
  out[out.length - 1][0] = 0
  out.push([0, Y0R])
  const p = patch({
    outer: out, h: 0.015, outerStep: 0.008, base: 'paint',
    fine: [{ poly: [[0.38, STRIP_B - 0.01], [1, STRIP_B - 0.01], [1, STRIP_T + 0.01], [0.38, STRIP_T + 0.01]], h: 0.007 }],
    regions: [
      { name: 'plastic', poly: [[-0.1, 0.1], [1.2, 0.1], [1.2, 0.3], [-0.1, 0.3]] },
      { name: 'plastic', poly: INSERT },
      { name: 'tailDark', poly: REFL },
      { name: 'gloss', poly: STRIP },
      { name: 'tailDark', poly: LAMP },
      ...CLAWS.map((poly) => ({ name: 'tailRed', poly })),
    ],
    map: (u, v) => [u > 1e-4 && v > Y0R + 1e-4 && Math.abs(polyDist(out, u, v)) < 2e-5 ? XRC : rearX(u, v), v, u],
    eps: 0.0015,
  })
  for (const r of ['paint', 'plastic', 'gloss', 'tailDark', 'tailRed']) p.emit(B, r, r, { mirror: true })
  p.wall(B, ['paint', 'plastic'], 'under', () => [0.25, 0, 0], { mirror: true, filter: (q) => q[1] < Y0R + 0.002, outside: false })
  anchors.plate_rear = [XRC - DPLATE - 0.002, PY]

  // frisos (vãos) da tampa e do para-choque
  const line = (pts) => {
    const P = [], N = [], I = []
    const w = 0.003
    for (let i = 0; i < pts.length; i++) {
      const [z, y] = pts[i]
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]
      let tz = b[0] - a[0], ty = b[1] - a[1]
      const l = Math.hypot(tz, ty); tz /= l; ty /= l
      const x = rearX(z, y) - 0.0015
      P.push(x, y + tz * w, z - ty * w, x, y - tz * w, z + ty * w)
      N.push(-1, 0, 0, -1, 0, 0)
      if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1) }
    }
    B.addRaw('seam', P, N, I, true)
  }
  {
    const c = roundedPoly([[-0.1, 0.578], [0.6, 0.578], [0.7, 0.7], [0.715, STRIP_B - 0.002], [-0.1, STRIP_B - 0.002]], [0, 0.05, 0.08, 0, 0], 0.015)
    const pts = c.filter(([z, y]) => z >= 0 && y < STRIP_B - 0.004)
    pts.sort((a, b) => Math.atan2(a[1] - 0.75, a[0]) - Math.atan2(b[1] - 0.75, b[0]))
    line(pts)
    // continuação do vão acima da faixa (lateral do vidro)
    const up = []
    for (let y = STRIP_T + 0.004; y < yTopOut(0.7) - 0.004; y += 0.012) up.push([0.7, y])
    if (up.length > 1) line(up)
  }
  // ---------- emblemas ----------
  const text = (str, size, z0, y0, mat = 'chrome', depth = 0.005) => {
    const g = new TextGeometry(str, { font, size, depth, curveSegments: 3, bevelEnabled: false })
    g.computeBoundingBox()
    const w = g.boundingBox.max.x - g.boundingBox.min.x
    const x = rearX(z0, y0 + size / 2) + 0.001
    const tilt = Math.atan2(rearX(z0, y0 + size) - rearX(z0, y0), size)
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(tilt), Math.cos(tilt), 0), new THREE.Vector3(-Math.cos(tilt), Math.sin(tilt), 0)).setPosition(x - Math.sin(tilt) * size / 2, y0, z0 - w / 2)
    B.addGeo(mat, g, { matrix: m })
  }
  // letras espaçadas "PEUGEOT" na faixa
  { const str = 'PEUGEOT', sp = 0.052; for (let i = 0; i < str.length; i++) text(str[i], 0.03, (i - (str.length - 1) / 2) * sp, (STRIP_T + STRIP_B) / 2 - 0.015, 'satin', 0.004) }
  text('208', 0.04, -0.44, 0.615)
  text('GRIFFE', 0.022, 0.46, 0.79)
  // limpador traseiro
  {
    const g = new THREE.CylinderGeometry(0.02, 0.022, 0.02, 14); g.rotateZ(Math.PI / 2 - 0.75); const pv = S.cabTopPt(-1.745, 1e-4); g.translate(pv[0], pv[1] + 0.008, 0); B.addGeo('plastic', g)
    const arm = new THREE.BoxGeometry(0.012, 0.01, 0.3); const pa = S.cabTopPt(-1.735, 0.15); arm.rotateX(0.06); arm.translate(pa[0], pa[1] + 0.014, 0.15); B.addGeo('plastic', arm)
  }
}
