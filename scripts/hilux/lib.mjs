// Ferramentas de geometria usadas pelo gerador da Hilux (scripts/build-hilux.mjs).
// Ideia central: superfícies analíticas (loft de seções / campos de altura) amostradas numa
// triangulação de Delaunay com restrições (CDT) em espaço de parâmetros. Assim os recortes
// (vidros, caixas de roda, grade, faróis) têm bordas exatas e a superfície continua lisa.
import * as THREE from 'three'
import cdt2d from 'cdt2d'
import cleanPSLG from 'clean-pslg'
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** 1 dentro de [a,b], caindo suavemente a 0 em uma faixa w. */
export const band = (a, b, w, v) => sstep(a - w, a, v) * (1 - sstep(b, b + w, v))

/** Interpolação suave (Catmull-Rom monotônica simples) de uma tabela [[x,y],...] ordenada por x. */
export function curve(table) {
  const n = table.length
  const xs = table.map((p) => p[0]), ys = table.map((p) => p[1])
  const m = new Array(n)
  for (let i = 0; i < n; i++) {
    if (i === 0) m[i] = (ys[1] - ys[0]) / (xs[1] - xs[0])
    else if (i === n - 1) m[i] = (ys[n - 1] - ys[n - 2]) / (xs[n - 1] - xs[n - 2])
    else {
      const d0 = (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]), d1 = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i])
      m[i] = d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1)
    }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0]
    if (x >= xs[n - 1]) return ys[n - 1]
    let i = 0
    while (x > xs[i + 1]) i++
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h
    const t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]
  }
}

/**
 * Polilinha 2D com cantos arredondados, avaliada exatamente por comprimento de arco.
 * pts: [[a,b],...]; radii: raio por ponto (extremos ignorados). Retorna { len, at(s) -> [a,b,ta,tb], cornerS[] }.
 */
export function rounded(pts, radii) {
  const n = pts.length
  const pieces = []
  const cornerS = new Array(n).fill(0)
  let cur = pts[0]
  let len = 0
  const tl = new Array(n).fill(0)
  const segLen = (i) => Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])
  const info = new Array(n)
  for (let i = 1; i < n - 1; i++) {
    const A = pts[i - 1], B = pts[i], C = pts[i + 1]
    const l1 = segLen(i - 1), l2 = segLen(i)
    const d1 = [(A[0] - B[0]) / l1, (A[1] - B[1]) / l1], d2 = [(C[0] - B[0]) / l2, (C[1] - B[1]) / l2]
    const cos = clamp(d1[0] * d2[0] + d1[1] * d2[1], -1, 1)
    const th = Math.acos(cos) // ângulo interno
    let r = radii[i] || 0
    if (r < 1e-6 || th > Math.PI - 1e-3 || l1 < 1e-9 || l2 < 1e-9) { info[i] = null; continue }
    let t = r / Math.tan(th / 2)
    const maxT = 0.48 * Math.min(l1, l2)
    if (t > maxT) { t = maxT; r = t * Math.tan(th / 2) }
    tl[i] = t
    info[i] = { d1, d2, r, th }
  }
  for (let i = 0; i < n - 1; i++) {
    const A = pts[i], B = pts[i + 1]
    const l = segLen(i)
    const s0 = tl[i], s1 = l - tl[i + 1]
    const dx = l > 1e-12 ? (B[0] - A[0]) / l : 1, dy = l > 1e-12 ? (B[1] - A[1]) / l : 0
    if (i === 0) cornerS[0] = 0
    if (s1 - s0 > 1e-9) {
      pieces.push({ type: 0, s: len, l: s1 - s0, p: [A[0] + dx * s0, A[1] + dy * s0], d: [dx, dy] })
      len += s1 - s0
    }
    if (i + 1 < n - 1) {
      const inf = info[i + 1]
      if (inf) {
        const Bp = pts[i + 1]
        const bis = [inf.d1[0] + inf.d2[0], inf.d1[1] + inf.d2[1]]
        const bl = Math.hypot(bis[0], bis[1])
        const cd = inf.r / Math.sin(inf.th / 2)
        const c = [Bp[0] + (bis[0] / bl) * cd, Bp[1] + (bis[1] / bl) * cd]
        const p0 = [Bp[0] + inf.d1[0] * tl[i + 1], Bp[1] + inf.d1[1] * tl[i + 1]]
        const a0 = Math.atan2(p0[1] - c[1], p0[0] - c[0])
        const sweep = Math.PI - inf.th
        const cross = -inf.d1[0] * inf.d2[1] + inf.d1[1] * inf.d2[0] // sentido da curva
        const dir = cross > 0 ? 1 : -1
        const al = inf.r * sweep
        pieces.push({ type: 1, s: len, l: al, c, r: inf.r, a0, dir, sweep })
        cornerS[i + 1] = len + al / 2
        len += al
      } else cornerS[i + 1] = len
    }
  }
  cornerS[n - 1] = len
  void cur
  const at = (s) => {
    s = clamp(s, 0, len)
    let k = 0
    while (k < pieces.length - 1 && s > pieces[k].s + pieces[k].l) k++
    const pc = pieces[k]
    const u = s - pc.s
    if (pc.type === 0) return [pc.p[0] + pc.d[0] * u, pc.p[1] + pc.d[1] * u, pc.d[0], pc.d[1]]
    const a = pc.a0 + pc.dir * (u / pc.r)
    const ca = Math.cos(a), sa = Math.sin(a)
    return [pc.c[0] + pc.r * ca, pc.c[1] + pc.r * sa, -sa * pc.dir, ca * pc.dir]
  }
  return { len, at, cornerS }
}

