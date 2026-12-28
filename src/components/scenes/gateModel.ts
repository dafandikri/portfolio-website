import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  Box3,
  BufferGeometry,
  Color,
  ConeGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  LoadingManager,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three'
import { ColladaLoader } from 'three/examples/jsm/loaders/ColladaLoader.js'
import { hingedDoor, splitGateGeometry } from './gateGeometry'
import { GATE_TORCHES, torchFlicker } from './gateTorches'
import type { GateMotion } from './gateMotion'

/** Where the camera starts and ends, as a fraction of the model's own size. */
const DOLLY_FAR = 2.15
const DOLLY_NEAR = 0.12

/** The gate model is purely decorative. All scroll and content state lives
 * in GateScene, including when WebGL or the model is unavailable. */
export function createGateModel(canvas: HTMLCanvasElement, onReady: () => void) {
  let disposed = false
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  gl.outputColorSpace = SRGBColorSpace
  gl.toneMapping = ACESFilmicToneMapping
  gl.toneMappingExposure = 0.76
  gl.shadowMap.enabled = true
  gl.shadowMap.type = PCFSoftShadowMap
  // Only the doors move through the moonlight. The torch lights, camera
  // and tiny flame meshes do not change this 1536px shadow map.
  gl.shadowMap.autoUpdate = false

  const scene = new Scene()
  scene.background = null

  const camera = new PerspectiveCamera(42, 1, 0.1, 40)

  /*
   * Real light, not colour painted over the mesh. A low blue hemisphere gives
   * the night an environment; one moon key produces directional form and a
   * shadow; the eight local point lights below put warm falloff on the stone.
   */
  scene.add(new HemisphereLight(new Color('#617493'), new Color('#100704'), 0.2))
  const key = new DirectionalLight(new Color('#9db8d6'), 0.76)
  key.position.set(1.8, 2.5, 2.8)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  key.shadow.camera.left = -1.7
  key.shadow.camera.right = 1.7
  key.shadow.camera.top = 1.7
  key.shadow.camera.bottom = -1.7
  key.shadow.camera.near = 0.1
  key.shadow.camera.far = 8
  key.shadow.bias = -0.00045
  key.shadow.normalBias = 0.018

  const rim = new DirectionalLight(new Color('#7d3f20'), 0.24)
  rim.position.set(-1.5, 0.4, -2.2)
  scene.add(key, rim)

  // A small geometry download can finish before the texture maps. Keep the
  // jungle visible until the complete gate is ready to fade in.
  const assets = new LoadingManager()
  const textures = new TextureLoader(assets)
  const albedo = textures.load('/gate/albedo.jpg')
  albedo.colorSpace = SRGBColorSpace
  const ao = textures.load('/gate/ao.jpg')
  const normal = textures.load('/gate/normal.png')
  const roughness = textures.load('/gate/roughness.jpg')
  const metallic = textures.load('/gate/metallic.jpg')
  const emissive = textures.load('/gate/emissive.jpg')
  emissive.colorSpace = SRGBColorSpace
  const textureSet = [albedo, ao, normal, roughness, metallic, emissive]
  const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
  for (const texture of textureSet) texture.anisotropy = anisotropy

  let centre = new Vector3()
  let span = 1
  let ready = false
  let leftHinge: Group | null = null
  let rightHinge: Group | null = null
  const torchEffects: Array<{
    light: PointLight
    flame: Mesh
    core: Mesh
    halo: Mesh
    phase: number
    scale: number
    intensity: number
  }> = []

  assets.onLoad = () => {
    if (disposed || !leftHinge || !rightHinge) return
    ready = true
    onReady()
  }

  new ColladaLoader(assets).load(
    '/gate/gate.dae',
    (collada) => {
      if (disposed || !collada?.scene) return
      const model: Object3D = collada.scene

      /*
       * The source has no material bindings, so every surface gets one built
       * here. Painting the albedo on directly is what makes it the film's gate
       * rather than untextured grey geometry.
       */
      const sourceMesh = model.getObjectByProperty('isMesh', true) as Mesh | undefined
      if (!sourceMesh?.parent) return

      /* AO uses the second UV channel. The source has one good unwrap, so
         duplicate it before partitioning the merged mesh into door pieces. */
      const uv = sourceMesh.geometry.getAttribute('uv')
      if (uv && !sourceMesh.geometry.getAttribute('uv1')) {
        sourceMesh.geometry.setAttribute('uv1', uv.clone())
      }

      const material = new MeshStandardMaterial({
        map: albedo,
        aoMap: ao,
        aoMapIntensity: 1.12,
        normalMap: normal,
        normalScale: new Vector2(0.72, 0.72),
        roughnessMap: roughness,
        metalnessMap: metallic,
        emissiveMap: emissive,
        emissive: new Color('#ff6e22'),
        emissiveIntensity: 0.34,
        roughness: 0.96,
        metalness: 0.72,
      })

      const pieces = splitGateGeometry(sourceMesh.geometry)
      const assembly = new Group()
      assembly.name = 'animated-gate'
      assembly.position.copy(sourceMesh.position)
      assembly.quaternion.copy(sourceMesh.quaternion)
      assembly.scale.copy(sourceMesh.scale)

      const staticGate = new Mesh(pieces.static, material)
      staticGate.castShadow = true
      staticGate.receiveShadow = true
      assembly.add(staticGate)
      leftHinge = hingedDoor(pieces.left, material, 'left')
      rightHinge = hingedDoor(pieces.right, material, 'right')
      for (const hinge of [leftHinge, rightHinge]) {
        const door = hinge.children[0] as Mesh
        door.castShadow = true
        door.receiveShadow = true
      }
      assembly.add(leftHinge, rightHinge)
      sourceMesh.parent.add(assembly)
      sourceMesh.parent.remove(sourceMesh)
      sourceMesh.geometry.dispose()

      /*
       * Framed from the model's own bounds rather than from hard-coded
       * numbers. The file is in centimetres with a Y-up axis, and guessing a
       * camera distance for an asset whose scale you have not measured is how
       * you end up inside the geometry.
       */
      /*
       * Measured from the geometry rather than from the object graph.
       * Box3.setFromObject returned an empty box here even though the mesh
       * carries 15,696 valid vertices, so the object-graph path is not to be
       * trusted for this asset — the attribute data is, and it is the same
       * data the GPU will draw.
       */
      /*
       * Drop the file's unit scaling. ColladaLoader honours meter="0.01" by
       * scaling the group to 0.01, which left the gate about two hundredths of
       * a unit across — closer to the camera than the near plane, so it was
       * clipped away entirely. Framing comes from geometry bounds below, so
       * the real-world unit is not information this scene needs.
       */
      model.scale.set(1, 1, 1)

      const box = new Box3()
      model.traverse((child) => {
        const mesh = child as Mesh
        if (!mesh.isMesh || !mesh.geometry) return
        mesh.geometry.computeBoundingBox()
        if (mesh.geometry.boundingBox) box.union(mesh.geometry.boundingBox)
      })
      centre = box.getCenter(new Vector3())
      span = Math.max(...box.getSize(new Vector3()).toArray()) || 1
      model.position.sub(centre)
      // Stand the camera at the height of the opening, not the model's middle.
      model.position.y -= span * 0.06

      /* A dark, rough receiving plane gives the pylons contact and lets the
         local lights pool on a surface. Without it the gate floats in a void,
         however detailed its material is. */
      const ground = new Mesh(
        new PlaneGeometry(span * 6, span * 5),
        new MeshStandardMaterial({
          /* Match the painted night at rest; only real light should reveal
             the floor, otherwise the plane produces a synthetic horizon. */
          color: new Color('#050301'),
          roughness: 1,
          metalness: 0,
          transparent: true,
          opacity: 0.42,
        }),
      )
      ground.rotation.x = -Math.PI / 2
      ground.position.set(0, box.min.y - centre.y - span * 0.065, -span * 0.35)
      ground.receiveShadow = true
      scene.add(ground)

      /*
       * Four torches per pylon, including the cap brazier. The tiny meshes are
       * the visible fire; each one also owns a real inverse-square point light
       * whose independent phase keeps the stone from pulsing in unison.
       */
      const flameGeometry = new ConeGeometry(span * 0.011, span * 0.052, 10)
      const coreGeometry = new ConeGeometry(span * 0.005, span * 0.032, 8)
      const haloGeometry = new SphereGeometry(span * 0.017, 10, 8)
      const flameMaterial = new MeshBasicMaterial({
        color: new Color('#ff681e'),
        transparent: true,
        opacity: 0.84,
        depthWrite: false,
        blending: AdditiveBlending,
      })
      const coreMaterial = new MeshBasicMaterial({
        color: new Color('#fff2b0'),
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        blending: AdditiveBlending,
      })
      const haloMaterial = new MeshBasicMaterial({
        color: new Color('#ff7a26'),
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: AdditiveBlending,
      })

      for (const torch of GATE_TORCHES) {
        const holder = new Group()
        holder.name = `gate-torch-${torch.side}-${torch.tier}`
        holder.position.set(...torch.position)
        const torchScale = torch.tier === 'cap' ? 1.28 : 1
        holder.scale.setScalar(torchScale)

        const flame = new Mesh(flameGeometry, flameMaterial)
        flame.position.y = span * 0.028
        const core = new Mesh(coreGeometry, coreMaterial)
        core.position.y = span * 0.023
        const halo = new Mesh(haloGeometry, haloMaterial)
        halo.position.y = span * 0.02
        const intensity = torch.tier === 'cap' ? 3.2 : 2.35
        const light = new PointLight(new Color('#ff7a25'), intensity, span * 0.58, 2)
        light.position.set(0, span * 0.028, span * 0.018)
        holder.add(halo, flame, core, light)
        model.add(holder)
        torchEffects.push({
          light,
          flame,
          core,
          halo,
          phase: torch.phase,
          scale: torchScale,
          intensity,
        })
      }

      scene.add(model)
    },
  )

  let width = 0
  let height = 0
  const render = (time: number, motion: GateMotion) => {
    if (!ready) return
    const { clientWidth: w, clientHeight: h } = canvas
    if (w === 0 || h === 0) return
    if (w !== width || h !== height) {
      width = w
      height = h
      // Cap the full-screen multisample buffer on large Retina displays.
      // At normal laptop sizes the gate still renders at native resolution.
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 2, Math.sqrt(4_000_000 / (w * h))))
      gl.setSize(w, h, false)
      gl.shadowMap.needsUpdate = true
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }

    if (leftHinge && rightHinge) {
      // Both leaves swing away from the camera and into the park.
      if (leftHinge.rotation.y !== motion.doorAngle) gl.shadowMap.needsUpdate = true
      leftHinge.rotation.y = motion.doorAngle
      rightHinge.rotation.y = -motion.doorAngle
    }

    for (const torch of torchEffects) {
      const flicker = torchFlicker(time, torch.phase)
      torch.light.intensity = torch.intensity * flicker
      torch.flame.scale.set(
        0.86 + flicker * 0.14,
        0.72 + flicker * 0.34,
        0.86 + flicker * 0.14,
      )
      torch.core.scale.setScalar(0.82 + flicker * 0.18)
      torch.halo.scale.setScalar(0.72 + flicker * 0.32)
    }

    // The dolly starts only after the swing has cleared the opening.
    const eased = 1 - (1 - motion.dollyProgress) ** 2
    const z = span * (DOLLY_FAR - (DOLLY_FAR - DOLLY_NEAR) * eased)
    camera.position.set(0, span * 0.02, z)
    camera.lookAt(0, 0, 0)

    gl.render(scene, camera)
  }

  const dispose = () => {
    disposed = true
    for (const texture of textureSet) texture.dispose()
    const materials = new Set<Material>()
    const geometries = new Set<BufferGeometry>()
    scene.traverse((child) => {
      const mesh = child as Mesh
      if (!mesh.isMesh) return
      geometries.add(mesh.geometry)
      const assigned = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const item of assigned) materials.add(item)
    })
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
    gl.dispose()
  }

  return { render, dispose, get ready() { return ready } }
}
