// How everything looks: light, land, sea, sky, clouds and wind. Shapes and places are in the other files.
import * as THREE from '../vendor/three.module.min.js';

const C = c => ({ value: new THREE.Color(c) });
// Shared by every shader below. world.js sets them once a frame
export const LOOK = { uT: { value: 0 }, uNight: { value: 0 }, uUnder: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: C('#fff'), uSkyA: C('#4aa8ee'), uSkyB: C('#d3f0ff'), uDay: C('#fff'), uFar: C('#3a9fd0'), uHomes: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 1e4, 1e4)) } };
const NOISE = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float net(vec2 p,float t){vec2 q=p;q+=vec2(vn(p*.7+t*.25),vn(p.yx*.7-t*.21))*1.6;float a=abs(vn(q+vec2(t*.16,0.))-.5),b=abs(vn(q*1.31+vec2(7.,-t*.19))-.5);return pow(1.-min(a,b)*2.,9.);}
`;

// ---------- land ----------
// Dry land is painted by its corners. Near the sea it gets wet sand, foam that comes and goes, and light that dances on the bottom
const landShader = s => {
  Object.assign(s.uniforms, LOOK); s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = `varying vec3 vW;uniform float uT,uUnder;uniform vec3 uFar;\n${NOISE}` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float y=vW.y,far=length(vViewPosition); vec3 c=diffuseColor.rgb;
    { float m=clamp((c.r-.17)/.7,0.,1.); vec3 lawn=vec3(.17,.48,.085),sand=vec3(.9,.75,.45); float on=smoothstep(.1,.22,m)*smoothstep(.97,.85,m)*smoothstep(.2,.1,distance(c,mix(lawn,sand,m))); // a clear, wandering edge between lawn and sand
      float e=vn(vW.xz*.8)*.6+vn(vW.xz*3.1)*.4-.5; c=mix(c,mix(lawn,sand,smoothstep(.475,.525,m+e*.5)),on); }
    if(y>.2) c*=.88+.13*vn(vW.xz*.23)+.05*vn(vW.xz*1.7+y);
    if(y<.95){ float n=vn(vW.xz*.16),m=vn(vW.xz*.9+uT*.1),lap=.2+.17*sin(uT*.8+n*9.);
      c*=mix(vec3(.74,.7,.68),vec3(1.),smoothstep(.3,.62,y+m*.08));
      float d=max(0.,lap-y),k=mix(1.,.35,uUnder); vec3 pale=c*vec3(.62,1.02,.98);
      c=mix(c,pale,smoothstep(0.,.5,d)*k); c=mix(c,vec3(.07,.62,.64),smoothstep(.3,3.8,d)*.86*k); c=mix(c,vec3(.0,.24,.5),smoothstep(3.6,10.8,d)*k);
      if(d>0.&&d<6.5&&far<130.) c+=vec3(.5,.7,.55)*net(vW.xz*1.05,uT)*smoothstep(0.,.5,d)*smoothstep(6.5,2.,d)*smoothstep(130.,40.,far)*mix(.5,.26,uUnder);
      float roll=fract(uT*.07+n*1.3),line=mix(1.9,.1,roll),brk=vn(vW.xz*.55+uT*.12);
      float foam=smoothstep(.0,.03,d)*smoothstep(.2,.03,d-m*.12)*.95+smoothstep(.17,.0,abs(d-line-brk*.45))*smoothstep(0.,.25,roll)*smoothstep(1.,.75,roll)*smoothstep(.3,.6,brk)*.7;
      c=mix(c,vec3(.97,1.,1.),clamp(foam,0.,1.)*(1.-uUnder)); }
    diffuseColor.rgb=c; }`).replace('#include <opaque_fragment>', `if(vW.y<-.3&&uUnder<.5) outgoingLight=mix(outgoingLight,uFar,smoothstep(110.,460.,length(vViewPosition)));
#include <opaque_fragment>`).replace('#include <fog_fragment>', 'if(vW.y>=-.3||uUnder>.5){\n#include <fog_fragment>\n}');
};
const landMat = o => { const m = new THREE.MeshLambertMaterial(o); m.onBeforeCompile = landShader; return m; };
export const LAND = landMat({ vertexColors: true }), SEABED = landMat({ color: '#e9d9ae' });
// Makes land from a flat grid with heights: colours run softly into each other, and the hills are half smooth, half folded paper
export function landMesh(g, paint, mix = .62) {
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { let a = 0, b = 0, d = 0; for (let k = -1; k < 2; k++) { c.set(paint(p.getX(i), p.getY(i), p.getZ(i), n.getY(i), k * .13)); a += c.r / 3; b += c.g / 3; d += c.b / 3; } col.set([a, b, d], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const t = g.toNonIndexed(), P = t.attributes.position, N = t.attributes.normal, K = t.attributes.color, u = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3(), f = new THREE.Vector3(); g.dispose();
  for (let i = 0; i < P.count; i += 3) { u.fromBufferAttribute(P, i); v.fromBufferAttribute(P, i + 1).sub(u); w.fromBufferAttribute(P, i + 2).sub(u); f.crossVectors(v, w).normalize(); const s = .975 + (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * .05; for (let k = i; k < i + 3; k++) { u.fromBufferAttribute(N, k).lerp(f, 1 - mix).normalize(); N.setXYZ(k, u.x, u.y, u.z); K.setXYZ(k, K.getX(k) * s, K.getY(k) * s, K.getZ(k) * s); } }
  const m = new THREE.Mesh(t, LAND); m.receiveShadow = true; return m;
}

// ---------- sea ----------
export function seaMesh() {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: LOOK,
    vertexShader: `uniform float uT;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.21+uT*1.1)*.05+sin(w.z*.27+uT*.9)*.05;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float uT,uNight;uniform vec3 uSun,uSunC,uSkyA,uSkyB,uDay,uFar;varying vec3 vW;\n${NOISE}
    void main(){ vec3 v=vW-cameraPosition;float far=length(v);v/=far; vec2 p=vW.xz;
      if(!gl_FrontFacing){ float k=net(p*.7,uT*1.2);gl_FragColor=vec4(mix(vec3(.16,.62,.72),vec3(.85,1.,1.),k*.5)*uDay,.72);\n#include <colorspace_fragment>\nreturn; }
      float near=exp(-far*.012); vec2 g=vec2(0.);
      g+=vec2(.21,.05)*cos(dot(p,vec2(.21,.05))*2.+uT*1.1)*.16; g+=vec2(-.12,.3)*cos(dot(p,vec2(-.12,.3))*2.6+uT*1.3)*.16;
      float a=vn(p*.55+uT*.35),b=vn(p*.55+vec2(9.,-uT*.3)),e=vn(p*1.9+uT*.7); g+=(vec2(a,b)-.5)*.22*(near+.12); g+=(vec2(e,vn(p*1.9-uT*.6+4.))-.5)*.2*near;
      vec3 n=normalize(vec3(-g.x,1.,-g.y)); float c=max(dot(-v,n),0.),F=pow(1.-c,4.); vec3 r=reflect(v,n);r.y=abs(r.y);
      vec3 sky=mix(uSkyB,uSkyA,pow(clamp(r.y*2.2,0.,1.),.45)), deep=vec3(.0,.35,.62)*uDay, col=mix(deep,sky,.12+F*.34+(1.-clamp(uSun.y*2.2,0.,1.))*(1.-uNight)*.22);
      float patch_=vn(p*.035+uT*.02); col+=vec3(.0,.05,.05)*(patch_-.4)*uDay;
      float s=max(dot(r,uSun),0.), glit=pow(s,420.)*2.4+pow(s,60.)*.32*smoothstep(.45,.8,e+a*.35); float low=1.-clamp(uSun.y*2.,0.,1.); vec2 o=normalize(uSun.xz); float lane=pow(max(dot(normalize(v.xz+g*.35),o),0.),mix(500.,60.,exp(-far*.02)))*low*smoothstep(.35,.62,e*.6+a*.4+far*.0012); // the road of light under a low sun
      glit+=lane*.95; col+=vec3(.16,.03,.12)*low*(1.-uNight); col+=uSunC*glit*(1.-uNight*.45);
      float haze=smoothstep(140.,560.,far); col=mix(col,uFar,haze); float al=clamp(.2+F*.62+glit,0.,1.);
      gl_FragColor=vec4(col,mix(al,1.,smoothstep(120.,480.,far)));\n#include <colorspace_fragment>\n}` });
  return new THREE.Mesh(new THREE.PlaneGeometry(1300, 1300, 90, 90).rotateX(-Math.PI / 2), mat);
}

// ---------- sky ----------
// Trade wind clouds along the horizon, painted once. Red is how lit a spot is, alpha is where the cloud is
function cloudBand() {
  const W = 2048, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let a = 77; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  const puff = (cx, cy, R, lo, hi) => { for (const dx of [0, W, -W]) { const g = x.createLinearGradient(0, cy - R, 0, cy + R); g.addColorStop(0, `rgb(${hi},0,0)`); g.addColorStop(.35, `rgb(${hi - 8},0,0)`); g.addColorStop(1, `rgb(${lo},0,0)`); x.fillStyle = g; x.beginPath(); x.arc(cx + dx, cy, R, 0, 6.3); x.fill(); } };
  for (const [n, size, hi, base] of [[26, 15, 205, 226], [15, 30, 255, 236]]) for (let i = 0; i < n; i++) { const X = (i + r() * .8) / n * W, w = size * (1.6 + r() * 2.4), k = 9 + r() * 6 | 0, l = []; for (let j = 0; j < k; j++) { const t = (j + .5) / k * 2 - 1, R = size * (.42 + r() * .5) * (1.15 - t * t * .7); l.push([X + t * w, base - R * .5 - (1 - t * t) * size * r() * 1.5, R]); } l.sort((p, q) => p[1] - q[1]); for (const [px, py, R] of l) puff(px, py, R, hi - 52, hi); }
  x.globalCompositeOperation = 'destination-out'; const g = x.createLinearGradient(0, 214, 0, 250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, 214, W, 42);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
export function skyDome() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...LOOK, uBand: { value: cloudBand() } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 uSkyA,uSkyB,uSun,uSunC,uFar;uniform float uNight,uT;uniform sampler2D uBand;
    void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.),s=dot(n,uSun),low=1.-clamp(uSun.y*2.2,0.,1.);
      vec3 mid=mix(uSkyA,uSkyB,.42)*vec3(.94,1.,1.04), c=mix(uSkyB,mid,smoothstep(0.,.2,h)); c=mix(c,uSkyA,smoothstep(.12,.85,h));
      vec2 q=vec2(dot(n.xz,uSun.xz)/max(length(n.xz)*length(uSun.xz),.001),0.); c+=uSunC*vec3(1.,.55,.5)*pow(max(q.x*.5+.5,0.),3.)*exp(-h*3.6)*low*.55*(1.-uNight);
      c+=uSunC*(smoothstep(.9965,.9978,s)*.95+pow(max(s,0.),140.)*.3+pow(max(s,0.),14.)*.2);
      vec3 g=floor(n*95.);float r=fract(sin(dot(g,vec3(12.98,78.23,37.7)))*43758.5);vec3 f=fract(n*95.)-.5;c+=uNight*step(.989,r)*smoothstep(.3,.0,length(f))*step(.04,n.y)*(.7+.3*sin(uT*2.+r*900.));
      vec4 k=texture2D(uBand,vec2(atan(n.z,n.x)/6.28318+uT*.00006,(n.y+.02)/.34)); if(n.y<.3&&n.y>-.02){ vec3 lit=mix(vec3(1.),uSunC,.55)*mix(1.,.34,uNight),sh=mix(uSkyA,uSkyB,.72); vec3 cl=mix(sh,lit,smoothstep(.45,.95,k.r)); c=mix(c,mix(cl,uSkyB,smoothstep(.09,.0,n.y)*.55),k.a*.9); }
      c=mix(uFar,c,smoothstep(-.004,.0015,n.y)); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` })); m.renderOrder = -1; return m;
}

// ---------- wind, and lamps behind windows ----------
const GLASS = ['#8fd2ee', '#a9d9e6'].map(c => { const q = new THREE.Color(c); return `vec3(${[q.r, q.g, q.b].map(v => v.toFixed(4))})`; });
// Everything built from Mesher goes through here. sway: leaves (green or pink) move a little in the wind
export function dressUp(s, sway) {
  Object.assign(s.uniforms, LOOK); s.vertexShader = 'uniform float uT;varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  ${sway ? 'if(color.g>color.r*1.1||(color.r>.6&&color.g<color.r*.62)){float k=uT*1.5+dot(position.xz,vec2(.33,.27));transformed+=vec3(sin(k),sin(k*1.7+position.y)*.5,cos(k*.83))*.075;}' : ''} vW=(modelMatrix*vec4(transformed,1.)).xyz;`);
  s.fragmentShader = 'uniform float uNight;uniform vec3 uSkyA,uSkyB;uniform vec4 uHomes[12];varying vec3 vW;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if(vW.y<131.&&(${GLASS.map(g => `distance(vColor.rgb,${g})<.02`).join('||')})){ vec3 e=normalize(vW-cameraPosition);float up=clamp(.35-e.y+fract(vW.y*.41)*.3,0.,1.);
    diffuseColor.rgb=mix(uSkyA,uSkyB,up)*.62; totalEmissiveRadiance+=mix(uSkyA,uSkyB,up)*.2; float on=step(.38,fract(sin(dot(floor(vec3(vW.x*.31,vW.y*.41,vW.z*.31)),vec3(12.9,78.2,37.7)))*4375.85)); totalEmissiveRadiance+=vec3(1.,.62,.24)*uNight*(.12+.8*on); }
  else if(vW.x>1525.&&vW.x<1585.&&vW.z>69.&&vW.z<94.&&vW.y<40.){ vec4 q; for(int i=0;i<12;i++){ q=uHomes[i]; float lit=step(q.w,500.),hi=q.w-1000.*(1.-lit); if(vW.y>q.z&&vW.y<hi&&abs(vW.x-q.x)<5.95&&abs(vW.z-q.y)<5.2){ totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.66)*(.19+uNight*(-.05+.42*lit)); break; } } } // the towers: lamps on, seen from outside too`);
}
