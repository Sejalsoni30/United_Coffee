import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { Studio, BeanField, Cup, Steam, Glow, rng, seg, clamp, isSmall } from './kit'

/** A tapered, flattened sheet of liquid swept along a spiral around the cup. */
function ribbonGeometry({ r0, r1, a0, sweep, y0, rise, width, thick, phase }) {
  const N = 150, M = 18
  const pos = [], idx = []
  const at = (t) => {
    const a = a0 + sweep * t
    const r = r0 + (r1 - r0) * t + Math.sin(t * 9 + phase) * 0.07
    return new THREE.Vector3(Math.cos(a) * r, y0 + rise * t * t + Math.sin(t * 7 + phase) * 0.13, Math.sin(a) * r * 0.82)
  }
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = at(t)
    const tan = at(Math.min(1, t + 0.004)).sub(at(Math.max(0, t - 0.004))).normalize()
    const out = new THREE.Vector3(c.x, 0.55 * Math.sin(t * 5 + phase), c.z).normalize()
    const side = new THREE.Vector3().crossVectors(tan, out).normalize()
    const nor = new THREE.Vector3().crossVectors(side, tan).normalize()
    const taper = Math.pow(Math.sin(Math.PI * Math.min(0.985, t * 0.93 + 0.015)), 0.8)
    const w = width * taper * (1 + 0.45 * Math.sin(t * 17 + phase) * Math.sin(t * 6))
    const h = thick * taper * (1 + 0.5 * Math.sin(t * 29 + phase * 2))
    for (let j = 0; j <= M; j++) {
      const q = (j / M) * Math.PI * 2
      const lip = 1 + 0.9 * Math.pow(Math.abs(Math.cos(q)), 6) // rounded rim on the sheet edges
      const v = c.clone().addScaledVector(side, Math.cos(q) * w).addScaledVector(nor, Math.sin(q) * h * lip)
      pos.push(v.x, v.y, v.z)
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = i * (M + 1) + j, b = a + M + 1
    idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx); g.computeVertexNormals()
  return { geo: g, at, per: M * 6, N }
}

const SPLASH = [
  { r0: 1.0, r1: 2.15, a0: 2.5, sweep: -3.7, y0: -0.2, rise: 1.95, width: 0.34, thick: 0.06, phase: 0.4 },
  { r0: 1.2, r1: 1.95, a0: 0.3, sweep: -3.0, y0: -0.45, rise: 0.9, width: 0.25, thick: 0.048, phase: 2.2 },
  { r0: 1.5, r1: 2.35, a0: 4.4, sweep: -2.2, y0: 0.0, rise: -0.6, width: 0.16, thick: 0.038, phase: 4.1 },
]