/** Polígono fechado com cantos arredondados -> lista de pontos amostrados (passo ~step). */
export function roundedPoly(pts, radii, step = 0.01) {
  const n = pts.length
  const r = typeof radii === 'number' ? pts.map(() => radii) : radii
  // fecha repetindo pontos: começa no meio da primeira aresta
  const mid = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2]
  const P = [mid], R = [0]
  for (let i = 1; i <= n; i++) { P.push(pts[i % n]); R.push(r[i % n]) }
  P.push(mid); R.push(0)
  const c = rounded(P, R)
  const k = Math.max(8, Math.ceil(c.len / step))
  const out = []
  for (let i = 0; i < k; i++) { const p = c.at((i / k) * c.len); out.push([p[0], p[1]]) }
  return out
}

export function ellipsePoly(cx, cy, rx, ry, n = 48) {
  const o = []
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]) }
  return o
}

export function pointInPoly(poly, x, y) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
function segDist2(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay
  const l2 = dx * dx + dy * dy
  const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0
  const qx = ax + dx * t - px, qy = ay + dy * t - py
  return qx * qx + qy * qy
}
/** Distância com sinal a um polígono fechado (negativa dentro). */
export function polyDist(poly, x, y) {
  let d2 = Infinity
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) d2 = Math.min(d2, segDist2(x, y, poly[j][0], poly[j][1], poly[i][0], poly[i][1]))
  const d = Math.sqrt(d2)
  return pointInPoly(poly, x, y) ? -d : d
}
/** Encolhe/expande um polígono (aprox.) deslocando cada vértice pela normal média. Positivo = para fora. */
export function offsetPoly(poly, d) {
  const n = poly.length
  let area = 0
  for (let i = 0, j = n - 1; i < n; j = i++) area += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]
  const sg = area > 0 ? 1 : -1
  return poly.map((p, i) => {
    const a = poly[(i - 1 + n) % n], b = poly[(i + 1) % n]
    let tx = b[0] - a[0], ty = b[1] - a[1]
    const l = Math.hypot(tx, ty) || 1
    tx /= l; ty /= l
    return [p[0] + ty * d * sg, p[1] - tx * d * sg]
  })
}
export function resample(poly, step, closed = true) {
  const out = []
  const n = poly.length
  const m = closed ? n : n - 1
  for (let i = 0; i < m; i++) {
    const a = poly[i], b = poly[(i + 1) % n]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const k = Math.max(1, Math.ceil(l / step))
    for (let j = 0; j < k; j++) out.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)])
  }
  if (!closed) out.push(poly[n - 1])
  return out
}

