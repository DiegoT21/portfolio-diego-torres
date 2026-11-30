import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return new THREE.Color(value || fallback)
}

/**
 * Fixed full-page WebGL background: a star tunnel you fly through while scrolling,
 * a wireframe torus knot with orbiting rings and floating crystals that react to the mouse.
 */
export default function Scene3D() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const isMobile = window.matchMedia('(max-width: 767px)').matches
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'low-power' })
    } catch {
      return // WebGL not available: the page still works without the background
    }
    const maxDpr = Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.5)
    renderer.setPixelRatio(maxDpr)
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200)
    camera.position.z = 12

    const world = new THREE.Group()
    scene.add(world)

    // ---- star field (a long tunnel along z) ----
    const COUNT = isMobile ? 800 : 2200
    const positions = new Float32Array(COUNT * 3)
    const mix = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      const radius = 4 + Math.random() * 26
      const angle = Math.random() * Math.PI * 2
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.7
      positions[i * 3 + 2] = -Math.random() * 140 + 20
      mix[i] = Math.random()
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    starGeo.setAttribute('aMix', new THREE.BufferAttribute(mix, 1))
    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uA: { value: new THREE.Color() },
        uB: { value: new THREE.Color() },
        uTime: { value: 0 },
        uSize: { value: (isMobile ? 2.2 : 2.8) * renderer.getPixelRatio() },
        uAlpha: { value: 0.9 },
      },
      vertexShader: /* glsl */ `
        attribute float aMix;
        uniform float uTime; uniform float uSize;
        varying float vMix; varying float vFade;
        void main() {
          vMix = aMix;
          vec3 p = position;
          p.x += sin(uTime * 0.4 + p.z * 0.15) * 0.6;
          p.y += cos(uTime * 0.35 + p.z * 0.12) * 0.6;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 0.65 + 0.35 * sin(uTime * 2.0 + aMix * 40.0);
          gl_PointSize = uSize * tw * (28.0 / -mv.z);
          vFade = smoothstep(90.0, 8.0, -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uA; uniform vec3 uB; uniform float uAlpha;
        varying float vMix; varying float vFade;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(mix(uA, uB, vMix), a * vFade * uAlpha);
        }`,
    })
    const stars = new THREE.Points(starGeo, starMat)
    world.add(stars)

    // ---- hero centerpiece ----
    const hero = new THREE.Group()
    hero.position.set(isMobile ? 0 : 6.2, isMobile ? 3.4 : 0.4, 0)
    world.add(hero)

    const knotMat = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.55 })
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(2, 0.55, isMobile ? 90 : 150, isMobile ? 8 : 12, 2, 3), knotMat)
    hero.add(knot)

    const coreMat = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.35 })
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), coreMat)
    hero.add(core)

    const ringMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5 })
    const rings: THREE.Mesh[] = [3.3, 4.1, 4.9].map((r, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 4, 96), ringMat)
      ring.rotation.set(Math.PI / 2.4 + i * 0.5, i * 0.7, 0)
      hero.add(ring)
      return ring
    })

    // ---- floating crystals scattered along the scroll path ----
    const crystalMat = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.45 })
    const crystalGeos = [new THREE.OctahedronGeometry(0.7), new THREE.TetrahedronGeometry(0.8), new THREE.IcosahedronGeometry(0.6)]
    const crystals: { mesh: THREE.Mesh; speed: THREE.Vector3; base: THREE.Vector3; phase: number }[] = []
    const crystalCount = isMobile ? 8 : 18
    for (let i = 0; i < crystalCount; i++) {
      const mesh = new THREE.Mesh(crystalGeos[i % crystalGeos.length], crystalMat)
      const side = i % 2 === 0 ? -1 : 1
      const base = new THREE.Vector3(side * (4 + Math.random() * 7), (Math.random() - 0.5) * 12, -i * 7 - 6)
      mesh.position.copy(base)
      mesh.scale.setScalar(0.6 + Math.random() * 1.1)
      world.add(mesh)
      crystals.push({
        mesh,
        base,
        phase: Math.random() * 10,
        speed: new THREE.Vector3(Math.random() * 0.6, Math.random() * 0.6, Math.random() * 0.4),
      })
    }

    // ---- theme colours ----
    let isLight = false
    const applyTheme = () => {
      isLight = document.documentElement.dataset.theme === 'light'
      const a = cssColor('--color-accent', '#6ee7b7')
      const b = cssColor('--color-accent-2', '#818cf8')
      starMat.uniforms.uA.value.copy(a)
      starMat.uniforms.uB.value.copy(b)
      starMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending
      starMat.uniforms.uAlpha.value = isLight ? 0.55 : 0.9
      starMat.needsUpdate = true
      knotMat.color.copy(a)
      coreMat.color.copy(b)
      ringMat.color.copy(b)
      crystalMat.color.copy(a).lerp(b, 0.5)
      const base = isLight ? 0.6 : 1
      knotMat.opacity = 0.55 * base
      crystalMat.opacity = 0.45 * base
    }
    applyTheme()
    const themeObserver = new MutationObserver(applyTheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    // ---- sizing ----
    let scrollMax = 1
    const measure = () => {
      scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    }
    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      measure()
    }
    resize()
    window.addEventListener('resize', resize)
    // page height changes as images/fonts load; cache it so scrolling never forces layout
    const sizeObserver = new ResizeObserver(measure)
    sizeObserver.observe(document.body)

    // ---- input ----
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
    const onPointer = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    let scrollTarget = 0
    let scroll = 0
    let velocity = 0
    const onScroll = () => {
      scrollTarget = Math.min(1, window.scrollY / scrollMax)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    // ---- loop ----
    const clock = new THREE.Clock()
    let raf = 0
    let running = true

    // adaptive quality: if the GPU can't keep ~45fps, step down resolution, stars and crystals
    let quality = 0
    let frames = 0
    let acc = 0
    let skip = false
    const applyQuality = () => {
      const dpr = quality === 0 ? maxDpr : quality === 1 ? 1 : 0.75
      renderer.setPixelRatio(dpr)
      renderer.setSize(window.innerWidth, window.innerHeight)
      starMat.uniforms.uSize.value = (isMobile ? 2.2 : 2.8) * dpr
      starGeo.setDrawRange(0, Math.floor(COUNT * (quality === 0 ? 1 : quality === 1 ? 0.6 : 0.35)))
      crystals.forEach((c, i) => {
        c.mesh.visible = quality < 2 || i % 3 === 0
      })
    }
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (quality === 2) {
        skip = !skip // lowest tier: 30fps
        if (skip) return
      }
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime

      if (t > 2) {
        acc += dt
        frames++
        if (frames === 90) {
          if (acc / frames > 1 / 42 && quality < 2) {
            quality++
            applyQuality()
          }
          frames = 0
          acc = 0
        }
      }

      const prev = scroll
      scroll += (scrollTarget - scroll) * Math.min(1, dt * 4)
      velocity += ((scroll - prev) / Math.max(dt, 0.001) - velocity) * Math.min(1, dt * 6)
      mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3)
      mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3)

      starMat.uniforms.uTime.value = t

      // fly through the tunnel while scrolling; the hero drifts away
      camera.position.z = 12 - scroll * 90
      camera.position.x = mouse.sx * 1.2
      camera.position.y = -mouse.sy * 0.8 + Math.sin(scroll * 10) * 0.6
      camera.lookAt(mouse.sx * 0.5, -mouse.sy * 0.3, camera.position.z - 20)
      camera.rotation.z += Math.sin(scroll * 6) * 0.04 + velocity * 0.02
      camera.fov = 60 + Math.min(Math.abs(velocity) * 40, 14) // warp-speed stretch
      camera.updateProjectionMatrix()

      // the centerpiece keeps its distance, shrinks away to the side and fades once you leave the hero
      const heroOut = Math.min(scroll * 9, 1)
      const heroFade = (1 - heroOut) * (isLight ? 0.6 : 1)
      hero.visible = heroOut < 0.999
      hero.position.z = camera.position.z - 12
      hero.position.x = (isMobile ? 0 : 6.2) + heroOut * 5
      hero.scale.setScalar(1 - heroOut * 0.5)
      knotMat.opacity = 0.55 * heroFade
      coreMat.opacity = 0.35 * heroFade
      ringMat.opacity = 0.5 * heroFade
      hero.rotation.y = t * 0.25 + mouse.sx * 0.8
      hero.rotation.x = mouse.sy * 0.5 + Math.sin(t * 0.5) * 0.15
      knot.rotation.x = t * 0.18
      knot.rotation.z = t * 0.12
      core.rotation.x = -t * 0.6
      core.rotation.y = -t * 0.45
      core.scale.setScalar(1 + Math.sin(t * 2) * 0.08)
      rings.forEach((ring, i) => {
        ring.rotation.z = t * (0.2 + i * 0.12) * (i % 2 ? -1 : 1)
        ring.rotation.x += dt * 0.05
      })

      for (const c of crystals) {
        c.mesh.rotation.x += dt * c.speed.x
        c.mesh.rotation.y += dt * c.speed.y
        c.mesh.rotation.z += dt * c.speed.z
        c.mesh.position.y = c.base.y + Math.sin(t * 0.8 + c.phase) * 0.8
        c.mesh.position.x = c.base.x + Math.cos(t * 0.5 + c.phase) * 0.4 - mouse.sx * (c.base.x > 0 ? 0.8 : -0.8)
      }

      renderer.render(scene, camera)
    }
    tick()

    const onVisibility = () => {
      if (document.hidden && running) {
        running = false
        cancelAnimationFrame(raf)
      } else if (!document.hidden && !running) {
        running = true
        clock.getDelta()
        tick()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', onScroll)
      sizeObserver.disconnect()
      themeObserver.disconnect()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose()
        }
      })
      ;[starMat, knotMat, coreMat, ringMat, crystalMat].forEach((m) => m.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={mountRef} aria-hidden className="pointer-events-none fixed inset-0 z-0" />
}
