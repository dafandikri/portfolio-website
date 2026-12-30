import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3 } from 'three'

type Point = [number, number]

interface Hold {
  name: string
  bolt: Point
  radius: number
  // Counterclockwise outline of the lip, viewed from the climber.
  lip: Point[]
  // How much of the lip overhangs the foot of the hold.
  undercut: number
  beveled?: boolean
  relief: (x: number, y: number) => number
}

// Steep-sided finger wells and softer convex ridges have different falloffs.
const well = (x: number, y: number) => 1 / (1 + (x * x + y * y) ** 3)
const ridge = (x: number, y: number) => Math.exp(-x * x - y * y)

export const holds: readonly Hold[] = [
  {
    name: 'Jug',
    bolt: [.06, -.28], radius: .087, undercut: .23,
    lip: [
      [1, -.03], [.88, .36], [.51, .61], [-.05, .71], [-.59, .6], [-.94, .27],
      [-.99, -.18], [-.77, -.56], [-.4, -.68], [.04, -.6], [.62, -.53], [.89, -.33],
    ],
    relief: (x, y) => .76 + .16 * y + .23 * ridge(x / .77, (y - .03 + .18 * x * x) / .16)
      - .49 * well((x + .08) / .62, (y - .36 + .19 * x * x) / .15),
  },
  {
    name: 'Sloper',
    bolt: [-.23, -.15], radius: .081, undercut: .06,
    lip: [
      [1, -.26], [.83, .11], [.33, .73], [.08, .88], [-.29, .77], [-.71, .49],
      [-.99, .12], [-.93, -.46], [-.6, -.72], [.13, -.82], [.67, -.74], [.92, -.58],
    ],
    relief: (x, y) => 1.04 + .13 * x - .09 * y - .42 * Math.hypot(x - .19 + y * .38, .15)
      - .23 * Math.hypot(y - .2 - .2 * x, .18),
  },
  {
    name: 'Pinch',
    bolt: [-.08, .02], radius: .092, undercut: .28,
    lip: [
      [1, .12], [.86, .48], [.49, .56], [.04, .38], [-.39, .37], [-.78, .46],
      [-1, .16], [-.86, -.31], [-.53, -.54], [.03, -.4], [.46, -.51], [.84, -.32],
    ],
    relief: (x, y) => .67 + .26 * x * x + .17 * ridge((x - .55) / .45, y + .17)
      - .09 * ridge((x - .32 + .38 * y) / .11, y * 2) - .11 * ridge((x + .53 - .24 * y) / .12, y * 2),
  },
  {
    name: 'Pocket',
    bolt: [.39, -.19], radius: .086, undercut: .08,
    lip: [
      [1, -.06], [.8, .39], [.47, .72], [-.07, .92], [-.54, .83], [-.88, .51],
      [-1, -.01], [-.86, -.54], [-.44, -.81], [.06, -.75], [.59, -.73], [.94, -.47],
    ],
    relief: (x, y) => .91 - .14 * x + .09 * y - .7 * well((x + .29) / .42, (y - .23 - .26 * x) / .31),
  },
  {
    name: 'Rail',
    bolt: [.06, -.045], radius: .07, undercut: .19,
    lip: [
      [1, -.07], [.78, .17], [.4, .33], [-.1, .41], [-.51, .33], [-.91, .06],
      [-.99, -.24], [-.76, -.36], [-.37, -.29], [-.04, -.24], [.48, -.34], [.87, -.31],
    ],
    relief: (x, y) => .47 + .27 * y + .17 * ridge(x, (y - .17 + .19 * x * x) / .11),
  },
  {
    name: 'Prism', beveled: true,
    bolt: [.14, -.21], radius: .081, undercut: .04,
    lip: [
      [1, -.03], [.53, .73], [.43, .79], [-.53, .53], [-.63, .46], [-.99, -.18],
      [-.98, -.27], [-.25, -.77], [-.12, -.79], [.88, -.52], [.96, -.45],
    ],
    relief: (x, y) => .96 + Math.min(.55 * x + .07, .6 * y - .24 * x, -.77 * y + .12, -.68 * x + .19),
  },
  {
    name: 'Ribs',
    bolt: [-.41, -.12], radius: .09, undercut: .17,
    lip: [
      [1, .05], [.87, .44], [.55, .55], [.18, .7], [-.26, .62], [-.75, .31],
      [-1, -.01], [-.88, -.4], [-.54, -.67], [-.13, -.56], [.36, -.59], [.79, -.36],
    ],
    relief: (x, y) => .73 + .2 * x + .13 * ridge((x - .34) / .62, y)
      - .18 * ridge((x - .03 + .28 * y - .36 * y * y) / .16, y * 1.8)
      - .21 * ridge((x - .5 + .2 * y - .36 * y * y) / .17, y * 1.8),
  },
]

export const HOLD_VARIANTS = holds.length

/**
 * Indexed, +Z facing, two units along the longest in-plane axis.
 * Material slots are resin (use vertex colors for occlusion), recess and steel.
 */
