import * as THREE from 'three'
import { buildCar } from './carBuilder'
import { studioEnvironment } from './environment'
import { buildYard } from './yard'
import { plateReady } from './plate'
import { prepareGLB } from './glb'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const glbCache = new Map<string, Promise<THREE.Object3D | null>>()
function loadGLB(url: string) {
  let p = glbCache.get(url)
  if (!p) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    p = loader.loadAsync(url).then((g) => g.scene as THREE.Object3D).catch((e) => {
      console.error('[snapshot] glb', url, e)
      return null
    })
    glbCache.set(url, p)
  }
  return p
}
import { MODELS } from '../data/models'
import type { Car } from '../data/cars'

import type { SnapshotView } from './views'
export type { SnapshotView }

/**
 * Renderiza imagens estáticas dos carros com UM único contexto WebGL compartilhado.
 * Assim a listagem mostra dezenas de carros sem abrir um canvas 3D por card.
 */
let renderer: THREE.WebGLRenderer | null = null
const cache = new Map<string, Promise<string>>()
let queue: Promise<unknown> = Promise.resolve()

function getRenderer() {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
    renderer.setClearColor(0xe9eef3)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setPixelRatio(1)
  }
  return renderer
}

function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(0,0,0,0.75)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

function render(car: Car, view: SnapshotView, w: number, h: number, glb: THREE.Object3D | null): string {
  const rd = getRenderer()
  rd.setSize(w, h, false)
  const scene = new THREE.Scene()
  scene.environment = studioEnvironment(rd)
  scene.background = new THREE.Color(0xe9eef3)
  scene.add(new THREE.HemisphereLight(0xeef4ff, 0xb8b2a6, 0.75))
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.set(5, 9, -3)
  scene.add(key)

  const shape = MODELS[car.shape]
  const build = buildCar(shape, { color: car.colorHex, interior: car.interior })
  if (glb && view !== 'interior') {
    scene.add(prepareGLB(glb, shape.length, build.plateHeight, car.modelRotationY))
  } else {
    scene.add(build.group)
  }

  const yard = buildYard(Math.max(10, shape.length * 2.6))
  scene.add(yard.group)
  const shTex = shadowTexture()
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(shape.length * 1.35, shape.width * 1.6),
    new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.002
  scene.add(shadow)

  const cam = new THREE.PerspectiveCamera(view === 'interior' ? 62 : 28, w / h, 0.02, 100)
  const L = shape.length, Hh = shape.height
  const target = new THREE.Vector3(0, Hh * 0.45, 0)
  switch (view) {
    case 'front34': cam.position.set(L * 1.3, Hh * 1.2, -L * 1.15); break
    case 'rear34': cam.position.set(-L * 1.3, Hh * 1.25, -L * 1.1); break
    case 'side': cam.position.set(0, Hh * 0.75, -L * 1.75); target.y = Hh * 0.42; break
    case 'front': cam.position.set(L * 1.2, Hh * 0.9, 0); target.y = Hh * 0.42; break
    case 'rear': cam.position.set(-L * 1.2, Hh * 1.0, 0); target.y = Hh * 0.45; break
    case 'top': cam.position.set(L * 0.45, L * 1.5, -L * 0.5); target.y = 0; break
    case 'interior': {
      const e = build.eye
      cam.position.set(e.x - 0.45, e.y + 0.08, 0)
      target.set(e.x + 1.2, e.y - 0.3, 0)
      shadow.visible = false
      break
    }
  }
  cam.lookAt(target)
  rd.render(scene, cam)

  const url = rd.domElement.toDataURL('image/webp', 0.88)
  build.dispose()
  yard.dispose()
  shTex.dispose()
  shadow.geometry.dispose()
  ;(shadow.material as THREE.Material).dispose()
  return url
}

export function carSnapshot(car: Car, view: SnapshotView = 'front34', w = 720, h = 450): Promise<string> {
  const key = `${car.id}|${view}|${w}x${h}`
  let p = cache.get(key)
  if (!p) {
    p = queue
      .then(() => plateReady())
      .then(() => new Promise((r) => setTimeout(r, 0)))
      .then(() => (car.modelUrl ? loadGLB(car.modelUrl) : null))
      .then((glb) => render(car, view, w, h, glb))
      .catch((e) => {
        console.error('[snapshot]', car.id, view, e)
        throw e
      })
    queue = p.catch(() => undefined)
    cache.set(key, p)
  }
  return p
}
