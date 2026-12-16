// Detalhes: vãos das portas, maçanetas, retrovisores, aerofólio, interior, caixas de roda, assoalho.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rounded, roundedPoly, sweep, rrect, lerp } from '../hilux/lib.mjs'
import * as S from './shape.mjs'
import { dloBot, dloTop, DLO_XB, DLO_XT, BP } from './body.mjs'

const { AXF, AXR, WR, ARCH_R, XCAP, XRC } = S
const V = (x, y, z) => new THREE.Vector3(x, y, z)

function ribbon(B, mat, pts, w, { mirror = true, lift = 0.0012, side = 0 } = {}) {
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
  if (side) { for (let i = 0; i < P.length; i += 3) { P[i + 2] *= side; N[i + 2] *= side } B.addRaw(mat, P, N, I, false) } else B.addRaw(mat, P, N, I, mirror)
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
/** Ponto + normal sobre a quina/teto do loft para um t dado. */
const loftAt = (x, t) => {
  const p = S.cabP(x, t), a = S.cabP(x, t + 0.002), b = S.cabP(x, t - 0.002), c = S.cabP(x + 0.003, t), d = S.cabP(x - 0.003, t)
  const n = V(c[0] - d[0], c[1] - d[1], c[2] - d[2]).cross(V(a[0] - b[0], a[1] - b[1], a[2] - b[2])).normalize()
  return { p, n: [n.x, n.y, n.z] }
}

export function buildDetails(B) {
  const SEAM = 0.006
  const seam = (xy, o) => ribbon(B, 'seam', sidePts(dense(xy)), SEAM, o)
  const sill = 0.262
  // ---------- vãos das portas ----------
  const XD = 0.735
  seam(roundPath([[XD - 0.11, dloBot(XD - 0.11) - 0.012], [XD, dloBot(XD) - 0.06], [XD, sill], [BP, sill], [BP, dloBot(BP) - 0.016]], 0.04))
  seam(roundPath([[BP, sill + 0.05], [BP, sill], [-0.82, sill], [-0.955, 0.56], [-1.07, 0.78], [DLO_XB - 0.004, dloBot(DLO_XB) + 0.012]], 0.09))
  // tampa do combustível (lado direito)
  ribbon(B, 'seam', sidePts(roundedPoly([[-1.52, 0.765], [-1.4, 0.765], [-1.4, 0.875], [-1.52, 0.875]], 0.03, 0.01).concat([[-1.46, 0.765]])), 0.005, { side: 1 })
  // capô / para-lama
  {
    const pts = []
    for (let x = S.COWL - S.WSWEEP * 0.8 + 0.02; x <= XCAP + 0.001; x += 0.0155) pts.push(loftAt(x, S.cabT2(x) + 0.006))
    ribbon(B, 'seam', pts, 0.005, { lift: 0.002 })
  }
  { // capô x máscara frontal
    const x = XCAP - 0.001, top = []
    const tC = S.cabTofY(x, S.LAMP_T + 0.012)
    for (let i = 0; i <= 60; i++) top.push(loftAt(x, lerp(tC, 0.9995, i / 60)))
    ribbon(B, 'seam', top, 0.005, { lift: 0.002 })
  }
  { // tampa traseira x lateral (coluna D) e x teto
    const pts = []
    for (let x = XRC + 0.002; x <= -1.44; x += 0.012) { const z2 = S.cabSec(x).z2; pts.push(loftAt(x, S.cabTofZ(x, z2 - 0.03))) }
    ribbon(B, 'seam', pts, 0.005, { lift: 0.002 })
  }
  // ---------- antena no teto ----------
  {
    const g = new THREE.SphereGeometry(1, 16, 10)
    g.scale(0.075, 0.03, 0.02); g.translate(-1.13, S.yTop(-1.13) + 0.008, 0)
    B.addGeo('gloss', g)
  }
  // ---------- aerofólio traseiro (preto brilhante) ----------
  {
    const path = []
    const ZS = 0.61
    for (let i = 0; i <= 28; i++) {
      const z = lerp(-ZS, ZS, i / 28), q = Math.abs(z) / 0.6
      const x0 = -1.4 + S.RSWEEP * q * q
      const p = S.cabTopPt(x0 + 0.06, Math.max(1e-4, Math.abs(z)))
      path.push([x0, p[1] - 0.006 - 0.012 * q ** 4, z])
    }
    const prof = [[0.085, 0.012], [0.0, 0.008], [-0.125, -0.012], [-0.135, -0.02], [-0.125, -0.027], [0.085, -0.03]]
    B.addGeo('gloss', sweep(path, prof, { up: [0, 1, 0], crease: 0.5, scale: (t) => 1 - 0.3 * Math.abs(2 * t - 1) ** 5 }))
    // terceira luz de freio
    const bl = new THREE.BoxGeometry(0.006, 0.009, 0.26); bl.translate(-1.4 - 0.134, path[14][1] - 0.02, 0); B.addGeo('tailRed', bl)
  }
  // ---------- friso da linha de cintura (preto fosco) ----------
  {
    const path = []
    for (let x = DLO_XB + 0.03; x <= 0.5; x += 0.03) { const y = dloBot(x) + 0.002, p = S.sidePt(x, y), n = S.sideNormal(x, y); path.push([p[0] + n[0] * 0.002, p[1] + n[1] * 0.002, p[2] + n[2] * 0.002]) }
    B.addGeo('chrome', sweep(path, rrect(0.012, 0.007, 0.002, 2), { up: [0, 0, 1], crease: 0.8 }), { mirror: true })
  }
  // ---------- maçanetas (cor da carroceria) ----------
  for (const x of [BP + 0.13, -0.93 + 0.02]) {
    const y = S.creaseY(x) + 0.055
    const p = S.sidePt(x, y)
    const g = new RoundedBoxGeometry(0.19, 0.03, 0.028, 3, 0.012)
    g.translate(p[0], p[1], p[2] + 0.006)
    B.addGeo('paint', g, { mirror: true })
    const c = new RoundedBoxGeometry(0.11, 0.05, 0.008, 2, 0.004)
    c.translate(p[0] + 0.02, p[1] - 0.006, p[2] - 0.0015)
    B.addGeo('plastic', c, { mirror: true })
  }
  // ---------- retrovisores (capa preta brilhante) ----------
  {
    const cx = 0.6, cy = dloBot(0.6) + 0.07, cz = S.sidePt(0.6, dloBot(0.6))[2] + 0.115
    const g = new THREE.SphereGeometry(1, 28, 20)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i)
      const y = pos.getY(i), z = pos.getZ(i)
      const sq = (v) => Math.sign(v) * Math.abs(v) ** 0.72
      x = x < 0 ? x * 0.35 : sq(x)
      pos.setXYZ(i, cx + x * 0.062 - 0.02 * z, cy + sq(y) * 0.062 + 0.012 * z, cz + sq(z) * 0.1)
    }
    g.computeVertexNormals()
    B.addGeo('gloss', g, { mirror: true })
    const gl = new THREE.CircleGeometry(1, 28)
    gl.rotateY(-Math.PI / 2); gl.scale(1, 0.05, 0.085); gl.translate(cx - 0.0235, cy, cz)
    B.addGeo('lens', gl, { mirror: true })
    const base = S.sidePt(cx + 0.005, dloBot(cx) + 0.004)
    const arm = new RoundedBoxGeometry(0.07, 0.035, 0.12, 2, 0.014); arm.rotateX(-0.35); arm.translate(cx + 0.005, cy - 0.045, (base[2] + cz - 0.06) / 2 + 0.01)
    B.addGeo('gloss', arm, { mirror: true })
    const rep = new THREE.BoxGeometry(0.01, 0.008, 0.07); rep.translate(cx + 0.052, cy + 0.008, cz + 0.035)
    B.addGeo('amber', rep, { mirror: true })
  }
  // ---------- limpadores ----------
  for (const [za, zb] of [[-0.58, -0.06], [-0.0, 0.5]]) {
    const path = []
    for (let i = 0; i <= 10; i++) {
      const z = lerp(za, zb, i / 10), q = Math.abs(z) / 0.735
      const x = S.COWL - S.WSWEEP * q * q - lerp(0.025, 0.065, i / 10)
      const p = S.cabTopPt(x, Math.max(1e-4, Math.abs(z)))
      path.push([p[0], p[1] + 0.011, z])
    }
    B.addGeo('plastic', sweep(path, rrect(0.013, 0.011, 0.004, 1), { up: [0, 1, 0], crease: 0.8 }))
  }
  // ---------- caixas de roda, assoalho ----------
  for (const cx of [AXF, AXR]) {
    const r = ARCH_R + 0.01, z0 = 0.42, z1 = 0.84
    const P = [], I = []
    const n = 40
    for (let i = 0; i <= n; i++) {
      const a = lerp(-0.25, Math.PI + 0.25, i / n)
      const x = cx + Math.cos(a) * r, y = WR + Math.sin(a) * r
      P.push(x, y, z0, x, y, z1, cx, WR + 0.02, z0)
      if (i) { const k = i * 3; I.push(k - 3, k, k - 2, k - 2, k, k + 1, k - 3, k - 1, k) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I)
    B.addGeo('liner', g, { mirror: true, crease: 0.9 })
  }
  {
    const fl = new THREE.BoxGeometry(3.3, 0.14, 0.84); fl.translate(0, 0.285, 0); B.addGeo('under', fl)
    const mid = new THREE.BoxGeometry(AXF - AXR - 2 * ARCH_R - 0.06, 0.14, 1.58); mid.translate((AXF + AXR) / 2, 0.265, 0); B.addGeo('under', mid)
    for (const cx of [AXF, AXR]) { const ax = new THREE.CylinderGeometry(0.03, 0.03, 1.4, 10); ax.rotateX(Math.PI / 2); ax.translate(cx, WR, 0); B.addGeo('under', ax) }
    const fr = new THREE.BoxGeometry(0.2, 0.3, 1.5); fr.translate(XCAP - 0.02, 0.4, 0); B.addGeo('under', fr)
    const rr = new THREE.BoxGeometry(0.1, 0.3, 1.5); rr.translate(XRC + 0.02, 0.45, 0); B.addGeo('under', rr)
  }
  // ---------- interior (preto) ----------
  {
    const rb = (sx, sy, sz, r, x, y, z, rotZ = 0) => { const g = new RoundedBoxGeometry(sx, sy, sz, 3, r); if (rotZ) g.rotateZ(rotZ); g.translate(x, y, z); return g }
    for (const z of [0.36, -0.36]) {
      B.addGeo('leather', rb(0.48, 0.13, 0.48, 0.05, -0.02, 0.47, z))
      B.addGeo('leather', rb(0.12, 0.6, 0.46, 0.05, -0.31, 0.78, z, -0.24))
      B.addGeo('leather', rb(0.085, 0.16, 0.24, 0.04, -0.41, 1.14, z, -0.15))
      B.addGeo('stitch', rb(0.03, 0.42, 0.2, 0.012, -0.262, 0.8, z, -0.24))
    }
    B.addGeo('leather', rb(0.44, 0.13, 1.3, 0.05, -0.83, 0.48, 0))
    B.addGeo('leather', rb(0.12, 0.56, 1.3, 0.05, -1.1, 0.78, 0, -0.2))
    for (const z of [0.4, -0.4]) B.addGeo('leather', rb(0.075, 0.14, 0.22, 0.035, -1.175, 1.11, z, -0.1))
    B.addGeo('cabin', rb(0.4, 0.28, 1.5, 0.08, 0.63, 0.8, 0)) // painel
    B.addGeo('cabin', rb(0.14, 0.1, 0.36, 0.03, 0.5, 0.955, -0.36)) // quadro elevado (i-Cockpit)
    B.addGeo('cabin', rb(0.85, 0.2, 0.2, 0.04, 0.1, 0.46, 0)) // console
    const fl = new THREE.BoxGeometry(2.5, 0.06, 1.56); fl.translate(-0.48, 0.345, 0); B.addGeo('cabin', fl)
    const shelf = new THREE.BoxGeometry(0.5, 0.03, 1.36); shelf.translate(-1.44, 0.93, 0); B.addGeo('cabin', shelf)
    const bulk = new THREE.BoxGeometry(0.04, 0.62, 1.5); bulk.translate(0.82, 0.62, 0); B.addGeo('cabin', bulk)
    const sw = new THREE.TorusGeometry(0.165, 0.016, 8, 32); sw.scale(1, 0.9, 1); sw.rotateY(Math.PI / 2); sw.rotateZ(0.35); sw.translate(0.33, 0.86, -0.36); B.addGeo('cabin', sw)
    const hub = new THREE.CylinderGeometry(0.05, 0.05, 0.05, 14); hub.rotateZ(Math.PI / 2 + 0.35); hub.translate(0.345, 0.855, -0.36); B.addGeo('cabin', hub)
    const col = new THREE.CylinderGeometry(0.028, 0.028, 0.2, 10); col.rotateZ(Math.PI / 2 + 0.35); col.translate(0.44, 0.82, -0.36); B.addGeo('cabin', col)
    const scr = new THREE.BoxGeometry(0.015, 0.13, 0.26); scr.rotateZ(-0.2); scr.translate(0.5, 0.97, 0); B.addGeo('gloss', scr)
  }
  void dloTop; void DLO_XT
}
