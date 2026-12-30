import { Mesh, WebGLRenderer, type OrthographicCamera, type Scene } from 'three'
import { holds } from './geometry'

// Safari can decline a WebGL context even when the API exists. Keep the same
// physical scene, input, timing and colors, using the hold outlines in 2D.
export function makeRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (context) return new WebGLRenderer({ canvas, context, alpha: true, antialias: true })

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const outlines = holds.map(hold => {
    const path = new Path2D()
    const first = hold.lip[0]!
    const last = hold.lip[hold.lip.length - 1]!
    path.moveTo((first[0] + last[0]) / 2, (first[1] + last[1]) / 2)
    for (const [i, [x, y]] of hold.lip.entries()) {
      const [u, v] = hold.lip[(i + 1) % hold.lip.length]!
      path.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2)
    }
    path.closePath()
    return { ...hold, path }
  })
  let ratio = 1
  return {
    domElement: canvas,
    setPixelRatio(value: number) { ratio = value },
    setSize(width: number, height: number) {
      canvas.width = width * ratio
      canvas.height = height * ratio
    },
    render(scene: Scene, camera: OrthographicCamera) {
      const unit = canvas.height / (2 * camera.top)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const mesh of scene.children) {
        if (!(mesh instanceof Mesh) || !mesh.visible) continue
        const shape = outlines.find(hold => hold.name === mesh.geometry.name)!
        const { x, y, z } = mesh.rotation
        const radius = unit * mesh.scale.x
        ctx.save()
        ctx.translate(canvas.width / 2 + mesh.position.x * unit, canvas.height / 2 - mesh.position.y * unit)
        ctx.rotate(-z)
        ctx.scale(radius * (.4 + .6 * Math.abs(Math.cos(y))), -radius * (.4 + .6 * Math.abs(Math.cos(x))))
        ctx.fillStyle = mesh.material[0].color.getStyle()
        ctx.fill(shape.path)
        const shade = ctx.createRadialGradient(-.28, .36, 0, 0, 0, 1)
        shade.addColorStop(0, '#ffffff64')
        shade.addColorStop(.38, '#ffffff00')
        shade.addColorStop(.85, '#13091532')
        shade.addColorStop(1, '#13091596')
        ctx.fillStyle = shade
        ctx.fill(shape.path)
        ctx.beginPath()
        ctx.arc(...shape.bolt, shape.radius, 0, Math.PI * 2)
        ctx.fillStyle = '#262330'
        ctx.fill()
        ctx.lineWidth = .025
        ctx.strokeStyle = '#8a8a84'
        ctx.stroke()
        ctx.restore()
      }
    },
    dispose() { canvas.width = canvas.height = 0 },
  }
}
