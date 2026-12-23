// Materials for crowds and soft things: cells, fibres, tiny particles, glows. They all
// "peel": whatever stands between the camera and the subject shrinks out of the way.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { bio, GLSL_NOISE, type BioOptions, type Env } from './materials'
import { Tubes } from './geometry'

export type Rgb = [number, number, number]
type Peel = [near: number, width: number]

// Peeled things survive longer near the frame edge, where they become soft foreground.
export const PEEL =
  'float peel(vec4 mv,float d,vec2 r){ float k=-mv.z/d, q=length(mv.xy*vec2(.62,1.))/max(-mv.z*.2867,1e-9); float lo=mix(r.x,.3,smoothstep(.55,1.15,q)); return smoothstep(lo,lo+r.y,k); }'
const vec2 = (p: Peel) => `vec2(${p.map((x) => x.toFixed(3)).join()})`

export interface LitOptions extends BioOptions {
  /** light shining through thin edges */
  sss?: number
  peel?: Peel
}
/** The shared material plus light through thin edges and optional peeling. */
export function lit(
  env: Env,
  { sss = 0.1, peel, frag = '', vert = '', vertHead = '', ...rest }: LitOptions = {},
) {
  return bio(env, {
    shade: [0.6, 0.54, 0.74],
    rim: '#ffffff',
    rimAmt: 0.35,
    ...rest,
    vertHead: (peel ? 'uniform float uDist;' + PEEL : '') + vertHead,
    vert:
      vert +
      (peel
        ? `{ vec4 c0=viewMatrix*modelMatrix*M*vec4(0.,0.,0.,1.); p*=peel(c0,uDist,${vec2(peel)}); }`
        : ''),
    frag: `${frag}{ float e=1.-clamp(abs(dot(N,Vd)),0.,1.); glow+=base*${sss.toFixed(3)}*(e*e+.25*(1.-e)); }`,
  })
}

