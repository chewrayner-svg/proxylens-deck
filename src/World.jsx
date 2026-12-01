import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Line, Stars } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'

const BLUE = '#3b82f6'
const CYAN = '#38bdf8'
const RED = '#ef4444'
const GREY = '#64748b'
const AMBER = '#f59e0b'

// Each slide's scene sits on a winding path through space.
export function scenePosition(i) {
  return new THREE.Vector3(Math.sin(i * 0.9) * 26, Math.cos(i * 0.7) * 6, -i * 60)
}
// Overlay text sits on the left, so the camera looks slightly left of each scene,
// which puts the 3D subject in the right half of the frame.
const CAM_OFFSET = new THREE.Vector3(-6, 1.2, 17)
const LOOK_OFFSET = new THREE.Vector3(-6, 0, 0)

// Seeded random so every load looks the same.
function rng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

// A page that reads as a document: margins, a heading bar and lines of text.
function docTexture(highlightRow = -1) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 340
  const g = c.getContext('2d')
  g.fillStyle = '#e2e8f0'
  g.fillRect(0, 0, 256, 340)
  g.fillStyle = '#94a3b8'
  g.fillRect(24, 26, 140, 12)
  for (let r = 0; r < 17; r++) {
    const y = 60 + r * 15
    const w = r % 5 === 4 ? 120 : 208
    g.fillStyle = r === highlightRow ? '#ef4444' : '#cbd5e1'
    g.fillRect(24, y, w, r === highlightRow ? 9 : 6)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Smooth curves through every scene: the camera rides one, the glowing thread follows another.
function useCurves(count) {
  return useMemo(() => {
    const pts = (off) => Array.from({ length: count }, (_, i) => scenePosition(i).add(off))
    return {
      cam: new THREE.CatmullRomCurve3(pts(CAM_OFFSET), false, 'centripetal'),
      look: new THREE.CatmullRomCurve3(pts(LOOK_OFFSET), false, 'centripetal'),
    }
  }, [count])
}

export function CameraRig({ index, count, reduced }) {
  const { camera, pointer } = useThree()
  const { cam, look } = useCurves(count)
  // Progress along the path, measured in slides. Starts on the URL's slide with no fly-in.
  const u = useRef({ v: index })
  const par = useRef(new THREE.Vector3())
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3(), target: new THREE.Vector3() }), [])

  useEffect(() => {
    const jump = Math.abs(index - u.current.v)
    // On-screen movement: strong ease-in-out. Longer jumps take a little longer, capped so Home/End never drags.
    const d = reduced ? 0 : Math.min(1.3 + Math.max(0, jump - 1) * 0.2, 2.6)
    gsap.to(u.current, { v: index, duration: d, ease: 'power3.inOut', overwrite: true })
  }, [index, reduced])

  useFrame((_, dt) => {
    const t = THREE.MathUtils.clamp(u.current.v / Math.max(1, count - 1), 0, 1)
    cam.getPoint(t, tmp.p)
    look.getPoint(t, tmp.l)
    // Gentle parallax that follows the mouse with easing, never a hard snap.
    const k = reduced ? 0 : 1
    tmp.target.set(pointer.x * 0.6 * k, pointer.y * 0.35 * k, 0)
    par.current.lerp(tmp.target, Math.min(1, dt * 2))
    camera.position.copy(tmp.p).add(par.current)
    camera.lookAt(tmp.l)
  })
  return null
}

// One thread runs through the whole talk, passing through a lens ring behind every scene.
const HALO = new THREE.Vector3(0, 0, -6)
function Thread({ count, reduced }) {
  const curve = useMemo(() => {
    const pts = Array.from({ length: count }, (_, i) => scenePosition(i).add(HALO))
    const head = pts[0].clone().add(new THREE.Vector3(0, 0, 60))
    const tail = pts[pts.length - 1].clone().add(new THREE.Vector3(0, 0, -60))
    return new THREE.CatmullRomCurve3([head, ...pts, tail], false, 'centripetal')
  }, [count])
  const geo = useMemo(() => new THREE.TubeGeometry(curve, count * 60, 0.035, 6, false), [curve, count])
  const sparks = useRef()
  const N = 90
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame((s) => {
    if (!sparks.current) return
    const t = reduced ? 0 : s.clock.elapsedTime
    for (let i = 0; i < N; i++) {
      const f = (i / N + t * 0.004) % 1
      curve.getPoint(f, dummy.position)
      dummy.scale.setScalar(0.6 + 0.4 * Math.sin(t * 2 + i))
      dummy.updateMatrix()
      sparks.current.setMatrixAt(i, dummy.matrix)
    }
    sparks.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial color={CYAN} transparent opacity={0.18} toneMapped={false} />
      </mesh>
      <instancedMesh ref={sparks} args={[null, null, N]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshBasicMaterial color="#bae6fd" toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

// The ProxyLens ring: every scene is framed by the same lens.
function Halo({ reduced }) {
  const g = useRef()
  useFrame((_, dt) => {
    if (g.current && !reduced) g.current.rotation.z += dt * 0.05
  })
  return (
    <group ref={g} position={HALO}>
      <mesh>
        <torusGeometry args={[5.6, 0.03, 8, 160]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.45} toneMapped={false} />
      </mesh>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 5.6, Math.sin(a) * 5.6, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[i % 6 === 0 ? 0.5 : 0.22, 0.04, 0.04]} />
            <meshBasicMaterial color={CYAN} transparent opacity={0.6} toneMapped={false} />
          </mesh>
        )
      })}
    </group>
  )
}

function Spin({ children, speed = 0.15, axis = 'y', reduced }) {
  const g = useRef()
  useFrame((_, dt) => {
    if (!reduced && g.current) g.current.rotation[axis] += dt * speed
  })
  return <group ref={g}>{children}</group>
}

function Lens({ scale = 1, reduced }) {
  const g = useRef()
  useFrame((s) => {
    if (!g.current || reduced) return
    g.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.4) * 0.15
    g.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.3) * 0.25
  })
  return (
    <group ref={g} scale={scale}>
      <mesh>
        <torusGeometry args={[3, 0.18, 32, 128]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2.2} metalness={0.3} roughness={0.25} />
      </mesh>
      <mesh>
        <circleGeometry args={[2.85, 64]} />
        <meshPhysicalMaterial color="#0b1220" transparent opacity={0.25} roughness={0} transmission={0.6} />
      </mesh>
      <mesh position={[2.9, -2.9, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.22, 0.26, 3.4, 24]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.2} />
      </mesh>
    </group>
  )
}

