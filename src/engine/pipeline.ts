import * as THREE from 'three'
import type { Stage } from './zoom'

// Every scale renders into its own buffer. The composite pass then dissolves one
// into the next from the focal point outward, which is what hides the hand-over.

const QUAD_VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`

// contact shading + thin ink contours, both read from the depth buffer
export const INK = /* glsl */ `
uniform sampler2D tC,tD; uniform vec2 uRes; uniform float uNear,uFar,uDist,uAO,uInk; uniform vec3 uInkColor; uniform vec2 uFade;
float Z(vec2 uv){ float d=texture2D(tD,uv).x; return uNear*uFar/(uFar-d*(uFar-uNear))/uDist; }
vec4 inked(){
  vec4 c=texture2D(tC,vUv);
  float d0=texture2D(tD,vUv).x;
  if(d0<.99999){
    float z=Z(vUv); vec2 px=1./uRes; float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float ao=0.;
    for(int i=0;i<10;i++){
      float k=(float(i)+.3+.7*ig)/10.; float a=(float(i)+ig)*2.39996; vec2 o=vec2(cos(a),sin(a))*k*k*.075/z*vec2(uRes.y/uRes.x,1.); o+=sign(o)*px;
      float a1=z-Z(vUv+o), a2=z-Z(vUv-o);
      float R=.012+.07*k*k; float lim=R*3.;
      a1=a1>lim?0.:a1; a2=a2>lim?0.:a2;
      ao+=clamp((a1+a2)/R,0.,1.);
    }
    ao=1.-uAO*smoothstep(0.,1.,ao/10.*1.7);
    float w=max(1.,uRes.y/1100.);
    vec2 e=px*w; float m=max(max(Z(vUv+vec2(e.x,0.)),Z(vUv-vec2(e.x,0.))),max(Z(vUv+vec2(0.,e.y)),Z(vUv-vec2(0.,e.y))));
    float n=min(min(Z(vUv+vec2(e.x,0.)),Z(vUv-vec2(e.x,0.))),min(Z(vUv+vec2(0.,e.y)),Z(vUv-vec2(0.,e.y))));
    float lap=abs(m+n-2.*z);
    float ink=smoothstep(.006,.035,lap)*uInk*(1.-smoothstep(1.25,1.9,z));
    float fogKeep=1.-smoothstep(1.4,2.6,z);
    c.rgb*=mix(vec3(1.),mix(vec3(.52,.40,.55),vec3(1.),ao),fogKeep);
    c.rgb=mix(c.rgb,uInkColor*c.a,ink);
    c*=1.-smoothstep(uFade.x,uFade.y,z); // distance dissolves into the paper, never into silhouettes
  }
  return c;
}`
const INK_FRAG = `varying vec2 vUv; ${INK} void main(){ gl_FragColor=inked(); }`

/** Light to screen colors: a little extra color, soft highlights, white kept white. */
export const FINISH = /* glsl */ `
uniform float uPop,uWhite;
vec4 finish(vec3 col,vec2 q){
  float lum=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(lum),col,uPop);
  vec3 x=max(col,0.); col=mix(x,1.-exp(-(x-.9)/.1)*.1,step(.9,x));
  col*=mix(1.-.04*smoothstep(.55,1.15,length(q)),1.0382,uWhite); // undoes the curve above, so white is white
  col=mix(col*12.92,1.055*pow(max(col,1e-5),vec3(1./2.4))-.055,step(.0031308,col));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  return vec4(col,1.);
}`

const COMP_FRAG = /* glsl */ `${FINISH}
varying vec2 vUv; uniform vec2 uRes; uniform vec3 uBg0,uBg1; uniform float uMix,uTime,uSpread; uniform vec2 uIris,uHaze; uniform vec3 uHazeUp,uHazeDown;
uniform sampler2D tA,tB,tDA,tDB; uniform vec4 uCamA,uCamB; /* near far dist */ uniform vec4 uDofA,uDofB; /* aperture, range, veil, on */
float coc(sampler2D t,vec2 uv,vec4 cam,vec4 dof,out float z){
  float d=texture2D(t,uv).x; float c=0.; z=99.;
  if(d<.99999){ z=cam.x*cam.y/(cam.y-d*(cam.y-cam.x))/cam.z; float e=z-1.; c=(e<0.?1.5:1.)*clamp((abs(e)-dof.y)/.9,0.,1.)*dof.x; }
  return max(c,dof.z);
}
vec4 gather(sampler2D tC,sampler2D tD,vec4 cam,vec4 dof){
  float z0,z; float c0=coc(tD,vUv,cam,dof,z0); float mx=max(dof.x*1.2,dof.z);
  float pxH=uRes.y; vec4 s=textureLod(tC,vUv,log2(1.+c0*pxH*.45)); float w=1.;
  float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
  if(mx*pxH<.6) return s;
  for(int i=0;i<18;i++){
    float k=sqrt((float(i)+.5)/18.); float a=float(i)*2.39996+ig*.35; vec2 o=vec2(cos(a),sin(a))*k*mx;
    vec2 uv=vUv+o*vec2(uRes.y/uRes.x,1.);
    float c=coc(tD,uv,cam,dof,z); if(z>z0+.015) c=min(c,c0); /* blurred background must not bleed over a sharp foreground */ float r=k*mx; float g=smoothstep(r*.75,r*1.05+1e-5,c);
    if(g>0.){ s+=g*textureLod(tC,uv,log2(1.+c*pxH*.4)); w+=g; }
  }
  return s/w;
}
void main(){
  vec2 q=(vUv-.5)*vec2(uRes.x/uRes.y,1.);
  float r=length(q-vec2(-.18,.22)); vec3 bg=mix(uBg0,uBg1,smoothstep(.05,1.25,r));
  float hy=q.y-uHaze.y; bg=mix(bg,uHazeUp,uHaze.x*smoothstep(-.02,.45,hy)); bg=mix(bg,uHazeDown,uHaze.x*smoothstep(.02,-.45,hy));
  float ang=atan(q.y-uIris.y,q.x-uIris.x);
  float rad=length(q-uIris)*(1.+.07*sin(ang*3.+uTime*.2)+.05*sin(ang*5.-1.3));
  float m=clamp((uMix*2.1-rad)/.85,0.,1.); m=m*m*(3.-2.*m); m*=smoothstep(0.,.25,uMix); m=mix(uMix,mix(m,1.,smoothstep(.85,1.,uMix)),uSpread);
  vec4 A=vec4(0.),B=vec4(0.);
  if(m<.999) A=gather(tA,tDA,uCamA,uDofA);
  if(m>.001) B=gather(tB,tDB,uCamB,uDofB);
  vec4 S=mix(A,B,m);
  vec3 col=bg*(1.-clamp(S.a,0.,1.))+S.rgb;
  gl_FragColor=finish(col,q);
}`

export const screenPass = (fragmentShader: string, uniforms: Record<string, unknown>) =>
  new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
  })

interface Slot {
  raw: THREE.WebGLRenderTarget
  ink: THREE.WebGLRenderTarget
}
export type Look = Pick<Stage, 'scene' | 'ao' | 'ink' | 'aperture' | 'focus'>

export class Pipeline {
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
  private scene = new THREE.Scene().add(this.quad)
  private slots: Slot[] = []
  inkMat: THREE.ShaderMaterial
  comp: THREE.ShaderMaterial

  constructor(
    private r: THREE.WebGLRenderer,
    /** 2 to dissolve one picture into another, 1 when there is only one world to draw */
    private count: 1 | 2 = 2,
  ) {
    this.quad.frustumCulled = false
    this.inkMat = screenPass(INK_FRAG, {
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
    })
    this.comp = screenPass(COMP_FRAG, {
      uRes: new THREE.Vector2(),
      uBg0: new THREE.Color(),
      uBg1: new THREE.Color(),
      uMix: 0,
      uTime: 0,
      uSpread: 0,
      uPop: 1.12, // a little extra color
      uWhite: 0, // 1: a pure white backdrop and no darker corners
      uIris: new THREE.Vector2(),
      uHaze: new THREE.Vector2(),
      uHazeUp: new THREE.Color(),
      uHazeDown: new THREE.Color(),
      tA: null,
      tB: null,
      tDA: null,
      tDB: null,
      uCamA: new THREE.Vector4(),
      uCamB: new THREE.Vector4(),
      uDofA: new THREE.Vector4(),
      uDofB: new THREE.Vector4(),
    })
  }
  // Rebuilt rather than resized: resizing in place can leave a depth texture at the
  // old size, which makes the framebuffer incomplete and the scale render blank.
  resize(w: number, h: number) {
    this.dispose()
    this.slots = Array.from({ length: this.count }, () => ({
      raw: new THREE.WebGLRenderTarget(w, h, {
        type: THREE.HalfFloatType,
        samples: 4,
        depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType),
      }),
      ink: new THREE.WebGLRenderTarget(w, h, {
        type: THREE.HalfFloatType,
        depthBuffer: false,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
      }),
    }))
    for (const [k, s] of [
      ['A', this.slots[0]],
      ['B', this.slots[this.count - 1]],
    ] as const) {
      this.comp.uniforms['t' + k].value = s.ink.texture
      this.comp.uniforms['tD' + k].value = s.raw.depthTexture
    }
    this.inkMat.uniforms.uRes.value.set(w, h)
    this.comp.uniforms.uRes.value.set(w, h)
  }
  private pass(mat: THREE.Material, target: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat
    this.r.setRenderTarget(target)
    this.r.render(this.scene, this.cam)
  }
  // draw one scale into slot 0 (outgoing) or 1 (incoming)
  draw(slot: 0 | 1, stage: Look, camera: THREE.PerspectiveCamera, dist: number, veil: number) {
    const s = this.slots[slot],
      u = this.inkMat.uniforms,
      c = this.comp.uniforms,
      k = slot ? 'B' : 'A'
    this.r.setRenderTarget(s.raw)
    this.r.setClearColor(0x000000, 0)
    this.r.render(stage.scene, camera)
    u.tC.value = s.raw.texture
    u.tD.value = s.raw.depthTexture
    u.uNear.value = camera.near
    u.uFar.value = camera.far
    u.uDist.value = dist
    u.uAO.value = stage.ao ?? 0.8
    u.uInk.value = stage.ink ?? 0.55
    this.pass(this.inkMat, s.ink)
    c['t' + k].value = s.ink.texture
    c['tD' + k].value = s.raw.depthTexture
    c['uCam' + k].value.set(camera.near, camera.far, dist, 0)
    c['uDof' + k].value.set(stage.aperture ?? 0.01, stage.focus ?? 0.25, veil, 1)
  }
  composite(mix: number, onto: THREE.WebGLRenderTarget | null = null) {
    this.comp.uniforms.uMix.value = mix
    this.pass(this.comp, onto)
  }
  dispose() {
    this.slots.forEach((s) => {
      s.raw.depthTexture?.dispose()
      s.raw.dispose()
      s.ink.dispose()
    })
    this.slots = []
  }
}
