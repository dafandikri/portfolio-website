import {
  DataTexture, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial,
  OrthographicCamera, RedFormat, RepeatWrapping, Scene,
} from 'three'
import { makeRenderer } from './renderer'
import { createHoldGeometry, HOLD_VARIANTS } from './geometry'
import { enableAudio, effectsAllowed, impact, swish, tap } from '../soundEffects'
import { makeDrop, recordDrop } from './physics'

const colors = [0x2554ff, 0xff4925, 0xffc310, 0xfe5596, 0x86d534, 0x9c63ff, 0x00be9d]

// The hero and the transition share a renderer, geometries and materials.
// At rest there is no animation loop.
export function mountHolds(root: HTMLElement) {
  const film = root.parentElement!
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const canvas = document.createElement('canvas')
  const renderer = makeRenderer(canvas)
  const camera = new OrthographicCamera(-5, 5, 5, -5, .1, 50)
  camera.position.z = 20
  const scene = new Scene()
  const key = new DirectionalLight(0xfff8ea, 2.55)
  key.position.set(-4, 6, 4)
  const rim = new DirectionalLight(0xfff5e7, 1.45)
  rim.position.set(3, 3, -3)
  const fill = new HemisphereLight(0xfffaff, 0xf8dcda, 1.55)
  scene.add(key, rim, fill)
  const shapes = Array.from({ length: HOLD_VARIANTS }, (_, i) => createHoldGeometry(i))
  const heights = shapes.map(g => g.boundingBox!.max.y)

  const noise = new DataTexture(Uint8Array.from({ length: 256 ** 2 }, () => 255 * Math.random()), 256, 256, RedFormat)
  noise.wrapS = noise.wrapT = RepeatWrapping
  noise.needsUpdate = true
  const resin = colors.map(color => new MeshStandardMaterial({
    color, roughness: .82, vertexColors: true, bumpMap: noise, bumpScale: .065,
  }))
  const recess = new MeshStandardMaterial({ color: 0x201b1c })
  const bolt = new MeshStandardMaterial({ color: 0x999a9f, metalness: .34, roughness: .52 })

  function hold(kind: number, color: number, radius: number) {
    const mesh = new Mesh(shapes[kind], [resin[color]!, recess, bolt])
    mesh.scale.setScalar(radius)
    return mesh
  }

  // Derive the camera from the actual bounds, including when the canvas
  // changes from a frame around the film to a full-viewport overlay.
  let buffer: { width: number; height: number; ratio: number } | undefined
  function size(dropping: boolean) {
    const width = canvas.clientWidth
    const height = Math.max(1, canvas.clientHeight)
    const aspect = width / height
    const ratio = Math.min(window.devicePixelRatio, dropping ? 1.35 : 2)
    if (buffer?.width === width && buffer.height === height && buffer.ratio === ratio) return aspect
    buffer = { width, height, ratio }
    renderer.setDrawingBufferSize(width, height, ratio)
    camera.left = -5 * aspect
    camera.right = 5 * aspect
    camera.updateProjectionMatrix()
    return aspect
  }

  let frame = 0
  let dropping = false
  let crossing = false
  let disposed = false
  const mounts = Array.from(root.querySelectorAll('button'))
  const display = [
    { kind: 0, color: 0, rotation: [.34, -.28, .56] },
    { kind: 3, color: 1, rotation: [-.22, .36, -.52] },
    { kind: 6, color: 2, rotation: [.24, .15, -.48] },
  ]
  const grips = display.map(({ kind, color, rotation }) => {
    const mesh = hold(kind, color, 1)
    mesh.rotation.set(rotation[0]!, rotation[1]!, rotation[2]!)
    return mesh
  })
  scene.add(...grips)
  const poses = grips.map(grip => grip.rotation.clone())
  const render = () => renderer.render(scene, camera)

  function layout() {
    if (dropping || crossing || disposed) return
    size(false)
    const rect = canvas.getBoundingClientRect()
    if (!rect.height) return
    const unit = 10 / rect.height
    mounts.forEach((button, i) => {
      const box = button.getBoundingClientRect()
      const mesh = grips[i]!
      mesh.position.set(
        (box.left + box.width / 2 - rect.left - rect.width / 2) * unit,
        (rect.top + rect.height / 2 - box.top - box.height / 2) * unit, 0,
      )
      mesh.scale.setScalar(box.width / 2 * unit)
      mesh.rotation.copy(poses[i]!)
      mesh.visible = true
    })
    render()
  }

  const intro = film.closest<HTMLElement>('.intro')!
  const work = document.getElementById('projects')!
  const wipe = document.createElement('div')
  wipe.className = 'hold-wipe'
  wipe.setAttribute('aria-hidden', 'true')
  const clamp = (value: number) => Math.max(0, Math.min(1, value))
  let from = 0
  let to = 0
  let lastProgress = 0

  function measure() {
    // Both destinations keep their natural document positions and anchors.
    to = work.offsetTop - 32
    from = Math.max(0, to - innerHeight * .97)
  }

  function expand() {
    canvas.className = 'hold-overlay'
    document.body.append(canvas)
    grips.forEach(mesh => { mesh.visible = false })
    return size(true)
  }
  function restore() {
    canvas.className = ''
    root.append(canvas)
    layout()
  }

  // Limit closely spaced collisions to a handful of distinct clacks.
  function contacts({ impacts, pans }: ReturnType<typeof makeDrop>) {
    let previous = 0
    let last = -Infinity
    return (tick: number) => {
      const now = performance.now()
      if (tick > previous && now - last >= 72) {
        let hit = 0
        for (let i = previous + 1; i <= tick; i++) {
          if (impacts[i]! > impacts[hit]!) hit = i
        }
        if (hit) {
          impact(impacts[hit]!, last === -Infinity, pans[hit])
          last = now
        }
      }
      previous = tick
    }
  }

  // The scroll drop has a fixed seed. Reuse its meshes and recorded poses
  // until layout changes, but start a fresh sound track on each crossing.
  let recording: ReturnType<typeof recordCrossing> | undefined
  function recordCrossing(aspect: number) {
    const unit = 10 / innerHeight
    const starts = mounts.map((button, i) => {
      const box = button.getBoundingClientRect()
      return {
        x: (box.x + box.width / 2 - innerWidth / 2) * unit,
        y: (innerHeight / 2 - box.y - (scrollY - from) - box.height / 2) * unit,
        radius: box.width * unit / 2, rotation: poses[i]!,
        kind: display[i]!.kind, color: display[i]!.color,
      }
    })
    let seed = 1747
    const simulation = makeDrop(aspect, heights, () => {
      seed = seed * 16807 % 2147483647
      return seed / 2147483647
    }, starts)
    const pieces = simulation.items.map(({ kind, radius }, i) =>
      hold(kind, starts[i]?.color ?? (i * 3 + kind) % colors.length, radius))
    return { simulation, pieces, sample: recordDrop(simulation) }
  }

  function beginCrossing() {
    cancelAnimationFrame(frame)
    crossing = true
    document.body.append(wipe)
    intro.classList.add('departing')
    work.classList.add('arriving')
    const aspect = expand()
    recording ??= recordCrossing(aspect)
    const { simulation, pieces, sample } = recording
    const playContacts = contacts(simulation)
    scene.add(...pieces)
    let previous: Float32Array | undefined
    return {
      seek(p: number) {
        // The wave covers the cut from the portrait to the first row of work.
        // Its leading edge follows the falling holds, then the pile gives way.
        const out = clamp(p / .44)
        const reveal = clamp((p - .36) / .49)
        // The readable parts of the two screens stay interactive, even if
        // the visitor stops just before or after the actual wipe.
        intro.style.pointerEvents = p < .3 ? 'auto' : 'none'
        work.style.pointerEvents = p > .56 ? 'auto' : 'none'
        intro.style.translate = '0 ' + (scrollY - from) + 'px'
        intro.style.scale = String(1 - .17 * out)
        intro.style.opacity = String(1 - out)
        work.style.translate = '0 ' + (scrollY - to + (1 - reveal) * innerHeight * .14) + 'px'
        work.style.scale = String(.87 + .13 * reveal)
        work.style.opacity = String(clamp((p - .28) * 10))
        wipe.style.translate = '0 ' + (100 * (clamp(p / .37) + clamp((p - .37) / .47) - 1)) + '%'
        const poses = sample(p * .89)
        if (poses === previous) return
        previous = poses
        playContacts(Math.round(p * .89 * 150))
        pieces.forEach((mesh, i) => {
          mesh.position.fromArray(poses, i * 7)
          mesh.quaternion.fromArray(poses, i * 7 + 3)
        })
        render()
      },
      end() {
        scene.remove(...pieces)
        wipe.remove()
        crossing = false
        intro.classList.remove('departing')
        work.classList.remove('arriving')
        for (const section of [intro, work]) {
          for (const key of ['scale', 'opacity', 'translate', 'pointer-events']) section.style.removeProperty(key)
        }
        restore()
      },
    }
  }
  let transition: ReturnType<typeof beginCrossing> | undefined
  function scrollFrame() {
    if (disposed || dropping) return
    const p = motion.matches ? 0 : clamp((scrollY - from) / Math.max(1, to - from))
    if (p > .002 && p < .998) {
      transition ??= beginCrossing()
      transition.seek(p)
      if (p <= .62 && lastProgress > .62) swish(true)
    } else if (transition) {
      transition.end()
      transition = undefined
    }
    lastProgress = p
  }

  function drop() {
    if (motion.matches || dropping || crossing || disposed || document.hidden) return
    dropping = true
    if (effectsAllowed()) enableAudio(true)
    tap()
    cancelAnimationFrame(frame)
    const starts = grips.map((mesh, i) => {
      mesh.visible = false
      const box = mounts[i]!.getBoundingClientRect()
      const unit = 10 / innerHeight
      return {
        x: (box.x + box.width / 2 - innerWidth / 2) * unit,
        y: (innerHeight / 2 - box.y - box.height / 2) * unit,
        radius: box.width * unit / 2,
        rotation: mesh.rotation,
        kind: display[i]!.kind,
        color: display[i]!.color,
      }
    }).filter(({ y, radius }) => y + radius > -5 && y - radius < 5)
    const simulation = makeDrop(expand(), heights, Math.random, starts)
    const pieces = simulation.items.map(({ kind, radius }, i) => hold(kind, starts[i]?.color ?? (i * 3 + kind) % colors.length, radius))
    scene.add(...pieces)
    const playContacts = contacts(simulation)
    let start: number | undefined
    function animate(now: number) {
      start ??= now
      const time = (now - start) / 1000
      if (motion.matches || time > 1.7 || simulation.advance(time)) {
        scene.remove(...pieces)
        dropping = false
        restore()
        scrollFrame()
        return
      }
      playContacts(Math.floor(time * 90))
      simulation.items.forEach(({ body }, i) => {
        const mesh = pieces[i]!
        mesh.position.copy(body.position)
        mesh.quaternion.copy(body.quaternion)
      })
      render()
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
  }

  canvas.setAttribute('aria-hidden', 'true')
  root.append(canvas)
  root.classList.add('ready')
  function reflow() {
    transition?.end()
    transition = undefined
    recording = undefined
    measure()
    layout()
    scrollFrame()
  }
  const resize = new ResizeObserver(reflow)
  resize.observe(film)
  const listeners = new AbortController()
  const { signal } = listeners
  mounts.forEach((button, i) => {
    const mesh = grips[i]!
    const initial = poses[i]!
    function tilt() {
      if (dropping || crossing || motion.matches) return
      cancelAnimationFrame(frame)
      tap()
      grips.forEach((grip, j) => grip.rotation.copy(poses[j]!))
      const start = performance.now()
      function settle(now: number) {
        const t = Math.max(0, (now - start) / 560)
        const offset = Math.exp(-5 * t) * Math.cos(t * 7)
        mesh.rotation.y = initial.y - offset * .48
        mesh.rotation.z = initial.z + offset * .38
        if (t < 1) frame = requestAnimationFrame(settle)
        else mesh.rotation.copy(initial)
        render()
      }
      frame = requestAnimationFrame(settle)
    }
    button.addEventListener('click', drop, { signal })
    button.addEventListener('pointerenter', tilt, { signal })
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) tilt() }, { signal })
  })
  // One small shared stage projects the same 3D shapes into each title.
  // Only redraw a visible canvas if its scroll pose has actually changed.
  const stage = new Scene()
  stage.add(key.clone(), rim.clone(), fill.clone())
  const lens = new OrthographicCamera(-1.16, 1.16, 1.16, -1.16, .1, 12)
  lens.position.z = 5
  const stamps = Array.from(document.querySelectorAll<HTMLButtonElement>('.grip')).map(button => {
    const surface = button.querySelector('canvas')!
    const mesh = new Mesh(shapes[Number(button.dataset.shape)], [resin[Number(button.dataset.color)]!, recess, bolt])
    button.classList.add('ready')
    button.addEventListener('click', drop, { signal })
    return { button, context: surface.getContext('2d')!, mesh, last: -1 }
  })
  let stageRenderer: ReturnType<typeof makeRenderer> | undefined
  let pending = 0
  function paint() {
    pending = 0
    scrollFrame()
    for (const stamp of stamps) {
      const { button, mesh, context } = stamp
      const rect = button.getBoundingClientRect()
      if (!rect.height || rect.top > innerHeight || rect.bottom < 0) continue
      const p = motion.matches ? .5 : Math.round(100 * (rect.bottom / (innerHeight + rect.height))) / 100
      if (stamp.last === p) continue
      stamp.last = p
      if (!stageRenderer) {
        stageRenderer = makeRenderer(document.createElement('canvas'))
        stageRenderer.setDrawingBufferSize(256, 256, 1)
      }
      const turn = Math.max(0, p - .53)
      mesh.rotation.set(.25 + .36 * Math.sin(6 * p), .3 * Math.cos(6 * p) + 5 * turn, (p - .5) * 1.9 + turn * 4.3 - .3)
      stage.add(mesh)
      stageRenderer.render(stage, lens)
      stage.remove(mesh)
      context.clearRect(0, 0, 256, 256)
      context.drawImage(stageRenderer.domElement, 0, 0)
    }
  }
  function queuePaint() {
    if (!pending) pending = requestAnimationFrame(paint)
  }
  const sections = new ResizeObserver(queuePaint)
  sections.observe(document.body)
  window.addEventListener('resize', queuePaint, { signal })
  function syncMotion() {
    stamps.forEach(({ button }) => { button.disabled = motion.matches })
    queuePaint()
    mounts.forEach(button => { button.disabled = motion.matches })
  }
  motion.addEventListener('change', syncMotion, { signal })
  syncMotion()
  measure()
  window.addEventListener('resize', reflow, { signal })
  window.addEventListener('scroll', queuePaint, { signal, passive: true })
  // If a keyboard user tabs into the incoming page, reveal it immediately.
  document.addEventListener('focusin', event => {
    if (!crossing || !(event.target instanceof Element) || !event.target.matches(':focus-visible')) return
    if (intro.contains(event.target) || work.contains(event.target)) {
      window.scrollTo({ top: intro.contains(event.target) ? 0 : to, behavior: 'instant' })
    }
  }, { signal })
  layout()

  return () => {
    disposed = true
    transition?.end()
    cancelAnimationFrame(frame)
    cancelAnimationFrame(pending)
    sections.disconnect()
    stamps.forEach(({ button }) => button.classList.remove('ready'))
    stageRenderer?.dispose()
    listeners.abort()
    resize.disconnect()
    root.classList.remove('ready')
    canvas.remove()
    for (const item of [...shapes, ...resin, recess, bolt, noise, renderer]) item.dispose()
  }
}