// ---------------------------------------------------------------------------------------------
// Baldes de geometria por material
// ---------------------------------------------------------------------------------------------
export class Buckets {
  constructor() { this.b = new Map() }
  get(name) {
    if (!this.b.has(name)) this.b.set(name, { pos: [], nrm: [], idx: [] })
    return this.b.get(name)
  }
  /** Adiciona triângulos crus. mirror: também a cópia espelhada em z. */
  addRaw(name, pos, nrm, idx, mirror = false) {
    const k = this.get(name)
    const base = k.pos.length / 3
    for (let i = 0; i < pos.length; i++) { k.pos.push(pos[i]); k.nrm.push(nrm[i]) }
    for (let i = 0; i < idx.length; i++) k.idx.push(base + idx[i])
    if (mirror) {
      const b2 = k.pos.length / 3
      for (let i = 0; i < pos.length; i += 3) { k.pos.push(pos[i], pos[i + 1], -pos[i + 2]); k.nrm.push(nrm[i], nrm[i + 1], -nrm[i + 2]) }
      for (let i = 0; i < idx.length; i += 3) k.idx.push(b2 + idx[i], b2 + idx[i + 2], b2 + idx[i + 1])
    }
  }
  /** Adiciona uma BufferGeometry do three (com matriz opcional). crease: ângulo p/ normais vincadas. */
  addGeo(name, geo, { matrix, mirror = false, crease, invert = false } = {}) {
    let g = geo
    if (crease !== undefined) g = toCreasedNormals(g, crease)
    if (matrix) { g = g.clone(); g.applyMatrix4(matrix) }
    if (!g.attributes.normal) g.computeVertexNormals()
    const p = g.attributes.position, n = g.attributes.normal
    const pos = [], nrm = [], idx = []
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nrm.push(n.getX(i), n.getY(i), n.getZ(i)) }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i))
    else for (let i = 0; i < p.count; i++) idx.push(i)
    const flip = !!(matrix && matrix.determinant() < 0) !== invert
    if (invert) for (let i = 0; i < nrm.length; i++) nrm[i] = -nrm[i]
    if (flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t }
    this.addRaw(name, pos, nrm, idx, mirror)
  }
  toGeometry(name) {
    const k = this.get(name)
    let g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(k.pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(k.nrm, 3))
    g.setIndex(k.idx)
    g = mergeVertices(g, 1e-5)
    return g
  }
}

// ---------------------------------------------------------------------------------------------
// Patch: triangulação conforme em (u,v) + mapeamento analítico para 3D
// ---------------------------------------------------------------------------------------------
/**
 * opts:
 *  outer:   polígono [[u,v]...] do domínio
 *  regions: [{ name, poly }] — a última que contém o centróide vence; name null = furo
 *  lines:   polilinhas extras de restrição [[...]]
 *  h:       espaçamento da malha; fine: [{ poly, h }] regiões com malha mais fina
 *  map(u,v) -> [x,y,z]
 *  flip:    inverte a orientação (normal = dP/du x dP/dv, ou o oposto)
 *  base:    nome da região padrão
 *  eps:     passo das diferenças finitas
 */