function PageCloud({ count = 150, spread = [11, 10, 9], seed = 7, highlight = true, reduced }) {
  const ref = useRef()
  const tex = useMemo(() => docTexture(), [])
  const hot = useMemo(() => docTexture(7), [])
  const hotRef = useRef()
  const data = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => ({
      p: [(r() - 0.5) * spread[0] + 1.5, (r() - 0.5) * spread[1], (r() - 0.5) * spread[2] - 2],
      rot: [(r() - 0.5) * 0.8, (r() - 0.5) * 1.2, (r() - 0.5) * 0.6],
      s: 0.7 + r() * 0.5,
      w: 0.2 + r() * 0.5,
    }))
  }, [count, seed, spread])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame((st) => {
    if (!ref.current) return
    const t = reduced ? 0 : st.clock.elapsedTime
    data.forEach((d, i) => {
      dummy.position.set(d.p[0], d.p[1] + Math.sin(t * d.w + i) * 0.25, d.p[2])
      dummy.rotation.set(d.rot[0], d.rot[1] + t * 0.03 * d.w, d.rot[2])
      dummy.scale.setScalar(d.s)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (hotRef.current) hotRef.current.material.emissiveIntensity = 0.7 + (reduced ? 0 : Math.sin(t * 2.2) * 0.35)
  })

  return (
    <group>
      <instancedMesh ref={ref} args={[null, null, count]}>
        <planeGeometry args={[1.2, 1.6]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} transparent opacity={0.55} roughness={0.9} />
      </instancedMesh>
      {highlight && (
        <mesh ref={hotRef} position={[0, 0.2, 3]} rotation={[0, -0.25, 0.04]}>
          <planeGeometry args={[3, 4]} />
          <meshStandardMaterial map={hot} emissive={RED} emissiveMap={hot} emissiveIntensity={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

function Prospectus({ reduced }) {
  const tex = useMemo(() => docTexture(), [])
  const hot = useMemo(() => docTexture(5), [])
  const flags = [
    [-2.6, 2.2, 2.5, 0.25],
    [2.8, 0.6, 3.0, -0.3],
    [-1.8, -2.4, 3.4, 0.18],
  ]
  return (
    <group>
      <Spin speed={0.08} reduced={reduced}>
        {Array.from({ length: 70 }, (_, i) => (
          <mesh key={i} position={[0, -5 + i * 0.13, 0]} rotation={[-Math.PI / 2, 0, i * 0.004]}>
            <planeGeometry args={[3.2, 4.2]} />
            <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </Spin>
      {flags.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, r, r * 0.3]}>
          <planeGeometry args={[2.4, 3.2]} />
          <meshStandardMaterial map={hot} emissive={RED} emissiveMap={hot} emissiveIntensity={0.9} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

function Divide({ reduced }) {
  const dots = useRef()
  const data = useMemo(() => {
    const r = rng(42)
    return Array.from({ length: 420 }, () => [0.6 + r() * 4.4, -4.6 + r() * 0.2, (r() - 0.5) * 6])
  }, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    data.forEach((p, i) => {
      dummy.position.set(...p)
      dummy.updateMatrix()
      dots.current.setMatrixAt(i, dummy.matrix)
    })
    dots.current.instanceMatrix.needsUpdate = true
  }, [data, dummy])
  return (
    <Spin speed={0.06} reduced={reduced}>
      {[[-2.6, 8], [-1.2, 6.5], [-4, 5.5]].map(([x, h], i) => (
        <mesh key={i} position={[x, -5 + h / 2, (i - 1) * 2]}>
          <boxGeometry args={[1.1, h, 1.1]} />
          <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={0.9} />
        </mesh>
      ))}
      <instancedMesh ref={dots} args={[null, null, data.length]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color="#94a3b8" emissive="#94a3b8" emissiveIntensity={0.25} />
      </instancedMesh>
    </Spin>
  )
}

function LensOverPages({ reduced }) {
  const lens = useRef()
  const tex = useMemo(() => docTexture(), [])
  useFrame((s) => {
    if (lens.current && !reduced) lens.current.position.x = Math.sin(s.clock.elapsedTime * 0.5) * 2.2
  })
  return (
    <group rotation={[-0.35, 0, 0]}>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[((i % 3) - 1) * 2.6, (1 - Math.floor(i / 3)) * 3.5, -1]}>
          <planeGeometry args={[2.3, 3.2]} />
          <meshStandardMaterial map={tex} />
        </mesh>
      ))}
      <group ref={lens} position={[0, 0, 2.5]}>
        <Lens scale={0.7} reduced={reduced} />
      </group>
    </group>
  )
}

function Steps({ count = 4, reduced }) {
  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} position={[(i - (count - 1) / 2) * 2.6, Math.sin(i) * 0.5, 0]}>
          <Spin speed={0.3 + i * 0.05} reduced={reduced}>
            <mesh>
              <boxGeometry args={[1.3, 1.3, 1.3]} />
              <meshStandardMaterial color={i === count - 1 ? BLUE : '#1e293b'} emissive={BLUE} emissiveIntensity={i === count - 1 ? 1.4 : 0.35} metalness={0.4} roughness={0.3} />
            </mesh>
          </Spin>
        </group>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, (count - 1) * 2.6, 8]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2} />
      </mesh>
    </group>
  )
}

function Orbit({ reduced }) {
  const g = useRef()
  const sats = useMemo(() => {
    const r = rng(11)
    return Array.from({ length: 12 }, (_, i) => ({ rad: 2.6 + r() * 2, sp: 0.3 + r() * 0.5, ph: r() * 6.28, tilt: (r() - 0.5) * 1.2, hit: i % 3 === 0 }))
  }, [])
  const refs = useRef([])
  useFrame((s) => {
    const t = reduced ? 0 : s.clock.elapsedTime
    sats.forEach((d, i) => {
      const m = refs.current[i]
      if (!m) return
      m.position.set(Math.cos(t * d.sp + d.ph) * d.rad, Math.sin(t * d.sp + d.ph) * d.rad * d.tilt, Math.sin(t * d.sp + d.ph) * d.rad)
    })
    if (g.current && !reduced) g.current.rotation.y += 0.002
  })
  return (
    <group ref={g}>
      <mesh>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={0.9} wireframe />
      </mesh>
      {sats.map((d, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)}>
          <sphereGeometry args={[d.hit ? 0.32 : 0.18, 16, 16]} />
          <meshStandardMaterial color={d.hit ? CYAN : '#94a3b8'} emissive={d.hit ? CYAN : '#475569'} emissiveIntensity={d.hit ? 2.4 : 0.4} />
        </mesh>
      ))}
    </group>
  )
}