function Splash({ time }) {
  const group = useRef()
  const drops = useRef()
  const time_ = useRef(0)
  const parts = useMemo(() => SPLASH.map(ribbonGeometry), [])
  const mat = useMemo(() => {
    const uniforms = { uTime: { value: 0 } }
    const m = new THREE.MeshPhysicalMaterial({ color: '#6e300d', roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#3a1303', emissiveIntensity: 0.55, envMapIntensity: 1.15, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = uniforms.uTime
      s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         transformed += normal * (sin(position.x*5.0+uTime*2.1)*sin(position.y*6.0-uTime*1.7))*0.028;`)
    }
    m.userData.u = uniforms
    return m
  }, [])
  const dropData = useMemo(() => {
    const r = rng(41)
    return Array.from({ length: 130 }, () => {
      const rib = parts[Math.floor(r() * parts.length)]
      const t = 0.15 + r() * 0.85
      const p = rib.at(t).add(new THREE.Vector3((r() - 0.5) * 0.75, (r() - 0.4) * 0.7, (r() - 0.5) * 0.65))
      return { p, s: 0.01 + Math.pow(r(), 3) * 0.075, ph: r() * 6, d: t * 0.6 }
    })
  }, [parts])
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const T = clock.elapsedTime
    time_.current = time.current
    mat.userData.u.uTime.value = T
    group.current.children.forEach((m, i) => {
      if (!parts[i]) return
      const k = seg(time_.current, 1.9 + i * 0.22, 3.4 + i * 0.22)
      m.geometry.setDrawRange(0, Math.floor(k * parts[i].N) * parts[i].per)
    })
    dropData.forEach((d, i) => {
      const k = seg(time_.current, 2.1 + d.d, 3.3 + d.d)
      o.position.copy(d.p).multiplyScalar(0.55 + 0.45 * k)
      o.position.y += Math.sin(T * 0.9 + d.ph) * 0.05
      o.scale.set(d.s * k, d.s * k * 1.35, d.s * k)
      o.rotation.z = Math.atan2(d.p.y, d.p.x) - Math.PI / 2
      o.updateMatrix(); drops.current.setMatrixAt(i, o.matrix)
    })
    drops.current.instanceMatrix.needsUpdate = true
    group.current.rotation.y = Math.sin(T * 0.25) * 0.14
  })
  return (
    <group ref={group}>
      {parts.map((p, i) => <mesh key={i} geometry={p.geo} material={mat} frustumCulled={false} />)}
      <instancedMesh ref={drops} args={[undefined, mat, dropData.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 10]} />
      </instancedMesh>
    </group>
  )
}

export default function HeroScene({ play }) {
  const cup = useRef(), rig = useRef()
  const time = useRef(0), beanIn = useRef(0), steam = useRef(0)
  const start = useRef(null)
  const { viewport, size } = useThree()
  const wide = size.width >= 1024
  const scale = wide ? Math.min(1.08, viewport.width / 9.6) : Math.min(0.75, viewport.width / 5.2, viewport.height / 9.5)
  const pos = wide ? [viewport.width * 0.22, -0.25, 0] : [0, -viewport.height * 0.27, 0]
  useFrame(({ clock, pointer, camera }) => {
    if (play && start.current === null) start.current = clock.elapsedTime
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = start.current === null ? 0 : reduced || window.__capture ? 99 : clock.elapsedTime - start.current
    time.current = t
    beanIn.current = clamp((t - 0.3) / 2.2)
    steam.current = seg(t, 2.4, 4.2)
    const k = seg(t, 0.9, 2.5)
    cup.current.scale.setScalar(0.5 + 0.5 * k)
    cup.current.position.y = -0.65 - (1 - k) * 1.6 + Math.sin(clock.elapsedTime * 0.7) * 0.06
    cup.current.rotation.y = -0.5 + (1 - k) * -2.6 + Math.sin(clock.elapsedTime * 0.3) * 0.1
    cup.current.visible = t > 0.9
    const scroll = clamp(window.scrollY / window.innerHeight)
    camera.position.x += (pointer.x * 0.35 - camera.position.x) * 0.04
    camera.position.y += (pointer.y * 0.22 + 0.35 - scroll * 0.8 - camera.position.y) * 0.04
    camera.lookAt(0, 0, 0)
    rig.current.rotation.y = scroll * 0.9
  })
  return (
    <>
      <Studio />
      <group position={pos} scale={scale}>
        <Glow position={[0, 0.3, -2.5]} scale={8.5} color="#a4551f" opacity={0.75} />
        <group ref={rig}>
          <group ref={cup} rotation={[0.2, 0, 0]}>
            <group rotation={[0.24, 0, -0.05]}><Cup art="rosetta" /></group>
            <Steam position={[0, 1.5, 0]} amount={steam} height={2.3} opacity={0.2} />
          </group>
          <group position={[0, -0.1, 0]}><Splash time={time} /></group>
          <ContactShadows position={[0, -1.85, 0]} opacity={0.65} scale={8} blur={2.6} far={3} color="#080302" />
        </group>
        <BeanField count={isSmall() ? 18 : 34} spread={[7.4, 5.6, 5]} keepClear={1.9} size={0.19} intro={beanIn} />
      </group>
      <BeanField count={isSmall() ? 5 : 9} spread={[14, 8, 2]} center={[0, 0, -5]} size={0.22} seed={23} keepClear={2} intro={beanIn} />
    </>
  )
}
