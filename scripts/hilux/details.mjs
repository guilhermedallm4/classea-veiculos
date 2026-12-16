// Detalhes: vãos das portas, maçanetas, retrovisores, estribos, santo antônio, interior, caixas de roda, assoalho.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rounded, roundedPoly, sweep, rrect, lerp } from './lib.mjs'
import * as S from './shape.mjs'
import { dloBot } from './body.mjs'

const { AXF, AXR, WR, ARCH_R, RAIL, XCB, XBF, XBR } = S
const V = (x, y, z) => new THREE.Vector3(x, y, z)

/** Fita fina sobre uma superfície (vão de porta, friso). pts: [{p:[x,y,z], n:[..]}] */
function ribbon(B, mat, pts, w, { mirror = true, lift = 0.0012 } = {}) {
  const P = [], N = [], I = []
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)].p, b = pts[Math.min(pts.length - 1, i + 1)].p
    const t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
    const n = V(...pts[i].n)
    const s = new THREE.Vector3().crossVectors(n, t).normalize().multiplyScalar(w / 2)
    const c = V(...pts[i].p).addScaledVector(n, lift)
    P.push(c.x + s.x, c.y + s.y, c.z + s.z, c.x - s.x, c.y - s.y, c.z - s.z)
    N.push(n.x, n.y, n.z, n.x, n.y, n.z)
    if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1) }
  }
  B.addRaw(mat, P, N, I, mirror)
}
const sidePts = (xy) => xy.map(([x, y]) => ({ p: S.sidePt(x, y), n: S.sideNormal(x, y) }))
const dense = (xy, step = 0.025) => {
  const o = []
  for (let i = 0; i < xy.length - 1; i++) {
    const l = Math.hypot(xy[i + 1][0] - xy[i][0], xy[i + 1][1] - xy[i][1]), k = Math.max(1, Math.ceil(l / step))
    for (let j = 0; j < k; j++) o.push([lerp(xy[i][0], xy[i + 1][0], j / k), lerp(xy[i][1], xy[i + 1][1], j / k)])
  }
  o.push(xy[xy.length - 1])
  return o
}
const roundPath = (pts, r, step = 0.02) => {
  const c = rounded(pts, pts.map(() => r))
  const k = Math.ceil(c.len / step), o = []
  for (let i = 0; i <= k; i++) { const q = c.at((i / k) * c.len); o.push([q[0], q[1]]) }
  return o
}
const flipX = (g) => g