function Network({ reduced }) {
  const { positions, lines, colors } = useMemo(() => {
    const r = rng(99)
    const n = 170
    const pts = []
    for (let i = 0; i < n; i++) {
      const cluster = Math.floor(r() * 9)
      const cx = Math.cos(cluster * 0.7) * 5
      const cy = Math.sin(cluster * 1.3) * 3
      const cz = Math.sin(cluster * 0.9) * 4
      pts.push(new THREE.Vector3(cx + (r() - 0.5) * 3.2, cy + (r() - 0.5) * 3.2, cz + (r() - 0.5) * 3.2))
    }
    const seg = []
    const col = []
    const red = new THREE.Color(RED)
    const dim = new THREE.Color('#3b5b8f')
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (pts[i].distanceTo(pts[j]) < 1.55) {
          seg.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z)
          const c = r() < 0.04 ? red : dim
          col.push(c.r, c.g, c.b, c.r, c.g, c.b)
        }
      }
    }
    return { positions: new Float32Array(pts.flatMap((p) => [p.x, p.y, p.z])), lines: new Float32Array(seg), colors: new Float32Array(col) }
  }, [])
  return (
    <Spin speed={0.08} reduced={reduced}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={CYAN} size={0.22} sizeAttenuation />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lines, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent opacity={0.8} />
      </lineSegments>
    </Spin>
  )
}

function Licence({ reduced }) {
  const ring = useRef()
  const marks = useMemo(() => Array.from({ length: 106 }, (_, i) => (i / 106) * Math.PI * 2), [])
  useFrame((_, dt) => {
    if (ring.current && !reduced) ring.current.rotation.z += dt * 0.1
  })
  return (
    <group>
      <mesh position={[-4, 0, 0]}>
        <sphereGeometry args={[1.5, 48, 48]} />
        <meshStandardMaterial color="#1e293b" emissive={BLUE} emissiveIntensity={0.5} />
      </mesh>
      <group position={[4, 0, 0]}>
        <mesh>
          <sphereGeometry args={[1.9, 48, 48]} />
          <meshStandardMaterial color="#7f1d1d" emissive={RED} emissiveIntensity={0.6} />
        </mesh>
        <group ref={ring}>
          {marks.map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0]}>
              <sphereGeometry args={[0.07, 6, 6]} />
              <meshStandardMaterial color="#fca5a5" emissive={RED} emissiveIntensity={1.5} />
            </mesh>
          ))}
        </group>
      </group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 6.6, 12]} />
        <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={2.2} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.45, 32, 32]} />
        <meshStandardMaterial color="#e0f2fe" emissive={CYAN} emissiveIntensity={1.6} />
      </mesh>
    </group>
  )
}

function Bars({ items, reduced }) {
  return (
    <Spin speed={0.1} reduced={reduced}>
      {items.map((b, i) => (
        <mesh key={i} position={[(i - (items.length - 1) / 2) * 3, -5 + b.h / 2, 0]}>
          <boxGeometry args={[2, b.h, 2]} />
          <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={b.glow} transparent opacity={b.opacity ?? 1} />
        </mesh>
      ))}
    </Spin>
  )
}

function Grid({ reduced }) {
  const cells = []
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 6; c++) {
      const ours = r === 5
      cells.push(
        <mesh key={r + '-' + c} position={[(c - 2.5) * 1.4, (2.5 - r) * 1.4, ours ? 0.6 : 0]}>
          <boxGeometry args={[1.1, 1.1, 1.1]} />
          <meshStandardMaterial color={ours ? BLUE : '#1e293b'} emissive={ours ? BLUE : '#334155'} emissiveIntensity={ours ? 1.5 : 0.2} />
        </mesh>,
      )
    }
  return (
    <group rotation={[0.25, -0.5, 0]}>
      <Spin speed={0.05} reduced={reduced}>{cells}</Spin>
    </group>
  )
}

function Team({ reduced }) {
  return (
    <group>
      {[-4, 0, 4].map((x, i) => (
        <group key={i} position={[x, Math.sin(i * 2) * 0.5, 0]}>
          <mesh>
            <sphereGeometry args={[1.1, 48, 48]} />
            <meshStandardMaterial color="#1e293b" emissive={BLUE} emissiveIntensity={0.7} />
          </mesh>
          <Spin speed={0.4 + i * 0.1} axis="z" reduced={reduced}>
            <mesh rotation={[1.2, 0, 0]}>
              <torusGeometry args={[1.8, 0.04, 12, 96]} />
              <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2} />
            </mesh>
          </Spin>
        </group>
      ))}
    </group>
  )
}

