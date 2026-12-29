import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { createHoldGeometry, HOLD_VARIANTS } from './geometry'

describe('climbing holds', () => {
  it.each(Array.from({ length: HOLD_VARIANTS }, (_, i) => i))('centers and closes hold %i for tumbling', kind => {
    const geometry = createHoldGeometry(kind)
    const bounds = geometry.boundingBox!
    const size = bounds.getSize(new Vector3())
    expect(bounds.getCenter(new Vector3()).length()).toBeCloseTo(0)
    expect(Math.max(size.x, size.y)).toBeCloseTo(2)
    expect(size.z).toBeGreaterThan(0)
    expect(geometry.groups.map(group => group.materialIndex)).toEqual([0, 1, 2])
    expect(geometry.groups.reduce((sum, group) => sum + group.count, 0)).toEqual(geometry.index!.count)

    const position = geometry.getAttribute('position')
    for (const name of ['position', 'normal', 'uv', 'color']) {
      const attribute = geometry.getAttribute(name)
      expect(attribute.count).toBe(position.count)
      expect(attribute.array.every(Number.isFinite)).toBe(true)
    }

    // The back has a sharp edge, so match seams by position, independent of normals.
    const points = Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i))
    const names = points.map(point => point.toArray().join(','))
    const edges = new Set<string>()
    const index = geometry.index!.array
    for (let i = 0; i < index.length; i++) {
      const a = names[index[i]!]!
      const b = names[index[i % 3 === 2 ? i - 2 : i + 1]!]!
      if (!edges.delete(b + '/' + a)) edges.add(a + '/' + b)
    }
    expect(edges.size).toBe(0)
    geometry.dispose()
  })
})