export interface Dot {
  p: Vector3
  r: number
  c: Rgb
  /** self-glow */
  g?: number
}
export interface DotOptions {
  peel?: Peel
  vert?: string
  vertHead?: string
  rim?: THREE.ColorRepresentation
  shade?: Rgb
  /** how far each dot drifts, in stage units */
  wander?: number
  uniforms?: Record<string, THREE.IUniform>
}
/** Shaded spheres drawn as points: cheap enough for hundreds of thousands of cells or lipids. */
export function dots(
  env: Env,
  items: Dot[],
  {
    peel = [0.6, 0.22],
    vert = '',
    vertHead = '',
    rim = '#ffffff',
    shade = [0.6, 0.54, 0.74],
    wander = 0,
    uniforms = {},
  }: DotOptions = {},
) {
  const n = items.length,
    pos = new Float32Array(n * 3),
    col = new Float32Array(n * 4),
    rad = new Float32Array(n)
  items.forEach((it, i) => {
    pos.set([it.p.x, it.p.y, it.p.z], i * 3)
    col.set([it.c[0], it.c[1], it.c[2], it.g ?? 0.05], i * 4)
    rad[i] = it.r
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aCol', new THREE.BufferAttribute(col, 4))
  g.setAttribute('aR', new THREE.BufferAttribute(rad, 1))
  const m = new THREE.ShaderMaterial({
    uniforms: {
      ...env,
      uRim: { value: new THREE.Color(rim) },
      uShade: { value: new THREE.Color(...shade) },
      ...uniforms,
    },
    vertexShader: `attribute vec4 aCol; attribute float aR; uniform float uDist,uPx,uTime; varying vec4 vCol; varying float vK,vZ; ${GLSL_NOISE} ${PEEL} ${vertHead}
    void main(){ vec3 p=position; float r=aR; float seed=h31(position*.731+3.1); vCol=aCol;
      ${wander ? `p+=${wander.toFixed(2)}*(vec3(sin(uTime*.7+seed*40.),sin(uTime*.6+seed*73.),sin(uTime*.5+seed*97.)));` : ''}
      ${vert}
      vec4 mv=viewMatrix*modelMatrix*vec4(p,1.); r*=peel(mv,uDist,${vec2(peel)});
      vZ=-mv.z/uDist; gl_Position=projectionMatrix*mv; float s=2.*r*uPx/max(-mv.z,1e-9); vK=min(1.,s/1.6); vK*=vK; gl_PointSize=clamp(s,1.6,500.); if(s<.12) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `uniform vec3 uFogColor,uShade,uRim; uniform vec2 uFog; varying vec4 vCol; varying float vK,vZ;
    void main(){ vec2 q=gl_PointCoord*2.-1.; q.y=-q.y; float r2=dot(q,q); if(r2>1.) discard; vec3 N=vec3(q,sqrt(1.-r2)); vec3 base=vCol.rgb;
      vec3 L=normalize(vec3(-.45,.75,.62)); float d=smoothstep(-.5,.95,dot(N,L)); vec3 dark=base*mix(vec3(1.),base,.45)*uShade; vec3 col=mix(dark,base,d);
      float sp=max(dot(N,normalize(L+vec3(0.,0.,1.))),0.); col+=.3*(.5*pow(sp,40.)+.2*pow(sp,10.)); col=mix(col,uRim,.3*pow(1.-N.z,3.)); col+=base*vCol.a*(.5+.9*(1.-N.z));
      col=mix(uFogColor,col,mix(.75,1.,vK)); col=mix(col,uFogColor,smoothstep(uFog.x,uFog.y,vZ)); gl_FragColor=vec4(col,1.); }`,
  })
  const pts = new THREE.Points(g, m)
  pts.frustumCulled = false
  return pts
}
// smooth organic lumps: products of sines have no lattice, so cells never look cut
export const LUMP =
  'float lump(vec3 q){ return .5*sin(q.x*1.3+sin(q.y*1.1+q.z*.7)*1.2)*sin(q.y*1.7+1.3+q.z*.5)+.35*sin(q.z*1.9+q.x*.8+sin(q.y*.9))+.15*sin(q.x*3.1-q.z*2.3+q.y*1.2); } vec3 lumpN(vec3 q){ float e=.06,c=lump(q); return (vec3(lump(q+vec3(e,0.,0.)),lump(q+vec3(0.,e,0.)),lump(q+vec3(0.,0.,e)))-c)/e; }'
export const rgb = (hex: THREE.ColorRepresentation, k = 1): Rgb => {
  const c = new THREE.Color(hex)
  return [c.r * k, c.g * k, c.b * k]
}

/** Pale version of a colour, as if seen through haze. k = 1 keeps it, 0 is almost white. */
export const fade = (c: Rgb, k: number) => c.map((x) => x * k + 0.86 * (1 - k)) as Rgb

// Tubes that remember their radius, so they can thin to nothing as the camera passes
export class Cords extends Tubes {
  rad: number[] = []
  override add(
    P: Vector3[],
    R: number | number[],
    seg = 6,
    color?: THREE.ColorRepresentation | null,
    colorFn?: (u: number) => THREE.Color,
  ) {
    super.add(P, R, seg, color, colorFn)
    for (let i = 0; i < P.length; i++)
      for (let s = 0; s <= seg; s++) this.rad.push(Array.isArray(R) ? R[i] : R)
    return this
  }
  override build() {
    const g = super.build()
    g.setAttribute('aRad', new THREE.Float32BufferAttribute(this.rad, 1))
    return g
  }
}
export const cordMat = (
  env: Env,
  { peel = [0.55, 0.25], vert = '', vertHead = '', ...rest }: LitOptions = {},
) => {
  return lit(env, {
    vertexColors: true,
    ...rest,
    vertHead: 'uniform float uDist; attribute float aRad;' + PEEL + vertHead,
    vert: `${vert} { vec4 c0=viewMatrix*modelMatrix*vec4(p,1.); p-=normal*aRad*(1.-peel(c0,uDist,${vec2(peel)})); }`,
  })
}

export interface Halo {
  p: Vector3
  r: number
  c: THREE.ColorRepresentation
  /** opacity at the centre */
  a: number
}
/** Soft round washes of colour that always face the camera. */
export function halos(env: Env, items: Halo[]) {
  const gain = { value: 1 },
    mat = new THREE.ShaderMaterial({
      uniforms: { ...env, uGain: gain },
      vertexShader: `uniform float uDist; attribute float aAlpha; varying vec2 q; varying vec4 c;
      void main(){ q=position.xy; vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.); float s=length(instanceMatrix[0].xyz), z=-mv.z/uDist;
        c=vec4(instanceColor,aAlpha*smoothstep(.45,.85,z)*(1.-smoothstep(1.25,2.3,z))); mv.xy+=q*s; gl_Position=projectionMatrix*mv; }`,
      fragmentShader:
        'uniform float uGain; varying vec2 q; varying vec4 c; void main(){ gl_FragColor=vec4(c.rgb,min(c.a*uGain*pow(max(1.-length(q),0.),2.),1.)); }',
      transparent: true,
      depthWrite: false,
    }),
    geo = new THREE.PlaneGeometry(2, 2),
    mesh = new THREE.InstancedMesh(geo, mat, items.length),
    m = new THREE.Matrix4()
  geo.setAttribute(
    'aAlpha',
    new THREE.InstancedBufferAttribute(
      Float32Array.from(items, (h) => h.a),
      1,
    ),
  )
  items.forEach((h, i) => {
    mesh.setMatrixAt(i, m.makeScale(h.r, h.r, h.r).setPosition(h.p))
    mesh.setColorAt(i, new THREE.Color(h.c))
  })
  mesh.frustumCulled = false
  mesh.renderOrder = 20
  return { mesh, gain }
}
