// One family of materials for the whole atlas: soft wrapped light, violet shadows, a pale
// rim, and distance that dissolves into white. The four kinds of part differ only in how
// they place their points.
import * as THREE from 'three'
import { GLSL_NOISE } from '../../engine/materials'
import type { Part } from '../types'
import { SKINS, SPECK } from './skins'

/** Shared by everything on screen. Distances are in units of the camera's distance. */
export interface Air {
  uTime: { value: number }
  /** things closer than this dissolve, so nothing stands between the camera and its subject */
  uNear: { value: THREE.Vector2 }
  uFog: { value: THREE.Vector2 }
  uFogColor: { value: THREE.Color }
  /** 1: the simple map, flat and quiet. 0: every detail. */
  uPlain: { value: number }
}
/** The sheet everything is drawn on: middle and edge. */
export const PAPER = ['#ffffff', '#ffffff'] as const
export const makeAir = (): Air => ({
  uTime: { value: 0 },
  uNear: { value: new THREE.Vector2(0.46, 0.66) },
  uFog: { value: new THREE.Vector2(1.25, 2.5) },
  uFogColor: { value: new THREE.Color(PAPER[0]) },
  uPlain: { value: 1 },
})
export type Dress = Record<string, THREE.IUniform>

const MOVE = /* glsl */ `
uniform float uMix,uSpread;
// a negative spread keeps an even pace, for films cut into many short steps
float ease(float d){ if(uSpread<0.) return uMix; float t=clamp(uMix*(1.+uSpread)-d*uSpread,0.,1.); return t*t*(3.-2.*t); }
`
const COMMON = /* glsl */ `
uniform float uTime,uBig,uDrift; uniform vec4 uBox; uniform vec2 uNear;
// small things in the way shrink instead of dissolving, which looks cleaner
float aside(vec3 c){ return smoothstep(uNear.x,uNear.y,-(modelViewMatrix*vec4(c,1.)).z); }
varying vec3 vN,vP,vO,vC; varying vec4 vC2; varying float vSeed;
vec3 lin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
vec3 place(vec3 q){ return q*uBox.w+uBox.xyz; }
vec3 rot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
vec3 drift(vec3 q,float s){ return uDrift*vec3(sin(uTime*1.1+s*40.+q.y*9.),sin(uTime*.9+s*73.+q.z*9.),sin(uTime*.8+s*97.+q.x*9.)); }
`
const VERTEX: Record<Part['kind'], (moves: boolean, skin: string) => string> = {
  mesh: (m, skin) => /* glsl */ `
  attribute vec4 color; ${m ? 'attribute vec3 positionB,normalB;' : ''}
  void main(){
    ${m ? 'float e=ease(0.); vec3 q=mix(position,positionB,e),n=normalize(mix(normal,normalB,e));' : 'vec3 q=position,n=normal;'}
    vec3 p=place(q),o=p; vO=o; vSeed=0.; vC2=color; ${skin}
    vC=lin(color.rgb); vec4 mv=modelViewMatrix*vec4(p,1.); vP=mv.xyz; vN=normalMatrix*n; gl_Position=projectionMatrix*mv;
  }`,
  swarm: (m, skin) => /* glsl */ `
  attribute vec4 color,spot,turn,tint; attribute vec4 delay; ${m ? 'attribute vec4 spotB,turnB;' : ''} uniform vec4 uShape;
  void main(){
    ${m ? 'float e=ease(delay.x); vec4 s=mix(spot,spotB,e); vec4 r=normalize(mix(turn,turnB,e));' : 'vec4 s=spot,r=normalize(turn);'}
    vec3 o=position*uShape.w+uShape.xyz,n=normal; vO=o; vSeed=tint.a; vC2=tint; ${skin}
    vec3 c=place(s.xyz)+drift(s.xyz,tint.a),p=c+rot(r,o)*s.w*uBig*aside(c); n=rot(r,n);
    vC=lin(color.rgb)*lin(tint.rgb); vec4 mv=modelViewMatrix*vec4(p,1.); vP=mv.xyz; vN=normalMatrix*n; gl_Position=projectionMatrix*mv;
  }`,
  balls: (m) => /* glsl */ `
  attribute vec4 spot,tint,delay; ${m ? 'attribute vec4 spotB;' : ''} varying vec4 vBall; uniform float uPixel;
  void main(){
    ${m ? 'vec4 s=mix(spot,spotB,ease(delay.x));' : 'vec4 s=spot;'}
    float seed=fract(dot(spot.xyz,vec3(127.1,311.7,74.7))*43.7);
    vec3 c=place(s.xyz)+drift(spot.xyz,seed); vec4 mv=modelViewMatrix*vec4(c,1.);
    float r=s.w*uBig*length(modelViewMatrix[0].xyz)*aside(c);
    r=max(r,-mv.z*uPixel*step(1e-9,r)); // never thinner than a pixel, or crowds would sparkle
    vBall=vec4(mv.xyz,r); vO=position; vSeed=seed; vC2=tint; vC=lin(tint.rgb);
    mv.xy+=position.xy*r; vP=mv.xyz; vN=vec3(0.,0.,1.); gl_Position=projectionMatrix*mv;
  }`,
  sticks: (m) => /* glsl */ `
  attribute vec4 spot,end,tint,tint2,delay; ${m ? 'attribute vec4 spotB,endB;' : ''} varying vec3 vTip; varying float vLong;
  void main(){
    ${m ? 'float e=ease(delay.x); vec3 a=place(mix(spot,spotB,e).xyz),b=place(mix(end,endB,e).xyz);' : 'vec3 a=place(spot.xyz),b=place(end.xyz);'}
    vec3 t=b-a; float l=length(t); t/=max(l,1e-9); vec3 u=normalize(cross(t,abs(t.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(u,t);
    vec3 n=u*position.x+v*position.z; vO=position; vSeed=0.; vC2=tint; vC=lin(tint.rgb); vTip=lin(tint2.rgb); vLong=l;
    vec4 mv=modelViewMatrix*vec4(mix(a,b,position.y)+n*uBig,1.); vP=mv.xyz; vN=normalMatrix*n; gl_Position=projectionMatrix*mv;
  }`,
}
const FRAGMENT = (part: Part, clear: boolean, skin: string) => /* glsl */ `
uniform float uTime,uAlpha,uAlphaRim,uAlphaPow,uSpec,uRimAmt,uShow,uMute,uDash,uGrain,uPlain; uniform vec2 uFog,uNear; uniform vec3 uFogColor,uShade,uRim;
varying vec3 vN,vP,vO,vC; varying vec4 vC2; varying float vSeed;
${part.kind === 'balls' ? 'varying vec4 vBall; uniform mat4 projectionMatrix;' : ''} ${part.kind === 'sticks' ? 'varying vec3 vTip; varying float vLong;' : ''}
void main(){
  vec3 P=vP,N=normalize(vN),base=vC,glow=vec3(0.); float alphaMul=1.;
  ${
    part.kind === 'balls'
      ? `float r2=dot(vO.xy,vO.xy); if(r2>1.) discard; N=vec3(vO.xy,sqrt(1.-r2)); P=vBall.xyz+N*vBall.w;
         vec4 cp=projectionMatrix*vec4(P,1.); gl_FragDepth=cp.z/cp.w*.5+.5;`
      : 'if(!gl_FrontFacing) N=-N;'
  }
  ${part.kind === 'sticks' ? 'if(vO.y>.5) base=vTip; if(uDash>0.&&fract(vO.y*max(1.,floor(vLong/uDash))-.25)>.55) discard;' : ''}
  ${skin}
  float depth=-P.z,ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float near=smoothstep(uNear.x,uNear.y,depth);
  // the distance fades into the paper
  float gone=1.-smoothstep(2.1,2.9,depth); if(gone<=ig) discard;
  vec3 V=normalize(-P); float nv=clamp(dot(N,V),0.,1.);
  vec3 L=normalize(vec3(-.45,.75,.62)),F=normalize(vec3(.8,-.25,.35));
  float d=smoothstep(-.5,.95,dot(N,L)); d=mix(d,.45+.55*d,uPlain);
  vec3 dark=base*mix(vec3(1.),base,.45)*uShade;
  vec3 col=mix(dark,base,d)+base*.10*max(dot(N,F),0.)*(1.-uPlain);
  float sp=max(dot(N,normalize(L+V)),0.); col+=uSpec*.3*(1.-uPlain)*(.55*pow(sp,60.)+.25*pow(sp,12.));
  col=mix(col,uRim,uRimAmt*mix(.7,.25,uPlain)*pow(1.-nv,3.))+glow;
  float g=dot(col,vec3(.3,.6,.1)); col=mix(col,mix(vec3(g),vec3(.93,.94,.97),.72),uMute);
  col=mix(col,vec3(1.),.1*uPlain);
  float fog=smoothstep(uFog.x,uFog.y,depth); col=mix(col,uFogColor,fog);
  ${
    clear
      ? 'float a=mix(uAlpha,uAlphaRim,pow(1.-nv,uAlphaPow))*alphaMul*near*uShow*(1.-fog*.7)*(1.-.6*uMute); if(a<.004) discard; gl_FragColor=vec4(col,a);'
      : 'if(near<.999&&near<=ig) discard; if(uShow<.999&&uShow<=ig) discard; gl_FragColor=vec4(col,1.);'
  }
}`

