import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { buildCar, type CarBuild } from '../three/carBuilder'
import { studioEnvironment } from '../three/environment'
import { buildYard } from '../three/yard'
import { prepareGLB } from '../three/glb'
import { MODELS } from '../data/models'
import type { Car, HotspotKey } from '../data/cars'

export type ViewPreset = 'front34' | 'side' | 'rear34' | 'front' | 'top' | 'interior'

export interface CarViewerProps {
  car: Car
  preset: ViewPreset
  /** Muda a cada clique num botão de vista, para reaplicar a mesma vista. */
  presetNonce?: number
  lightsOn?: boolean
  hotspots?: boolean
  variant?: 'full' | 'hero'
  onInteract?: () => void
}

type Controls = {
  target: THREE.Vector3
  update(): void
  minDistance: number
  maxDistance: number
  maxPolarAngle: number
  autoRotate: boolean
  autoRotateSpeed: number
  enableZoom: boolean
  addEventListener(type: 'start', fn: () => void): void
  removeEventListener(type: 'start', fn: () => void): void
}

const HOTSPOT_ICON: Record<HotspotKey, string> = {
  lights: 'Faróis',
  wheels: 'Rodas',
  cabin: 'Interior',
  cargo: 'Carga',
  engine: 'Motor',
}

/** Raio do pátio: grande o bastante para a câmera girar sem atravessar o muro. */
const yardRadius = (b: CarBuild) => Math.max(10, b.size.length * 2.6)

function presetCamera(p: ViewPreset, build: CarBuild) {
  const { length: L, height: H } = build.size
  const target = new THREE.Vector3(0, H * 0.42, 0)
  const pos = new THREE.Vector3()
  let fov = 35
  switch (p) {
    case 'front34': pos.set(L * 1.05, H * 1.05, -L * 0.95); break
    case 'side': pos.set(0, H * 0.75, -L * 1.55); break
    case 'rear34': pos.set(-L * 1.05, H * 1.1, -L * 0.9); break
    case 'front': pos.set(L * 1.55, H * 0.75, 0.001); break
    case 'top': pos.set(0.3, L * 1.75, -0.3); target.y = 0; break
    case 'interior':
      pos.copy(build.eye)
      target.copy(build.eye).add(new THREE.Vector3(0.08, -0.012, 0))
      fov = 70
      break
  }
  return { pos, target, fov }
}

function Environment({ dim }: { dim: boolean }) {
  const { gl, scene } = useThree()
  useEffect(() => {
    scene.environment = studioEnvironment(gl)
  }, [gl, scene])
  useEffect(() => {
    scene.environmentIntensity = dim ? 0.22 : 1
  }, [dim, scene])
  return null
}

function CameraRig({ preset, nonce, build, controls, variant }: {
  preset: ViewPreset; nonce: number; build: CarBuild; controls: React.RefObject<Controls | null>; variant: 'full' | 'hero'
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const anim = useRef<ReturnType<typeof presetCamera> | null>(null)
  const idleTimer = useRef<number | undefined>(undefined)
  /** Depois que o usuário mexe ou escolhe uma vista, o giro automático só volta após inatividade. */
  const touched = useRef(false)
  const firstPreset = useRef({ preset, nonce })

  useEffect(() => {
    anim.current = presetCamera(preset, build)
    if (firstPreset.current.preset !== preset || firstPreset.current.nonce !== nonce) touched.current = true
    const c = controls.current
    if (c) {
      c.minDistance = 0.01
      c.maxDistance = 100
      c.maxPolarAngle = Math.PI
    }
  }, [preset, nonce, build, controls])

  // pausa o giro automático enquanto o usuário interage
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const onStart = () => {
      touched.current = true
      anim.current = null
      applyLimits()
      c.autoRotate = false
      window.clearTimeout(idleTimer.current)
      if (preset !== 'interior') idleTimer.current = window.setTimeout(() => (c.autoRotate = true), 6000)
    }
    c.addEventListener('start', onStart)
    return () => {
      c.removeEventListener('start', onStart)
      window.clearTimeout(idleTimer.current)
    }
  })

  function applyLimits() {
    const c = controls.current
    if (!c) return
    const L = build.size.length
    if (preset === 'interior') {
      c.minDistance = 0.05
      c.maxDistance = 0.12
      c.maxPolarAngle = Math.PI * 0.85
      c.enableZoom = false
      c.autoRotate = false
    } else {
      c.minDistance = variant === 'hero' ? L * 1.0 : L * 0.72
      c.maxDistance = Math.min(L * 2.2, yardRadius(build) - 1.2)
      c.maxPolarAngle = Math.PI / 2 - 0.04
      c.enableZoom = variant !== 'hero'
    }
  }

  useFrame((_, dt) => {
    const a = anim.current
    const c = controls.current
    if (!a || !c) return
    const t = 1 - Math.exp(-dt * 4.5)
    camera.position.lerp(a.pos, t)
    c.target.lerp(a.target, t)
    camera.fov += (a.fov - camera.fov) * t
    camera.updateProjectionMatrix()
    c.update()
    if (camera.position.distanceTo(a.pos) < 0.004 && Math.abs(camera.fov - a.fov) < 0.1) {
      anim.current = null
      applyLimits()
      c.autoRotate = preset !== 'interior' && (variant === 'hero' || !touched.current)
    }
  })
  return null
}

