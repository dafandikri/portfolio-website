import { Body, Box, Plane, Vec3, World } from 'cannon-es'

type Start = { x: number; y: number; kind: number; radius: number; rotation: { x: number; y: number; z: number } }

/** A shallow chute, viewed from the front. One screen is ten units tall. */
export function makeDrop(aspect: number, shapes: readonly number[], random = Math.random, grips: Start[] = []) {
  const width = 10 * aspect
  const world = new World({ gravity: new Vec3(0, -52, 0) })
  world.defaultContactMaterial.friction = .32
  world.defaultContactMaterial.restitution = .38
  function wall(x: number, y: number, z: number, rx: number, ry: number) {
    const body = new Body({ shape: new Plane(), position: new Vec3(x, y, z) })
    body.quaternion.setFromEuler(rx, ry, 0)
    world.addBody(body)
    return body
  }
  const floor = wall(0, -5, 0, -Math.PI / 2, 0)
  wall(-width / 2, 0, 0, 0, Math.PI / 2)
  wall(width / 2, 0, 0, 0, -Math.PI / 2)
  const back = wall(0, 0, -1.6, 0, 0)
  const front = wall(0, 0, 1.6, 0, Math.PI)

  const columns = Math.min(12, Math.max(4, Math.round(width / 1.9)))
  const spacing = Math.min(2.8, width / columns)
  const items = Array.from({ length: columns * 6 + grips.length }, (_, index) => {
    const grip = grips[index]
    const i = index - grips.length
    const kind = grip?.kind ?? Math.floor(random() * shapes.length)
    const radius = grip?.radius ?? (.32 + .23 * random()) * spacing
    const x = grip?.x ?? ((i % columns + .5) / columns - .5) * width
    const y = grip?.y ?? 6.1 + Math.floor(i / columns) * 1.65 + random() * 1.5
    const body = new Body({
      mass: radius ** 2,
      shape: new Box(new Vec3(radius * .83, radius * shapes[kind]! * .82, radius * .35)),
      position: new Vec3(x, y, random() * 1.6 - .8),
      velocity: new Vec3(6 * random() - 3, grip ? 2 : -11 - random() * 7, random() - .5),
      angularVelocity: new Vec3(5 * random() - 2.5, 4 * random() - 2, 12 * random() - 6),
    })
    if (grip) body.quaternion.setFromEuler(grip.rotation.x, grip.rotation.y, grip.rotation.z)
    else body.quaternion.setFromEuler(random() - .5, random() - .5, random() * Math.PI * 2)
    world.addBody(body)
    return { body, radius, kind }
  })

  let tick = 0
  // Keep a small contact track alongside the reversible pose recording.
  // Each tick stores the strongest floor impact, even on a slow render.
  const impacts = new Float32Array(151)
  const pans = new Float32Array(151)
  floor.addEventListener('collide', ({ body }: { body: Body }) => {
    const weight = -body.velocity.y * Math.sqrt(body.mass)
    const force = Math.min(1, weight / 29)
    if (weight <= 4 || force <= impacts[tick + 1]!) return
    impacts[tick + 1] = force
    pans[tick + 1] = Math.max(-.65, Math.min(.65, body.position.x / width * 1.3))
  })
  return {
    items, impacts, pans,
    advance(seconds: number) {
      // The floor gives way just after the first rebounds. Cap catch-up after a tab switch.
      const end = Math.min(150, Math.floor(seconds * 90))
      while (tick < end) {
        if (tick === 60) {
          world.removeBody(floor)
          world.removeBody(front)
          world.removeBody(back)
        }
        world.step(1 / 90)
        tick++
      }
      return tick === 150 || items.every(({ body }) => body.position.y < -7)
    },
  }
}

// Cannon advances in one direction. Keep one compact pose per tick only up to
// the furthest point visited, so even trackpad direction changes are reversible.
export function recordDrop(simulation: ReturnType<typeof makeDrop>) {
  const frames: Float32Array[] = []
  return (progress: number) => {
    const tick = Math.max(0, Math.min(150, Math.round(progress * 150)))
    while (frames.length <= tick) {
      simulation.advance((frames.length + .01) / 90)
      const poses = new Float32Array(simulation.items.length * 7)
      simulation.items.forEach(({ body }, i) => {
        const p = body.position
        const q = body.quaternion
        poses.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], i * 7)
      })
      frames.push(poses)
    }
    return frames[tick]!
  }
}
