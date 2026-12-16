// Gera public/models/hilux.glb — Toyota Hilux SRX cabine dupla (8ª geração, facelift 2021–2022).
// Uso:  node scripts/build-hilux.mjs [saida.glb]
// Eixos: +x = frente, +y = cima, lado do motorista = -z. Unidades em metros.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'
import { Buckets } from './hilux/lib.mjs'
import { MATERIALS } from './hilux/materials.mjs'
import { buildBody } from './hilux/body.mjs'
import { buildFront } from './hilux/front.mjs'
import { buildRear } from './hilux/rear.mjs'
import { buildWheels } from './hilux/wheels.mjs'
import { buildDetails } from './hilux/details.mjs'
import { exportGLB } from './hilux/export.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const out = process.argv[2] || path.join(here, '..', 'public', 'models', 'hilux.glb')
const only = process.env.HILUX_ONLY ? process.env.HILUX_ONLY.split(',') : null
const want = (k) => !only || only.includes(k)

const B = new Buckets()
const root = new THREE.Group()
root.name = 'ToyotaHiluxSRX'
const t0 = Date.now()
const step = (name, fn) => { const t = Date.now(); fn(); console.log(`  ${name}: ${((Date.now() - t) / 1000).toFixed(1)}s`) }

if (want('body')) step('carroceria', () => buildBody(B))
if (want('front')) step('frente', () => buildFront(B))
if (want('rear')) step('traseira', () => buildRear(B))
if (want('details')) step('detalhes', () => buildDetails(B))
if (want('wheels')) step('rodas', () => buildWheels(B, root))

let tris = 0
for (const name of B.b.keys()) {
  const geo = B.toGeometry(name)
  if (!MATERIALS[name]) throw new Error('material desconhecido: ' + name)
  const mesh = new THREE.Mesh(geo, MATERIALS[name])
  mesh.name = name
  root.add(mesh)
  tris += geo.index.count / 3
}
root.traverse((o) => { if (o.isMesh && o.parent !== root) tris += o.geometry.index.count / 3 })
// Pontos de fixação das placas (lidos pelo visualizador do site)
for (const [name, x, y] of [['plate_front', 2.665, 0.562], ['plate_rear', -2.665, 0.638]]) {
  const o = new THREE.Object3D()
  o.name = name
  o.position.set(x, y, 0)
  root.add(o)
}
console.log(`triângulos: ${Math.round(tris)}  (geometria em ${((Date.now() - t0) / 1000).toFixed(1)}s)`)
await exportGLB(root, out)
console.log(`${out}: ${(fs.statSync(out).size / 1024).toFixed(0)} kB`)
