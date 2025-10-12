// import './style.css'
import * as THREE from "https://cdn.skypack.dev/three@0.132.2";

import { OrbitControls } from "https://cdn.skypack.dev/three@0.132.2/examples/jsm/controls/OrbitControls.js";


// import { Geometry, TetrahedronGeometry } from 'three'

/**
 * Base
 */
// Debug

const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene();

const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
scene.add(ambientLight);

const parameters = {}
parameters.count = 100000;
parameters.size = 0.01;
parameters.radius = 2.15; 
parameters.branches = 3; 
parameters.spin = 3;
parameters.randomness = 5;
parameters.randomnessPower = 4;
parameters.insideColor = '#654321';
parameters.outsideColor = '#D2691E';

let material = null;
let geometry = null;
let points = null;
let emojiMeshes = [];
let emojiGroup = null;
let zoomPhase = 0; // 0: normal, 1: zooming in, 2: zooming out

const generateGalaxy = () => {

if(points !== null){
    geometry.dispose();
    material.dispose();
    scene.remove(points);
}
material = new THREE.PointsMaterial({
    size: parameters.size,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
})

    geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.count * 3);

    const colors = new Float32Array(parameters.count * 3);
    const colorOutside = new THREE.Color(parameters.outsideColor);
    const branchColorsInside = ['#654321', '#8B4513', '#A0522D'];


    for(let i=0; i<parameters.count; i++){
        const i3 = i*3;
        const radius = Math.pow(Math.random()*parameters.randomness, Math.random()*parameters.radius);
        const spinAngle = radius*parameters.spin;
        const branchAngle = ((i%parameters.branches)/parameters.branches)*Math.PI*2;


        const negPos = [1,-1];
        const randomX = Math.pow(Math.random(), parameters.randomnessPower)*negPos[Math.floor(Math.random() * negPos.length)];
        const randomY = Math.pow(Math.random(), parameters.randomnessPower)*negPos[Math.floor(Math.random() * negPos.length)];
        const randomZ = Math.pow(Math.random(), parameters.randomnessPower)*negPos[Math.floor(Math.random() * negPos.length)];

        positions[i3] = Math.cos(branchAngle + spinAngle)*(radius) + randomX;
        positions[i3+1] = randomY;
        positions[i3+2] = Math.sin(branchAngle + spinAngle)*(radius) + randomZ;

        const branchIndex = i % parameters.branches;
        const colorInside = new THREE.Color(branchColorsInside[branchIndex]);
        const mixedColor = colorInside.clone();
        mixedColor.lerp(colorOutside, radius/parameters.radius);

        colors[i3] = mixedColor.r;
        colors[i3+1] = mixedColor.g;
        colors[i3+2] = mixedColor.b;


    }
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));

    points = new THREE.Points(geometry, material);
    scene.add(points);

    // Add floating chocolates as brown spheres
    if (emojiGroup) {
        scene.remove(emojiGroup);
        emojiMeshes.forEach(mesh => {
            mesh.geometry.dispose();
            mesh.material.dispose();
        });
        emojiGroup.clear();
        emojiMeshes = [];
        emojiGroup = null;
    }

    const chocolateCount = 50; // Further reduced for performance/smoothness
    const sphereGeometry = new THREE.SphereGeometry(0.08, 8, 6); // Slightly larger for visibility
    const chocolateMaterial = new THREE.MeshBasicMaterial({
        color: 0xD2691E, // Lighter brown for better visibility
        transparent: true,
        opacity: 0.8
    });
    emojiGroup = new THREE.Group();
    scene.add(emojiGroup);

    for (let i = 0; i < 2; i++) { // 100 total chocolates
        const chocolateMesh = new THREE.InstancedMesh(sphereGeometry, chocolateMaterial, chocolateCount);
        emojiMeshes.push(chocolateMesh);
        emojiGroup.add(chocolateMesh);

        const matrix = new THREE.Matrix4();
        const scale = new THREE.Vector3();

        for (let j = 0; j < chocolateCount; j++) {
            // Random position in sphere around galaxy (radius 1-2.5)
            const radius = 1 + Math.random() * 1.5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta);
            const z = radius * Math.cos(phi);

            // Random scale for variety (0.05-0.1)
            const scaleFactor = 0.05 + Math.random() * 0.05;
            scale.set(scaleFactor, scaleFactor, scaleFactor);

            // Initial random offset
            const posX = x + (Math.random() - 0.5) * 0.4;
            const posY = y + (Math.random() - 0.5) * 0.4;
            const posZ = z + (Math.random() - 0.5) * 0.4;

            // Random rotation
            matrix.compose(
                new THREE.Vector3(posX, posY, posZ),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.random() * Math.PI * 2, 0)),
                scale
            );

            chocolateMesh.setMatrixAt(j, matrix);
        }
        chocolateMesh.instanceMatrix.needsUpdate = true;
    }

}
generateGalaxy();

/**
 * Test cube
 */

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new 
THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 3
camera.position.y = 3
camera.position.z = 3
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Update controls
    controls.update()

    // Rotate the galaxy
    if(points) points.rotation.y += 0.001;

    // Rotate floating emojis slowly
    if(emojiGroup) emojiGroup.rotation.y += 0.0005;

    // Handle zoom transition
    if (zoomPhase === 1) {
        // Zoom in quickly
        camera.position.x *= 0.85;
        camera.position.z *= 0.85;
        if (camera.position.x < 0.4) {
            zoomPhase = 2;
        }
    } else if (zoomPhase === 2) {
        // Zoom out smoothly
        camera.position.x /= 0.96;
        camera.position.z /= 0.96;
        if (camera.position.x > 2.8) {
            zoomPhase = 0;
            camera.position.set(3, 3, 3);
            controls.enabled = true;
            controls.update();
        }
    }

    camera.lookAt(0,0,0);

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()

// Regenerate on 'R'
window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'r') {
    generateGalaxy();
  }
});

// Welcome page functionality
const welcomePage = document.getElementById('welcome-page');
const galaxyCanvas = document.getElementById('galaxy-canvas');
const enterButton = document.getElementById('enter-button');
const bgMusic = document.getElementById('bg-music');

// Play music on load (may be blocked by browser)
window.addEventListener('load', () => {
  bgMusic.play().catch(() => {
    // If autoplay blocked, play on button click
  });
});

enterButton.addEventListener('click', () => {
  welcomePage.style.display = 'none';
  galaxyCanvas.style.display = 'block';
  bgMusic.play();
  // Start the galaxy if not already
  if (!points) {
    generateGalaxy();
  }
  controls.enabled = false;
  zoomPhase = 1;
});
