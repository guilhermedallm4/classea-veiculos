// Traseira: tampa do porta-malas, lanternas em "bumerangue" ligadas por barra, para-choque, emblemas.
import fs from 'node:fs'
import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { patch, roundedPoly, offsetPoly, polyDist, curve, lerp, sstep } from '../hilux/lib.mjs'
import * as S from './shape.mjs'
import { hyundaiLogo } from './front.mjs'

const { XRC } = S
const E = (q) => (q <= -1 ? -1 : q < 0 ? -Math.sqrt(1 - (1 + q) * (1 + q)) : q >= 1 ? 1 : Math.sqrt(1 - (1 - q) * (1 - q)))
const font = new FontLoader().parse(JSON.parse(fs.readFileSync(new URL('../hilux/helvetiker_bold.typeface.json', import.meta.url))))

const Y0C = S.Y0(XRC)
const T2 = S.cabT2(XRC)
const zCorner = S.cabP(XRC, T2)[2]
const yCorner = S.cabP(XRC, T2)[1]
const wTab = [], tTab = []
for (let i = 0; i <= 160; i++) { const y = lerp(Y0C, yCorner, i / 160); wTab.push([y, S.cabP(XRC, Math.max(0, S.cabTofY(XRC, y)))[2]]) }
for (let i = 0; i <= 100; i++) { const z = lerp(0, zCorner, i / 100); tTab.push([z, S.cabP(XRC, S.cabTofZ(XRC, Math.max(z, 1e-6)))[1]]) }
const wOut = curve(wTab), yTopOut = curve(tTab)
export const HTR = yTopOut(0)

const depth = curve([[0.36, 0.06], [0.45, 0.096], [0.58, 0.111], [0.68, 0.108], [0.8, 0.096], [0.95, 0.088], [1.1, 0.08], [1.25, 0.075]])
const CLAD = S.cladY(XRC)
const TB = S.TAIL_B, TT = S.TAIL_T

// ---------- contornos (z, y) ----------
const LAMP = roundedPoly([[0.33, TT - 0.062], [0.33, TT], [1.0, TT], [1.0, TB], [0.75, TB], [0.64, TT - 0.075]], [0.012, 0.012, 0, 0, 0.02, 0.03], 0.008)
const RING_O = offsetPoly(LAMP, -0.011), RING_I = offsetPoly(LAMP, -0.03)
const REV = roundedPoly([[0.775, TB + 0.04], [0.835, TB + 0.04], [0.835, TB + 0.09], [0.758, TB + 0.09]], 0.008, 0.006)
const BAR = [[-0.335, TT - 0.056], [0.335, TT - 0.056], [0.335, TT - 0.006], [-0.335, TT - 0.006]]
const BARL = [[-0.34, TT - 0.037], [0.34, TT - 0.037], [0.34, TT - 0.025], [-0.34, TT - 0.025]]
const PLATE = roundedPoly([[-0.3, 0.695], [0.3, 0.695], [0.3, 0.875], [-0.3, 0.875]], 0.02, 0.01)
const GARN = roundedPoly([[-0.24, 0.857], [0.24, 0.857], [0.24, 0.88], [-0.24, 0.88]], 0.006, 0.01)
const VAL = [[-0.1, 0.1], [1.2, 0.1], [1.2, CLAD], [-0.1, CLAD]]
const SKID = roundedPoly([[-0.5, 0.372], [0.5, 0.372], [0.43, 0.45], [-0.43, 0.45]], 0.012, 0.01)
const REFL = roundedPoly([[0.47, CLAD + 0.03], [0.76, CLAD + 0.03], [0.76, CLAD + 0.066], [0.47, CLAD + 0.066]], 0.008, 0.008)

