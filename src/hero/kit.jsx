// Shared procedural 3D kit: every object on the site is generated here or in the scene files.
import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = THREE.MathUtils.lerp
/** 0→1 as p travels from a to b, eased */
export const seg = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

export const isSmall = () => typeof window !== 'undefined' && window.innerWidth < 768

/* ---------- Lighting ---------- */
export function Studio({ intensity = 1 }) {
  return (
    <>
      <ambientLight intensity={0.25 * intensity} color="#ffe2c4" />
      <directionalLight position={[4, 6, 4]} intensity={2.2 * intensity} color="#ffe0b8" />
      <directionalLight position={[-6, 2, -4]} intensity={2.4 * intensity} color="#d98a4a" />
      <pointLight position={[-3, -1, 3]} intensity={8 * intensity} color="#a85a2a" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#241309']} />
        <Lightformer intensity={3.5} color="#fff0dc" position={[0, 5, 2]} scale={[8, 3, 1]} />
        <Lightformer intensity={2.2} color="#ffc98a" position={[5, 1, 3]} scale={[2, 6, 1]} />
        <Lightformer intensity={1.6} color="#c9763a" position={[-6, 0, 1]} scale={[3, 5, 1]} />
        <Lightformer intensity={4} color="#ffe9cc" position={[-2, 2, -6]} scale={[1, 7, 1]} />
        <Lightformer intensity={0.7} color="#f5d2a8" position={[0, -4, 3]} scale={[7, 2, 1]} />
      </Environment>
    </>
  )
}

/* ---------- Coffee bean ---------- */
export function makeBeanGeometry(detail = 40) {
  const g = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.75))
  const p = g.attributes.position
  const colors = new Float32Array(p.count * 3)
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    let x = v.x * 0.72, y = v.y, z = v.z * 0.5
    const front = v.z > 0
    if (front) z *= 0.5 // flat face
    const wave = Math.sin(v.y * 2.7) * 0.075
    const d = Math.abs(x - wave)
    const crease = front ? Math.exp(-(d * d) / 0.0042) * (1 - Math.pow(Math.abs(v.y), 6)) : 0
    z -= crease * 0.2
    const n = Math.sin(v.x * 11 + v.y * 7) * Math.sin(v.y * 13 - v.z * 9) * 0.006
    p.setXYZ(i, x * (1 + n), y * (1 + n), z + n)
    const shade = 1 - crease * 0.7
    colors.set([shade, shade * (1 + crease * 0.25), shade], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}
let _bean
export const beanGeometry = () => (_bean ||= makeBeanGeometry(36))

export const ROAST_STOPS = [
  [0, '#8d9a5b'], [0.22, '#c2ac5e'], [0.42, '#bd8340'], [0.62, '#8a4f27'], [0.82, '#582c16'], [1, '#35190d'],
]
export function roastColor(t, out = new THREE.Color()) {
  for (let i = 1; i < ROAST_STOPS.length; i++) {
    const [b, cb] = ROAST_STOPS[i]
    const [a, ca] = ROAST_STOPS[i - 1]
    if (t <= b) return out.set(ca).lerp(new THREE.Color(cb), (t - a) / (b - a))
  }
  return out.set(ROAST_STOPS.at(-1)[1])
}

export function beanMaterial(color = '#4a2413') {
  return new THREE.MeshPhysicalMaterial({ color, vertexColors: true, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.4 })
}

/** A cloud of tumbling beans. `intro` ref (0..1) flies them in from far away. */
export function BeanField({ count = 30, spread = [9, 5, 5], center = [0, 0, 0], size = 0.17, color = '#4a2413', seed = 7, intro, keepClear }) {
  const ref = useRef()
  const mat = useMemo(() => beanMaterial(color), [color])
  const beans = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => {
      let x, y, z
      do { x = (r() - 0.5) * spread[0]; y = (r() - 0.5) * spread[1]; z = (r() - 0.5) * spread[2] }
      while (keepClear && Math.hypot(x, y) < keepClear)
      return { x, y, z, s: size * (0.55 + r() * 0.8), rx: r() * 6, ry: r() * 6, sp: 0.15 + r() * 0.45, ph: r() * 6, d: r() * 0.4 }
    })
  }, [count, seed, size, keepClear])
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    beans.forEach((b, i) => {
      const k = intro ? seg(intro.current, b.d, b.d + 0.6) : 1
      o.position.set(
        center[0] + b.x * (1 + (1 - k) * 1.6),
        center[1] + b.y * (1 + (1 - k) * 1.2) + Math.sin(t * b.sp + b.ph) * 0.14,
        center[2] + b.z - (1 - k) * 9,
      )
      o.rotation.set(b.rx + t * b.sp * 0.6, b.ry + t * b.sp * 0.4, b.ph)
      o.scale.setScalar(b.s * k)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[beanGeometry(), mat, count]} frustumCulled={false} />
}

