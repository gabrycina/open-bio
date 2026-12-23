// Patterns that would be wasteful to store as triangles. frag may change base, N, glow and
// alphaMul; vO is the point on the undeformed shape, vSeed differs from copy to copy.
/** How far the nearest of many scattered points is. Exact up to 0.35, and looking no further
 *  than that takes 8 steps instead of the 27 of worley(). */
export const SPECK = /* glsl */ `
float speck(vec3 p){ vec3 a=floor(p-.35); float d=9.;
  for(int k=0;k<8;k++){ vec3 g=a+vec3(k&1,(k>>1)&1,k>>2),o=g+h33(g)-p; d=min(d,dot(o,o)); }
  return sqrt(d); }`
export const SKINS: Record<string, { vert?: string; frag?: string }> = {
  membrane: {
    vert: 'n=normalize(n+.10*(vec3(vnoise(o*2.+uTime*.15),vnoise(o*2.+7.),vnoise(o*2.+13.-uTime*.1))-.5));',
    frag: 'if(uPlain<1.){ vec2 w=worley(vO*2.2); alphaMul=1.+.5*smoothstep(.12,0.,w.y-w.x)*(1.-uPlain); }',
  },
  pores: {
    frag: 'float po=smoothstep(.17,.10,speck(vO*2.6)); base=mix(base,vec3(.87,.70,.52),po*.8); alphaMul=1.+po*2.6;',
  },
  er: {
    frag: `float k=vSeed*5.; float q=vnoise(vO*.85+k*3.7)*.65+vnoise(vO*2.3+k*1.3)*.35;
      float lim=.49+k*.018+.22*smoothstep(-.2,.9,normalize(vO).z)+.35*smoothstep(.35,.9,normalize(vO).y);
      if(q<lim||normalize(vO).z>.42) discard; base=mix(base,vec3(.70,.84,.92),smoothstep(lim+.05,lim,q)*.7);
      if(uPlain<1.){ base=mix(base,vec3(.80,.47,.30),smoothstep(.2,.12,speck(vO*9.))*.7*(1.-uPlain)); }`,
  },
  mitochondrion: {
    frag: `float s=sin(vO.y*8.5+sin(vO.x*3.+vSeed*20.)*1.1);
      base=mix(base,vec3(.92,.68,.50),smoothstep(.15,.75,s)*smoothstep(.98,.75,abs(vO.x))*.42);`,
  },
  lumpy: { frag: 'base*=.9+.2*vnoise(vO*9.);' },
  /** pale speckle of proteins on a membrane seen from far away */
  studded: {
    frag: 'base=mix(base,base*1.25+.06,smoothstep(.32,.2,speck(vO*uGrain))*.5);',
  },
}
