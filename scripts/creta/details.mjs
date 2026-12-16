// Detalhes: vãos das portas, maçanetas, retrovisores, rack de teto, aerofólio, interior, caixas de roda, assoalho.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rounded, roundedPoly, sweep, rrect, lerp, sstep, clamp } from '../hilux/lib.mjs'
import * as S from './shape.mjs'
import { dloBot, XB } from './body.mjs'

const { AXF, AXR, WR, XCAP, XRC } = S
const V = (x, y, z) => new THREE.Vector3(x, y, z)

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
const rb = (sx, sy, sz, r, x, y, z, rotZ = 0) => { const g = new RoundedBoxGeometry(sx, sy, sz, 3, r); if (rotZ) g.rotateZ(rotZ); g.translate(x, y, z); return g }

export function buildDetails(B) {
  const SEAM = 0.006
  const seam = (xy) => ribbon(B, 'seam', sidePts(dense(xy)), SEAM)
  // ---------- vãos das portas ----------
  const sill = 0.425, XD = 0.745
  seam(roundPath([[XD, dloBot(XD) - 0.035], [XD, sill], [XB, sill], [XB, dloBot(XB) - 0.02]], 0.04))
  {
    const pts = [[XB - 0.012, dloBot(XB) - 0.02], [XB - 0.012, sill], [-0.74, sill]]
    for (let a = 0.22; a <= 1.3; a += 0.14) pts.push(S.archPt(AXR, a, S.ARCH_R + 0.075))
    pts.push([-1.222, 0.93], [-1.222, dloBot(-1.222) - 0.02])
    seam(roundPath(pts, 0.05))
  }
  seam([[XD, dloBot(XD) - 0.035], [XD - 0.035, dloBot(XD - 0.04) - 0.012]])
  // tampa do combustível (lado do motorista)
  ribbon(B, 'seam', sidePts(roundedPoly([[-1.64, 0.92], [-1.5, 0.92], [-1.5, 1.04], [-1.64, 1.04]], 0.035, 0.01).concat([[-1.57, 0.92]])).map((q) => ({ p: [q.p[0], q.p[1], -q.p[2]], n: [q.n[0], q.n[1], -q.n[2]] })), 0.005, { mirror: false })
  // capô / para-lama
  {
    const pts = []
    for (let x = 0.99; x <= XCAP + 0.001; x += 0.0156) { const t = S.cabT2(x) + 0.006; pts.push({ p: S.cabP(x, t), n: S.cabN(x, t) }) }
    ribbon(B, 'seam', pts, 0.005, { lift: 0.002 })
  }
  // junção para-choque / para-lama (dianteira e traseira)
  for (const [x, ya, yb] of [[XCAP - 0.001, S.cladY(XCAP), 0.97], [XRC + 0.001, S.cladY(XRC), S.TAIL_B - 0.004]]) {
    const pts = []
    const tA = S.cabTofY(x, ya), tB = S.cabTofY(x, yb)
    for (let i = 0; i <= 30; i++) { const t = lerp(tA, tB, i / 30); pts.push({ p: S.cabP(x, t), n: S.cabN(x, t) }) }
    ribbon(B, 'seam', pts, 0.005, { lift: 0.002 })
  }
  // linha entre para-choque traseiro e lateral (sobe da caixa de roda)
  seam([[-1.76, 0.6], [-1.86, 0.69], [XRC + 0.002, 0.7]])
  // ---------- antena barbatana ----------
  {
    const g = new THREE.SphereGeometry(1, 16, 10)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setXYZ(i, x * 0.085, Math.max(0, y) * 0.055 * (1 - 0.45 * x), pos.getZ(i) * 0.026 * (1 - 0.3 * x)) }
    g.computeVertexNormals()
    g.translate(-1.5, S.yTop(-1.5) - 0.002, 0)
    B.addGeo('roofBlack', g)
  }
  // ---------- friso prateado na parte baixa das portas ----------
  {
    const path = []
    for (let x = -0.76; x <= 0.7; x += 0.04) { const y = 0.335; const p = S.sidePt(x, y), n = S.sideNormal(x, y); path.push([p[0] + n[0] * 0.003, p[1] + n[1] * 0.003, p[2] + n[2] * 0.003]) }
    B.addGeo('satin', sweep(path, rrect(0.012, 0.034, 0.004, 2), { up: [0, 1, 0], crease: 0.8, scale: (s) => 0.35 + 0.65 * sstep(0, 0.12, Math.min(s, 1 - s)) }), { mirror: true })
  }
  // ---------- maçanetas ----------
  for (const x of [0.03, -1.03]) {
    const y = S.creaseY(x) + 0.05
    const p = S.sidePt(x, y)
    const g = new RoundedBoxGeometry(0.17, 0.03, 0.028, 3, 0.011)
    g.translate(p[0], p[1], p[2] + 0.007)
    B.addGeo('chrome', g, { mirror: true })
    const c = new RoundedBoxGeometry(0.19, 0.055, 0.008, 2, 0.004)
    c.translate(p[0], p[1] - 0.004, p[2] - 0.0015)
    B.addGeo('gloss', c, { mirror: true })
  }
  // ---------- retrovisores ----------
  {
    const bx = 0.735, by = 1.115
    const base = S.sidePt(bx, 1.06)
    const cx = bx, cy = by, cz = base[2] + 0.125
    const g = new THREE.SphereGeometry(1, 28, 20)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i)
      const y = pos.getY(i), z = pos.getZ(i)
      const sq = (v) => Math.sign(v) * Math.abs(v) ** 0.72
      x = x < 0 ? x * 0.3 : sq(x)
      pos.setXYZ(i, cx + x * 0.062 - 0.02 * z, cy + sq(y) * 0.066 + 0.006 * z, cz + sq(z) * 0.105)
    }
    g.computeVertexNormals()
    B.addGeo('gloss', g, { mirror: true })
    const gl = new THREE.CircleGeometry(1, 28)
    gl.rotateY(-Math.PI / 2); gl.scale(1, 0.05, 0.082); gl.translate(cx - 0.0195, cy + 0.003, cz)
    B.addGeo('lens', gl, { mirror: true })
    const arm = rb(0.07, 0.032, 0.13, 0.013, cx + 0.005, cy - 0.05, cz - 0.085)
    B.addGeo('gloss', arm, { mirror: true })
    const rep = new THREE.BoxGeometry(0.01, 0.01, 0.08); rep.translate(cx + 0.052, cy + 0.004, cz + 0.035)
    B.addGeo('amber', rep, { mirror: true })
  }
  // ---------- rack de teto ----------
  {
    const xa = 0.2, xb = -1.66
    const path = []
    const n = 48
    for (let i = 0; i <= n; i++) {
      const s = i / n, x = lerp(xa, xb, s)
      const z = S.Z2(x) - 0.06
      const p = S.cabTopPt(x, z)
      const lift = 0.006 + 0.036 * sstep(0, 0.07, s) * sstep(0, 0.07, 1 - s)
      path.push([x, p[1] + lift, z])
    }
    B.addGeo('satin', sweep(path, rrect(0.034, 0.026, 0.01, 3), { up: [0, 1, 0], crease: 0.9 }), { mirror: true })
    for (const s of [0.035, 0.5, 0.965]) {
      const x = lerp(xa, xb, s), z = S.Z2(x) - 0.06, p = S.cabTopPt(x, z)
      B.addGeo('plastic', rb(0.11, 0.045, 0.03, 0.012, x, p[1] + 0.012, z), { mirror: true })
    }
  }
  // ---------- aerofólio traseiro ----------
  {
    const prof = [[0.11, 0.008], [-0.13, -0.006], [-0.152, -0.014], [-0.15, -0.026], [-0.07, -0.085], [0.02, -0.05]]
    const path = []
    const ZM = 0.615, n = 28
    for (let i = 0; i <= n; i++) {
      const z = lerp(-ZM, ZM, i / n), q = z / 0.64
      path.push([S.XROOF_END + 0.03 * q * q, S.YROOF_END - 0.034 * q * q, z])
    }
    B.addGeo('gloss', sweep(path, prof, { up: [0, 1, 0], crease: 0.7, scale: (s) => 1 - 0.3 * Math.abs(2 * s - 1) ** 5 }))
    const bl = new THREE.BoxGeometry(0.01, 0.012, 0.3); bl.translate(S.XROOF_END - 0.152, S.YROOF_END - 0.02, 0)
    B.addGeo('tailRed', bl)
  }
  // ---------- limpadores ----------
  for (const [za, zb] of [[-0.62, -0.1], [-0.04, 0.48]]) {
    const path = []
    for (let i = 0; i <= 10; i++) {
      const z = lerp(za, zb, i / 10), q = Math.abs(z) / 0.79
      const x = 0.975 - 0.12 * q * q - lerp(0.035, 0.085, i / 10)
      const p = S.cabTopPt(x, Math.max(1e-4, Math.abs(z)))
      path.push([p[0], p[1] + 0.012, z])
    }
    B.addGeo('plastic', sweep(path, rrect(0.014, 0.012, 0.004, 1), { up: [0, 1, 0], crease: 0.8 }))
  }
  { // limpador traseiro
    const path = []
    for (let i = 0; i <= 6; i++) { const z = lerp(-0.02, 0.3, i / 6); const x = -1.99 + 0.02 * (i / 6); const p = S.cabTopPt(x, Math.max(1e-4, Math.abs(z))); const n = S.cabN(x, S.cabTofZ(x, Math.max(1e-4, Math.abs(z)))); path.push([p[0] + n[0] * 0.012, p[1] + n[1] * 0.012, z]) }
    B.addGeo('plastic', sweep(path, rrect(0.014, 0.012, 0.004, 1), { up: [0, 1, 0], crease: 0.8 }))
  }
  // ---------- caixas de roda ----------
  for (const cx of [AXF, AXR]) {
    const z0 = 0.62, z1 = 0.845
    const P = [], I = []
    const n = 44
    for (let i = 0; i <= n; i++) {
      const a = lerp(-0.25, Math.PI + 0.25, i / n)
      const [x, y] = S.archPt(cx, a, S.ARCH_R + 0.012)
      P.push(x, y, z0, x, y, z1, cx, WR + 0.02, z0)
      if (i) { const k = i * 3; I.push(k - 3, k, k - 2, k - 2, k, k + 1, k - 3, k - 1, k) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I)
    B.addGeo('liner', g, { mirror: true, crease: 0.9 })
  }
  // ---------- assoalho ----------
  {
    const mid = new THREE.BoxGeometry(1.7, 0.14, 1.68); mid.translate(-0.03, 0.31, 0); B.addGeo('under', mid)
    const spine = new THREE.BoxGeometry(3.55, 0.12, 1.16); spine.translate(0, 0.35, 0); B.addGeo('under', spine)
    const ax = new THREE.CylinderGeometry(0.035, 0.035, 1.4, 10); ax.rotateX(Math.PI / 2); ax.translate(AXR, WR, 0); B.addGeo('under', ax)
    const fx = new THREE.CylinderGeometry(0.028, 0.028, 1.4, 10); fx.rotateX(Math.PI / 2); fx.translate(AXF, WR, 0); B.addGeo('under', fx)
  }
  // ---------- interior (preto) ----------
  {
    for (const z of [0.37, -0.37]) {
      B.addGeo('leather', rb(0.5, 0.13, 0.5, 0.05, 0.13, 0.6, z))
      B.addGeo('leather', rb(0.13, 0.62, 0.48, 0.05, -0.17, 0.92, z, -0.22))
      B.addGeo('leather', rb(0.09, 0.16, 0.25, 0.04, -0.27, 1.29, z, -0.15))
    }
    B.addGeo('leather', rb(0.48, 0.13, 1.2, 0.05, -0.9, 0.62, 0))
    B.addGeo('leather', rb(0.13, 0.6, 1.2, 0.05, -1.2, 0.93, 0, -0.2))
    for (const z of [0.4, 0, -0.4]) B.addGeo('leather', rb(0.08, 0.14, 0.22, 0.035, -1.3, 1.29, z, -0.12))
    B.addGeo('cabin', rb(0.42, 0.28, 1.56, 0.08, 0.74, 0.9, 0)) // painel
    B.addGeo('cabin', rb(0.95, 0.2, 0.2, 0.04, 0.22, 0.58, 0)) // console
    const fl = new THREE.BoxGeometry(1.7, 0.1, 1.62); fl.translate(-0.03, 0.42, 0); B.addGeo('cabin', fl)
    const fl2 = new THREE.BoxGeometry(3.0, 0.1, 1.2); fl2.translate(-0.5, 0.42, 0); B.addGeo('cabin', fl2)
    const cargo = new THREE.BoxGeometry(0.78, 0.1, 1.2); cargo.translate(-1.66, 0.72, 0); B.addGeo('cabin', cargo)
    const shelf = new THREE.BoxGeometry(0.56, 0.02, 1.4); shelf.translate(-1.6, 1.06, 0); B.addGeo('cabin', shelf)
    const fw = new THREE.BoxGeometry(0.04, 0.7, 1.2); fw.translate(0.95, 0.72, 0); B.addGeo('cabin', fw)
    const sw = new THREE.TorusGeometry(0.18, 0.016, 8, 32); sw.rotateY(Math.PI / 2); sw.rotateZ(0.4); sw.translate(0.43, 0.99, -0.37); B.addGeo('cabin', sw)
    const col = new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10); col.rotateZ(Math.PI / 2 + 0.4); col.translate(0.53, 0.95, -0.37); B.addGeo('cabin', col)
    const scr = new THREE.BoxGeometry(0.015, 0.13, 0.26); scr.translate(0.54, 1.06, 0); B.addGeo('gloss', scr)
  }
  void clamp
}