function baseX(z, y) {
  z = Math.abs(z)
  const u = (wOut(y) - z) / 0.27, v = (yTopOut(Math.min(z, zCorner)) - y) / 0.09, w = (y - Y0C) / 0.05
  const eu = E(u), ev = E(v), ew = E(w)
  const pr = (eu < 0 || ev < 0 || ew < 0) ? -Math.abs(eu * ev * ew) : eu * ev * ew
  return XRC - depth(y) * pr * (1 - 0.1 * (z / 0.8) ** 2)
}
export function rearX(z, y) {
  let x = baseX(z, y)
  const az = Math.abs(z)
  const dP = polyDist(PLATE, z, y)
  if (dP < 0) x += 0.014 * sstep(0, 0.02, -dP)
  const dS = polyDist(SKID, z, y)
  if (dS < 0) x -= 0.008 * sstep(0, 0.012, -dS)
  const dL = polyDist(LAMP, az, y)
  if (dL < 0) x -= 0.004 * sstep(0, 0.008, -dL)
  // degrau do para-choque abaixo da tampa
  x -= 0.012 * (1 - sstep(0.655, 0.685, y)) * sstep(CLAD - 0.02, CLAD + 0.02, y)
  return x
}
export const PLATE_REAR = [rearX(0, 0.785) - 0.002, 0.785]

export function buildRear(B) {
  const out = []
  for (let i = 0; i <= 120; i++) { const q = S.cabP(XRC, i / 120); out.push([q[2], q[1]]) }
  out[out.length - 1][0] = 0
  out.push([0, Y0C])
  const p = patch({
    outer: out, h: 0.016, outerStep: 0.008, base: 'paint',
    regions: [
      { name: 'plastic', poly: VAL },
      { name: 'satin', poly: SKID },
      { name: 'tailRed', poly: REFL },
      { name: 'plastic', poly: GARN },
      { name: 'gloss', poly: BAR },
      { name: 'tailRed', poly: BARL },
      { name: 'tailDark', poly: LAMP },
      { name: 'tailRed', poly: RING_O },
      { name: 'tailDark', poly: RING_I },
      { name: 'tailClear', poly: REV },
    ],
    map: (u, v) => [u > 1e-4 && v > Y0C + 1e-4 && Math.abs(polyDist(out, u, v)) < 2e-5 ? XRC : rearX(u, v), v, u],
    eps: 0.0015,
  })
  for (const r of ['paint', 'plastic', 'satin', 'gloss', 'tailRed', 'tailDark', 'tailClear']) p.emit(B, r, r, { mirror: true })
  p.wall(B, ['paint', 'plastic', 'satin'], 'under', () => [0.25, 0, 0], { mirror: true, filter: (q) => q[1] < Y0C + 0.002, outside: false })

  // vãos da tampa do porta-malas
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
  const TGZ = 0.7, TGY = 0.672
  const hz = []
  for (let z = 0; z <= TGZ + 1e-6; z += 0.02) hz.push([z, TGY])
  line(hz)
  const v = []
  for (let y = TGY; y <= TB + 0.012; y += 0.02) v.push([lerp(TGZ, 0.735, (y - TGY) / (TB - TGY)), y])
  line(v)

  // ---------- emblemas ----------
  hyundaiLogo(B, rearX(0, 0.935) - 0.003, 0.935, -1, 0.95)
  const text = (str, size, zc, y0, sp = 0) => {
    // letras espaçadas individualmente
    let z = 0
    const parts = []
    for (const ch of str) {
      const g = new TextGeometry(ch, { font, size, depth: 0.005, curveSegments: 4, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0008, bevelSegments: 1 })
      g.computeBoundingBox()
      const w = g.boundingBox.max.x - g.boundingBox.min.x
      parts.push([g, z - g.boundingBox.min.x]); z += w + sp
    }
    const total = z - sp
    for (const [g, off] of parts) {
      const zz = zc - total / 2 + off
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)).setPosition(rearX(zz + size * 0.4, y0 + size / 2), y0, zz)
      B.addGeo('chrome', g, { matrix: m })
    }
  }
  text('CRETA', 0.04, -0.5, 0.73, 0.012)
  text('ULTIMATE', 0.022, 0.52, 0.735, 0.004)
}
