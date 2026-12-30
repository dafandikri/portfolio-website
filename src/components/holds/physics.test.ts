import type { Body } from 'cannon-es'
import { describe, expect, it } from 'vitest'
import { createHoldGeometry, HOLD_VARIANTS } from './geometry'
import { makeDrop, recordDrop } from './physics'

const heights = Array.from({ length: HOLD_VARIANTS }, (_, kind) => {
  const mesh = createHoldGeometry(kind)
  const height = mesh.boundingBox!.max.y
  mesh.dispose()
  return height
})

function burst(aspect: number, seed = 42) {
  return makeDrop(aspect, heights, () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  })
}

describe('hold drop', () => {
  it.each([
    { layout: 'portrait', aspect: 390 / 844, count: 24, seed: 42 },
    // This desktop burst used to wedge a hold between the front and back planes.
    { layout: 'desktop', aspect: 1920 / 1080, count: 54, seed: 43 },
  ])('spawns above the $layout viewport, collides, rebounds and clears it', ({ aspect, count, seed }) => {
    const drop = burst(aspect, seed)
    expect(drop.items).toHaveLength(count)
    expect(drop.items.every(({ body, radius }) =>
      body.position.y - radius > 5 && Math.abs(body.position.x) < 5 * aspect,
    )).toBe(true)

    let collided = false
    for (const { body } of drop.items) {
      body.addEventListener('collide', (event: { body: Body }) => {
        if (event.body.mass > 0) collided = true
      })
    }
    expect(drop.advance(.5)).toBe(false)
    expect(collided).toBe(true)
    expect(Math.max(...drop.impacts)).toBeGreaterThan(.3)
    expect(Math.max(...drop.impacts)).toBeLessThanOrEqual(1)
    expect(drop.pans.some(pan => pan < 0)).toBe(true)
    expect(drop.pans.some(pan => pan > 0)).toBe(true)
    expect(drop.pans.every((pan, tick) => !pan || (drop.impacts[tick]! > 0 && Math.abs(pan) <= .65))).toBe(true)
    expect(drop.items.some(({ body }) => body.position.y < -2 && body.velocity.y > 0)).toBe(true)

    // Finish by falling through the released floor before the time limit.
    expect(drop.advance(1.6)).toBe(true)
    expect(drop.items.every(({ body }) => body.position.y < -7)).toBe(true)
  })

  it('starts a mounted grip in place and pops it up before it falls', () => {
    const grip = { x: -.9, y: 1, radius: .5, kind: 3, rotation: { x: 0, y: 0, z: .6 } }
    const drop = makeDrop(.5, heights, () => .5, [grip])
    const { body, radius, kind } = drop.items[0]!
    expect([body.position.x, body.position.y, radius, kind]).toEqual([grip.x, grip.y, grip.radius, grip.kind])
    expect(body.quaternion.z).toBeCloseTo(Math.sin(grip.rotation.z / 2))
    drop.advance(1 / 90)
    expect(body.position.y).toBeGreaterThan(grip.y)
    drop.advance(.15)
    expect(body.position.y).toBeLessThan(grip.y)
  })

  it('accelerates in free fall before impact', () => {
    // Identical small, aligned holds keep contact forces out of the first steps.
    const drop = makeDrop(.5, [.5], () => .5)
    const { body } = drop.items[0]!
    const initial = body.velocity.y
    drop.advance(.1)
    expect(body.velocity.y).toBeLessThan(initial)
    expect(body.velocity.y - initial).toBeCloseTo(-5.2, 1)
  })

  it('produces the same poses at 30 and 120 fps, even after collisions', () => {
    function poses(fps: number) {
      const drop = burst(390 / 844)
      for (let frame = 1; frame <= fps; frame++) drop.advance(frame / fps)
      return drop.items.map(({ body }) => [body.position.toArray(), body.quaternion.toArray()])
    }
    expect(poses(30)).toEqual(poses(120))
  })

  it('bounds catch-up when returning from a background tab', () => {
    const drop = burst(390 / 844)
    expect(drop.advance(20)).toBe(true)
    const positions = drop.items.map(({ body }) => body.position.toArray())
    expect(drop.advance(21)).toBe(true)
    expect(drop.items.map(({ body }) => body.position.toArray())).toEqual(positions)
  })
})

describe('scroll-controlled transition', () => {
  it('retraces the exact same collisions when the reader scrolls up, pauses and goes down again', () => {
    const sample = recordDrop(burst(1.6))
    const start = sample(0)
    const hit = sample(.39)
    const later = sample(.57)
    expect(hit).not.toEqual(start)
    expect(sample(.39)).toBe(hit)
    expect(sample(.39)).toBe(hit)
    expect(sample(.57)).toBe(later)
    expect(sample(-.2)).toBe(start)
    expect(sample(1.5)).toBe(sample(1))
  })
})