// Three lenses, one per investor preference, drifting apart then overlapping.
function Lenses({ reduced }) {
  const refs = useRef([])
  const cols = [BLUE, CYAN, RED]
  useFrame((s) => {
    const t = reduced ? 0 : s.clock.elapsedTime
    refs.current.forEach((g, i) => {
      if (!g) return
      const a = t * 0.35 + (i * Math.PI * 2) / 3
      g.position.set(Math.cos(a) * 2.2, Math.sin(a) * 1.4, Math.sin(a) * 1.2)
      g.rotation.set(Math.sin(t * 0.3 + i) * 0.4, Math.cos(t * 0.25 + i) * 0.5, 0)
    })
  })
  return (
    <group>
      {cols.map((c, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)}>
          <mesh>
            <torusGeometry args={[2.4, 0.14, 24, 120]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// Eases a 0→1 value toward 1 while the slide is on screen, and back to 0 when it leaves.
function useReveal(active, speed = 1.4) {
  const v = useRef(0)
  useFrame((_, dt) => {
    v.current += ((active ? 1 : 0) - v.current) * Math.min(1, dt * speed * 2)
  })
  return v
}

// A straight glowing edge that grows from a to b as `reveal` rises.
const UP = new THREE.Vector3(0, 1, 0)
function Edge({ a, b, color, reveal, delay = 0, width = 0.035, pulse = false, reduced }) {
  const m = useRef()
  const dot = useRef()
  const geo = useMemo(() => {
    const A = new THREE.Vector3(...a)
    const B = new THREE.Vector3(...b)
    const dir = B.clone().sub(A)
    return { A, dir, len: dir.length(), q: new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()) }
  }, [a, b])
  useFrame((st) => {
    const f = THREE.MathUtils.clamp(reveal.current * 1.8 - delay, 0, 1)
    if (m.current) {
      m.current.scale.set(1, Math.max(0.0001, f), 1)
      m.current.position.copy(geo.A).addScaledVector(geo.dir, f / 2)
      m.current.visible = f > 0.001
    }
    if (dot.current) {
      const t = reduced ? 0.5 : (st.clock.elapsedTime * 0.45 + delay) % 1
      dot.current.position.copy(geo.A).addScaledVector(geo.dir, t)
      dot.current.visible = f > 0.99
    }
  })
  return (
    <>
      <mesh ref={m} quaternion={geo.q}>
        <cylinderGeometry args={[width, width, geo.len, 8]} />
        <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.9} />
      </mesh>
      {pulse && (
        <mesh ref={dot}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial color="#fecaca" toneMapped={false} />
        </mesh>
      )}
    </>
  )
}

// DOM label pinned to a 3D point. Fades in only while its slide is on screen.
function Label({ p, active, delay = 0, children, className = '' }) {
  return (
    <Html position={p} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
      <div className={`label3d ${className} ${active ? 'on' : ''}`} style={{ transitionDelay: active ? `${delay}ms` : '0ms' }}>
        {children}
      </div>
    </Html>
  )
}

// Super Micro: who is connected to whom, from public filings and reports.
const SMCI_NODES = {
  liang: { p: [0, 0, 0], name: 'Charles Liang', sub: 'Founder, Chairman & CEO', tone: 'core' },
  liu: { p: [-1.7, 2.9, 0], name: 'Sara Liu', sub: 'Co-founder, his wife' },
  liaw: { p: [2.0, 3.3, 0], name: 'Wally Liaw', sub: 'Co-founder' },
  sibling: { p: [4.3, -0.6, 0], name: 'Liaw’s sibling', sub: 'SMCI senior VP' },
  ablecom: { p: [-2.9, -2.9, 0], name: 'Ablecom', sub: 'Run by Liang’s brother · $322m', tone: 'red' },
  compuware: { p: [1.7, -3.4, 0], name: 'Compuware', sub: 'CEO: brother Bill Liang · $328m', tone: 'red' },
  cfo: { p: [-4.7, 0.1, 0], name: 'Former CFO', sub: 'Left 2017, later a consultant', tone: 'amber' },
  ey: { p: [-4.4, 3.5, 0], name: 'EY (auditor)', sub: 'Concerns Jul 2024, quit Oct 2024', tone: 'amber' },
  sec: { p: [4.6, 2.6, 0], name: 'SEC', sub: '2020: $17.5m settlement', tone: 'amber' },
}
const SMCI_EDGES = [
  ['liang', 'liu', GREY],
  ['liang', 'ablecom', RED, true],
  ['liu', 'ablecom', RED, true],
  ['liang', 'compuware', RED, true],
  ['liaw', 'sibling', GREY],
  ['sibling', 'ablecom', RED, true, '11.7%'],
  ['sibling', 'compuware', RED, true, '8.7%'],
  ['liang', 'cfo', GREY],
  ['cfo', 'ey', AMBER, false, 'EY not told'],
  ['ey', 'liang', AMBER],
  ['sec', 'liang', AMBER, false, 'Execs rehired in ~3 months'],
]
function SmciMap({ active, reduced }) {
  const reveal = useReveal(active)
  const nodeColor = { core: BLUE, red: RED, amber: AMBER }
  return (
    <group>
      {SMCI_EDGES.map(([a, b, c, pulse, tag], i) => {
        const A = SMCI_NODES[a].p
        const B = SMCI_NODES[b].p
        return (
          <group key={a + b}>
            <Edge a={A} b={B} color={c} reveal={reveal} delay={0.15 + i * 0.07} pulse={pulse} reduced={reduced} />
            {tag && (
              <Label p={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0.2]} active={active} delay={900 + i * 60} className={`edge-tag tone-${c === RED ? 'red' : 'amber'}`}>
                {tag}
              </Label>
            )}
          </group>
        )
      })}
      {Object.entries(SMCI_NODES).map(([k, n], i) => (
        <group key={k} position={n.p}>
          <mesh>
            <sphereGeometry args={[n.tone === 'core' ? 0.42 : 0.24, 24, 24]} />
            <meshStandardMaterial color={nodeColor[n.tone] || '#94a3b8'} emissive={nodeColor[n.tone] || '#64748b'} emissiveIntensity={n.tone ? 1.8 : 0.6} />
          </mesh>
          <Label p={[0, n.tone === 'core' ? -0.85 : -0.62, 0]} active={active} delay={300 + i * 70} className={n.tone === 'core' ? 'core' : ''}>
            <b>{n.name}</b>
            <span>{n.sub}</span>
          </Label>
        </group>
      ))}
    </group>
  )
}

// Super Micro's share price, Jan 2024 to Nov 2026 (split-adjusted, approximate).
const SMCI_PRICES = [
  { m: 0, v: 29, tag: '$29' },
  { m: 2, v: 114, tag: '$114 peak' },
  { m: 6.7, v: 71 },
  { m: 8.1, v: 39 },
  { m: 10.1, v: 25, tag: '$25 trough', red: true },
  { m: 13, v: 56, tag: '$56' },
  { m: 16.5, v: 24, tag: '$24 today' },
]
const SMCI_EVENTS = [7.9, 8.0, 9.2] // Hindenburg, delayed 10-K, EY resigns
function SmciPath({ active, reduced }) {
  const reveal = useReveal(active, 0.9)
  const pt = (m, v) => new THREE.Vector3(-5.4 + (m * 9.3) / 16.5, -3.4 + (v / 114) * 6.8, 0)
  const { geo, events } = useMemo(() => {
    const path = new THREE.CurvePath()
    for (let i = 1; i < SMCI_PRICES.length; i++) {
      path.add(new THREE.LineCurve3(pt(SMCI_PRICES[i - 1].m, SMCI_PRICES[i - 1].v), pt(SMCI_PRICES[i].m, SMCI_PRICES[i].v)))
    }
    const at = (m) => {
      const j = SMCI_PRICES.findIndex((x) => x.m >= m)
      const a = SMCI_PRICES[j - 1]
      const b = SMCI_PRICES[j]
      return pt(m, a.v + ((m - a.m) / (b.m - a.m)) * (b.v - a.v))
    }
    return { geo: new THREE.TubeGeometry(path, 400, 0.07, 8, false), events: SMCI_EVENTS.map(at) }
  }, [])
  const line = useRef()
  useFrame(() => {
    if (line.current) line.current.geometry.setDrawRange(0, Math.floor(geo.index.count * Math.min(1, reveal.current * 1.15)))
  })
  return (
    <group>
      <mesh position={[0, -3.4, -0.2]}>
        <planeGeometry args={[10.6, 0.02]} />
        <meshBasicMaterial color="#334155" />
      </mesh>
      <mesh ref={line} geometry={geo}>
        <meshBasicMaterial color={CYAN} toneMapped={false} />
      </mesh>
      {SMCI_PRICES.filter((x) => x.tag).map((x, i) => {
        const p = pt(x.m, x.v)
        return (
          <group key={x.m}>
            <mesh position={p}>
              <sphereGeometry args={[0.14, 16, 16]} />
              <meshBasicMaterial color={x.red ? RED : '#e0f2fe'} toneMapped={false} />
            </mesh>
            <Label p={[p.x, p.y + 0.55, 0]} active={active} delay={400 + i * 220} className={`price ${x.red ? 'tone-red' : ''}`}>
              {x.tag}
            </Label>
          </group>
        )
      })}
      {events.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color={RED} toneMapped={false} transparent opacity={0.85} />
        </mesh>
      ))}
      {[['Jan 2024', 0], ['Jan 2025', 12], ['Nov 2026', 16.5]].map(([t, m]) => (
        <Label key={t} p={[pt(m, 0).x, -3.85, 0]} active={active} delay={300} className="axis">
          {t}
        </Label>
      ))}
    </group>
  )
}