export function dress(part: Part, air: Air, show: { value: number }, moves: boolean) {
  const k = part.look,
    clear = k.alpha !== undefined,
    skin = SKINS[k.skin ?? ''] ?? {},
    box = part.box as unknown as number[]
  if (k.skin && !SKINS[k.skin]) throw new Error(`There is no skin called ${k.skin}.`)
  const uniforms: Dress = {
    ...air,
    uShow: show,
    uMute: { value: 0 },
    uBox: { value: new THREE.Vector4(...box.slice(0, 4)) },
    uShape: { value: new THREE.Vector4(...(box.length > 4 ? box.slice(4, 8) : [0, 0, 0, 1])) },
    uBig: { value: part.big },
    uMix: { value: 0 },
    uSpread: { value: k.spread ?? 0 },
    uDrift: { value: k.drift ?? 0 },
    uDash: { value: k.dash ?? 0 },
    uGrain: { value: 6 },
    uPixel: { value: 0.0002 },
    uShade: { value: new THREE.Color(...(k.shade ?? [0.64, 0.56, 0.72])) },
    uRim: { value: new THREE.Color(k.rim ?? '#ffffff') },
    uRimAmt: { value: k.rimAmt ?? 0.35 },
    uSpec: { value: k.spec ?? 0.22 },
    uAlpha: { value: k.alpha ?? 1 },
    uAlphaRim: { value: k.alphaRim ?? 1 },
    uAlphaPow: { value: k.alphaPow ?? 2 },
  }
  const noise = skin.vert || skin.frag ? GLSL_NOISE + SPECK : '',
    material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `${noise}${COMMON}${moves ? MOVE : ''}${VERTEX[part.kind](moves, skin.vert ?? '')}`,
      fragmentShader: noise + FRAGMENT(part, clear, skin.frag ?? ''),
      transparent: clear,
      depthWrite: !clear,
      side: { front: THREE.FrontSide, back: THREE.BackSide, double: THREE.DoubleSide }[k.side ?? 'front'],
    })
  return { material, uniforms }
}
