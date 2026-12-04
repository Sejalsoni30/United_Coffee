// Canvas wrapper: mounts only when near the viewport, pauses when off-screen, falls back without WebGL.
import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { isSmall } from './kit'

let webgl
export const hasWebGL = () => {
  if (webgl === undefined) {
    try { const c = document.createElement('canvas'); webgl = !!(c.getContext('webgl2')) } catch { webgl = false }
  }
  return webgl
}

export default function Stage({ children, camera = { position: [0, 0, 8], fov: 35 }, className = '', label, eager = false, onReady }) {
  const ref = useRef()
  const [near, setNear] = useState(eager)
  const [visible, setVisible] = useState(eager)
  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '700px' })
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    a.observe(ref.current); b.observe(ref.current)
    return () => { a.disconnect(); b.disconnect() }
  }, [])
  useEffect(() => { if (!hasWebGL()) onReady?.() }, [])
  return (
    <div ref={ref} className={className} role="img" aria-label={label}>
      {!hasWebGL() ? (
        <p className="grid h-full place-items-center p-8 text-center text-cream/60">3D view needs WebGL. {label}</p>
      ) : near && (
        <Canvas
          camera={camera}
          dpr={[1, isSmall() ? 1.5 : 1.8]}
          frameloop={visible ? 'always' : 'never'}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__capture }}
          style={{ touchAction: 'pan-y' }}
          onCreated={() => onReady?.()}
        >
          {children}
        </Canvas>
      )}
    </div>
  )
}
