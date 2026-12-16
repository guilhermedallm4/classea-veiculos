// Gera public/models/peugeot208.glb — Peugeot 208 Griffe (2ª geração), Vermelho Elixir.
// Uso:  node scripts/build-peugeot208.mjs [saida.glb]      (P208_ONLY=body,front,... para depurar)
// Eixos: +x = frente, +y = cima, lado do motorista = -z. Unidades em metros.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'
import { Buckets } from './hilux/lib.mjs'
import { exportGLB } from './hilux/export.mjs'
import { MATERIALS } from './peugeot208/materials.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const out = process.argv[2] || path.join(here, '..', 'public', 'models', 'peugeot208.glb')
const only = process.env.P208_ONLY ? process.env.P208_ONLY.split(',') : null
const want = (k) => !only || only.includes(k)

const B = new Buckets()
const root = new THREE.Group()
root.name = 'Peugeot208Griffe'
const anchors = {}
const t0 = Date.now()
const step = async (key, name, file, fn) => {
  if (!want(key)) return
  const t = Date.now()
  const m = await import(file)
  m[fn](B, root, anchors)
  console.log(`  ${name}: ${((Date.now() - t) / 1000).toFixed(1)}s`)
}
await step('body', 'carroceria', './peugeot208/body.mjs', 'buildBody')
await step('front', 'frente', './peugeot208/front.mjs', 'buildFront')
await step('rear', 'traseira', './peugeot208/rear.mjs', 'buildRear')
await step('details', 'detalhes', './peugeot208/details.mjs', 'buildDetails')
await step('wheels', 'rodas', './peugeot208/wheels.mjs', 'buildWheels')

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
for (const [name, def] of [['plate_front', [2.03, 0.405]], ['plate_rear', [-2.0, 0.75]]]) {
  const [x, y] = anchors[name] || def
  const o = new THREE.Object3D()
  o.name = name
  o.position.set(x, y, 0)
  root.add(o)
  console.log(`  ${name}: x=${x.toFixed(4)} y=${y.toFixed(3)}`)
}
const bb = new THREE.Box3().setFromObject(root)
console.log('  caixa:', bb.min.toArray().map((v) => v.toFixed(3)).join(' '), '|', bb.max.toArray().map((v) => v.toFixed(3)).join(' '))
console.log(`triângulos: ${Math.round(tris)}  (geometria em ${((Date.now() - t0) / 1000).toFixed(1)}s)`)
await exportGLB(root, out)
console.log(`${out}: ${(fs.statSync(out).size / 1024).toFixed(0)} kB`)
