// Rodas de liga 18" (6 raios duplos, face usinada) + pneus all-terrain 265/60 R18.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Buckets, patch, rounded, ellipsePoly, clamp, sstep } from './lib.mjs'
import { MATERIALS } from './materials.mjs'
import * as S from './shape.mjs'

const RT = S.WR, HW = 0.1325 // raio e meia largura do pneu
const RIM = 0.2286 // 18"

function tyre(W) {
  const prof = rounded([[-0.108, RIM + 0.004], [-HW - 0.012, 0.305], [-HW + 0.004, RT], [HW - 0.004, RT], [HW + 0.012, 0.305], [0.108, RIM + 0.004]], [0, 0.11, 0.034, 0.034, 0.11, 0])
  const NT = 300, NS = 44
  const pitch = (Math.PI * 2) / 30
  // sulcos da banda de rodagem: blocos em 4 fileiras defasadas + ombros
  const frac = (v) => v - Math.floor(v)
  const groove = (th, w) => {
    const aw = Math.abs(w)
    if (aw > HW + 0.006) return 0
    const k = th / pitch
    let g = 0
    // três sulcos circunferenciais em zigue-zague
    for (const c of [0, 0.05, -0.05]) g = Math.max(g, 1 - sstep(0.0035, 0.007, Math.abs(w - c - 0.007 * (frac(k * 2 + (c ? 0.25 : 0)) < 0.5 ? 1 : -1) * (c === 0 ? 1 : 0.6))))
    // sulcos transversais, defasados por fileira; ombros com garras largas
    const row = Math.floor((w + 0.1) / 0.05)
    const lat = aw > 0.05
      ? Math.abs(frac(k + (w > 0 ? 0.5 : 0)) - 0.5) < 0.16 ? 1 : 0
      : 1 - sstep(0.05, 0.085, Math.abs(frac(k * 2 + row * 0.5 + w * 6) - 0.5))
    return Math.max(g, lat)
  }
  const P = (th, s) => {
    const q = prof.at(s * prof.len)
    const w = q[0]
    let r = q[1]
    if (r > RT - 0.03) r -= 0.008 * groove(th, w) * sstep(RT - 0.03, RT - 0.012, r)
    // friso de proteção na lateral
    r += 0
    const bulge = 0.003 * (1 - sstep(0.0, 0.006, Math.abs(q[1] - 0.262)))
    const ww = w + Math.sign(w) * bulge
    return [Math.cos(th) * r, Math.sin(th) * r, ww]
  }
  const pos = [], nrm = [], idx = []
  const e = 0.0015
  for (let i = 0; i <= NT; i++) for (let j = 0; j <= NS; j++) {
    const th = (i / NT) * Math.PI * 2
    // mais amostras na banda de rodagem
    const sj = j / NS
    const p = P(th, sj)
    const a = P(th + e / RT, sj), b = P(th - e / RT, sj), c = P(th, Math.min(1, sj + 0.002)), d = P(th, Math.max(0, sj - 0.002))
    const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = Math.hypot(...n) || 1
    n = n.map((x) => x / l)
    // normal para fora (longe do toro)
    const cr = Math.hypot(p[0], p[1])
    const ox = p[0] / cr * (cr - 0.3), oy = p[1] / cr * (cr - 0.3), oz = p[2]
    if (n[0] * ox + n[1] * oy + n[2] * oz < 0) n = n.map((x) => -x)
    pos.push(...p); nrm.push(...n)
  }
  for (let i = 0; i < NT; i++) for (let j = 0; j < NS; j++) {
    const a = i * (NS + 1) + j, b = a + NS + 1
    idx.push(a, b, a + 1, a + 1, b, b + 1)
  }
  // confere orientação com a primeira normal
  {
    const [a, b, c] = [idx[0], idx[1], idx[2]].map((k) => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]))
    const fn = b.sub(a).cross(c.sub(a))
    if (fn.dot(new THREE.Vector3(nrm[idx[0] * 3], nrm[idx[0] * 3 + 1], nrm[idx[0] * 3 + 2])) < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t }
  }
  W.addRaw('rubber', pos, nrm, idx)
}

