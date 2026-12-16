// Gera public/models/creta.glb — Hyundai Creta Ultimate (2ª geração, Brasil), Azul Abyss com teto preto.
// Uso:  node scripts/build-creta.mjs [saida.glb]
// Eixos: +x = frente, +y = cima, lado do motorista = -z. Unidades em metros.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'
import { Buckets } from './hilux/lib.mjs'
import { exportGLB } from './hilux/export.mjs'
import { MATERIALS } from './creta/materials.mjs'
import { buildBody } from './creta/body.mjs'
import { buildFront, PLATE_FRONT } from './creta/front.mjs'
import { buildRear, PLATE_REAR } from './creta/rear.mjs'
import { buildWheels } from './creta/wheels.mjs'
import { buildDetails } from './creta/details.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const out = process.argv[2] || path.join(here, '..', 'public', 'models', 'creta.glb')
const only = process.env.CRETA_ONLY ? process.env.CRETA_ONLY.split(',') : null
const want = (k) => !only || only.includes(k)

const B = new Buckets()
const root = new THREE.Group()
root.name = 'HyundaiCretaUltimate'
const t0 = Date.now()
const step = (name, fn) => { const t = Date.now(); fn(); console.log(`  ${name}: ${((Date.now() - t) / 1000).toFixed(1)}s`) }

if (want('body')) step('carroceria', () => buildBody(B))
if (want('front')) step('frente', () => buildFront(B))
if (want('rear')) step('traseira', () => buildRear(B))
if (want('details')) step('detalhes', () => buildDetails(B))
if (want('wheels')) step('rodas', () => buildWheels(B, root))

let tris = 0
const box = new THREE.Box3()
for (const name of B.b.keys()) {
  const geo = B.toGeometry(name)
  if (!MATERIALS[name]) throw new Error('material desconhecido: ' + name)
  const mesh = new THREE.Mesh(geo, MATERIALS[name])
  mesh.name = name
  root.add(mesh)
  tris += geo.index.count / 3
  geo.computeBoundingBox(); box.union(geo.boundingBox)
  if (name === 'paint') console.log(`largura da carroceria: ${(geo.boundingBox.max.z * 2).toFixed(3)} m`)
}
root.traverse((o) => { if (o.isMesh && o.parent !== root) tris += o.geometry.index.count / 3 })
// Pontos de fixação das placas (lidos pelo visualizador do site)
for (const [name, [x, y]] of [['plate_front', PLATE_FRONT], ['plate_rear', PLATE_REAR]]) {
  const o = new THREE.Object3D()
  o.name = name
  o.position.set(x, y, 0)
  root.add(o)
}
const f = (v) => v.toFixed(3)
console.log(`caixa: x ${f(box.min.x)}..${f(box.max.x)}  y ${f(box.min.y)}..${f(box.max.y)}  z ${f(box.min.z)}..${f(box.max.z)}`)
console.log(`placas: frente ${PLATE_FRONT.map(f)}  traseira ${PLATE_REAR.map(f)}`)
console.log(`triângulos: ${Math.round(tris)}  (geometria em ${((Date.now() - t0) / 1000).toFixed(1)}s)`)
await exportGLB(root, out)
console.log(`${out}: ${(fs.statSync(out).size / 1024).toFixed(0)} kB`)
