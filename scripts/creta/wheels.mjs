// Rodas de liga 18" diamantadas (5 raios duplos em "V", face usinada + fundo escuro) e pneus 215/55 R18.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Buckets, patch, rounded, ellipsePoly, clamp, sstep } from '../hilux/lib.mjs'
import { MATERIALS } from './materials.mjs'
import * as S from './shape.mjs'

const RT = S.WR, HW = 0.1075
const RIM = 0.2286

function tyre(W) {
  const prof = rounded([[-0.088, RIM + 0.004], [-HW - 0.008, 0.29], [-HW + 0.004, RT], [HW - 0.004, RT], [HW + 0.008, 0.29], [0.088, RIM + 0.004]], [0, 0.09, 0.03, 0.03, 0.09, 0])
  const NT = 240, NS = 44
  const pitch = (Math.PI * 2) / 60
  const frac = (v) => v - Math.floor(v)
  const groove = (th, w) => {
    const aw = Math.abs(w)
    if (aw > HW + 0.004) return 0
    let g = 0
    for (const c of [-0.058, -0.02, 0.02, 0.058]) g = Math.max(g, 1 - sstep(0.0035, 0.0065, Math.abs(w - c)))
    if (aw > 0.07) g = Math.max(g, Math.abs(frac(th / pitch + (w > 0 ? 0.5 : 0)) - 0.5) < 0.12 ? 1 : 0)
    return g
  }
  const P = (th, s) => {
    const q = prof.at(s * prof.len)
    const w = q[0]
    let r = q[1]
    if (r > RT - 0.025) r -= 0.006 * groove(th, w) * sstep(RT - 0.025, RT - 0.01, r)
    const bulge = 0.0025 * (1 - sstep(0.0, 0.006, Math.abs(q[1] - 0.25)))
    return [Math.cos(th) * r, Math.sin(th) * r, w + Math.sign(w) * bulge]
  }
  const pos = [], nrm = [], idx = []
  const e = 0.0015
  for (let i = 0; i <= NT; i++) for (let j = 0; j <= NS; j++) {
    const th = (i / NT) * Math.PI * 2
    const sj = j / NS
    const p = P(th, sj)
    const a = P(th + e / RT, sj), b = P(th - e / RT, sj), c = P(th, Math.min(1, sj + 0.002)), d = P(th, Math.max(0, sj - 0.002))
    const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = Math.hypot(...n) || 1
    n = n.map((x) => x / l)
    const cr = Math.hypot(p[0], p[1])
    const ox = p[0] / cr * (cr - 0.28), oy = p[1] / cr * (cr - 0.28), oz = p[2]
    if (n[0] * ox + n[1] * oy + n[2] * oz < 0) n = n.map((x) => -x)
    pos.push(...p); nrm.push(...n)
  }
  for (let i = 0; i < NT; i++) for (let j = 0; j < NS; j++) {
    const a = i * (NS + 1) + j, b = a + NS + 1
    idx.push(a, b, a + 1, a + 1, b, b + 1)
  }
  {
    const [a, b, c] = [idx[0], idx[1], idx[2]].map((k) => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]))
    const fn = b.sub(a).cross(c.sub(a))
    if (fn.dot(new THREE.Vector3(nrm[idx[0] * 3], nrm[idx[0] * 3 + 1], nrm[idx[0] * 3 + 2])) < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t }
  }
  W.addRaw('rubber', pos, nrm, idx)
}