function rim(W) {
  const RL = 0.208 // início do aro
  const ZF = 0.088 // plano da face externa
  const spokes = []
  for (let k = 0; k < 6; k++) {
    const a0 = (k / 6) * Math.PI * 2 + Math.PI / 2
    for (const sgn of [-1, 1]) {
      // cada raio: da região do cubo até o aro, abrindo em "V"
      const ai = a0 + sgn * 0.16, ao = a0 + sgn * 0.215
      const ri = 0.05, ro = RL + 0.006
      const wi = 0.017, wo = 0.0135
      const pi = [Math.cos(ai) * ri, Math.sin(ai) * ri], po = [Math.cos(ao) * ro, Math.sin(ao) * ro]
      const dx = po[0] - pi[0], dy = po[1] - pi[1]
      const l = Math.hypot(dx, dy)
      const nx = -dy / l, ny = dx / l
      spokes.push([[pi[0] + nx * wi, pi[1] + ny * wi], [po[0] + nx * wo, po[1] + ny * wo], [po[0] - nx * wo, po[1] - ny * wo], [pi[0] - nx * wi, pi[1] - ny * wi]])
    }
  }
  const hubR = 0.078
  const face = (r) => ZF - 0.03 * (1 - clamp(r / RL, 0, 1) ** 1.6) - 0.012 * sstep(0.05, 0.02, r) * 0 // côncava
  const p = patch({
    outer: ellipsePoly(0, 0, RL, RL, 96), h: 0.012, base: null,
    regions: [...spokes.map((s) => ({ name: 'alloy', poly: s })), { name: 'alloy', poly: ellipsePoly(0, 0, hubR, hubR, 48) }, { name: 'alloyDark', poly: ellipsePoly(0, 0, 0.034, 0.034, 28) }],
    map: (u, v) => { const r = Math.hypot(u, v); return [u, v, face(r) + (r < 0.034 ? 0.006 * sstep(0.034, 0.026, r) : 0)] },
  })
  p.emit(W, 'alloy', 'alloy')
  p.emit(W, 'alloyDark', 'alloyDark')
  p.wall(W, ['alloy', 'alloyDark'], 'alloyDark', () => [0, 0, -0.035], { filter: (q) => Math.hypot(q[0], q[1]) < RL - 0.002 })
  // aro (flange) — perfil torneado
  {
    const pts = [[RL - 0.004, ZF - 0.04], [RL, ZF - 0.002], [RL + 0.008, ZF + 0.006], [RIM + 0.004, ZF + 0.012], [RIM + 0.012, ZF + 0.008], [RIM + 0.013, ZF - 0.004]].map(([r, z]) => new THREE.Vector2(r, z))
    const c = new THREE.SplineCurve(pts).getPoints(16)
    const g = new THREE.LatheGeometry(c, 72)
    g.rotateX(Math.PI / 2) // eixo y -> z
    W.addGeo('alloy', g, { invert: true })
  }
  // tambor interno, fundo e freio
  {
    const g = new THREE.CylinderGeometry(RL - 0.002, RL - 0.002, 0.2, 48, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, ZF - 0.1 - 0.035)
    W.addGeo('alloyDark', g, { invert: true })
    const d = new THREE.CylinderGeometry(0.165, 0.165, 0.024, 48); d.rotateX(Math.PI / 2); d.translate(0, 0, ZF - 0.09)
    W.addGeo('disc', d)
    const hb = new THREE.CylinderGeometry(0.085, 0.085, 0.05, 32); hb.rotateX(Math.PI / 2); hb.translate(0, 0, ZF - 0.07)
    W.addGeo('alloyDark', hb)
    const back = new THREE.CircleGeometry(RL + 0.02, 48); back.translate(0, 0, ZF - 0.2)
    W.addGeo('under', back)
    const backIn = new THREE.CircleGeometry(RIM + 0.01, 48); backIn.rotateY(Math.PI); backIn.translate(0, 0, -0.105)
    W.addGeo('under', backIn)
    // pinça
    const cal = new THREE.BoxGeometry(0.11, 0.06, 0.05); cal.translate(0.02, 0.15, ZF - 0.085)
    W.addGeo('alloyDark', cal)
  }
  // porcas
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2
    const g = new THREE.CylinderGeometry(0.0085, 0.0095, 0.018, 6); g.rotateX(Math.PI / 2); g.translate(Math.cos(a) * 0.055, Math.sin(a) * 0.055, face(0.055) + 0.008)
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
    g.rotation.z = 0.3 * (x > 0 ? 1 : 2)
    for (const [name, geo] of geos) { const m = new THREE.Mesh(geo, MATERIALS[name]); m.name = `wheel_${tag}_${name}`; g.add(m) }
    root.add(g)
  }
}