export function patch(opts) {
  const { outer, regions = [], lines = [], h, map, flip = false, base = 'base', eps = 0.002, fine = [], outerStep } = opts
  let pts = []
  const edges = []
  const segs = [] // p/ teste de distância
  const addLoop = (poly, closed, step) => {
    const rs = resample(poly, step, closed)
    const b = pts.length
    for (const p of rs) pts.push([p[0], p[1]])
    const n = rs.length
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      edges.push([b + i, b + ((i + 1) % n)])
      segs.push([rs[i], rs[(i + 1) % n]])
    }
  }
  const stepAt = (poly) => {
    // usa malha fina se o polígono estiver dentro de uma região fina
    let s = h
    for (const f of fine) if (pointInPoly(f.poly, poly[0][0], poly[0][1])) s = Math.min(s, f.h)
    return s
  }
  addLoop(outer, true, outerStep || h)
  for (const r of regions) addLoop(r.poly, true, r.step || stepAt(r.poly))
  for (const l of lines) addLoop(l, false, stepAt(l))
  // grade hexagonal de pontos internos
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
  for (const p of outer) { u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]) }
  // índice espacial simples dos segmentos
  const cell = h * 2
  const grid = new Map()
  const key = (i, j) => i * 100003 + j
  for (const s of segs) {
    const a = s[0], b = s[1]
    const i0 = Math.floor((Math.min(a[0], b[0]) - h) / cell), i1 = Math.floor((Math.max(a[0], b[0]) + h) / cell)
    const j0 = Math.floor((Math.min(a[1], b[1]) - h) / cell), j1 = Math.floor((Math.max(a[1], b[1]) + h) / cell)
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = key(i, j)
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k).push(s)
    }
  }
  const nearSeg = (u, v, dmin) => {
    const l = grid.get(key(Math.floor(u / cell), Math.floor(v / cell)))
    if (!l) return false
    const d2 = dmin * dmin
    for (const s of l) if (segDist2(u, v, s[0][0], s[0][1], s[1][0], s[1][1]) < d2) return true
    return false
  }
  const fill = (hh, inside) => {
    const dv = hh * 0.866
    let row = 0
    for (let v = v0 + dv * 0.5; v < v1; v += dv, row++) {
      for (let u = u0 + (row % 2 ? hh * 0.5 : hh * 0.25); u < u1; u += hh) {
        if (!inside(u, v)) continue
        if (nearSeg(u, v, hh * 0.5)) continue
        pts.push([u, v])
      }
    }
  }
  fill(h, (u, v) => pointInPoly(outer, u, v) && !fine.some((f) => pointInPoly(f.poly, u, v)))
  for (const f of fine) fill(f.h, (u, v) => pointInPoly(outer, u, v) && pointInPoly(f.poly, u, v))

  cleanPSLG(pts, edges)
  const tris = cdt2d(pts, edges, { exterior: true, interior: true })

  // classifica triângulos
  const byRegion = new Map()
  const triRegion = []
  for (const t of tris) {
    const cu = (pts[t[0]][0] + pts[t[1]][0] + pts[t[2]][0]) / 3, cv = (pts[t[0]][1] + pts[t[1]][1] + pts[t[2]][1]) / 3
    const ins = pointInPoly(outer, cu, cv)
    let name = ins ? base : null
    if (ins) for (const r of regions) if (pointInPoly(r.poly, cu, cv)) name = r.name
    triRegion.push(name)
    if (name === null) continue
    // orientação CCW em uv
    const a = pts[t[0]], b = pts[t[1]], c = pts[t[2]]
    const ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if (Math.abs(ar) < 1e-12) { triRegion[triRegion.length - 1] = null; continue }
    const tri = (ar > 0) !== flip ? [t[0], t[1], t[2]] : [t[0], t[2], t[1]]
    if (!byRegion.has(name)) byRegion.set(name, [])
    byRegion.get(name).push(tri)
  }
  // posições e normais
  const pos = new Float64Array(pts.length * 3), nrm = new Float64Array(pts.length * 3)
  const used = new Uint8Array(pts.length)
  for (const l of byRegion.values()) for (const t of l) { used[t[0]] = used[t[1]] = used[t[2]] = 1 }
  const evalN = (u, v) => {
    const a = map(u + eps, v), b = map(u - eps, v), c = map(u, v + eps), d = map(u, v - eps)
    const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2]
    const vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2]
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    const l = Math.hypot(nx, ny, nz) || 1
    const s = flip ? -1 : 1
    return [(nx / l) * s, (ny / l) * s, (nz / l) * s]
  }
  for (let i = 0; i < pts.length; i++) {
    if (!used[i]) continue
    const p = map(pts[i][0], pts[i][1])
    pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]
    const n = evalN(pts[i][0], pts[i][1])
    nrm[i * 3] = n[0]; nrm[i * 3 + 1] = n[1]; nrm[i * 3 + 2] = n[2]
  }
  return {
    pts, pos, nrm, byRegion,
    /** Emite uma região num balde. offset: desloca pela normal; inward: inverte (forro interno). */
    emit(buckets, region, material, { mirror = false, offset = 0, inward = false, filter } = {}) {
      let l = byRegion.get(region)
      if (!l) return
      if (filter) l = l.filter((t) => filter((pos[t[0] * 3] + pos[t[1] * 3] + pos[t[2] * 3]) / 3, (pos[t[0] * 3 + 1] + pos[t[1] * 3 + 1] + pos[t[2] * 3 + 1]) / 3, (pos[t[0] * 3 + 2] + pos[t[1] * 3 + 2] + pos[t[2] * 3 + 2]) / 3))
      const remap = new Map()
      const P = [], N = [], I = []
      for (const t of l) {
        const tt = inward ? [t[0], t[2], t[1]] : t
        for (const vi of tt) {
          let k = remap.get(vi)
          if (k === undefined) {
            k = P.length / 3
            remap.set(vi, k)
            const s = inward ? -1 : 1
            P.push(pos[vi * 3] + nrm[vi * 3] * offset, pos[vi * 3 + 1] + nrm[vi * 3 + 1] * offset, pos[vi * 3 + 2] + nrm[vi * 3 + 2] * offset)
            N.push(nrm[vi * 3] * s, nrm[vi * 3 + 1] * s, nrm[vi * 3 + 2] * s)
          }
          I.push(k)
        }
      }
      buckets.addRaw(material, P, N, I, mirror)
    },
    /**
     * Parede extrudada nas bordas do conjunto de regiões `keep` (onde o vizinho não está em keep).
     * dir(p, n) -> vetor de deslocamento [dx,dy,dz]. filter(u,v) seleciona arestas.
     */
    wall(buckets, keep, material, dir, { mirror = false, filter, outside = true } = {}) {
      const ks = new Set(keep)
      const edgeMap = new Map()
      for (const [name, l] of byRegion) {
        if (!ks.has(name)) continue
        for (const t of l) for (let e = 0; e < 3; e++) {
          const a = t[e], b = t[(e + 1) % 3]
          const k1 = a + '_' + b, k2 = b + '_' + a
          if (edgeMap.has(k2)) edgeMap.delete(k2)
          else edgeMap.set(k1, [a, b])
        }
      }
      const P = [], N = [], I = []
      const vmap = new Map()
      const acc = []
      const vert = (vi) => {
        let k = vmap.get(vi)
        if (k === undefined) {
          k = P.length / 3
          vmap.set(vi, k)
          const p = [pos[vi * 3], pos[vi * 3 + 1], pos[vi * 3 + 2]], n = [nrm[vi * 3], nrm[vi * 3 + 1], nrm[vi * 3 + 2]]
          const d = dir(p, n, pts[vi])
          P.push(p[0], p[1], p[2], p[0] + d[0], p[1] + d[1], p[2] + d[2])
          N.push(0, 0, 0, 0, 0, 0)
          acc.push(k)
        }
        return k
      }
      for (const [a, b] of edgeMap.values()) {
        if (filter && !(filter([pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]], pts[a]) && filter([pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]], pts[b]))) continue
        const ka = vert(a), kb = vert(b)
        // quad: a, b, b', a'  (a->b é CCW do lado mantido; parede vira para fora)
        const tri1 = outside ? [kb, ka, ka + 1] : [ka, kb, ka + 1]
        const tri2 = outside ? [kb, ka + 1, kb + 1] : [kb, kb + 1, ka + 1]
        for (const t of [tri1, tri2]) {
          const ax = P[t[0] * 3], ay = P[t[0] * 3 + 1], az = P[t[0] * 3 + 2]
          const ux = P[t[1] * 3] - ax, uy = P[t[1] * 3 + 1] - ay, uz = P[t[1] * 3 + 2] - az
          const vx = P[t[2] * 3] - ax, vy = P[t[2] * 3 + 1] - ay, vz = P[t[2] * 3 + 2] - az
          const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
          for (const k of t) { N[k * 3] += nx; N[k * 3 + 1] += ny; N[k * 3 + 2] += nz }
          I.push(...t)
        }
      }
      for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l }
      buckets.addRaw(material, P, N, I, mirror)
    },
  }
}