/* ---------- Soft particles: steam, smoke, glow ---------- */
let _soft
export function softTexture() {
  if (_soft) return _soft
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d')
  const r = rng(11)
  for (let i = 0; i < 26; i++) {
    const px = 64 + (r() - 0.5) * 52, py = 64 + (r() - 0.5) * 52, rad = 14 + r() * 24
    const g = x.createRadialGradient(px, py, 0, px, py, rad)
    g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  }
  _soft = new THREE.CanvasTexture(c)
  return _soft
}

export function Steam({ position = [0, 0, 0], count = 22, height = 2, width = 0.5, size = 0.75, opacity = 0.2, color = '#f6e6d6', speed = 0.16, amount }) {
  const group = useRef()
  const parts = useMemo(() => {
    const r = rng(count * 31 + 5)
    return Array.from({ length: count }, (_, i) => ({ o: i / count, x: r() - 0.5, z: r() - 0.5, ph: r() * 6, rot: r() * 6 }))
  }, [count])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const a = amount ? (typeof amount === 'function' ? amount() : amount.current) : 1
    group.current.children.forEach((s, i) => {
      const p = parts[i]
      const l = (p.o + t * speed) % 1
      s.position.set(p.x * width + Math.sin(t * 0.8 + p.ph + l * 5) * 0.18 * l, l * height, p.z * width * 0.6)
      s.scale.setScalar(size * (0.35 + l * 1.1))
      s.material.opacity = Math.sin(l * Math.PI) * opacity * a
      s.material.rotation = p.rot + t * 0.12
    })
  })
  return (
    <group ref={group} position={position}>
      {parts.map((_, i) => (
        <sprite key={i}><spriteMaterial map={softTexture()} color={color} transparent depthWrite={false} opacity={0} /></sprite>
      ))}
    </group>
  )
}

export function Glow({ position, scale = 3, color = '#c8742f', opacity = 0.5 }) {
  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={softTexture()} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  )
}

/* ---------- Latte art ---------- */
/** Paints a coffee surface. art: 'rosetta' | 'heart' | 'foam' | 'mocha' | 'crema' */
export function paintSurface(ctx, art, progress) {
  const S = ctx.canvas.width, c = S / 2
  const base = ctx.createRadialGradient(c, c, 0, c, c, c)
  const mocha = art === 'mocha'
  base.addColorStop(0, mocha ? '#6b351b' : '#a8642b'); base.addColorStop(0.72, mocha ? '#552713' : '#8a4a1e'); base.addColorStop(1, mocha ? '#2f1409' : '#c28a4e')
  ctx.fillStyle = base; ctx.fillRect(0, 0, S, S)
  const r = rng(99)
  for (let i = 0; i < 1100; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * c
    ctx.fillStyle = r() > 0.5 ? 'rgba(255,205,140,0.16)' : 'rgba(55,22,6,0.18)'
    ctx.beginPath(); ctx.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, r() * S * 0.007 + 0.5, 0, 6.283); ctx.fill()
  }
  if (art === 'crema' || progress <= 0) return
  const milk = '#f6e7cf'
  ctx.save(); ctx.shadowColor = 'rgba(246,231,207,0.8)'; ctx.shadowBlur = S * 0.018
  if (art === 'foam') {
    ctx.globalAlpha = clamp(progress * 1.4)
    const g = ctx.createRadialGradient(c, c, 0, c, c, S * 0.36)
    g.addColorStop(0, '#f1ddbd'); g.addColorStop(0.75, '#e6c99f'); g.addColorStop(1, 'rgba(214,170,120,0)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, S * 0.37, 0, 6.283); ctx.fill()
  } else if (art === 'heart' || art === 'mocha') {
    const k = S * 0.0205 * seg(progress, 0, 0.85)
    const heart = (sc, fill) => {
      ctx.beginPath()
      for (let t = 0; t <= 6.3; t += 0.05) {
        const x = 16 * Math.sin(t) ** 3
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
        ctx.lineTo(c + x * k * sc, c - y * k * sc - S * 0.01)
      }
      ctx.fillStyle = fill; ctx.fill()
    }
    heart(1, milk); heart(0.76, '#a8642b'); heart(0.6, milk)
    ctx.strokeStyle = milk; ctx.lineWidth = S * 0.012; ctx.globalAlpha = seg(progress, 0.8, 1)
    ctx.beginPath(); ctx.moveTo(c, c + S * 0.25); ctx.quadraticCurveTo(c + S * 0.015, c + S * 0.33, c, c + S * 0.39); ctx.stroke()
  } else {
    const leaves = 9
    ctx.strokeStyle = milk; ctx.lineCap = 'round'
    for (let i = 0; i < leaves; i++) {
      const k = seg(progress, i * 0.075, i * 0.075 + 0.22)
      if (!k) continue
      const y = S * 0.73 - i * S * 0.052
      const w = S * (0.31 - i * 0.027) * k
      ctx.lineWidth = S * (0.03 - i * 0.0015) * k
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(c, y)
        ctx.bezierCurveTo(c + side * w * 0.55, y + S * 0.055, c + side * w, y + S * 0.01, c + side * w * 0.92, y - S * 0.085 * k)
        ctx.stroke()
      }
    }
    const k = seg(progress, 0.68, 0.84)
    if (k) {
      const y = S * 0.24, h = S * 0.06 * k
      ctx.fillStyle = milk; ctx.beginPath(); ctx.moveTo(c, y + h * 0.9)
      ctx.bezierCurveTo(c - h * 2, y - h * 0.4, c - h * 0.7, y - h * 1.6, c, y - h * 0.4)
      ctx.bezierCurveTo(c + h * 0.7, y - h * 1.6, c + h * 2, y - h * 0.4, c, y + h * 0.9); ctx.fill()
    }
    const stem = seg(progress, 0.8, 1)
    if (stem) { ctx.lineWidth = S * 0.011; ctx.beginPath(); ctx.moveTo(c, S * 0.2); ctx.lineTo(c, S * 0.2 + S * 0.66 * stem); ctx.stroke() }
  }
  ctx.restore()
}

