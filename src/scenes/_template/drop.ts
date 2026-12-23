// Scale 1: a drop of water. One unit is one millimetre.
import * as THREE from 'three'
import { V, noise, smoothNormals } from '../../engine/geometry'
import { bio, makeEnv } from '../../engine/materials'
import type { Stage } from '../../engine/zoom'

export function buildDrop(): Stage {
  const env = makeEnv('#eef5fb'),
    scene = new THREE.Scene(),
    shape = new THREE.IcosahedronGeometry(1, 40)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = V(p.getX(i), p.getY(i), p.getZ(i))
    v.multiplyScalar(1 + 0.03 * noise(v.x, v.y, v.z))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  const skin = new THREE.Mesh(
    smoothNormals(shape),
    bio(env, { color: '#7fbdf0', transparent: true, alpha: 0.6, alphaRim: 0.98, spec: 0.6 }),
  )
  scene.add(skin)

  return {
    scene,
    env,
    meters: 1e-3,
    home: { H: 3.4, c: V(0, 0, 0), yaw: 0.2, pitch: 0.1 },
    anchor: V(0.15, 0.1, 0.4),
    bg: ['#ffffff', '#e6f0fa'],
    labels: [{ text: 'Water drop', p: V(0.75, 0.6, 0.2), d: [110, -50] }],
    // time is for drifting and breathing only. Anything that happens must depend on u.
    update(time) {
      const wobble = 0.012 * Math.sin(time * 1.7)
      skin.scale.set(1 + wobble, 1 - wobble, 1 + wobble)
    },
  }
}
