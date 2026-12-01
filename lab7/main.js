import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
// TODO 3: the background is now a Color that the GUI can change
scene.background = new THREE.Color('#202030')

const camera = new THREE.PerspectiveCamera(75,
  innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 5, 9)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

scene.add(new THREE.AmbientLight(0xffffff, 0.5))
const sun = new THREE.DirectionalLight(0xffffff, 3)
sun.position.set(4, 6, 5)
scene.add(sun)

scene.add(new THREE.GridHelper(20, 20))
const control = new OrbitControls(camera, renderer.domElement)

// TODO 1: different shapes, colors and sizes
// y is half of the height of each shape, so it sits on the grid
const shapes = [
  { geometry: new THREE.BoxGeometry(1, 1, 1), color: 0x00FFFF, y: 0.5 },
  { geometry: new THREE.SphereGeometry(0.5, 32, 16), color: 0xFF00FF, y: 0.5 },
  { geometry: new THREE.ConeGeometry(0.6, 1.4, 32), color: 0xFFA500, y: 0.7 },
  { geometry: new THREE.CylinderGeometry(0.5, 0.5, 1.2, 32), color: 0x800080, y: 0.6 },
  { geometry: new THREE.TorusGeometry(0.5, 0.2, 16, 48), color: 0x33CC33, y: 0.7 },
]

const pickables = []

shapes.forEach((shape, i) => {
  const material = new THREE.MeshStandardMaterial({ color: shape.color })
  const mesh = new THREE.Mesh(shape.geometry, material)

  mesh.name = 'Objekti' + (i + 1)
  mesh.position.set(-6 + i * 3, shape.y, 0)

  scene.add(mesh)
  pickables.push(mesh)
})

const pointer = new THREE.Vector2()

function updatePointers(event) {
  const rect = renderer.domElement.getBoundingClientRect()
  const px = event.clientX - rect.left
  const py = event.clientY - rect.top

  const W = rect.width
  const H = rect.height

  pointer.x = (2 * px) / W - 1
  pointer.y = 1 - (2 * py) / H
}

let selected = null
let dragging = false
const raycaster = new THREE.Raycaster()

renderer.domElement.addEventListener('pointerdown', (event) => {
  updatePointers(event)
  raycaster.setFromCamera(pointer, camera)
  const hits = raycaster.intersectObjects(pickables)
  // remove the glow from the old object
  if (selected) {
    selected.material.emissive.setHex(0x000000)
  }
  selected = hits.length > 0 ? hits[0].object : null
  // glow on the newly selected object
  if (selected) {
    selected.material.emissive.setHex(0x882200)
    dragging = true
    control.enabled = false
  }
})

const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const intersect = new THREE.Vector3()

renderer.domElement.addEventListener('pointermove', (event) => {
  if (!dragging) {
    return
  }
  updatePointers(event)
  raycaster.setFromCamera(pointer, camera)
  if (raycaster.ray.intersectPlane(plane, intersect)) {
    selected.position.x = intersect.x
    selected.position.z = intersect.z
  }
})

renderer.domElement.addEventListener('pointerup', () => {
  dragging = false
  control.enabled = true
})

// Extra, to test the reset: + / - changes the size of the selected object
window.addEventListener('keydown', (e) => {
  if (!selected) return
  if (e.key === '+' || e.key === '=') selected.scale.multiplyScalar(1.1)
  if (e.key === '-') selected.scale.multiplyScalar(0.9)
})

// TODO 2: save the starting position AND scale of every object
const startPositions = pickables.map((obj) => obj.position.clone())
const startScales = pickables.map((obj) => obj.scale.clone())

const gui = new GUI()

gui.add({
  reset() {
    for (let i = 0; i < pickables.length; i++) {
      pickables[i].position.copy(startPositions[i])
      pickables[i].scale.copy(startScales[i])
    }
    // also clear the selection, so every object is in its initial state
    if (selected) {
      selected.material.emissive.setHex(0x000000)
      selected = null
    }
    dragging = false
  }
}, 'reset').name('Rivendos Objektet')

// TODO 3: GUI option for the background color
const settings = { background: '#202030' }
gui.addColor(settings, 'background')
  .name('Ngjyra e sfondit')
  .onChange((value) => scene.background.set(value))

function loop() {
  requestAnimationFrame(loop)
  control.update()
  renderer.render(scene, camera)
}
loop()