export function useSurfaceTexture(art, progressRef) {
  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
    return { canvas, tex }
  }, [])
  const last = useRef('')
  const draw = () => {
    const p = progressRef ? progressRef.current : 1
    const a = typeof art === 'object' ? art.current : art
    const key = a + Math.round(p * 120)
    if (key !== last.current) { last.current = key; paintSurface(canvas.getContext('2d'), a, p); tex.needsUpdate = true }
  }
  useEffect(draw, [art])
  useFrame(draw)
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

/* ---------- Ceramic cup + saucer ---------- */
const V = (x, y) => new THREE.Vector2(x, y)
const smooth = (pts, n = 70) => new THREE.SplineCurve(pts).getPoints(n)
export const CUP_PROFILE = smooth([V(0.001, 0), V(0.5, 0), V(0.62, 0.04), V(0.84, 0.3), V(0.98, 0.7), V(1.05, 1.12), V(1.062, 1.2), V(1.03, 1.235), V(0.985, 1.2), V(0.95, 0.9), V(0.82, 0.45), V(0.55, 0.18), V(0.001, 0.14)])
const SAUCER = smooth([V(0.001, 0), V(0.8, 0), V(1.25, 0.06), V(1.65, 0.2), V(1.72, 0.25), V(1.66, 0.275), V(1.25, 0.15), V(0.75, 0.1), V(0.001, 0.1)])