// Go-to-market: readers fall through a funnel of rings toward paying customers.
function Funnel({ reduced }) {
  const sparks = useRef()
  const N = 60
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(() => {
    const r = rng(5)
    return Array.from({ length: N }, () => ({ a: r() * 6.28, o: r() }))
  }, [])
  useFrame((st) => {
    if (!sparks.current) return
    const t = reduced ? 0 : st.clock.elapsedTime
    seeds.forEach((d, i) => {
      const f = (d.o + t * 0.12) % 1
      const rad = 3.4 * (1 - f) + 0.5
      dummy.position.set(Math.cos(d.a + t * 0.5) * rad, 3.2 - f * 6.4, Math.sin(d.a + t * 0.5) * rad)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      sparks.current.setMatrixAt(i, dummy.matrix)
    })
    sparks.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group rotation={[0.35, 0, 0]}>
      {[3.6, 2.7, 1.8, 0.9].map((r, i) => (
        <mesh key={i} position={[0, 3 - i * 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.06, 12, 96]} />
          <meshStandardMaterial color={i === 3 ? BLUE : CYAN} emissive={i === 3 ? BLUE : CYAN} emissiveIntensity={i === 3 ? 2.4 : 1.2} />
        </mesh>
      ))}
      <instancedMesh ref={sparks} args={[null, null, N]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial color="#bae6fd" toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

// Seconds since this slide became active (0 while it is off screen).
function useSince(active) {
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current = active ? t.current + Math.min(dt, 0.1) : 0
  })
  return t
}
const ease = (x) => {
  const c = THREE.MathUtils.clamp(x, 0, 1)
  return c * c * (3 - 2 * c)
}

// Slides 2 and 3: four red flags around Super Micro's CEO, all public before Aug 2024.
const FLAGS = [
  { p: [-1.65, 1.35, 0], name: 'Annual report', sub: 'Accounting controls not effective', src: '10-K' },
  { p: [1.6, 1.35, 0], name: 'SEC 2020', sub: '$17.5m settlement for faking revenue', src: 'SEC' },
  { p: [-1.65, -1.45, 0], name: 'Ablecom', sub: 'Run by CEO’s brother', src: 'PROXY' },
  { p: [1.6, -1.45, 0], name: 'Compuware', sub: 'Run by CEO’s brother', src: 'PROXY' },
]
const FLAG_STEP = 0.4

function Node({ color, size, glow = 1.8 }) {
  return (
    <mesh>
      <sphereGeometry args={[size, 24, 24]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} />
    </mesh>
  )
}

function SmciDots({ active, reduced }) {
  const t = useSince(active)
  const nodes = useRef([])
  const lines = useRef([])
  useFrame((st) => {
    const time = st.clock.elapsedTime
    FLAGS.forEach((f, i) => {
      const k = reduced ? 1 : ease((t.current - 0.25 - i * FLAG_STEP) / 0.3)
      const g = nodes.current[i]
      if (g) {
        g.scale.setScalar(Math.max(0.0001, k))
        const d = reduced ? 0 : 0.12
        g.position.set(f.p[0] + Math.sin(time * 0.6 + i * 2) * d, f.p[1] + Math.cos(time * 0.5 + i) * d, 0)
      }
      if (lines.current[i]) lines.current[i].visible = k > 0.5
    })
  })
  return (
    <group>
      <Node color={BLUE} size={0.46} />
      <Label p={[0, 0.82, 0]} active={active} delay={100} className="company">
        Super Micro (SMCI)
      </Label>
      <Label p={[0, -0.95, 0]} active={active} delay={150} className="core">
        <b>Charles Liang</b>
        <span>CEO and Chairman</span>
      </Label>
      {FLAGS.map((f, i) => (
        <Line
          key={'l' + i}
          ref={(r) => (lines.current[i] = r)}
          points={[[0, 0, -0.1], f.p.map((v, j) => (j === 2 ? -0.1 : v * 0.82))]}
          color={RED}
          lineWidth={1.2}
          dashed
          dashSize={0.18}
          gapSize={0.22}
          transparent
          opacity={0.28}
        />
      ))}
      {FLAGS.map((f, i) => (
        <group key={f.name} ref={(r) => (nodes.current[i] = r)} position={f.p}>
          <Node color={RED} size={0.27} />
          <Label p={[0, f.p[1] > 0 ? 0.95 : -0.95, 0]} active={active} delay={330 + i * FLAG_STEP * 1000} className="flag">
            <b>{f.name}</b>
            <span>{f.sub}</span>
            <i className="src">{f.src}</i>
          </Label>
        </group>
      ))}
    </group>
  )
}

// Super Micro's share price, Jan 2024 to Nov 2026 (split-adjusted, approximate).
const CRASH_PRICES = [
  { m: 0, v: 29, tag: '$29' },
  { m: 2, v: 114, tag: '$114 peak' },
  { m: 6.7, v: 71 },
  { m: 8.1, v: 39 },
  { m: 10.1, v: 25, tag: '$25 trough', red: true },
  { m: 13, v: 56 },
  { m: 16.5, v: 24, tag: '$24 today' },
]
const CRASH_EVENTS = [7.9, 8.0, 9.2] // short report, delayed 10-K, auditor resigns
const crashPt = (m, v) => new THREE.Vector3(-5.4 + (m * 9.3) / 16.5, -3.4 + (v / 114) * 6.8, 0)
const WEB_C = new THREE.Vector3(0, 0.6, 0.6)
const WEB_POS = [[0, 0, 0], ...FLAGS.map((f) => [f.p[0] * 0.36, f.p[1] * 0.36, 0])]
const WEB_EDGES = []
for (let a = 0; a < WEB_POS.length; a++) for (let b = a + 1; b < WEB_POS.length; b++) WEB_EDGES.push([a, b])

function SmciCrash({ active, reduced }) {
  const t = useSince(active)
  const [phase, setPhase] = useState(0)
  const web = useRef()
  const flagNodes = useRef([])
  const edges = useRef()
  const line = useRef()
  const markers = useRef([])
  const { geo, events, sepIndex } = useMemo(() => {
    const path = new THREE.CurvePath()
    for (let i = 1; i < CRASH_PRICES.length; i++) {
      path.add(new THREE.LineCurve3(crashPt(CRASH_PRICES[i - 1].m, CRASH_PRICES[i - 1].v), crashPt(CRASH_PRICES[i].m, CRASH_PRICES[i].v)))
    }
    const at = (m) => {
      const j = CRASH_PRICES.findIndex((x) => x.m >= m)
      const a = CRASH_PRICES[j - 1]
      const b = CRASH_PRICES[j]
      return crashPt(m, a.v + ((m - a.m) / (b.m - a.m)) * (b.v - a.v))
    }
    return { geo: new THREE.TubeGeometry(path, 400, 0.07, 8, false), events: CRASH_EVENTS.map(at) }
  }, [])
  const aug = events[0]
  useFrame(() => {
    const x = reduced ? 9 : t.current
    // Beat 1 (0.2 to 0.9s): the four flags fly in and the lines turn solid red.
    const k1 = ease((x - 0.2) / 0.7)
    FLAGS.forEach((f, i) => {
      const g = flagNodes.current[i]
      if (!g) return
      const to = WEB_POS[i + 1]
      const from = [f.p[0] - WEB_C.x, f.p[1] - WEB_C.y, 0]
      g.position.set(from[0] + (to[0] - from[0]) * k1, from[1] + (to[1] - from[1]) * k1, 0)
    })
    if (edges.current) {
      edges.current.children.forEach((c) => {
        if (c.material) {
          c.material.opacity = ease((x - 0.6) / 0.35) * 0.95
          c.visible = c.material.opacity > 0.01
        }
      })
    }
    // Beat 2 (1.6 to 2.3s): the web shrinks into a point at Aug 2024 on the chart.
    const k2 = ease((x - 1.6) / 0.7)
    if (web.current) {
      web.current.position.copy(WEB_C).lerp(aug, k2)
      web.current.scale.setScalar(Math.max(0.0001, 1 - k2))
      web.current.visible = k2 < 0.999
    }
    // The price line draws from 1.9 to 2.9s.
    const k3 = THREE.MathUtils.clamp((x - 1.9) / 1.0, 0, 1)
    if (line.current) line.current.geometry.setDrawRange(0, Math.floor(geo.index.count * k3))
    markers.current.forEach((m, i) => {
      if (m) m.visible = k3 >= (CRASH_EVENTS[i] / 16.5) || (i === 0 && k2 > 0.95)
    })
    const ph = x > 2.0 ? 2 : x > 0.85 ? 1 : 0
    if (ph !== phase) setPhase(ph)
  })
  return (
    <group>
      <mesh position={[0, -3.4, -0.2]}>
        <planeGeometry args={[10.6, 0.02]} />
        <meshBasicMaterial color="#334155" />
      </mesh>
      <mesh ref={line} geometry={geo}>
        <meshBasicMaterial color={CYAN} toneMapped={false} />
      </mesh>
      {CRASH_PRICES.filter((p) => p.tag).map((p, i) => {
        const v = crashPt(p.m, p.v)
        return (
          <group key={p.m}>
            <Label p={[v.x, v.y + 0.55, 0]} active={active && phase === 2} delay={100 + i * 220} className={`price ${p.red ? 'tone-red' : ''}`}>
              {p.tag}
            </Label>
          </group>
        )
      })}
      {events.map((p, i) => (
        <mesh key={i} ref={(r) => (markers.current[i] = r)} position={p} visible={false}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color={RED} toneMapped={false} transparent opacity={0.9} />
        </mesh>
      ))}
      <Label p={[0.6, 3.9, 0]} active={active && phase === 2} delay={0} className="axis chart-title">SMCI share price</Label>
      {[['Jan 2024', 0], ['Jan 2025', 12], ['Today', 16.5]].map(([lab, m]) => (
        <Label key={lab} p={[crashPt(m, 0).x, -3.85, 0]} active={active && phase === 2} delay={0} className="axis">
          {lab}
        </Label>
      ))}
      <group ref={web} position={WEB_C}>
        <group ref={edges}>
          {WEB_EDGES.map(([a, b]) => {
            const A = new THREE.Vector3(...WEB_POS[a])
            const B = new THREE.Vector3(...WEB_POS[b])
            const dir = B.clone().sub(A)
            const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())
            const mid = A.clone().addScaledVector(dir, 0.5)
            return (
              <mesh key={a + '-' + b} position={mid} quaternion={q} visible={false}>
                <cylinderGeometry args={[0.04, 0.04, dir.length(), 8]} />
                <meshBasicMaterial color={RED} toneMapped={false} transparent opacity={0} />
              </mesh>
            )
          })}
        </group>
        <Node color={BLUE} size={0.36} />
        {FLAGS.map((f, i) => (
          <group key={f.name} ref={(r) => (flagNodes.current[i] = r)} position={[f.p[0] - WEB_C.x, f.p[1] - WEB_C.y, 0]}>
            <Node color={RED} size={0.24} />
          </group>
        ))}
        <Label p={[0, 1.75, 0]} active={active && phase === 1} delay={0} className="web">
          Short report, 27 Aug 2024
        </Label>
      </group>
    </group>
  )
}

// Slide 5: a tall stack of filings next to who can afford to read them.
function ProblemContrast({ active, reduced }) {
  const tex = useMemo(() => docTexture(), [])
  const hot = useMemo(() => docTexture(4), [])
  const stack = useRef()
  const crowd = useRef()
  const N = 28
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    const r = rng(9)
    for (let i = 0; i < N; i++) {
      dummy.position.set(-0.5 + (i % 7) * 0.34 + (r() - 0.5) * 0.08, -3.25, 0.9 + Math.floor(i / 7) * 0.34)
      dummy.updateMatrix()
      crowd.current.setMatrixAt(i, dummy.matrix)
    }
    crowd.current.instanceMatrix.needsUpdate = true
  }, [dummy])
  useFrame((st) => {
    if (stack.current && !reduced) stack.current.rotation.y = Math.sin(st.clock.elapsedTime * 0.3) * 0.25
  })
  return (
    <group position={[-0.4, 0.5, 0]} scale={0.82}>
      <group ref={stack} position={[-3.6, 0, 0]}>
        {Array.from({ length: 64 }, (_, i) => (
          <mesh key={i} position={[0, -3.5 + i * 0.105, 0]} rotation={[-Math.PI / 2, 0, (i % 5) * 0.012]}>
            <planeGeometry args={[2.4, 3.1]} />
            <meshStandardMaterial map={i % 16 === 7 ? hot : tex} emissive={i % 16 === 7 ? RED : CYAN} emissiveIntensity={i % 16 === 7 ? 0.6 : 0.12} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      <Label p={[-3.6, -4.15, 0]} active={active} delay={300} className="tiny">
        Up to 460 pages per proxy
      </Label>

      <mesh position={[0.5, -3.5 + 3.1, 0]}>
        <boxGeometry args={[1.3, 6.2, 1.3]} />
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={1.0} />
      </mesh>
      <instancedMesh ref={crowd} args={[null, null, N]}>
        <capsuleGeometry args={[0.08, 0.16, 4, 8]} />
        <meshStandardMaterial color="#bfdbfe" emissive="#93c5fd" emissiveIntensity={0.8} />
      </instancedMesh>
      <Label p={[0.5, -4.15, 0]} active={active} delay={450} className="tiny">
        <b>Big funds</b>
        <span>Stewardship teams + ISS</span>
      </Label>

      <mesh position={[3.9, -3.5 + 0.07, 0]}>
        <boxGeometry args={[1.3, 0.14, 1.3]} />
        <meshStandardMaterial color={GREY} emissive={RED} emissiveIntensity={0.25} transparent opacity={0.7} />
      </mesh>
      <mesh position={[3.9, -3.5 + 3.1, 0]}>
        <boxGeometry args={[1.3, 6.2, 1.3]} />
        <meshBasicMaterial color="#334155" wireframe transparent opacity={0.18} />
      </mesh>
      <Label p={[3.9, -4.15, 0]} active={active} delay={600} className="tiny">
        <b>48% of asset managers</b>
        <span>No one</span>
      </Label>
    </group>
  )
}

function tickerTexture(text) {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 56
  const g = c.getContext('2d')
  g.fillStyle = '#0b1324'
  g.fillRect(0, 0, 128, 56)
  g.strokeStyle = '#38bdf8'
  g.lineWidth = 3
  g.strokeRect(2, 2, 124, 52)
  g.fillStyle = '#e0f2fe'
  g.font = 'bold 26px Inter, system-ui, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 64, 30)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
const TICKERS = ['AAPL', 'TSLA', 'SMCI', 'NVDA', 'MSFT', 'AMZN', 'META', 'TSCO', 'HSBA', 'BP', 'ULVR', 'GOOG', 'JPM', 'SHEL']

function Figure({ color = '#93c5fd', glow = 1.4, scale = 1 }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.55, 0]}>
        <capsuleGeometry args={[0.32, 0.7, 6, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.27, 20, 20]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} />
      </mesh>
    </group>
  )
}

