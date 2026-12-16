import * as THREE from 'three'

/** Telas do painel (multimídia e quadro de instrumentos) desenhadas em canvas. */
let media: THREE.CanvasTexture | null = null
let cluster: THREE.CanvasTexture | null = null

export function mediaTexture() {
  if (media) return media
  const c = document.createElement('canvas')
  c.width = 512; c.height = 300
  const x = c.getContext('2d')!
  x.fillStyle = '#0b1220'; x.fillRect(0, 0, 512, 300)
  // mapa
  x.fillStyle = '#13233b'; x.beginPath(); x.roundRect(16, 48, 300, 236, 14); x.fill()
  x.strokeStyle = '#2a4366'; x.lineWidth = 10
  for (const [a, b, cc, d] of [[30, 260, 300, 90], [60, 70, 290, 250], [20, 160, 310, 170]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(cc, d); x.stroke() }
  x.strokeStyle = '#18c1d6'; x.lineWidth = 6; x.beginPath(); x.moveTo(60, 250); x.quadraticCurveTo(140, 120, 280, 110); x.stroke()
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(60, 250, 9, 0, Math.PI * 2); x.fill()
  // barra superior
  x.fillStyle = '#e8eef6'; x.font = 'bold 26px sans-serif'; x.fillText('12:30', 18, 34)
  x.fillStyle = '#18c1d6'; x.font = 'bold 20px sans-serif'; x.fillText('ClasseA', 400, 32)
  // cartões
  const cards: [string, string][] = [['Rádio', '#f2c230'], ['Música', '#18c1d6'], ['Telefone', '#25d366']]
  cards.forEach(([t, col], i) => {
    const y = 48 + i * 80
    x.fillStyle = '#16223a'; x.beginPath(); x.roundRect(330, y, 166, 68, 12); x.fill()
    x.fillStyle = col; x.beginPath(); x.arc(360, y + 34, 14, 0, Math.PI * 2); x.fill()
    x.fillStyle = '#e8eef6'; x.font = '18px sans-serif'; x.fillText(t, 384, y + 40)
  })
  media = new THREE.CanvasTexture(c)
  media.colorSpace = THREE.SRGBColorSpace
  return media
}

export function clusterTexture() {
  if (cluster) return cluster
  const c = document.createElement('canvas')
  c.width = 512; c.height = 180
  const x = c.getContext('2d')!
  x.fillStyle = '#05080f'; x.fillRect(0, 0, 512, 180)
  const gauge = (cx: number, label: string, pct: number) => {
    x.lineWidth = 8; x.strokeStyle = '#1f2a3d'
    x.beginPath(); x.arc(cx, 100, 70, Math.PI * 0.8, Math.PI * 2.2); x.stroke()
    x.strokeStyle = '#18c1d6'
    x.beginPath(); x.arc(cx, 100, 70, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * pct)); x.stroke()
    x.fillStyle = '#e8eef6'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText('0', cx, 110)
    x.fillStyle = '#7b8aa3'; x.font = '14px sans-serif'; x.fillText(label, cx, 135)
  }
  gauge(110, 'km/h', 0.02)
  gauge(402, 'rpm x1000', 0.12)
  x.fillStyle = '#f2c230'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('P', 256, 100)
  cluster = new THREE.CanvasTexture(c)
  cluster.colorSpace = THREE.SRGBColorSpace
  return cluster
}