const anchorCache = new Map<string, THREE.Vector3>()
/** Âncora do ponto interativo: a do carro (para modelos .glb) ou a da miniatura gerada. */
function anchorOf(car: Car, build: CarBuild, k: HotspotKey) {
  const a = car.modelUrl ? car.hotspotAnchors?.[k] : undefined
  if (!a) return build.anchors[k]
  const key = `${car.id}:${k}`
  let v = anchorCache.get(key)
  if (!v) anchorCache.set(key, (v = new THREE.Vector3(...a)))
  return v
}

function Hotspot({ position, label, text, center }: { position: THREE.Vector3; label: string; text: string; center: THREE.Vector3 }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const camera = useThree((s) => s.camera)
  const dir = useMemo(() => position.clone().sub(center).setY(0).normalize(), [position, center])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    if (!ref.current) return
    tmp.copy(camera.position).sub(center).setY(0).normalize()
    const facing = tmp.dot(dir) > -0.05 || camera.position.y > 4
    ref.current.style.opacity = facing ? '1' : '0'
    ref.current.style.pointerEvents = facing ? 'auto' : 'none'
  })
  return (
    <Html position={position} center zIndexRange={[20, 0]}>
      <div ref={ref} className="relative transition-opacity duration-300" onMouseLeave={() => setOpen(false)}>
        <button
          type="button"
          aria-label={`${label}: ${text}`}
          onClick={() => setOpen((v) => !v)}
          onMouseEnter={() => setOpen(true)}
          className="relative grid size-7 place-items-center"
        >
          <span className="hotspot-ring absolute inset-0 rounded-full bg-brand/60" />
          <span className="relative size-3.5 rounded-full border-2 border-white bg-brand shadow-lg" />
        </button>
        {open && (
          <div className="glass absolute bottom-9 left-1/2 w-52 -translate-x-1/2 rounded-xl border border-slate-200 p-3 text-left shadow-2xl">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-brand">{label}</div>
            <div className="mt-0.5 text-sm font-medium leading-snug text-slate-900">{text}</div>
          </div>
        )}
      </div>
    </Html>
  )
}

function GLBModel({ url, build, rotationY = 0 }: { url: string; build: CarBuild; rotationY?: number }) {
  const { scene } = useGLTF(url, true)
  const obj = useMemo(() => prepareGLB(scene, build.size.length, build.plateHeight, rotationY), [scene, build, rotationY])
  return <primitive object={obj} />
}

