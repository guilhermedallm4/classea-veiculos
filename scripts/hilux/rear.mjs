// Traseira: tampa da caçamba, lanternas, para-choque cromado com degrau, emblemas.
import fs from 'node:fs'
import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { patch, roundedPoly, polyDist, sstep, band } from './lib.mjs'
import * as S from './shape.mjs'

const { XBR, XBF, RAIL, BEDFLOOR, BED_IN } = S
const E = (q) => (q <= -1 ? -1 : q < 0 ? -Math.sqrt(1 - (1 + q) * (1 + q)) : q >= 1 ? 1 : Math.sqrt(1 - (1 - q) * (1 - q)))
const font = new FontLoader().parse(JSON.parse(fs.readFileSync(new URL('./helvetiker_bold.typeface.json', import.meta.url))))
const TG_Z = 0.712, TG_Y = 0.8 // limites da tampa

const HANDLE = roundedPoly([[-0.105, 1.125], [0.105, 1.125], [0.105, 1.185], [-0.105, 1.185]], 0.02, 0.008)
export function rearX(z, y) {
  const az = Math.abs(z)
  const inTg = (1 - sstep(TG_Z - 0.05, TG_Z - 0.012, az)) * sstep(TG_Y + 0.01, TG_Y + 0.05, y)
  let d = 0.02 * sstep(1.2, 1.245, y) * inTg // aba superior
  d += 0.009 * band(0.9, 1.14, 0.03, y) * (1 - sstep(0.56, 0.62, az)) // painel central
  const dh = polyDist(HANDLE, z, y)
  if (dh < 0) d -= 0.022 * sstep(0, 0.015, -dh)
  return XBR - d
}

export function buildRear(B) {
  // ---------- face traseira ----------
  {
    const out = []
    const tEnd = S.bedT(XBR, 2)
    for (let i = 0; i <= 60; i++) { const q = S.bedP(XBR, (i / 60) * tEnd); out.push([q[2], q[1]]) }
    const yTop = out[out.length - 1][1]
    out.push([0, yTop], [0, out[0][1]])
    const lamp = roundedPoly([[0.73, 0.925], [1.0, 0.925], [1.0, 1.288], [0.73, 1.288]], [0.02, 0, 0, 0.02], 0.008)
    const p = patch({
      outer: out, h: 0.022, outerStep: 0.01, base: 'paint',
      regions: [
        { name: 'tailRed', poly: lamp },
        { name: 'tailClear', poly: roundedPoly([[0.752, 0.955], [0.862, 0.955], [0.862, 1.035], [0.752, 1.035]], 0.012, 0.008) },
        { name: 'tailDark', poly: roundedPoly([[0.752, 1.05], [0.862, 1.05], [0.862, 1.068], [0.752, 1.068]], 0.004, 0.008) },
        { name: 'plastic', poly: HANDLE },
      ],
      fine: [{ poly: [[-0.2, 1.1], [0.2, 1.1], [0.2, 1.21], [-0.2, 1.21]], h: 0.01 }],
      map: (u, v) => [rearX(u, v), v, u],
    })
    for (const r of ['paint', 'tailRed', 'tailClear', 'tailDark', 'plastic']) p.emit(B, r, r, { mirror: true })
    // frisos (vãos) da tampa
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
      B.addRaw('under', P, N, I, true)
      // dupla face (ordem dos triângulos depende do sentido do traço)
      const I2 = []
      for (let i = 0; i < I.length; i += 3) I2.push(I[i], I[i + 2], I[i + 1])
      B.addRaw('under', P, N, I2, true)
    }
    const v = []
    for (let y = TG_Y; y <= yTop - 0.004; y += 0.02) v.push([TG_Z, y])
    line(v)
    const hz = []
    for (let z = 0; z <= TG_Z + 1e-6; z += 0.02) hz.push([z, TG_Y])
    line(hz)
  }
  // ---------- lado interno da tampa e da frente da caçamba ----------
  for (const [xa, xb] of [[XBR + 0.004, XBR + 0.06], [XBF - 0.05, XBF - 0.004]]) {
    const g = new THREE.BoxGeometry(Math.abs(xb - xa), RAIL - 0.006 - BEDFLOOR, 2 * BED_IN + 0.02)
    g.translate((xa + xb) / 2, (RAIL - 0.006 + BEDFLOOR) / 2, 0)
    B.addGeo('plastic', g)
  }
  // ---------- para-choque traseiro cromado ----------
  {
    const ZM = 0.897, YB = 0.5, YT = 0.765
    const outer = roundedPoly([[0, YB], [ZM, YB], [ZM, YT], [0, YT]], [0, 0.05, 0.05, 0], 0.01)
    const recess = roundedPoly([[-0.275, 0.548], [0.275, 0.548], [0.275, 0.728], [-0.275, 0.728]], 0.015, 0.01)
    const bx = (z, y) => {
      const az = Math.abs(z)
      let x = -2.652 + 0.24 * (1 - E((ZM - az) / 0.17)) + 0.035 * (1 - E((YT - y) / 0.035) * E((y - YB) / 0.035))
      x -= 0.008 * band(0.55, 0.72, 0.03, y) * (1 - sstep(0.6, 0.8, az))
      const d = polyDist(recess, z, y)
      if (d < 0) x += 0.012 * sstep(0, 0.012, -d)
      return x
    }
    const p = patch({
      outer, h: 0.016, outerStep: 0.008, base: 'chrome',
      regions: [{ name: 'plastic', poly: recess }],
      map: (u, v) => [bx(u, v), v, u], eps: 0.0015,
    })
    p.emit(B, 'chrome', 'chrome', { mirror: true })
    p.emit(B, 'plastic', 'plastic', { mirror: true })
    p.wall(B, ['chrome', 'plastic'], 'chrome', (q) => [Math.max(0.03, -2.44 - q[0]), 0, 0], { mirror: true, filter: (q) => q[2] > 1e-4, outside: false })
    // degrau antiderrapante
    const g = new THREE.BoxGeometry(0.13, 0.014, 1.1); g.translate(-2.575, YT + 0.004, 0); B.addGeo('plastic', g)
    // suporte da placa
    const h = new THREE.BoxGeometry(0.02, 0.15, 0.43); h.translate(S.XR + 0.01, 0.638, 0); B.addGeo('plastic', h)
  }
  // ---------- emblemas ----------
  const text = (str, size, z0, y0, x) => {
    const g = new TextGeometry(str, { font, size, depth: 0.006, curveSegments: 4, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.001, bevelSegments: 1 })
    g.computeBoundingBox()
    const w = g.boundingBox.max.x - g.boundingBox.min.x
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)).setPosition(x, y0, z0 - w / 2)
    B.addGeo('chrome', g, { matrix: m })
  }
  text('HILUX', 0.052, -0.47, 0.86, rearX(0.47, 0.88))
  text('SRX', 0.042, 0.5, 0.86, rearX(0.5, 0.88))
  const ex = rearX(0.3, 1.02) - 0.002, ey = 1.03
  const ring = (rz, ry, tube, dy = 0) => {
    const g = new THREE.TorusGeometry(1, tube / Math.min(rz, ry), 8, 48)
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, rz), new THREE.Vector3(0, ry, 0), new THREE.Vector3(-Math.min(rz, ry), 0, 0)).setPosition(ex, ey + dy, 0)
    B.addGeo('chrome', g, { matrix: m })
  }
  ring(0.075, 0.05, 0.0075)
  ring(0.05, 0.018, 0.0055, 0.022)
  ring(0.022, 0.043, 0.0055)
}