// Slide 4: big funds have a team; a small fund has one overloaded analyst.
const AX = 1.7
const RING_C = [AX, -1.3, 0.4]
const RING_R = 1.75
const tilePos = (i, n) => {
  const a = (i / n) * Math.PI * 2 + 0.2
  return [RING_C[0] + Math.cos(a) * RING_R, RING_C[1] + Math.sin(a) * RING_R * 0.9, RING_C[2]]
}
function ProblemSplit({ active, reduced }) {
  const t = useSince(active)
  const ring = useRef()
  const crowd = useRef()
  const dashed = useRef([])
  const solid = useRef([])
  const tex = useMemo(() => docTexture(), [])
  const tickers = useMemo(() => TICKERS.map(tickerTexture), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const N = 24
  useEffect(() => {
    for (let i = 0; i < N; i++) {
      dummy.position.set(-4.3 + (i % 6) * 0.42, -3.45, 0.9 + Math.floor(i / 6) * 0.42)
      dummy.updateMatrix()
      crowd.current.setMatrixAt(i, dummy.matrix)
    }
    crowd.current.instanceMatrix.needsUpdate = true
  }, [dummy])
  useFrame((st) => {
    if (ring.current && !reduced) ring.current.position.y = Math.sin(st.clock.elapsedTime * 0.8) * 0.06
    const k = reduced ? 1 : ease((t.current - 0.8) / 0.5)
    dashed.current.forEach((l) => l && l.material && (l.material.opacity = 0.4 * (1 - k)))
    solid.current.forEach((l) => l && l.material && (l.material.opacity = 0.85 * k))
  })
  const n = tickers.length
  const links = [[1, 4], [4, 8], [8, 11], [11, 1]].map(([i, j]) => [tilePos(i, n), tilePos(j, n)])
  return (
    <group position={[-0.6, 0.5, 0]} scale={0.8}>
      {/* Left: big funds */}
      <mesh position={[-3.2, -3.5 + 3.2, -0.6]}>
        <boxGeometry args={[1.3, 6.4, 1.3]} />
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={1.0} />
      </mesh>
      <instancedMesh ref={crowd} args={[null, null, N]}>
        <capsuleGeometry args={[0.1, 0.2, 4, 8]} />
        <meshStandardMaterial color="#bfdbfe" emissive="#93c5fd" emissiveIntensity={0.9} />
      </instancedMesh>
      <Label p={[-3.2, 3.7, 0]} active={active} delay={250} className="half">Big funds</Label>
      <Label p={[-3.2, -4.3, 0]} active={active} delay={400} className="tiny">Specialist teams + ISS</Label>

      {/* Right: one analyst at a small fund */}
      <Label p={[AX + 1.1, 3.7, 0]} active={active} delay={500} className="half">Small funds</Label>
      <group position={[AX, -3.5, 0]}>
        <Figure color="#7dd3fc" glow={1.2} scale={1.05} />
      </group>
      <group ref={ring}>
        {tickers.map((tx, i) => (
          <mesh key={i} position={tilePos(i, n)}>
            <planeGeometry args={[0.72, 0.32]} />
            <meshBasicMaterial map={tx} toneMapped={false} transparent opacity={0.92} />
          </mesh>
        ))}
        {links.map(([a, b], i) => (
          <group key={i}>
            <Line ref={(r) => (dashed.current[i] = r)} points={[a, b]} color={RED} lineWidth={1.2} dashed dashSize={0.16} gapSize={0.2} transparent opacity={0.4} />
            <Line ref={(r) => (solid.current[i] = r)} points={[a, b]} color={RED} lineWidth={2} transparent opacity={0} />
          </group>
        ))}
      </group>
      <group position={[AX + 3.0, -3.5, 0]}>
        {Array.from({ length: 52 }, (_, i) => (
          <mesh key={i} position={[i * 0.007, i * 0.1, 0]} rotation={[-Math.PI / 2, 0, i * 0.02]}>
            <planeGeometry args={[1.2, 1.55]} />
            <meshStandardMaterial map={tex} side={THREE.DoubleSide} transparent opacity={i > 34 ? 0.35 - (i - 34) * 0.015 : 0.95} emissive={CYAN} emissiveIntensity={0.08} />
          </mesh>
        ))}
      </group>
      <Label p={[AX + 3.2, 2.35, 0]} active={active} delay={650} className="tiny">
        <span>Hundreds of pages</span>
        <span>per company</span>
      </Label>
      {/* Clock and question mark, above the analyst */}
      <group position={[AX - 0.45, 0.95, 0.8]}>
        <mesh>
          <torusGeometry args={[0.26, 0.035, 10, 40]} />
          <meshBasicMaterial color={AMBER} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.03, 0.16, 0.02]} />
          <meshBasicMaterial color={AMBER} toneMapped={false} />
        </mesh>
        <mesh position={[0.07, 0, 0]}>
          <boxGeometry args={[0.13, 0.03, 0.02]} />
          <meshBasicMaterial color={AMBER} toneMapped={false} />
        </mesh>
      </group>
      <Label p={[AX + 0.45, 0.95, 0.8]} active={active} delay={700} className="qmark">?</Label>
      <Label p={[AX, -4.55, 0]} active={active} delay={800} className="tiny stack3">
        <span>Covers dozens of stocks</span>
        <span>No governance training</span>
        <span>No time to read it</span>
      </Label>
    </group>
  )
}