export function buildDetails(B) {
  const SEAM = 0.006
  // ---------- vãos das portas ----------
  const sill = 0.475
  const seam = (xy) => ribbon(B, 'seam', sidePts(dense(xy)), SEAM)
  seam(roundPath([[1.03, dloBot(1.03) - 0.03], [1.03, sill], [0.03, sill], [0.03, dloBot(0.03) - 0.02]], 0.04)) // porta dianteira
  seam(roundPath([[-0.005, dloBot(0) - 0.02], [-0.005, sill], [-0.62, sill], [-0.845, 0.86], [-0.86, dloBot(-0.86) - 0.02], [-0.72, S.Y2(-0.72) - 0.045]], 0.07)) // porta traseira
  seam([[1.03, dloBot(1.03) - 0.03], [1.005, dloBot(1.0) + 0.01]])
  // tampa do combustível (lado do motorista)
  ribbon(B, 'seam', sidePts(roundedPoly([[-1.3, 0.985], [-1.13, 0.985], [-1.13, 1.085], [-1.3, 1.085]], 0.03, 0.01).concat([[-1.215, 0.985]])).map((q) => ({ p: [q.p[0], q.p[1], -q.p[2]], n: [q.n[0], q.n[1], -q.n[2]] })), 0.005, { mirror: false })
  // capô / para-lama
  {
    const pts = []
    for (let x = 1.16; x <= S.XCAP + 0.001; x += 0.0155) {
      const t = S.cabT2(x) + 0.004
      const p = S.cabP(x, t), a = S.cabP(x, t + 0.002), b = S.cabP(x, t - 0.002), c = S.cabP(x + 0.003, t), d = S.cabP(x - 0.003, t)
      const n = V(c[0] - d[0], c[1] - d[1], c[2] - d[2]).cross(V(a[0] - b[0], a[1] - b[1], a[2] - b[2])).normalize()
      pts.push({ p, n: [n.x, n.y, n.z] })
    }
    ribbon(B, 'seam', pts, 0.005, { lift: 0.0025 })
  }
  // junção para-choque / para-lama / capô (ao redor da máscara frontal)
  {
    const x = S.XCAP - 0.001
    const pts = []
    const tA = S.cabTofY(x, S.Y0(x) + 0.012), tB = S.cabTofY(x, S.LAMP_B - 0.004), tC = S.cabTofY(x, S.LAMP_T + 0.004)
    const at = (t) => {
      const p = S.cabP(x, t), a = S.cabP(x, t + 0.002), b = S.cabP(x, t - 0.002), c = S.cabP(x + 0.003, t), d = S.cabP(x - 0.003, t)
      const n = V(c[0] - d[0], c[1] - d[1], c[2] - d[2]).cross(V(a[0] - b[0], a[1] - b[1], a[2] - b[2])).normalize()
      return { p, n: [n.x, n.y, n.z] }
    }
    for (let i = 0; i <= 30; i++) pts.push(at(lerp(tA, tB, i / 30)))
    ribbon(B, 'seam', pts, 0.005, { lift: 0.002 })
    const top = []
    for (let i = 0; i <= 60; i++) top.push(at(lerp(tC, 0.9995, i / 60)))
    ribbon(B, 'seam', top, 0.005, { lift: 0.002 })
  }
  // antena (barbatana) no teto
  {
    const g = new THREE.SphereGeometry(1, 16, 10)
    g.scale(0.08, 0.035, 0.022); g.translate(-0.62, S.yTop(-0.62) + 0.012, 0)
    B.addGeo('gloss', g)
  }
  // ---------- friso cromado da linha de cintura ----------
  {
    const path = []
    for (let x = -0.735; x <= 0.9; x += 0.03) { const p = S.sidePt(x, dloBot(x) - 0.004), n = S.sideNormal(x, dloBot(x) - 0.004); path.push([p[0] + n[0] * 0.002, p[1] + n[1] * 0.002, p[2] + n[2] * 0.002]) }
    B.addGeo('chrome', sweep(path, rrect(0.017, 0.009, 0.003, 2), { up: [0, 0, 1], crease: 0.8 }), { mirror: true })
  }
  // ---------- maçanetas ----------
  for (const x of [0.17, -0.63]) {
    const y = 1.14
    const p = S.sidePt(x, y), n = S.sideNormal(x, y)
    const g = new RoundedBoxGeometry(0.175, 0.034, 0.03, 3, 0.012)
    g.translate(p[0], p[1], p[2] + 0.008)
    B.addGeo('chrome', g, { mirror: true })
    const c = new RoundedBoxGeometry(0.2, 0.06, 0.008, 2, 0.004)
    c.translate(p[0], p[1] - 0.004, p[2] - 0.001)
    B.addGeo('gloss', c, { mirror: true })
    void n
  }
  // ---------- retrovisores ----------
  {
    const cx = 0.95, cy = 1.345, cz = 1.0
    const g = new THREE.SphereGeometry(1, 28, 20)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i)
      const y = pos.getY(i), z = pos.getZ(i)
      // superelipsoide: mais "quadrado", traseira achatada
      const sq = (v) => Math.sign(v) * Math.abs(v) ** 0.72
      x = x < 0 ? x * 0.35 : sq(x)
      pos.setXYZ(i, cx + x * 0.07, cy + sq(y) * 0.085, cz + sq(z) * 0.118)
    }
    g.computeVertexNormals()
    B.addGeo('chrome', g, { mirror: true })
    const gl = new THREE.CircleGeometry(1, 28)
    gl.rotateY(-Math.PI / 2); gl.scale(1, 0.072, 0.102); gl.translate(cx - 0.0265, cy, cz)
    B.addGeo('lens', gl, { mirror: true })
    const arm = new RoundedBoxGeometry(0.075, 0.04, 0.16, 2, 0.015); arm.translate(cx + 0.005, cy - 0.055, cz - 0.1)
    B.addGeo('plastic', arm, { mirror: true })
    const rep = new THREE.BoxGeometry(0.012, 0.012, 0.09); rep.translate(cx + 0.062, cy + 0.005, cz + 0.03)
    B.addGeo('amber', rep, { mirror: true })
  }
  // ---------- estribos ----------
  {
    const path = []
    for (let x = -0.84; x <= 1.1; x += 0.1) path.push([x, 0.372, 0.868])
    B.addGeo('plastic', sweep(path, rrect(0.15, 0.045, 0.02, 3), { up: [0, 1, 0], crease: 0.8 }), { mirror: true })
    const top = path.slice(1, -1).map(([x, y, z]) => [x, y + 0.0235, z + 0.005])
    B.addGeo('satin', sweep(top, rrect(0.1, 0.006, 0.002, 1), { up: [0, 1, 0], crease: 0.8 }), { mirror: true })
    for (const x of [-0.6, 0.25, 0.95]) { const b = new THREE.BoxGeometry(0.05, 0.035, 0.2); b.translate(x, 0.385, 0.76); B.addGeo('under', b, { mirror: true }) }
  }
  // ---------- santo antônio ----------
  {
    const Y1 = 1.705
    const hoop = roundPath([[-0.815, RAIL - 0.01], [-0.77, Y1], [0.77, Y1], [0.815, RAIL - 0.01]], 0.13, 0.03)
    const path = hoop.map(([z, y]) => [-1.1 - 0.1 * ((y - RAIL) / (Y1 - RAIL)), y, z])
    B.addGeo('gloss', sweep(path, rrect(0.065, 0.1, 0.026, 3), { up: [1, 0, 0], crease: 0.8 }))
    for (const sg of [1, -1]) {
      const stay = roundPath([[-1.2, 1.62], [-1.38, 1.5], [-1.78, RAIL - 0.01]], 0.2, 0.04).map(([x, y]) => [x, y, sg * lerp(0.79, 0.815, (1.62 - y) / (1.62 - RAIL))])
      B.addGeo('gloss', sweep(stay, rrect(0.06, 0.075, 0.022, 3), { up: [0, 0, 1], crease: 0.8 }))
      const pad = new RoundedBoxGeometry(0.82, 0.03, 0.1, 2, 0.012); pad.translate(-1.44, RAIL + 0.008, sg * 0.83)
      B.addGeo('plastic', pad)
    }
    const bl = new THREE.BoxGeometry(0.012, 0.02, 0.3); bl.translate(-1.235, Y1 - 0.005, 0)
    B.addGeo('tailRed', bl)
  }
  // ---------- limpadores ----------
  for (const [za, zb] of [[-0.6, -0.08], [-0.02, 0.5]]) {
    const path = []
    for (let i = 0; i <= 10; i++) {
      const z = lerp(za, zb, i / 10), q = Math.abs(z) / 0.775
      const x = 1.14 - 0.1 * q * q - lerp(0.03, 0.075, i / 10)
      const p = S.cabTopPt(x, Math.max(1e-4, Math.abs(z)))
      path.push([p[0], p[1] + 0.012, z])
    }
    B.addGeo('plastic', sweep(path, rrect(0.014, 0.012, 0.004, 1), { up: [0, 1, 0], crease: 0.8 }))
  }
  // ---------- caixas de roda, assoalho, eixos ----------
  for (const cx of [AXF, AXR]) {
    const r = ARCH_R + 0.012, z0 = 0.4, z1 = 0.852
    const P = [], I = []
    const n = 40
    for (let i = 0; i <= n; i++) {
      const a = lerp(0.02, Math.PI - 0.02, i / n)
      const x = cx + Math.cos(a) * r, y = WR + Math.sin(a) * r
      P.push(x, y, z0, x, y, z1, cx, WR + 0.02, z0)
      if (i) { const k = i * 3; I.push(k - 3, k, k - 2, k - 2, k, k + 1, k - 3, k - 1, k) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I)
    B.addGeo('liner', g, { mirror: true, crease: 0.9 })
  }
  {
    const fl = new THREE.BoxGeometry(4.75, 0.2, 1.58); fl.translate(-0.12, 0.58, 0); B.addGeo('under', fl)
    for (const z of [0.42, -0.42]) { const r = new THREE.BoxGeometry(4.6, 0.12, 0.09); r.translate(-0.15, 0.45, z); B.addGeo('under', r) }
    const ax = new THREE.CylinderGeometry(0.045, 0.045, 1.4, 12); ax.rotateX(Math.PI / 2); ax.translate(AXR, WR, 0); B.addGeo('under', ax)
    const df = new THREE.SphereGeometry(0.13, 16, 12); df.translate(AXR, WR, 0.05); B.addGeo('under', df)
    const fx = new THREE.CylinderGeometry(0.03, 0.03, 1.4, 10); fx.rotateX(Math.PI / 2); fx.translate(AXF, WR, 0); B.addGeo('under', fx)
    // para-barros traseiros
    const mf = new THREE.BoxGeometry(0.015, 0.3, 0.3); mf.translate(AXR - ARCH_R - 0.03, 0.42, 0.76); B.addGeo('plastic', mf, { mirror: true })
    // ponteira do escapamento
    const ex = new THREE.CylinderGeometry(0.032, 0.032, 0.3, 14); ex.rotateZ(Math.PI / 2); ex.translate(-2.4, 0.4, 0.55); B.addGeo('satin', ex)
  }
  // luz de freio elevada
  { const g = new THREE.BoxGeometry(0.012, 0.022, 0.26); g.translate(XCB - 0.004, 1.715, 0); B.addGeo('tailDark', g) }
  // ---------- interior ----------
  {
    const rb = (sx, sy, sz, r, x, y, z, rotZ = 0) => { const g = new RoundedBoxGeometry(sx, sy, sz, 3, r); if (rotZ) g.rotateZ(rotZ); g.translate(x, y, z); return g }
    for (const z of [0.38, -0.38]) {
      B.addGeo('leather', rb(0.5, 0.14, 0.5, 0.05, 0.2, 0.86, z))
      B.addGeo('leather', rb(0.13, 0.62, 0.48, 0.05, -0.1, 1.17, z, -0.22))
      B.addGeo('leather', rb(0.09, 0.17, 0.26, 0.04, -0.19, 1.53, z, -0.15))
    }
    B.addGeo('leather', rb(0.46, 0.14, 1.36, 0.05, -0.56, 0.86, 0))
    B.addGeo('leather', rb(0.13, 0.6, 1.36, 0.05, -0.84, 1.16, 0, -0.16))
    for (const z of [0.42, -0.42]) B.addGeo('leather', rb(0.08, 0.15, 0.24, 0.035, -0.9, 1.5, z, -0.1))
    B.addGeo('cabin', rb(0.42, 0.3, 1.56, 0.08, 0.98, 1.1, 0))
    B.addGeo('cabin', rb(0.9, 0.22, 0.22, 0.04, 0.3, 0.84, 0))
    const fl = new THREE.BoxGeometry(2.3, 0.1, 1.6); fl.translate(0.1, 0.73, 0); B.addGeo('cabin', fl)
    const sw = new THREE.TorusGeometry(0.185, 0.016, 8, 32); sw.rotateY(Math.PI / 2); sw.rotateZ(0.4); sw.translate(0.7, 1.16, -0.38); B.addGeo('cabin', sw)
    const col = new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10); col.rotateZ(Math.PI / 2 + 0.4); col.translate(0.8, 1.12, -0.38); B.addGeo('cabin', col)
    const scr = new THREE.BoxGeometry(0.015, 0.13, 0.22); scr.translate(0.78, 1.29, 0); B.addGeo('gloss', scr)
  }
  void XBF; void XBR; void flipX
}