export function createHoldGeometry(kind: number): BufferGeometry {
  const hold = holds[kind % HOLD_VARIANTS] ?? holds[0]!
  const segments = hold.lip.length * 3
  const [bx, by] = hold.bolt
  const radius = hold.radius
  const outline = new CatmullRomCurve3(hold.lip.map(([x, y]) => new Vector3(x, y, 0)), true)
  const rays = Array.from({ length: segments }, (_, i) => {
    const { x, y } = outline.getPoint(i / segments)
    const a = Math.atan2(y - by, x - bx)
    return { x, y, a, dx: Math.cos(a), dy: Math.sin(a) }
  })

  const mesh = new BufferGeometry()
  const positions: number[] = []
  const colors: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  function vertex(x: number, y: number, z: number, shade = 1, u = x, v = y) {
    positions.push(x, y, z)
    colors.push(shade, shade, shade)
    uvs.push(.5 + .4 * u, .5 + .4 * v)
    return positions.length / 3 - 1
  }

  function ring(add: (ray: typeof rays[number]) => void) {
    const first = positions.length / 3
    rays.forEach(add)
    return first
  }

  function join(inner: number, outer: number) {
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments
      indices.push(inner + i, outer + i, outer + j, inner + i, outer + j, inner + j)
    }
  }

  function cap(loop: number, center: number, back = false) {
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments
      indices.push(center, loop + (back ? j : i), loop + (back ? i : j))
    }
  }

  // Grow the front from a perfectly round counterbore into the sculpted lip.
  const collar = ring(({ dx, dy }) => {
    const x = bx + dx * radius
    const y = by + dy * radius
    vertex(x, y, hold.relief(x, y) - .018, .4)
  })
  let last = collar
  for (const t of [0, .07, .15, .23, .31, .39, .47, .55, .63, .71, .79, .86, .92, .965, .989, 1]) {
    const next = ring(({ x, y, dx, dy }) => {
      const px = bx + dx * (radius + .016)
      const py = by + dy * (radius + .016)
      const u = px + (x - px) * t
      const v = py + (y - py) * t
      const h = hold.relief(u, v)
      const roll = .38 + .62 * Math.sqrt(1 - t ** (hold.beveled ? 10 : 3))
      const occlusion = Math.min(1, h / .52)
      vertex(u, v, h * roll, t === 0 ? .88 : occlusion)
    })
    join(last, next)
    last = next
  }

  // Tuck the edge back under the grip. Continue the grain across the turned edge.
  for (const [t, height] of [[.09, .24], [.64, .09], [.91, .025], [1, 0]] as const) {
    const next = ring(({ x, y }) => {
      const inset = 1 - t * hold.undercut
      const uv = 1 + .23 * t
      vertex(x * inset, y * inset, height * hold.relief(x, y), 1 - .17 * t, x * uv, y * uv)
    })
    join(last, next)
    last = next
  }
  const base = ring(({ x, y }) => vertex(x * (1 - hold.undercut), y * (1 - hold.undercut), 0, .83))
  const bore = ring(({ dx, dy }) => vertex(bx + dx * radius * .56, by + dy * radius * .56, 0, .5))
  join(base, bore)
  mesh.addGroup(0, indices.length, 0)

  // A recessed bolt head with a beveled rim and a dark hex socket.
  const start = indices.length
  const seat = Math.min(...rays.map(({ dx, dy }) => hold.relief(bx + dx * radius, by + dy * radius)))
  const bolt = (r: number, z: number, hex = false) => ring(({ a, dx, dy }) => {
    const scale = hex ? 1 / Math.cos(a - Math.round(a * 3 / Math.PI) * Math.PI / 3) : 1
    vertex(bx + dx * radius * r * scale, by + dy * radius * r * scale, seat - radius * z)
  })
  const back = ring(({ dx, dy }) => vertex(bx + dx * radius * .56, by + dy * radius * .56, .08))
  join(bore, back)
  cap(back, vertex(bx, by, .08), true)

  const bottom = bolt(1, 1.26)
  const head = bolt(.8, 1.26)
  const socket = bolt(.33, .82, true)
  join(bottom, collar)
  join(head, bottom)
  cap(socket, vertex(bx, by, seat - radius * .82))
  mesh.addGroup(start, indices.length - start, 1)

  const metal = indices.length
  const top = bolt(.69, .82)
  const bevel = bolt(.8, .93)
  join(socket, top)
  join(top, bevel)
  join(bevel, head)
  mesh.addGroup(metal, indices.length - metal, 2)

  mesh.name = hold.name
  mesh.setAttribute('position', new Float32BufferAttribute(positions, 3))
  mesh.setAttribute('color', new Float32BufferAttribute(colors, 3))
  mesh.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  mesh.center()
  const size = mesh.boundingBox!.getSize(new Vector3())
  const scale = 2 / Math.max(size.x, size.y)
  mesh.scale(scale, scale, scale)
  mesh.computeBoundingSphere()
  return mesh
}