/**
 * Varre um perfil 2D fechado ao longo de um caminho 3D. frame(i) opcional devolve {n, b} (eixos do perfil).
 * path: [[x,y,z]...]; profile: [[a,b]...] (a ao longo de `n`, b ao longo de `b`); up: vetor de referência.
 */
export function sweep(path, profile, { up = [0, 1, 0], closed = false, caps = true, crease = 0.6, scale } = {}) {
  const n = path.length, m = profile.length
  const pos = []
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2])
  const upv = V(up)
  for (let i = 0; i < n; i++) {
    const p = V(path[i])
    const a = V(path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)]), b = V(path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)])
    const t = b.sub(a).normalize()
    const side = new THREE.Vector3().crossVectors(upv, t).normalize()
    const nn = new THREE.Vector3().crossVectors(t, side).normalize()
    const sc = scale ? scale(i / (n - 1)) : 1
    for (let j = 0; j < m; j++) {
      const q = p.clone().addScaledVector(side, profile[j][0] * sc).addScaledVector(nn, profile[j][1] * sc)
      pos.push(q.x, q.y, q.z)
    }
  }
  const idx = []
  const rings = closed ? n : n - 1
  for (let i = 0; i < rings; i++) for (let j = 0; j < m; j++) {
    const a = i * m + j, b = i * m + ((j + 1) % m), c = ((i + 1) % n) * m + j, d = ((i + 1) % n) * m + ((j + 1) % m)
    idx.push(a, c, b, b, c, d)
  }
  { // garante faces para fora
    const c = new THREE.Vector3()
    for (let j = 0; j < m; j++) c.add(new THREE.Vector3(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]))
    c.multiplyScalar(1 / m)
    const P = (k) => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2])
    const fn = P(idx[1]).sub(P(idx[0])).cross(P(idx[2]).sub(P(idx[0])))
    const mid = P(idx[0]).add(P(idx[2])).multiplyScalar(0.5)
    if (fn.dot(mid.sub(c)) < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t }
  }
  if (caps && !closed) {
    for (const [ring, fl0] of [[0, false], [n - 1, true]]) {
      // orientação da tampa: normal deve apontar para fora do caminho
      const q0 = V(path[ring]), q1 = V(path[ring === 0 ? 1 : n - 2])
      const outward = q0.clone().sub(q1)
      const A = new THREE.Vector3(pos[ring * m * 3], pos[ring * m * 3 + 1], pos[ring * m * 3 + 2]), Bv = new THREE.Vector3(pos[(ring * m + 1) * 3], pos[(ring * m + 1) * 3 + 1], pos[(ring * m + 1) * 3 + 2])
      const fl = A.clone().sub(q0).cross(Bv.clone().sub(q0)).dot(outward) < 0
      void fl0
      const base = pos.length / 3
      let cx = 0, cy = 0, cz = 0
      for (let j = 0; j < m; j++) { const k = (ring * m + j) * 3; cx += pos[k]; cy += pos[k + 1]; cz += pos[k + 2]; pos.push(pos[k], pos[k + 1], pos[k + 2]) }
      pos.push(cx / m, cy / m, cz / m)
      for (let j = 0; j < m; j++) {
        const a = base + j, b = base + ((j + 1) % m), c = base + m
        if (fl) idx.push(a, c, b); else idx.push(a, b, c)
      }
    }
  }
  let g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g = toCreasedNormals(g, crease)
  return g
}

/** Perfil retangular arredondado [[a,b]...] centrado, largura w (em a) e altura t (em b). */
export function rrect(w, t, r, seg = 3) {
  const o = []
  r = Math.min(r, w / 2 - 1e-5, t / 2 - 1e-5)
  const cs = [[w / 2 - r, t / 2 - r, 0], [-(w / 2 - r), t / 2 - r, 1], [-(w / 2 - r), -(t / 2 - r), 2], [w / 2 - r, -(t / 2 - r), 3]]
  for (const [cx, cy, q] of cs) for (let i = 0; i <= seg; i++) { const a = (q + i / seg) * Math.PI / 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]) }
  return o
}