function rim(W) {
  const RL = 0.21
  const ZF = 0.068
  const NSP = 5
  const spokes = [], inlays = []
  const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]
  for (let k = 0; k < NSP; k++) {
    const a0 = (k / NSP) * Math.PI * 2 + Math.PI / 2
    // raio largo em "Y" (face diamantada) com bolsão preto no centro
    const sp = []
    for (const [r, da] of [[0.05, 0.62], [0.1, 0.27], [0.16, 0.25], [RL + 0.006, 0.36]]) sp.push([r, da])
    spokes.push([...sp.map(([r, da]) => P(a0 - da, r)), ...sp.reverse().map(([r, da]) => P(a0 + da, r))])
    inlays.push([P(a0 - 0.05, 0.112), P(a0 + 0.05, 0.112), P(a0 + 0.2, RL - 0.014), P(a0 - 0.2, RL - 0.014)])
  }
  const hubR = 0.074
  const face = (r) => ZF - 0.026 * (1 - clamp(r / RL, 0, 1) ** 1.6)
  const p = patch({
    outer: ellipsePoly(0, 0, RL, RL, 96), h: 0.012, base: null,
    regions: [...spokes.map((s) => ({ name: 'alloy', poly: s })), ...inlays.map((s) => ({ name: 'alloyDark', poly: s })), { name: 'alloy', poly: ellipsePoly(0, 0, hubR, hubR, 48) }, { name: 'alloyDark', poly: ellipsePoly(0, 0, 0.032, 0.032, 28) }],
    map: (u, v) => { const r = Math.hypot(u, v); return [u, v, face(r) + (r < 0.032 ? 0.005 * sstep(0.032, 0.024, r) : 0)] },
  })
  // os bolsões ficam rebaixados em relação à face usinada
  p.emit(W, 'alloy', 'alloy')
  p.emit(W, 'alloyDark', 'alloyDark', { offset: -0.004 })
  p.wall(W, ['alloy', 'alloyDark'], 'alloyDark', () => [0, 0, -0.035], { filter: (q) => Math.hypot(q[0], q[1]) < RL - 0.002 })
  p.wall(W, ['alloy'], 'alloyDark', () => [0, 0, -0.008], { filter: (q) => Math.hypot(q[0], q[1]) < RL - 0.002 })
  {
    const pts = [[RL - 0.004, ZF - 0.04], [RL, ZF - 0.002], [RL + 0.007, ZF + 0.005], [RIM + 0.004, ZF + 0.01], [RIM + 0.011, ZF + 0.006], [RIM + 0.012, ZF - 0.004]].map(([r, z]) => new THREE.Vector2(r, z))
    const c = new THREE.SplineCurve(pts).getPoints(16)
    const g = new THREE.LatheGeometry(c, 72)
    g.rotateX(Math.PI / 2)
    W.addGeo('alloy', g, { invert: true })
  }
  {
    const g = new THREE.CylinderGeometry(RL - 0.002, RL - 0.002, 0.16, 48, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, ZF - 0.08 - 0.035)
    W.addGeo('alloyDark', g, { invert: true })
    const d = new THREE.CylinderGeometry(0.155, 0.155, 0.022, 48); d.rotateX(Math.PI / 2); d.translate(0, 0, ZF - 0.085)
    W.addGeo('disc', d)
    const hb = new THREE.CylinderGeometry(0.08, 0.08, 0.05, 32); hb.rotateX(Math.PI / 2); hb.translate(0, 0, ZF - 0.066)
    W.addGeo('alloyDark', hb)
    const back = new THREE.CircleGeometry(RL + 0.02, 48); back.translate(0, 0, ZF - 0.17)
    W.addGeo('under', back)
    const backIn = new THREE.CircleGeometry(RIM + 0.01, 48); backIn.rotateY(Math.PI); backIn.translate(0, 0, -0.088)
    W.addGeo('under', backIn)
    const cal = new THREE.BoxGeometry(0.11, 0.055, 0.05); cal.translate(0.02, 0.14, ZF - 0.08)
    W.addGeo('alloyDark', cal)
  }
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + Math.PI / 2 + Math.PI / 5
    const g = new THREE.CylinderGeometry(0.008, 0.009, 0.016, 6); g.rotateX(Math.PI / 2); g.translate(Math.cos(a) * 0.052, Math.sin(a) * 0.052, face(0.052) + 0.007)
    W.addGeo('chrome', g, { crease: 0.5 })
  }
}

export function buildWheels(B, root) {
  const W = new Buckets()
  tyre(W)
  rim(W)
  const geos = new Map()
  for (const name of W.b.keys()) geos.set(name, mergeVertices(W.toGeometry(name), 1e-5))
  for (const [x, side, tag] of [[S.AXF, -1, 'FL'], [S.AXF, 1, 'FR'], [S.AXR, -1, 'RL'], [S.AXR, 1, 'RR']]) {
    const g = new THREE.Group()
    g.name = 'wheel_' + tag
    g.position.set(x, S.WR, side * S.TRACK)
    if (side < 0) g.rotation.y = Math.PI
    g.rotation.z = 0.25 * (x > 0 ? 1 : 2)
    for (const [name, geo] of geos) { const m = new THREE.Mesh(geo, MATERIALS[name]); m.name = `wheel_${tag}_${name}`; g.add(m) }
    root.add(g)
  }
}
