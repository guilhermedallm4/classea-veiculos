import fs from 'node:fs'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, prune, reorder, quantize, meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'

// GLTFExporter precisa de FileReader (só existe no navegador)
if (!globalThis.FileReader) {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend && this.onloadend() }) }
    readAsDataURL(blob) { blob.arrayBuffer().then((b) => { this.result = 'data:' + blob.type + ';base64,' + Buffer.from(b).toString('base64'); this.onloadend && this.onloadend() }) }
  }
}

export async function exportGLB(root, out) {
  root.updateMatrixWorld(true)
  const glb = await new Promise((res, rej) => new GLTFExporter().parse(root, res, rej, { binary: true }))
  await MeshoptEncoder.ready
  await MeshoptDecoder.ready
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
  const doc = await io.readBinary(new Uint8Array(glb))
  doc.getLogger && doc.setLogger(new (doc.getLogger().constructor)(3))
  await doc.transform(
    dedup(),
    prune({ keepLeaves: true }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10 }),
  )
  void reorder; void quantize
  fs.mkdirSync(new URL('.', 'file://' + out).pathname, { recursive: true })
  fs.writeFileSync(out, await io.writeBinary(doc))
}
