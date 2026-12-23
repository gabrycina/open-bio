// Scales 2 and 3: water molecules. One unit is one ångström.
import * as THREE from 'three'
import type { Quaternion, Vector3 } from 'three'
import { V, instanced, noise, randomQuat, rng, smooth, type Instance } from '../../engine/geometry'
import { bio, makeEnv, type Env } from '../../engine/materials'
import type { Stage } from '../../engine/zoom'

const BOND = 0.958, // ångströms, doi:10.1063/1.1924506
  ANGLE = THREE.MathUtils.degToRad(104.5),
  SPACING = 2.8, // nearest neighbour in liquid water, doi:10.1063/1.4790861
  HYDROGENS = [-1, 1].map((s) => V(s * Math.sin(ANGLE / 2), -Math.cos(ANGLE / 2), 0).multiplyScalar(BOND))

function molecules(env: Env, at: { p: Vector3; q: Quaternion }[], size: number, detail = 40) {
  const ball = new THREE.SphereGeometry(1, detail, detail * 0.7),
    oxygen: Instance[] = at.map(({ p }) => ({ p, s: 1.52 * size })),
    hydrogen: Instance[] = at.flatMap(({ p, q }) =>
      HYDROGENS.map((h) => ({ p: h.clone().applyQuaternion(q).add(p), s: 1.1 * size })),
    )
  const group = new THREE.Group()
  group.add(
    instanced(ball, bio(env, { color: '#e2443f', spec: 0.35 }), oxygen),
    instanced(ball, bio(env, { color: '#ffffff', shade: [0.72, 0.76, 0.86], spec: 0.35 }), hydrogen),
  )
  return group
}

export function buildCrowd(quality: number): Stage {
  const env = makeEnv('#dcebf8', [1.02, 1.7]),
    scene = new THREE.Scene(),
    r = rng(7),
    at = [{ p: V(0, 0, 0), q: new THREE.Quaternion() }],
    cell = 3.1, // a cube of this side holds one molecule at the density of water
    reach = 42 * Math.sqrt(quality)
  // a loose grid with every molecule pushed off its place, wide enough to fill the frame
  for (let x = -reach; x <= reach; x += cell)
    for (let y = -reach; y <= reach; y += cell)
      for (let z = -14; z <= 8; z += cell) {
        const p = V(x + 2 * r(), y + 2 * r(), z + r())
        p.x += 5 * noise(y / 7, z / 7, 1) // bend the rows until none can be seen
        p.y += 5 * noise(x / 7, z / 7, 2)
        if (Math.hypot(x, y) < reach && p.length() > 3.4) at.push({ p, q: randomQuat(r) })
      }
  const all = molecules(env, at, 0.8, 16)
  scene.add(all)
  return {
    scene,
    env,
    meters: 1e-10,
    home: { H: 30, c: V(0, 0, 0), yaw: 0, pitch: 0.05 },
    anchor: V(0, 0, 0),
    bg: ['#eaf3fc', '#d3e5f6'],
    labels: [{ text: 'Water molecules', p: V(4, 3, 2), d: [120, -60] }],
    update(time) {
      all.position.y = 0.15 * Math.sin(time * 0.6)
    },
  }
}

export function buildMolecule(): Stage {
  const env = makeEnv('#eef5fb'),
    scene = new THREE.Scene(),
    one = molecules(env, [{ p: V(0, 0, 0), q: new THREE.Quaternion() }], 0.62),
    // neighbour below: its oxygen faces one of our hydrogens, a hydrogen bond
    away = HYDROGENS[1].clone().normalize(),
    neighbour = molecules(env, [{ p: V(0, 0, 0), q: new THREE.Quaternion() }], 0.62)
  scene.add(one, neighbour)
  return {
    scene,
    env,
    meters: 1e-10,
    home: { H: 7, c: V(0.9, -0.8, 0), yaw: 0.25, pitch: 0.08 },
    bg: ['#ffffff', '#e6f0fa'],
    labels: [
      { text: 'Oxygen', p: V(-0.3, 0.6, 0.6), d: [-110, -60] },
      { text: 'Hydrogen', p: V(-0.9, -0.7, 0.5), d: [-120, 50] },
    ],
    // the story event: the neighbour settles in. u runs from -1 to 0 on arrival.
    update(_time, u) {
      const settle = smooth(-0.35, -0.02, u)
      neighbour.position.copy(away).multiplyScalar(SPACING + 2.2 * (1 - settle))
    },
  }
}