function CarModel({ car, build, interior }: { car: Car; build: CarBuild; interior: boolean }) {
  const ref = useRef<THREE.Group>(null)
  // entrada suave quando o carro muda
  useEffect(() => {
    if (ref.current) {
      ref.current.scale.setScalar(0.92)
      ref.current.rotation.y = -0.5
    }
  }, [build])
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const t = 1 - Math.exp(-dt * 5)
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, 1, t))
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, 0, t)
  })
  return (
    <group ref={ref}>
      {car.modelUrl && !interior ? (
        <Suspense fallback={<primitive object={build.group} />}>
          <GLBModel url={car.modelUrl} build={build} rotationY={car.modelRotationY} />
        </Suspense>
      ) : (
        <primitive object={build.group} />
      )}
    </group>
  )
}

function Headlights({ build, on }: { build: CarBuild; on: boolean }) {
  const L = build.size.length, W = build.size.width
  const targets = useMemo(() => [-1, 1].map((s) => {
    const o = new THREE.Object3D()
    o.position.set(L * 2.2, 0, s * W * 0.45)
    return o
  }), [L, W])
  if (!on) return null
  return (
    <>
      {targets.map((t, i) => (
        <group key={i}>
          <primitive object={t} />
          <spotLight
            position={[L / 2 + 0.1, build.anchors.lights.y, (i ? 1 : -1) * (W / 2 - 0.25)]}
            target={t}
            angle={0.42}
            penumbra={0.55}
            intensity={45}
            distance={L * 3}
            decay={1.4}
            color="#f2f6ff"
          />
        </group>
      ))}
    </>
  )
}

function Yard({ radius, dim }: { radius: number; dim: boolean }) {
  const yard = useMemo(() => buildYard(radius), [radius])
  useEffect(() => () => yard.dispose(), [yard])
  useEffect(() => {
    yard.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
      if (m && 'color' in m) m.color.setScalar(dim ? 0.35 : 1)
    })
  }, [yard, dim])
  return <primitive object={yard.group} />
}

export default function CarViewer({ car, preset, presetNonce = 0, lightsOn = false, hotspots = true, variant = 'full', onInteract }: CarViewerProps) {
  const controls = useRef<Controls | null>(null)
  const shape = MODELS[car.shape]
  const build = useMemo(() => buildCar(shape, { color: car.colorHex, interior: car.interior }), [car.id, car.colorHex, car.interior, shape])
  useEffect(() => () => build.dispose(), [build])
  useEffect(() => build.setLights(lightsOn), [build, lightsOn])

  const initial = presetCamera(variant === 'hero' ? 'front34' : preset, build)
  const center = useMemo(() => new THREE.Vector3(0, 0, 0), [])
  const interior = preset === 'interior'

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: initial.pos.toArray(), fov: initial.fov, near: 0.02, far: 80 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, powerPreference: 'high-performance' }}
      onPointerDown={onInteract}
      className="touch-none"
    >
      <Environment dim={lightsOn} />
      <hemisphereLight args={['#eef4ff', '#b8b2a6', lightsOn ? 0.06 : 0.75]} />
      <directionalLight position={[5, 9, -3]} intensity={lightsOn ? 0.1 : 1.6} />
      <CarModel car={car} build={build} interior={interior} />
      <Headlights build={build} on={lightsOn && !interior} />
      {!interior && (
        <>
          <Yard radius={yardRadius(build)} dim={lightsOn} />
          <ContactShadows key={car.id} position={[0, 0.004, 0]} scale={build.size.length * 1.6} opacity={0.7} blur={2.4} far={2} frames={1} resolution={512} />
        </>
      )}
      {hotspots && !interior && variant === 'full' &&
        (Object.keys(car.highlights) as HotspotKey[]).map((k) => (
          <Hotspot key={k} position={anchorOf(car, build, k)} label={HOTSPOT_ICON[k]} text={car.highlights[k]!} center={center} />
        ))}
      <OrbitControls
        ref={controls as never}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={interior ? 0.35 : 0.7}
        autoRotate={!interior}
        autoRotateSpeed={variant === 'hero' ? 1.1 : 0.7}
        target={initial.target.toArray()}
      />
      <CameraRig preset={preset} nonce={presetNonce} build={build} controls={controls} variant={variant} />
    </Canvas>
  )
}
