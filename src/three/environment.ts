import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const cache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>()

/** Mapa de ambiente de estúdio gerado localmente (sem baixar HDR). */
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  let tex = cache.get(renderer)
  if (!tex) {
    const pmrem = new THREE.PMREMGenerator(renderer)
    tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
    cache.set(renderer, tex)
  }
  return tex
}
