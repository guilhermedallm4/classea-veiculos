import * as THREE from 'three'
import { plateTexture } from './plate'

/**
 * Ajusta um modelo .glb ao padrão do site: frente para +x, tamanho real, apoiado no chão,
 * e coloca as placas "ClasseA Veículos" (nos nós "plate_front"/"plate_rear", se existirem).
 */
export function prepareGLB(scene: THREE.Object3D, length: number, plateHeight: number, rotationY = 0) {
  const s = scene.clone(true)
  s.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) m.castShadow = true
  })
  let box = new THREE.Box3().setFromObject(s, true)
  let size = box.getSize(new THREE.Vector3())
  if (size.z > size.x) s.rotation.y = Math.PI / 2
  s.rotation.y += rotationY
  s.updateMatrixWorld(true)
  box = new THREE.Box3().setFromObject(s, true)
  size = box.getSize(new THREE.Vector3())
  s.scale.multiplyScalar(length / size.x)
  s.updateMatrixWorld(true)
  box = new THREE.Box3().setFromObject(s, true)
  const c = box.getCenter(new THREE.Vector3())
  s.position.set(-c.x, -box.min.y, -c.z)
  s.updateMatrixWorld(true)

  const wrap = new THREE.Group()
  wrap.add(s)
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.35, metalness: 0.25 })
  const plateGeo = new THREE.PlaneGeometry(0.4, 0.13)
  for (const dir of [1, -1] as const) {
    const p = new THREE.Mesh(plateGeo, plateMat)
    const anchor = s.getObjectByName(dir === 1 ? 'plate_front' : 'plate_rear')
    if (anchor) {
      const w = anchor.getWorldPosition(new THREE.Vector3())
      p.position.set(w.x + dir * 0.004, w.y, w.z)
    } else {
      p.position.set(dir * (length / 2 + 0.012), plateHeight, 0)
    }
    p.rotation.y = (dir * Math.PI) / 2
    wrap.add(p)
  }
  return wrap
}
