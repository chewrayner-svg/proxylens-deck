import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Stars } from '@react-three/drei'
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
  const pt = (m, v) => new THREE.Vector3(-5 + (m * 10) / 16.5, -3.4 + (v / 114) * 6.8, 0)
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

const SCENES = {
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
        { h: 1.8, color: BLUE, glow: 1.6 },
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
