import * as THREE from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { ModelShape } from '../data/models'
import type { HotspotKey } from '../data/cars'
import { plateTexture } from './plate'
import { clusterTexture, mediaTexture } from './screens'

export interface BuildOptions {
  color: string
  interior: 'preto' | 'bege' | 'caramelo'
}

export interface CarBuild {
  group: THREE.Group
  anchors: Record<HotspotKey, THREE.Vector3>
  /** Posição dos olhos do motorista (modo interior). */
  eye: THREE.Vector3
  size: { length: number; width: number; height: number }
  /** Altura das placas, usada também nos modelos .glb. */
  plateHeight: number
  setLights(on: boolean): void
  dispose(): void
}

const INTERIOR_COLOR = { preto: 0x1f1f22, bege: 0xcbb79c, caramelo: 0x8a5530 }

/**
 * Gera uma miniatura 3D do carro a partir das medidas reais (ver data/models.ts).
 * Eixos: +x = frente, +y = cima, -z = lado do motorista.
 */
export function buildCar(s: ModelShape, o: BuildOptions): CarBuild {
  const g = new THREE.Group()
  const materials: THREE.Material[] = []
  const mat = <T extends THREE.Material>(m: T) => (materials.push(m), m)

  // ---------- medidas derivadas ----------
  const L = s.length, W = s.width, H = s.height, wr = s.wheelRadius, gc = s.groundClearance
  const f = L / 2, r = -L / 2
  const xf = f - (L - s.wheelbase) * 0.53
  const xr = xf - s.wheelbase
  const belt = s.beltHeight, nose = s.noseHeight
  const xws = f - s.hoodLength
  const roofFrontX = xws - s.windshieldRun
  const isPickup = s.body === 'pickup', isSedan = s.body === 'sedan'
  const isHigh = isPickup || s.body === 'suv'
  const cabBack = isPickup ? xws - (s.tailLength ?? 2.2) : 0
  const rearBase = isPickup ? cabBack + 0.02 : isSedan ? r + (s.tailLength ?? 0.6) : r + 0.1
  const roofRearX = isPickup ? cabBack + 0.07 : rearBase + s.rearRun
  const roofDrop = s.roofDrop ?? 0.05
  const cabinTop = H - 0.05
  const bevel = 0.06
  const ar = wr + 0.1
  const bedFloor = isPickup ? Math.max(2 * wr + 0.1, belt - 0.45) : 0
  const cw = W * 0.8

  // ---------- materiais ----------
  const c = new THREE.Color(o.color)
  const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
  const paint = mat(new THREE.MeshPhysicalMaterial({
    color: c, metalness: lum > 0.6 ? 0.15 : 0.55, roughness: 0.3,
    clearcoat: 1, clearcoatRoughness: 0.06,
  }))
  const black = mat(new THREE.MeshStandardMaterial({ color: 0x0b0b0d, metalness: 0.4, roughness: 0.25 }))
  const plastic = mat(new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.85 }))
  const chrome = mat(new THREE.MeshStandardMaterial({ color: 0xe6e6e6, metalness: 1, roughness: 0.12 }))
  const rimMat = mat(new THREE.MeshStandardMaterial({ color: 0xbfc3ca, metalness: 0.92, roughness: 0.26 }))
  const rimDark = mat(new THREE.MeshStandardMaterial({ color: 0x2a2b2f, metalness: 0.6, roughness: 0.5 }))
  const discMat = mat(new THREE.MeshStandardMaterial({ color: 0x6d6f73, metalness: 0.8, roughness: 0.45 }))
  const tireMat = mat(new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.92, side: THREE.DoubleSide }))
  const glass = mat(new THREE.MeshPhysicalMaterial({
    color: 0x1b2633, metalness: 0.3, roughness: 0.04, transparent: true, opacity: 0.55,
    depthWrite: false, envMapIntensity: 2.2, clearcoat: 1,
  }))
  const headMat = mat(new THREE.MeshStandardMaterial({ color: 0xdfe8f5, emissive: 0xd6e6ff, emissiveIntensity: 0.25, metalness: 0.7, roughness: 0.12 }))
  const drlMat = mat(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.4 }))
  const tailMat = mat(new THREE.MeshStandardMaterial({ color: 0x4a0007, emissive: 0xff1424, emissiveIntensity: 0.35, roughness: 0.25 }))
  const plateMat = mat(new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.35, metalness: 0.25 }))
  const plateBack = mat(new THREE.MeshStandardMaterial({ color: 0x2c3037, roughness: 0.5 }))
  /** Placa "ClasseA Veículos" (40 x 13 cm). dir = 1 frente, -1 traseira. */
  const plate = (x: number, y: number, dir: 1 | -1) => {
    box(0.015, 0.135, 0.41, plateBack, x, y, 0)
    const p = add(new THREE.PlaneGeometry(0.4, 0.13), plateMat, x + dir * 0.0085, y, 0)
    p.rotation.y = dir * Math.PI / 2
  }
  const trim = mat(new THREE.MeshStandardMaterial({ color: INTERIOR_COLOR[o.interior], roughness: 0.7 }))
  const darkTrim = mat(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8, side: THREE.DoubleSide }))
  const headliner = mat(new THREE.MeshStandardMaterial({ color: o.interior === 'preto' ? 0x3b3b40 : 0xbdb6aa, roughness: 0.95, side: THREE.DoubleSide }))
  const screenMat = mat(new THREE.MeshStandardMaterial({ color: 0x05070b, emissive: 0x2f6bff, emissiveIntensity: 0.7, roughness: 0.2 }))
  const roofMat = s.blackRoof ? black : paint

  // ---------- helpers ----------
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = g) => {
    const mesh = new THREE.Mesh(geo, m)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  const box = (sx: number, sy: number, sz: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D) =>
    add(new THREE.BoxGeometry(sx, sy, sz), m, x, y, z, parent)
  const rbox = (sx: number, sy: number, sz: number, m: THREE.Material, x: number, y: number, z: number, rad = 0.04, parent?: THREE.Object3D) =>
    add(new RoundedBoxGeometry(sx, sy, sz, 2, Math.min(rad, sx / 2, sy / 2, sz / 2)), m, x, y, z, parent)
  /** Extruda um perfil lateral; `taper` estreita a largura (z) conforme x/y para arredondar a carroceria. */
  const extrude = (shape: THREE.Shape, depth: number, bev: number, seg = 3, taper?: (x: number, y: number) => number) => {
    let geo: THREE.BufferGeometry = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: 20,
    })
    geo.translate(0, 0, -depth / 2)
    if (taper) {
      const p = geo.attributes.position
      for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * taper(p.getX(i), p.getY(i)))
    }
    geo = toCreasedNormals(geo, Math.PI / 5)
    return geo
  }
  const smooth = (a: number, b: number, v: number) => {
    const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
  }
  const bodyTaper = (x: number, y: number) =>
    1 -
    0.06 * smooth(belt - 0.18, belt + 0.03, y) -
    0.03 * smooth(gc + 0.12, gc - 0.06, y) -
    (isPickup ? 0.06 : 0.09) * Math.pow(smooth(f - 0.55, f + 0.07, x), 1.6) -
    (isPickup ? 0 : 0.06) * Math.pow(smooth(r + 0.45, r - 0.07, x), 1.6)
  const GLASS_LEAN = 0.1
  const glassTaper = (_x: number, y: number) => 1 - GLASS_LEAN * smooth(belt, H, y)
  const leanZ = (z: number, y: number) => z * glassTaper(0, y)
  const beam = (a: THREE.Vector3, b: THREE.Vector3, t: number, m: THREE.Material, depth = t) => {
    const len = a.distanceTo(b)
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(t, len, depth), m)
    mesh.position.copy(a).add(b).multiplyScalar(0.5)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    g.add(mesh)
    return mesh
  }
  const sides = [-1, 1] as const

  // ---------- carroceria inferior (perfil lateral com caixas de roda) ----------
  const th0 = Math.asin(THREE.MathUtils.clamp((gc - wr) / ar, -0.9, 0.9))
  const ax = ar * Math.cos(th0)
  const body = new THREE.Shape()
  body.moveTo(f - 0.02, gc + 0.12)
  body.lineTo(f - 0.14, gc)
  body.lineTo(xf + ax, gc)
  body.absarc(xf, wr, ar, th0, Math.PI - th0, false)
  body.lineTo(xr + ax, gc)
  body.absarc(xr, wr, ar, th0, Math.PI - th0, false)
  body.lineTo(r + 0.12, gc)
  body.lineTo(r, gc + 0.15)
  if (isPickup) {
    body.lineTo(r, bedFloor)
    body.lineTo(cabBack, bedFloor)
    body.lineTo(cabBack, belt)
  } else {
    const bt = isSedan ? belt + 0.05 : belt
    body.lineTo(r - 0.01, bt - 0.12)
    body.quadraticCurveTo(r, bt, r + 0.14, bt)
  }
  body.lineTo(xws, belt + 0.02)
  body.lineTo(f - 0.2, nose)
  body.quadraticCurveTo(f, nose - 0.01, f, nose - 0.15)
  body.closePath()
  add(extrude(body, W - 2 * bevel, bevel, 4, bodyTaper), paint)

  // ---------- cabine envidraçada ----------
  const cabin = new THREE.Shape()
  cabin.moveTo(xws + 0.02, belt - 0.02)
  cabin.lineTo(roofFrontX, cabinTop)
  cabin.lineTo(roofRearX, cabinTop - roofDrop)
  cabin.lineTo(rearBase, belt - 0.02)
  cabin.closePath()
  add(extrude(cabin, cw - 0.08, 0.04, 2, glassTaper), glass)

  // teto
  const roof = new THREE.Shape()
  roof.moveTo(roofFrontX + 0.05, cabinTop - 0.03)
  roof.lineTo(roofFrontX - 0.06, H)
  roof.lineTo(roofRearX + 0.06, H - roofDrop)
  roof.lineTo(roofRearX - 0.03, cabinTop - roofDrop - 0.04)
  roof.closePath()
  add(extrude(roof, cw - 0.06, 0.035, 3, glassTaper), roofMat)

  // colunas e friso
  const bX = THREE.MathUtils.lerp(roofFrontX, roofRearX, isPickup ? 0.5 : 0.42)
  for (const sd of sides) {
    const z = sd * (cw / 2 + 0.005)
    const top = (y: number) => leanZ(z, y)
    beam(new THREE.Vector3(xws + 0.02, belt, z), new THREE.Vector3(roofFrontX, cabinTop, top(cabinTop)), 0.07, roofMat, 0.03)
    beam(new THREE.Vector3(bX, belt, z), new THREE.Vector3(bX - 0.03, cabinTop - roofDrop * 0.4, top(cabinTop)), 0.08, black, 0.03)
    beam(new THREE.Vector3(roofRearX, cabinTop - roofDrop, top(cabinTop)), new THREE.Vector3(rearBase, belt, z), isPickup ? 0.1 : 0.12, roofMat, 0.03)
    if (!isPickup && !isSedan) {
      const y2 = cabinTop - roofDrop * 0.8
      beam(new THREE.Vector3(roofRearX + 0.38, y2, top(y2)), new THREE.Vector3(rearBase + 0.45, belt, z), 0.09, roofMat, 0.03)
    }
    box(xws - rearBase, 0.025, 0.03, black, (xws + rearBase) / 2, belt - 0.005, sd * (cw / 2 + 0.01))

    // retrovisores
    const mx = xws - 0.12
    box(0.06, 0.03, 0.12, black, mx, belt + 0.04, sd * (cw / 2 + 0.06))
    rbox(0.13, 0.11, 0.17, roofMat, mx - 0.02, belt + 0.1, sd * (cw / 2 + 0.17), 0.04)

    // portas: frisos e maçanetas
    const seamFront = Math.min(xws - 0.04, xf - ar - 0.02)
    const seamRear = isPickup ? cabBack + 0.04 : Math.max(bX - (bX - roofRearX) * 0.9, xr + ar + 0.03)
    for (const sx of [seamFront, bX, seamRear]) {
      box(0.008, belt - gc - 0.38, 0.004, black, sx, (belt - 0.2 + gc + 0.18) / 2, sd * (W / 2 * 0.97 + 0.002))
    }
    box(0.12, 0.025, 0.02, chrome, bX - 0.22, belt - 0.24, sd * (W / 2 * 0.97 + 0.008))
    box(0.12, 0.025, 0.02, chrome, seamRear + 0.18, belt - 0.24, sd * (W / 2 * 0.97 + 0.008))

    // molduras de para-lama e saia (SUV/picape)
    if (isHigh) {
      for (const wx of [xf, xr]) {
        const arch = add(new THREE.TorusGeometry(ar - 0.045, 0.04, 8, 28, Math.PI - 2 * th0), plastic, wx, wr, sd * (W / 2 - 0.01))
        arch.rotation.z = th0
      }
      box(xf - xr - 2 * ar + 0.1, 0.09, 0.03, plastic, (xf + xr) / 2, gc + 0.03, sd * (W / 2 + 0.005))
    }
    if (s.roofRails) {
      const z2 = leanZ(sd * (cw / 2 - 0.1), H)
      beam(new THREE.Vector3(roofFrontX - 0.2, H + 0.035, z2), new THREE.Vector3(roofRearX + 0.12, H - roofDrop + 0.035, z2), 0.035, black, 0.04)
    }
  }

  // ---------- picape: caçamba ----------
  if (isPickup) {
    const bedLen = cabBack - r
    const bx = (cabBack + r) / 2
    for (const sd of sides) {
      box(bedLen, belt - bedFloor, 0.07, paint, bx, (belt + bedFloor) / 2, sd * (W / 2 - 0.035))
      box(bedLen, 0.03, 0.1, plastic, bx, belt + 0.015, sd * (W / 2 - 0.05))
    }
    box(0.08, belt - bedFloor + 0.02, W - 0.02, paint, r, (belt + bedFloor) / 2, 0)
    box(bedLen - 0.08, 0.02, W - 0.15, plastic, bx, bedFloor + 0.012, 0)
    if (L > 5) {
      // santo antônio
      const px = cabBack - 0.22
      for (const sd of sides) beam(new THREE.Vector3(px, belt, sd * (W / 2 - 0.1)), new THREE.Vector3(px + 0.08, belt + 0.28, sd * (W / 2 - 0.16)), 0.05, black)
      box(0.06, 0.05, W - 0.3, black, px + 0.08, belt + 0.28, 0)
    }
  }

  // ---------- frente ----------
  const fx = f + 0.05
  const faceTop = nose - 0.15, faceBot = gc + 0.12
  const faceH = faceTop - faceBot
  if (s.grille === 'slim') {
    box(0.06, 0.07, W * 0.5, black, fx, faceTop - 0.06, 0)
    box(0.06, faceH * 0.38, W * 0.6, black, fx, faceBot + faceH * 0.3, 0)
  } else {
    const gh = faceH * (s.grille === 'tall' ? 0.7 : 0.5)
    box(0.06, gh, W * (s.grille === 'tall' ? 0.5 : 0.56), black, fx, faceTop - gh / 2 - 0.02, 0)
    for (let i = 1; i < 4; i++) box(0.065, 0.012, W * 0.5, chrome, fx + 0.003, faceTop - 0.02 - (gh * i) / 4, 0)
  }
  const logo = add(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 24), chrome, fx + 0.03, faceTop - 0.08, 0)
  logo.rotation.z = Math.PI / 2
  box(0.08, 0.08, W * 0.86, plastic, f + 0.02, gc + 0.06, 0)
  plate(fx + 0.02, faceBot + 0.08, 1)
  for (const sd of sides) {
    const hz = sd * (W / 2 - 0.28)
    const hh = s.grille === 'slim' ? 0.05 : isHigh ? 0.12 : 0.09
    rbox(0.1, hh, 0.36, headMat, f + 0.02, faceTop - hh / 2 + 0.03, hz, 0.02)
    box(0.04, 0.018, 0.38, drlMat, f + 0.06, faceTop + 0.01, hz)
  }

  // ---------- traseira ----------
  const rx = r - 0.05
  for (const sd of sides) {
    if (isPickup) rbox(0.08, 0.32, 0.12, tailMat, rx - 0.01, belt - 0.19, sd * (W / 2 - 0.08), 0.02)
    else {
      const ty = (isSedan ? belt + 0.05 : belt) - 0.12
      rbox(0.08, 0.12, 0.32, tailMat, rx + 0.01, ty, sd * (W / 2 - 0.24), 0.02)
      if (!isSedan) rbox(0.06, 0.24, 0.1, tailMat, rearBase + 0.06, belt + 0.12, leanZ(sd * (cw / 2 + 0.01), belt + 0.12), 0.02)
    }
  }
  if (!isPickup) box(0.05, 0.02, W * 0.55, tailMat, rx, (isSedan ? belt + 0.05 : belt) - 0.12, 0)
  const plateY = isPickup ? gc + 0.3 : gc + 0.32
  plate(rx - 0.02, plateY, -1)
  box(0.1, 0.12, W * 0.92, isPickup ? chrome : plastic, r - 0.02, gc + 0.08, 0)

  // ---------- rodas ----------
  const tw = 0.2 + (wr - 0.3) * 0.5
  const rr = wr * 0.66
  const tireGeo = new THREE.LatheGeometry([
    new THREE.Vector2(rr, -tw / 2), new THREE.Vector2(wr - 0.035, -tw / 2), new THREE.Vector2(wr - 0.008, -tw / 2 + 0.02),
    new THREE.Vector2(wr, -tw / 2 + 0.05), new THREE.Vector2(wr, tw / 2 - 0.05), new THREE.Vector2(wr - 0.008, tw / 2 - 0.02),
    new THREE.Vector2(wr - 0.035, tw / 2), new THREE.Vector2(rr, tw / 2),
  ], 44)
  const spokes = isPickup ? 6 : 5
  const makeWheel = (x: number, sd: -1 | 1, steer: number) => {
    const w = new THREE.Group()
    const tire = add(tireGeo, tireMat, 0, 0, 0, w)
    tire.rotation.x = Math.PI / 2
    const barrel = add(new THREE.CylinderGeometry(rr, rr, tw * 0.9, 28, 1, true), rimDark, 0, 0, 0, w)
    barrel.rotation.x = Math.PI / 2
    add(new THREE.CircleGeometry(rr, 28), rimDark, 0, 0, tw * 0.18, w)
    const disc = add(new THREE.CylinderGeometry(rr * 0.78, rr * 0.78, 0.025, 28), discMat, 0, 0, tw * 0.22, w)
    disc.rotation.x = Math.PI / 2
    box(0.1, 0.16, 0.06, mat(new THREE.MeshStandardMaterial({ color: isHigh ? 0x2a2a2a : 0xb01020, roughness: 0.4 })), rr * 0.55, rr * 0.35, tw * 0.25, w)
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2
      const sp = rbox(rr * 0.9, 0.055, 0.035, rimMat, Math.cos(a) * rr * 0.5, Math.sin(a) * rr * 0.5, tw * 0.4, 0.015, w)
      sp.rotation.z = a
    }
    add(new THREE.TorusGeometry(rr - 0.01, 0.018, 8, 36), rimMat, 0, 0, tw * 0.42, w)
    const hub = add(new THREE.CylinderGeometry(rr * 0.22, rr * 0.22, 0.05, 20), chrome, 0, 0, tw * 0.42, w)
    hub.rotation.x = Math.PI / 2
    w.position.set(x, wr, sd * (W / 2 - tw / 2 - 0.01))
    w.rotation.y = (sd === 1 ? 0 : Math.PI) + steer
    g.add(w)
  }
  for (const sd of sides) {
    makeWheel(xf, sd, 0.14)
    makeWheel(xr, sd, 0)
  }

  // ---------- interior ----------
  const floorY = gc + 0.1
  const k = THREE.MathUtils.clamp((H - 0.1 - floorY) / 1.12, 0.75, 1.05)
  const frontSeatX = roofFrontX - 0.45
  const rearSeatX = isPickup ? Math.max(frontSeatX - 0.88, cabBack + 0.36) : frontSeatX - 0.9
  const zD = -W * 0.21
  const rearLimit = isPickup ? cabBack + 0.04 : rearBase + 0.08
  const seat = (x: number, z: number, w: number) => {
    box(0.36, 0.22 * k, w * 0.7, darkTrim, x, floorY + 0.11 * k, z)
    rbox(0.5, 0.12, w, trim, x, floorY + 0.28 * k, z, 0.05)
    const back = rbox(0.13, 0.62 * k, w, trim, x - 0.27, floorY + 0.62 * k, z, 0.05)
    back.rotation.z = 0.18
    rbox(0.09, 0.17, w * 0.55, trim, x - 0.34, floorY + 1.0 * k, z, 0.04)
  }
  for (const sd of sides) seat(frontSeatX, sd * W * 0.21, W * 0.27)
  seat(rearSeatX, 0, cw * 0.92)

  const dashTop = belt + 0.1
  rbox(0.55, dashTop - floorY, cw - 0.04, darkTrim, xws - 0.3, (dashTop + floorY) / 2, 0, 0.06)
  box(0.02, 0.04, cw - 0.1, trim, xws - 0.575, belt - 0.05, 0)
  const screen = rbox(0.03, 0.17, 0.28, screenMat, xws - 0.5, dashTop + 0.08, 0, 0.012)
  screen.rotation.z = 0.15
  const mediaMat = mat(new THREE.MeshBasicMaterial({ map: mediaTexture(), toneMapped: false }))
  const ui = add(new THREE.PlaneGeometry(0.27, 0.158), mediaMat, -0.016, 0, 0, screen)
  ui.rotation.y = -Math.PI / 2
  rbox(0.14, 0.07, 0.34, darkTrim, xws - 0.5, dashTop + 0.02, zD, 0.03)
  const clusterMat = mat(new THREE.MeshBasicMaterial({ map: clusterTexture(), toneMapped: false }))
  const cl = add(new THREE.PlaneGeometry(0.26, 0.09), clusterMat, xws - 0.579, belt + 0.06, zD)
  cl.rotation.y = -Math.PI / 2
  // volante
  const sw = new THREE.Group()
  sw.position.set(xws - 0.8, belt + 0.02, zD)
  sw.rotation.z = 0.35
  const ring = add(new THREE.TorusGeometry(0.18, 0.022, 12, 40), darkTrim, 0, 0, 0, sw)
  ring.rotation.y = Math.PI / 2
  box(0.02, 0.035, 0.3, darkTrim, 0, 0, 0, sw)
  box(0.02, 0.15, 0.04, darkTrim, 0, -0.08, 0, sw)
  const hubS = add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20), darkTrim, 0, 0, 0, sw)
  hubS.rotation.z = Math.PI / 2
  const col = add(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 12), darkTrim, 0.18, 0, 0, sw)
  col.rotation.z = Math.PI / 2
  g.add(sw)
  // console, piso, forros
  rbox(0.75, 0.26, 0.2, darkTrim, frontSeatX + 0.05, floorY + 0.15, 0, 0.04)
  add(new THREE.SphereGeometry(0.035, 16, 12), chrome, frontSeatX + 0.3, floorY + 0.36, 0)
  const cabLen = xws - rearLimit
  box(cabLen, 0.02, cw, darkTrim, (xws + rearLimit) / 2, floorY, 0)
  for (const sd of sides) {
    box(cabLen, belt - floorY + 0.04, 0.02, darkTrim, (xws + rearLimit) / 2, (belt + floorY) / 2 + 0.02, sd * (W / 2 - 0.08))
    box(cabLen * 0.75, 0.05, 0.08, trim, (xws + rearLimit) / 2 - 0.1, belt - 0.12, sd * (W / 2 - 0.12))
  }
  box(0.03, belt - floorY + 0.02, cw, darkTrim, rearLimit, (belt + floorY) / 2, 0)
  box(roofFrontX - roofRearX + 0.1, 0.015, cw - 0.06, headliner, (roofFrontX + roofRearX) / 2, H - 0.09, 0)

  // ---------- âncoras para hotspots ----------
  const anchors: Record<HotspotKey, THREE.Vector3> = {
    lights: new THREE.Vector3(f + 0.06, faceTop, -(W / 2 - 0.25)),
    wheels: new THREE.Vector3(xf, wr + 0.05, -(W / 2 + 0.03)),
    cabin: new THREE.Vector3(xws - 0.5, dashTop + 0.2, 0),
    cargo: isPickup ? new THREE.Vector3((r + cabBack) / 2, belt + 0.1, 0) : new THREE.Vector3(r + 0.05, belt + 0.15, 0),
    engine: new THREE.Vector3(f - s.hoodLength * 0.45, (nose + belt) / 2 + 0.06, 0),
  }
  const eye = new THREE.Vector3(frontSeatX - 0.12, Math.min(floorY + 1.02 * k, H - 0.2), zD)

  g.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true
      obj.receiveShadow = false
    }
  })

  return {
    group: g,
    anchors,
    eye,
    size: { length: L, width: W, height: H },
    plateHeight: faceBot + 0.08,
    setLights(on) {
      headMat.emissiveIntensity = on ? 4 : 0.25
      drlMat.emissiveIntensity = on ? 3 : 1.4
      tailMat.emissiveIntensity = on ? 2.2 : 0.35
    },
    dispose() {
      g.traverse((obj) => {
        const m = obj as THREE.Mesh
        if (m.isMesh) m.geometry.dispose()
      })
      materials.forEach((m) => m.dispose())
    },
  }
}
