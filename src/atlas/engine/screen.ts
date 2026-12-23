// Puts the map on the screen. Three things keep it cheap:
//   nothing is blurred, so it is one pass over 8-bit colors;
//   while anything moves, fewer pixels are drawn, which nobody can see in motion;
//   the last frame before everything rests is drawn at full sharpness.
// Where the camera jumps, the last picture fades out over the next one.
import * as THREE from 'three'
import { FINISH, INK, screenPass } from '../../engine/pipeline'

const FLAT = `varying vec2 vUv; uniform float uClear; ${INK} ${FINISH}
void main(){ vec4 c=inked(); float a=clamp(c.a,0.,1.); gl_FragColor=finish(vec3(1.-a)+c.rgb,vUv-.5);
  // cut out, for pictures that lie on a color: only films ask for it
  if(uClear>.5) gl_FragColor=vec4(max(gl_FragColor.rgb-(1.-a),0.),a); }`
const COPY = 'varying vec2 vUv; uniform sampler2D tC; void main(){ gl_FragColor=texture2D(tC,vUv); }'
const OVER =
  'varying vec2 vUv; uniform sampler2D tC; uniform float uShow; void main(){ gl_FragColor=vec4(texture2D(tC,vUv).rgb,uShow); }'
const POP = 1
/** seconds a kept picture takes to fade */
const LEAVE = 0.34

interface Level {
  w: number
  h: number
  flat?: THREE.WebGLRenderTarget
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
    uAO: 0.75,
    uInk: 0.36,
    uInkColor: new THREE.Color('#3b2140'),
    uFade: new THREE.Vector2(90, 99),
    uPop: POP,
    uWhite: 1,
    uClear: 0,
  })
  private copy = screenPass(COPY, { tC: null })
  private over = Object.assign(screenPass(OVER, { tC: null, uShow: 0 }), { transparent: true })
  private last?: Level
  private kept?: THREE.WebGLRenderTarget

  constructor(
    private r: THREE.WebGLRenderer,
    clear = false,
  ) {
    this.quad.frustumCulled = false
    this.flat.uniforms.uClear.value = clear ? 1 : 0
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
    l.out?.dispose()
    l.flat = l.out = undefined
  }
  private pass(mat: THREE.Material, onto: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat
    this.r.setRenderTarget(onto)
    this.r.render(this.scene, this.cam)
  }
  /** Holds on to the picture on the screen, to fade it out over what comes. */
  keep() {
    if (!this.last?.flat) return
    this.kept?.dispose()
    this.kept = new THREE.WebGLRenderTarget(this.last.w, this.last.h, { depthBuffer: false })
    this.pass(this.flat, this.kept)
    this.over.uniforms.tC.value = this.kept.texture
    this.over.uniforms.uShow.value = 1
  }
  draw(scene: THREE.Scene, camera: THREE.PerspectiveCamera, moving: boolean, dt: number) {
    const l = moving && this.quick.w < this.sharp.w ? this.quick : this.sharp,
      { w, h } = l,
      onto = l === this.quick ? (l.out ??= new THREE.WebGLRenderTarget(w, h, { depthBuffer: false })) : null
    // sRGB, so that eight bits are enough in the shadows
    l.flat ??= new THREE.WebGLRenderTarget(w, h, {
      colorSpace: THREE.SRGBColorSpace,
      samples: 4,
      depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType),
    })
    this.r.setRenderTarget(l.flat)
    this.r.setClearColor(0x000000, 0)
    this.r.render(scene, camera)
    const u = this.flat.uniforms
    u.tC.value = l.flat.texture
    u.tD.value = l.flat.depthTexture
    u.uRes.value.set(w, h)
    u.uNear.value = camera.near
    u.uFar.value = camera.far
    this.pass(this.flat, onto)
    if (onto) {
      this.copy.uniforms.tC.value = onto.texture
      this.pass(this.copy, null)
    }
    this.last = l
    if (!this.kept) return
    const show = (this.over.uniforms.uShow.value -= dt / LEAVE)
    if (show > 0) {
      this.r.autoClear = false
      this.pass(this.over, null)
      this.r.autoClear = true
    } else {
      this.kept.dispose()
      this.kept = undefined
    }
  }
}