export function Cup({ art = 'rosetta', artProgress, saucer = true, color = '#1f120c', fill = 1.1, surface = true, ...props }) {
  const tex = useSurfaceTexture(art, artProgress)
  const handle = useMemo(() => new THREE.CatmullRomCurve3([[0.94, 1.0, 0], [1.3, 1.07, 0], [1.52, 0.82, 0], [1.38, 0.5, 0], [0.82, 0.34, 0]].map((p) => new THREE.Vector3(...p))), [])
  const radius = fill > 1 ? 0.972 : fill > 0.8 ? 0.935 : 0.82
  const glaze = <meshPhysicalMaterial color={color} roughness={0.2} metalness={0.05} clearcoat={1} clearcoatRoughness={0.12} side={THREE.DoubleSide} />
  const gold = <meshStandardMaterial color="#d9a860" metalness={1} roughness={0.24} />
  return (
    <group {...props}>
      <group position={[0, saucer ? 0.1 : 0, 0]}>
        <mesh><latheGeometry args={[CUP_PROFILE, 96]} />{glaze}</mesh>
        <mesh><tubeGeometry args={[handle, 48, 0.1, 18]} />{glaze}</mesh>
        <mesh position={[0, 1.222, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.025, 0.019, 12, 120]} />{gold}</mesh>
        {surface && (
          <mesh position={[0, fill, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[radius, 80]} />
            <meshStandardMaterial map={tex} roughness={0.38} metalness={0} envMapIntensity={0.45} />
          </mesh>
        )}
      </group>
      {saucer && (
        <>
          <mesh><latheGeometry args={[SAUCER, 96]} />{glaze}</mesh>
          <mesh position={[0, 0.262, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.69, 0.017, 10, 140]} />{gold}</mesh>
        </>
      )}
    </group>
  )
}

/* ---------- Liquid ---------- */
/** Flowing stream between two points, thinning as it falls. amount() returns 0..1 */
export function Stream({ from, to, radius = 0.045, color = '#7a3a12', amount, bend = 0 }) {
  const ref = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const geo = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
    const m = new THREE.Vector3((a.x + b.x) / 2 + (b.x - a.x) * bend, (a.y + b.y) / 2 + Math.abs(a.x - b.x) * bend, (a.z + b.z) / 2)
    const curve = new THREE.QuadraticBezierCurve3(a, m, b)
    const g = new THREE.TubeGeometry(curve, 60, radius, 14, false)
    const p = g.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i <= 60; i++) {
      const c = curve.getPointAt(i / 60)
      for (let j = 0; j <= 14; j++) {
        const k = i * 15 + j
        v.fromBufferAttribute(p, k).sub(c).multiplyScalar(1.2 - (i / 60) * 0.45).add(c)
        p.setXYZ(k, v.x, v.y, v.z)
      }
    }
    return g
  }, [from.join(), to.join(), radius, bend])
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, emissive: color, emissiveIntensity: 0.18 })
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = uniforms.uTime
      s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         float w = sin(position.y*17.0 + uTime*15.0)*0.55 + sin(position.y*31.0 + uTime*22.0)*0.3;
         transformed += normal * w * ${(radius * 0.28).toFixed(4)};`)
    }
    return m
  }, [color, radius])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    const a = amount ? clamp(amount()) : 1
    ref.current.visible = a > 0.01
    const count = geo.index.count
    geo.setDrawRange(0, Math.floor(clamp(a * 1.4) * 60) * 14 * 6 || 0)
    if (a >= 0.72) geo.setDrawRange(0, count)
  })
  return <mesh ref={ref} geometry={geo} material={mat} />
}

/** Falling / flying grains. */
export function Grains({ count = 300, from, to, spread = 0.15, color = '#4b2512', size = 0.025, amount, speed = 1.1, flare = 0.2 }) {
  const ref = useRef()
  const o = useMemo(() => new THREE.Object3D(), [])
  const parts = useMemo(() => { const r = rng(count + 3); return Array.from({ length: count }, () => ({ o: r(), a: r() * 6.28, d: Math.sqrt(r()), s: 0.4 + r() })) }, [count])
  useFrame(({ clock }) => {
    const a = amount ? clamp(amount()) : 1
    ref.current.visible = a > 0.01
    if (!ref.current.visible) return
    parts.forEach((p, i) => {
      const l = (p.o + clock.elapsedTime * speed) % 1
      const rad = (spread * (0.25 + l * 0.75) + flare * l * l) * p.d
      o.position.set(lerp(from[0], to[0], l) + Math.cos(p.a) * rad, lerp(from[1], to[1], l * l), lerp(from[2], to[2], l) + Math.sin(p.a) * rad)
      o.rotation.set(p.a + l * 8, p.a * 2, l * 5)
      o.scale.setScalar(i / count < a ? size * p.s : 0)
      o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={color} roughness={0.9} />
    </instancedMesh>
  )
}

export const Metal = ({ color = '#b9aca0', roughness = 0.26, ...p }) => <meshStandardMaterial color={color} metalness={1} roughness={roughness} {...p} />
export const Dark = (p) => <meshPhysicalMaterial color="#17100c" metalness={0.65} roughness={0.34} clearcoat={0.6} {...p} />
export const Brass = () => <meshStandardMaterial color="#c9965a" metalness={1} roughness={0.28} />
export const GlassMat = ({ opacity = 0.17 }) => (
  <meshPhysicalMaterial color="#fff3e6" transparent opacity={opacity} roughness={0.03} metalness={0} clearcoat={1} envMapIntensity={2.4} side={THREE.DoubleSide} depthWrite={false} />
)

/** Keeps a subject framed on narrow screens. */
export function Fit({ width = 6, height = 5, max = 1.15, children }) {
  const { viewport } = useThree()
  const s = Math.min(max, viewport.width / width, viewport.height / height)
  return <group scale={s}>{children}</group>
}
