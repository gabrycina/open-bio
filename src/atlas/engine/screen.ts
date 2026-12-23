// Puts the map on the screen. Three things keep it cheap:
//   the simple style needs no blur, so it is one pass over 8-bit colors;
//   while anything moves, fewer pixels are drawn, which nobody can see in motion;
//   the last frame before everything rests is drawn at full sharpness.
import * as THREE from 'three'
import { FINISH, INK, Pipeline, screenPass, type Look } from '../../engine/pipeline'

const FLAT = `varying vec2 vUv; ${INK} ${FINISH}
void main(){ vec4 c=inked(); gl_FragColor=finish(vec3(1.-clamp(c.a,0.,1.))+c.rgb,vUv-.5); }`
const COPY = 'varying vec2 vUv; uniform sampler2D tC; void main(){ gl_FragColor=texture2D(tC,vUv); }'
const POP = 1

interface Level {
  w: number
  h: number
  flat?: THREE.WebGLRenderTarget
  rich?: Pipeline
  /** the finished picture, when it is smaller than the screen */
  out?: THREE.WebGLRenderTarget
}

export class Screen {
  private sharp: Level = { w: 2, h: 2 }
  private quick: Level = { w: 2, h: 2 }
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
  private scene = new THREE.Scene().add(this.quad)
  private flat = screenPass(FLAT, {
    tC: null,
    tD: null,
    uRes: new THREE.Vector2(),
    uNear: 1,
    uFar: 2,
    uDist: 1,
    uAO: 0.8,
    uInk: 0.6,
    uInkColor: new THREE.Color('#3b2140'),
    uFade: new THREE.Vector2(90, 99),
    uPop: POP,
    uWhite: 1,
  })
  private copy = screenPass(COPY, { tC: null })

  constructor(private r: THREE.WebGLRenderer) {
    this.quad.frustumCulled = false
  }
  /** share: how much of the full size is drawn, in each direction, while things move */
  resize(w: number, h: number, share: number) {
    this.r.setSize(w, h, false)
    this.sharp = this.fresh(this.sharp, w, h)
    this.quick = this.fresh(this.quick, Math.round(w * share), Math.round(h * share))
  }
  private fresh(old: Level, w: number, h: number): Level {
    if (old.w === w && old.h === h) return old
    this.free(old)
    return { w, h }
  }
  private free(l: Level) {
    l.flat?.depthTexture?.dispose()
    l.flat?.dispose()
    l.rich?.dispose()
    l.out?.dispose()
    l.flat = l.rich = l.out = undefined
  }
  private pass(mat: THREE.Material, onto: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat
    this.r.setRenderTarget(onto)
    this.r.render(this.scene, this.cam)
  }
  draw(look: Look, camera: THREE.PerspectiveCamera, moving: boolean) {
    const l = moving && this.quick.w < this.sharp.w ? this.quick : this.sharp,
      { w, h } = l,
      onto = l === this.quick ? (l.out ??= new THREE.WebGLRenderTarget(w, h, { depthBuffer: false })) : null
    if (look.aperture) {
      if (!l.rich) {
        l.rich = new Pipeline(this.r, 1)
        l.rich.resize(w, h)
        const u = l.rich.comp.uniforms
        u.uBg0.value.set('#ffffff')
        u.uBg1.value.set('#ffffff')
        u.uPop.value = POP
        u.uWhite.value = 1
      }
      l.rich.draw(0, look, camera, 1, 0)
      l.rich.composite(0, onto)
    } else {
      // sRGB, so that eight bits are enough in the shadows
      l.flat ??= new THREE.WebGLRenderTarget(w, h, {
        colorSpace: THREE.SRGBColorSpace,
        samples: 4,
        depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType),
      })
      this.r.setRenderTarget(l.flat)
      this.r.setClearColor(0x000000, 0)
      this.r.render(look.scene, camera)
      const u = this.flat.uniforms
      u.tC.value = l.flat.texture
      u.tD.value = l.flat.depthTexture
      u.uRes.value.set(w, h)
      u.uNear.value = camera.near
      u.uFar.value = camera.far
      u.uAO.value = look.ao
      u.uInk.value = look.ink
      this.pass(this.flat, onto)
      // back to the simple style for good: the buffers of the detailed one can go
      if (!moving)
        for (const x of [this.sharp, this.quick]) {
          x.rich?.dispose()
          x.rich = undefined
        }
    }
    if (onto) {
      this.copy.uniforms.tC.value = onto.texture
      this.pass(this.copy, null)
    }
  }
}
