import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

// Challenge 2: logarithmicDepthBuffer can only be chosen when the renderer is created.
// http://localhost:5173/      -> normal depth buffer
// http://localhost:5173/?log  -> logarithmic depth buffer
const useLog = new URLSearchParams(location.search).has('log')
console.log('Depth buffer:', useLog ? 'logarithmic' : 'normal')

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

const camera = new THREE.PerspectiveCamera(75,
  window.innerWidth / window.innerHeight,
  0.5,
  100
)
camera.position.set(0, 4, 10)

const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: useLog })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)

scene.add(new THREE.AmbientLight(0xffffff, 0.5))
const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5)
directionalLight.position.set(5, 7, 4)
scene.add(directionalLight)
scene.add(new THREE.GridHelper(40, 40))

// Minimum 1: 4 objects at increasing depth
const colors = [0xE8431C, 0x1E40FF, 0xF5C518, 0x3ecf8e]
for (let i = 0; i < 4; i++) {
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    new THREE.MeshStandardMaterial({ color: colors[i] })
  )
  cube.position.set(-3 + i * 2, 0.75, -i * 3)
  scene.add(cube)
}

// Minimum 1: two planes almost at the same z (difference 0.001)
const planeA = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({ color: 0xff0000, side: THREE.DoubleSide })
)
const planeB = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({ color: 0x0000ff, side: THREE.DoubleSide })
)
planeA.position.set(0, 3, -8)
planeB.position.set(0, 3, -8.001)
scene.add(planeA, planeB)

// Minimum 2: depth visualization
const depthMaterial = new THREE.MeshDepthMaterial()
scene.overrideMaterial = depthMaterial

const settings = {
  near: camera.near,
  far: camera.far,
  thellesia: true,
  buffer: useLog ? 'logaritmik' : 'normal'
}

function applyPlanes() {
  camera.near = settings.near
  camera.far = settings.far
  camera.updateProjectionMatrix()
}

// Challenge 1: GUI for near and far
const gui = new GUI()
gui.add(settings, 'thellesia').name('Modaliteti i thellesis').onChange(v => {
  scene.overrideMaterial = v ? depthMaterial : null
})
gui.add(settings, 'near', 0.001, 5, 0.001).onChange(applyPlanes)
gui.add(settings, 'far', 20, 10000, 10).onChange(applyPlanes)
gui.add(settings, 'buffer').name('Depth buffer').disable()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

function animate() {
  requestAnimationFrame(animate)
  control.update()
  renderer.render(scene, camera)
}
animate()