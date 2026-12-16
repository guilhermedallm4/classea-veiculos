// Rodas de liga 17" bicolor (5 raios diamantados com rebaixos pretos) + pneus 205/45 R17.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Buckets, patch, rounded, ellipsePoly, roundedPoly, clamp, sstep } from '../hilux/lib.mjs'
import { MATERIALS } from './materials.mjs'
import * as S from './shape.mjs'

const RT = S.WR, HW = 0.1025 // raio e meia largura do pneu
const RIM = 0.2159 // 17"

function tyre(W) {
  const prof = rounded([[-0.086, RIM + 0.004], [-HW - 0.009, 0.258], [-HW + 0.01, RT], [HW - 0.01, RT], [HW + 0.009, 0.258], [0.086, RIM + 0.004]], [0, 0.07, 0.028, 0.028, 0.07, 0])
  const NT = 240, NS = 40
  const pitch = (Math.PI * 2) / 48
  const frac = (v) => v - Math.floor(v)
  const groove = (th, w) => {
    const aw = Math.abs(w)
    if (aw > HW) return 0
    let g = 0
    for (const c of [-0.052, -0.018, 0.018, 0.052]) g = Math.max(g, 1 - sstep(0.004, 0.0065, Math.abs(w - c)))
    const k = th / pitch
    if (aw > 0.06) g = Math.max(g, Math.abs(frac(k + (w > 0 ? 0.5 : 0)) - 0.5) < 0.14 ? 1 : 0)
    return g
  }
  const P = (th, s) => {
    const q = prof.at(s * prof.len)
    const w = q[0]
    let r = q[1]
    if (r > RT - 0.02) r -= 0.006 * groove(th, w) * sstep(RT - 0.02, RT - 0.008, r)
    const bulge = 0.0025 * (1 - sstep(0.0, 0.005, Math.abs(q[1] - 0.238)))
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
    const ox = p[0] / cr * (cr - 0.26), oy = p[1] / cr * (cr - 0.26), oz = p[2]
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
  const RL = 0.197 // início do aro
  const ZF = 0.07 // plano da face externa
  const spokes = [], slots = []
  const rot = (pts, a) => pts.map(([r, t]) => [Math.cos(a) * r - Math.sin(a) * t, Math.sin(a) * r + Math.cos(a) * t])
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + Math.PI / 2
    // raio largo que abre em direção ao aro (coordenadas: r radial, t tangencial)
    spokes.push(rot([[0.03, -0.034], [0.11, -0.04], [RL + 0.006, -0.073], [RL + 0.006, 0.073], [0.11, 0.04], [0.03, 0.034]], a))
    // rebaixo preto central (bicolor)
    slots.push(rot(roundedPoly([[0.082, -0.012], [0.176, -0.034], [0.176, 0.034], [0.082, 0.012]], 0.008, 0.008), a))
  }
  const hubR = 0.062
  const face = (r) => ZF - 0.026 * (1 - clamp(r / RL, 0, 1) ** 1.5)
  const inSlot = (u, v) => { for (const s of slots) { let c = false; for (let i = 0, j = s.length - 1; i < s.length; j = i++) if ((s[i][1] > v) !== (s[j][1] > v) && u < ((s[j][0] - s[i][0]) * (v - s[i][1])) / (s[j][1] - s[i][1]) + s[i][0]) c = !c; if (c) return true } return false }
  const p = patch({
    outer: ellipsePoly(0, 0, RL, RL, 100), h: 0.011, base: null,
    regions: [...spokes.map((s) => ({ name: 'alloy', poly: s })), { name: 'alloy', poly: ellipsePoly(0, 0, hubR, hubR, 48) }, ...slots.map((s) => ({ name: 'slot', poly: s })), { name: 'cap', poly: ellipsePoly(0, 0, 0.03, 0.03, 28) }],
    map: (u, v) => { const r = Math.hypot(u, v); return [u, v, face(r) + (r < 0.03 ? 0.005 * sstep(0.03, 0.022, r) : 0)] },
  })
  p.emit(W, 'alloy', 'alloy')
  p.emit(W, 'slot', 'alloyDark', { offset: -0.007 })
  p.emit(W, 'cap', 'alloyDark')
  p.wall(W, ['alloy'], 'alloyDark', (q, n, uv) => [0, 0, inSlot(uv[0] * 0.98, uv[1] * 0.98) && Math.hypot(uv[0], uv[1]) > 0.07 ? -0.007 : -0.03], { filter: (q) => Math.hypot(q[0], q[1]) < RL - 0.002 && Math.hypot(q[0], q[1]) > 0.031 })
  // aro (flange) — perfil torneado
  {
    const pts = [[RL - 0.004, ZF - 0.04], [RL, ZF - 0.002], [RL + 0.007, ZF + 0.006], [RIM + 0.003, ZF + 0.011], [RIM + 0.01, ZF + 0.008], [RIM + 0.011, ZF - 0.004]].map(([r, z]) => new THREE.Vector2(r, z))
    const c = new THREE.SplineCurve(pts).getPoints(14)
    const g = new THREE.LatheGeometry(c, 72)
    g.rotateX(Math.PI / 2)
    W.addGeo('alloy', g, { invert: true })
  }
  // tambor interno, disco e pinça
  {
    const g = new THREE.CylinderGeometry(RL - 0.002, RL - 0.002, 0.16, 48, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, ZF - 0.08 - 0.03)
    W.addGeo('alloyDark', g, { invert: true })
    const d = new THREE.CylinderGeometry(0.142, 0.142, 0.022, 48); d.rotateX(Math.PI / 2); d.translate(0, 0, ZF - 0.075)
    W.addGeo('disc', d)
    const hb = new THREE.CylinderGeometry(0.07, 0.07, 0.045, 28); hb.rotateX(Math.PI / 2); hb.translate(0, 0, ZF - 0.055)
    W.addGeo('alloyDark', hb)
    const back = new THREE.CircleGeometry(RL + 0.02, 48); back.translate(0, 0, ZF - 0.165)
    W.addGeo('under', back)
    const backIn = new THREE.CircleGeometry(RIM + 0.01, 48); backIn.rotateY(Math.PI); backIn.translate(0, 0, -0.085)
    W.addGeo('under', backIn)
    const cal = new THREE.BoxGeometry(0.1, 0.055, 0.045); cal.translate(0.02, 0.125, ZF - 0.072)
    W.addGeo('alloyDark', cal)
  }
  // 4 parafusos
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4
    const g = new THREE.CylinderGeometry(0.007, 0.008, 0.012, 6); g.rotateX(Math.PI / 2); g.translate(Math.cos(a) * 0.046, Math.sin(a) * 0.046, face(0.046) + 0.004)
    W.addGeo('alloyDark', g, { crease: 0.5 })
  }
}

export function buildWheels(B, root) {
  const W = new Buckets()
  tyre(W)
  rim(W)
  const geos = new Map()
  // giro da roda embutido na geometria (mantém a caixa envolvente exata no visualizador)
  for (const name of W.b.keys()) { const g = mergeVertices(W.toGeometry(name), 1e-5); g.rotateZ(0.3); geos.set(name, g) }
  for (const [x, side, tag] of [[S.AXF, -1, 'FL'], [S.AXF, 1, 'FR'], [S.AXR, -1, 'RL'], [S.AXR, 1, 'RR']]) {
    const g = new THREE.Group()
    g.name = 'wheel_' + tag
    g.position.set(x, S.WR, side * S.TRACK)
    if (side < 0) g.rotation.y = Math.PI
    for (const [name, geo] of geos) { const m = new THREE.Mesh(geo, MATERIALS[name]); m.name = `wheel_${tag}_${name}`; g.add(m) }
    root.add(g)
  }
}
