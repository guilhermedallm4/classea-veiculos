import * as THREE from 'three'

/**
 * Cenário "pátio da loja", como nas fotos: muro de concreto claro e piso de blocos intertravados.
 * Tudo gerado em canvas (sem baixar imagens) para manter o site leve.
 */
function rand(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
}

let paverTex: THREE.CanvasTexture | null = null
function paverTexture() {
  if (paverTex) return paverTex
  const S = 1024 // 2,4 m x 2,4 m
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')!
  const r = rand(7)
  ctx.fillStyle = '#6c6e70'
  ctx.fillRect(0, 0, S, S)
  const bw = S / 12, bh = S / 24, gap = 3
  for (let row = 0; row < 24; row++) {
    const off = row % 2 ? bw / 2 : 0
    for (let col = -1; col < 13; col++) {
      const x = col * bw + off, y = row * bh
      const v = 128 + r() * 38
      ctx.fillStyle = `rgb(${v + 4},${v + 3},${v})`
      ctx.beginPath()
      ctx.roundRect(x + gap / 2, y + gap / 2, bw - gap, bh - gap, 4)
      ctx.fill()
      // manchas e granulado do concreto
      for (let k = 0; k < 14; k++) {
        const s = r() * 3 + 1
        ctx.fillStyle = `rgba(${r() < 0.5 ? '40,40,40' : '255,255,255'},${0.05 + r() * 0.08})`
        ctx.fillRect(x + r() * bw, y + r() * bh, s, s)
      }
    }
  }
  paverTex = new THREE.CanvasTexture(c)
  paverTex.wrapS = paverTex.wrapT = THREE.RepeatWrapping
  paverTex.colorSpace = THREE.SRGBColorSpace
  paverTex.anisotropy = 8
  return paverTex
}

let wallTex: THREE.CanvasTexture | null = null
function wallTexture() {
  if (wallTex) return wallTex
  const W = 1024, H = 512 // 6 m x 3,2 m
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const r = rand(3)
  ctx.fillStyle = '#e6e8ea'
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 40; i++) {
    const x = r() * W, y = r() * H, rad = 80 + r() * 160
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    const dark = r() < 0.6
    g.addColorStop(0, dark ? 'rgba(150,155,160,0.05)' : 'rgba(255,255,255,0.12)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  // escorridos verticais
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(120,125,130,${0.03 + r() * 0.04})`
    ctx.fillRect(r() * W, r() * H * 0.3, 2 + r() * 6, H * (0.3 + r() * 0.6))
  }
  // sujeira na base
  const base = ctx.createLinearGradient(0, H, 0, H * 0.82)
  base.addColorStop(0, 'rgba(90,92,95,0.35)')
  base.addColorStop(1, 'rgba(90,92,95,0)')
  ctx.fillStyle = base
  ctx.fillRect(0, H * 0.8, W, H * 0.2)
  wallTex = new THREE.CanvasTexture(c)
  wallTex.wrapS = THREE.RepeatWrapping
  wallTex.colorSpace = THREE.SRGBColorSpace
  return wallTex
}

export const WALL_HEIGHT = 3.4

export function buildYard(radius: number) {
  const g = new THREE.Group()
  const floorMap = paverTexture().clone()
  floorMap.needsUpdate = true
  floorMap.repeat.set((radius * 2) / 2.4, (radius * 2) / 2.4)
  const floorMat = new THREE.MeshStandardMaterial({ map: floorMap, bumpMap: floorMap, bumpScale: 1.2, roughness: 0.92, color: 0xffffff })
  const floor = new THREE.Mesh(new THREE.CircleGeometry(radius, 96), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.003
  g.add(floor)

  const wallMap = wallTexture().clone()
  wallMap.needsUpdate = true
  wallMap.repeat.set(Math.round((2 * Math.PI * radius) / 6), 1)
  const wallMat = new THREE.MeshStandardMaterial({ map: wallMap, roughness: 0.95, side: THREE.BackSide })
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, WALL_HEIGHT, 128, 1, true), wallMat)
  wall.position.y = WALL_HEIGHT / 2 - 0.003
  g.add(wall)

  const curbMat = new THREE.MeshStandardMaterial({ color: 0xa9abad, roughness: 0.9, side: THREE.BackSide })
  const curb = new THREE.Mesh(new THREE.CylinderGeometry(radius - 0.06, radius - 0.06, 0.12, 128, 1, true), curbMat)
  curb.position.y = 0.06
  g.add(curb)

  return {
    group: g,
    dispose() {
      floor.geometry.dispose(); wall.geometry.dispose(); curb.geometry.dispose()
      floorMat.dispose(); wallMat.dispose(); curbMat.dispose()
      floorMap.dispose(); wallMap.dispose()
    },
  }
}
