import * as THREE from 'three'

// One material family for every scale, so the whole journey reads as one drawing:
// soft wrapped light, hue-shifted shadows, a pale rim, and fog into the paper colour.

export const GLSL_NOISE = /* glsl */ `
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float vnoise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec2 worley(vec3 p){ vec3 i=floor(p),f=fract(p); vec2 d=vec2(9.);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 o=g+h33(i+g)-f; float q=dot(o,o);
    if(q<d.x){d.y=d.x;d.x=q;} else if(q<d.y) d.y=q; }
  return sqrt(d); }
`

export interface Env {
  uTime: { value: number }
  uDist: { value: number }
  uFogColor: { value: THREE.Color }
  uFog: { value: THREE.Vector2 }
  uNear: { value: THREE.Vector2 }
  uPx: { value: number }
  [uniform: string]: THREE.IUniform
}

export interface BioOptions {
  color?: THREE.ColorRepresentation
  /** multiplier for the shadow side, per channel */
  shade?: [number, number, number]
  rim?: THREE.ColorRepresentation
  rimAmt?: number
  spec?: number
  fogAmt?: number
  /** opacity facing the camera, opacity at the silhouette, and how fast one becomes the other */
  alpha?: number
  alphaRim?: number
  alphaPow?: number
  transparent?: boolean
  depthWrite?: boolean
  vertexColors?: boolean
  side?: THREE.Side
  uniforms?: Record<string, THREE.IUniform>
  /** adds vnoise() and worley() to both shaders */
  noise?: boolean
  /** read the per-instance seed from an aSeed attribute instead of the position */
  seedAttr?: boolean
  /** GLSL snippets. vert may change p, n and tint; frag may change base, N, glow, alphaMul and specMul */
  vertHead?: string
  vert?: string
  vertWorld?: string
  fragHead?: string
  frag?: string
}

const VERT = (o: BioOptions) => /* glsl */ `
uniform vec3 uColor; uniform float uTime;
varying vec3 vN, vP, vO, vC, vLV; varying float vSeed; varying vec2 vUv2;
${o.noise ? GLSL_NOISE : ''}
${o.vertHead || ''}
void main(){
  vec3 p=position, n=normal, tint=uColor;
  vUv2=uv;
  #ifdef USE_COLOR
    tint*=color;
  #endif
  #ifdef USE_INSTANCING_COLOR
    tint*=instanceColor;
  #endif
  mat4 M=mat4(1.); float seed=0.;
  #ifdef USE_INSTANCING
    M=instanceMatrix; seed=${o.seedAttr ? 'aSeed' : 'fract(sin(dot(M[3].xyz,vec3(12.9898,78.233,37.719)))*4375.545)'};
  #endif
  vSeed=seed; vO=p;
  ${o.vert || ''}
  mat3 m=mat3(modelMatrix)*mat3(M);
  vec3 s2=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  vec4 w=modelMatrix*M*vec4(p,1.);
  vec3 wn=m*(n/s2);
  ${o.vertWorld || ''}
  vLV=((cameraPosition-w.xyz)*m)/s2;
  vC=tint;
  vec4 mv=viewMatrix*w; vP=mv.xyz; vN=mat3(viewMatrix)*wn;
  gl_Position=projectionMatrix*mv;
}`

const FRAG = (o: BioOptions) => /* glsl */ `
uniform float uTime,uDist,uAlpha,uAlphaRim,uAlphaPow,uSpec,uRimAmt,uFogAmt; uniform vec2 uFog,uNear; uniform vec3 uFogColor,uShade,uRim;
varying vec3 vN, vP, vO, vC, vLV; varying float vSeed; varying vec2 vUv2;
${o.noise ? GLSL_NOISE : ''}
${o.fragHead || ''}
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
  vec3 Vd=normalize(-vP); float depth=-vP.z/uDist;
  vec3 base=vC, glow=vec3(0.); float alphaMul=1., specMul=1.;
  ${o.frag || ''}
  float nv=clamp(dot(N,Vd),0.,1.);
  vec3 L=normalize(vec3(-.45,.75,.62)), F=normalize(vec3(.8,-.25,.35));
  float d=smoothstep(-.5,.95,dot(N,L));
  vec3 dark=base*mix(vec3(1.),base,.45)*uShade;
  vec3 col=mix(dark,base,d)+base*.10*max(dot(N,F),0.);
  float sp=max(dot(N,normalize(L+Vd)),0.);
  col+=uSpec*specMul*(.55*pow(sp,60.)+.25*pow(sp,12.));
  col=mix(col,uRim,uRimAmt*pow(1.-nv,3.));
  col+=glow;
  float near=smoothstep(uNear.x,uNear.y,depth);
  float fog=smoothstep(uFog.x,uFog.y,depth)*uFogAmt;
  col=mix(col,uFogColor,fog);
  ${
    o.transparent
      ? `float a=mix(uAlpha,uAlphaRim,pow(1.-nv,uAlphaPow))*alphaMul*near*(1.-fog*.7); if(a<.003) discard; gl_FragColor=vec4(col,a);`
      : `if(near<.999){ float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(near<=ig) discard; } gl_FragColor=vec4(col,1.);`
  }
}`

export function makeEnv(fogColor: THREE.ColorRepresentation, fog: [number, number] = [1.3, 2.6]): Env {
  return {
    uTime: { value: 0 },
    uDist: { value: 1 },
    uFogColor: { value: new THREE.Color(fogColor) },
    uFog: { value: new THREE.Vector2(...fog) },
    uNear: { value: new THREE.Vector2(0.1, 0.34) },
    uPx: { value: 1000 },
  }
}

export function bio(env: Env, o: BioOptions = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...env,
      uColor: { value: new THREE.Color(o.color ?? '#ffffff') },
      uShade: { value: new THREE.Color(...(o.shade ?? [0.62, 0.52, 0.66])) },
      uRim: { value: new THREE.Color(o.rim ?? '#fff6ea') },
      uRimAmt: { value: o.rimAmt ?? 0.35 },
      uSpec: { value: o.spec ?? 0.18 },
      uFogAmt: { value: o.fogAmt ?? 1 },
      uAlpha: { value: o.alpha ?? 1 },
      uAlphaRim: { value: o.alphaRim ?? 1 },
      uAlphaPow: { value: o.alphaPow ?? 2 },
      ...o.uniforms,
    },
    vertexShader: VERT(o),
    fragmentShader: FRAG(o),
    vertexColors: !!o.vertexColors,
    transparent: !!o.transparent,
    depthWrite: o.depthWrite ?? !o.transparent,
    side: o.side ?? THREE.FrontSide,
  })
}