// Slide 4: WeWork's prospectus as the hero, with three glowing red highlights.
function WeworkHero({ reduced }) {
  const tex = useMemo(() => docTexture(), [])
  const hot = useMemo(() => docTexture(5), [])
  const pages = useRef()
  useFrame((st) => {
    if (pages.current && !reduced) {
      const t = st.clock.elapsedTime
      pages.current.children.forEach((c, i) => (c.position.y = c.userData.y + Math.sin(t * 0.7 + i * 1.7) * 0.12))
    }
  })
  const front = [
    [-1.9, 1.5, 1.2, 0.18],
    [1.6, 0.4, 1.8, -0.15],
    [-0.6, -2.0, 2.4, 0.06],
  ]
  return (
    <group position={[0.4, 0.2, 0]}>
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={i} position={[0.2, -4.2 + i * 0.1, -2.2]} rotation={[-Math.PI / 2 + 0.25, 0, i * 0.004]}>
          <planeGeometry args={[3.4, 4.4]} />
          <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <group ref={pages}>
        {front.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[0, r, r * 0.25]} userData={{ y }}>
            <planeGeometry args={[2.7, 3.55]} />
            <meshStandardMaterial map={hot} emissive={RED} emissiveMap={hot} emissiveIntensity={1.2} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

const SCENES = {
  weworkHero: (p) => <WeworkHero {...p} />,
  problemSplit: (p) => <ProblemSplit {...p} />,
  smciDots: (p) => <SmciDots {...p} />,
  smciCrash: (p) => <SmciCrash {...p} />,
  problemContrast: (p) => <ProblemContrast {...p} />,
  lenses: (p) => <Lenses {...p} />,
  cover: (p) => <Lens scale={1.4} {...p} />,
  svb: (p) => <PageCloud {...p} />,
  wework: (p) => <Prospectus {...p} />,
  problem: (p) => <Divide {...p} />,
  lens: (p) => <LensOverPages {...p} />,
  steps: (p) => <Steps {...p} />,
  agent: (p) => <Orbit {...p} />,
  orbitBackup: (p) => <Orbit {...p} />,
  smciMap: (p) => <SmciMap {...p} />,
  smciPath: (p) => <SmciPath {...p} />,
  gtm: (p) => <Funnel {...p} />,
  network: (p) => (
    <group scale={0.72}>
      <Network {...p} />
    </group>
  ),
  moutai: (p) => (
    <group scale={0.68} position={[-0.6, 0, 0]}>
      <Licence {...p} />
    </group>
  ),
  pricing: (p) => (
    <Bars
      items={[
        { h: 0.45, color: BLUE, glow: 1.6 },
        { h: 9, color: GREY, glow: 0.2, opacity: 0.55 },
      ]}
      {...p}
    />
  ),
  market: (p) => (
    <Bars
      items={[
        { h: 10, color: '#334155', glow: 0.3 },
        { h: 4.7, color: '#1d4ed8', glow: 0.9 },
        { h: 0.35, color: BLUE, glow: 2.4 },
      ]}
      {...p}
    />
  ),
  grid: (p) => (
    <group scale={0.8}>
      <Grid {...p} />
    </group>
  ),
  team: (p) => (
    <group scale={0.8}>
      <Team {...p} />
    </group>
  ),
  finale: (p) => <Lens scale={1.5} {...p} />,
}

export function World({ slides, index, reduced }) {
  return (
    <>
      <color attach="background" args={['#070c17']} />
      <fog attach="fog" args={['#070c17', 25, 70]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[10, 12, 8]} intensity={1.1} />
      <Stars radius={260} depth={140} count={5000} factor={4} saturation={0} fade speed={reduced ? 0 : 0.6} />
      {slides.map((s, i) => {
        const p = scenePosition(i)
        const Scene = SCENES[s.scene]
        return (
          <group key={i} position={p}>
            <pointLight position={[4, 6, 8]} intensity={40} distance={30} color="#93c5fd" />
            {s.layout !== 'cover' && <Halo reduced={reduced} />}
            {Scene && <Scene reduced={reduced} active={i === index} />}
          </group>
        )
      })}
      <Thread count={slides.length} reduced={reduced} />
    </>
  )
}
