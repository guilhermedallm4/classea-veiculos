import * as THREE from 'three'

/**
 * Placa da loja (frente e traseira), igual às fotos reais: fundo grafite com a logo "ClasseA Veículos".
 */
let tex: THREE.CanvasTexture | null = null
let ready: Promise<void> = Promise.resolve()

export function plateTexture() {
  if (tex) return tex
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 208
  const ctx = c.getContext('2d')!
  const draw = (logo?: HTMLImageElement) => {
    ctx.clearRect(0, 0, c.width, c.height)
    const g = ctx.createLinearGradient(0, 0, 0, c.height)
    g.addColorStop(0, '#4a4f57')
    g.addColorStop(1, '#2c3037')
    ctx.fillStyle = '#c9ccd1'
    ctx.beginPath(); ctx.roundRect(0, 0, c.width, c.height, 22); ctx.fill()
    ctx.fillStyle = g
    ctx.beginPath(); ctx.roundRect(8, 8, c.width - 16, c.height - 16, 16); ctx.fill()
    if (logo) {
      const h = c.height * 0.8
      const w = (logo.width / logo.height) * h
      ctx.drawImage(logo, (c.width - w) / 2, (c.height - h) / 2, w, h)
    }
  }
  draw()
  tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const t = tex
  ready = new Promise((resolve) => {
    const img = new Image()
    img.onload = () => { draw(img); t.needsUpdate = true; resolve() }
    img.onerror = () => resolve()
    img.src = '/brand/logo-escuro.png'
  })
  return tex
}

export function plateReady() {
  plateTexture()
  return ready
}
