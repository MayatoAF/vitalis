import{r as k,j as F}from"./index-lAr-8UK_.js";import{u as _,c as X}from"./engine-zIgseiYB.js";import{G as D,S as Y,a as q,A as W,C as p,M as v,b as E,c as H,d as C,B as J,e as K,f as L,P as Q,g as U,T as j}from"./three-CemtENC_.js";const Z=`
  uniform float uTime;
  uniform float uAmp;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.55;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p *= 2.02;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 pos = position;
    float n = fbm(pos * 1.45 + vec3(uTime * 0.12, uTime * 0.16, -uTime * 0.09));
    float ripple = sin(pos.y * 4.2 + uTime * 0.75) * 0.5 + 0.5;
    float displacement = (n - 0.5) * 0.38 + (ripple - 0.5) * 0.03;
    pos += normalize(normal) * displacement * uAmp;

    vNoise = n;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vView = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`,$=`
  uniform vec3 uColorDeep;
  uniform vec3 uColorMid;
  uniform vec3 uColorRim;
  uniform float uTime;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 view = normalize(vView);
    float fresnel = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 2.1);
    float bands = smoothstep(0.32, 0.86, vNoise + 0.22 * sin(vNoise * 16.0 + uTime * 0.4));
    float ember = smoothstep(0.55, 1.0, vNoise) * 0.35;
    vec3 color = mix(uColorDeep, uColorMid, bands + ember);
    color = mix(color, uColorRim, fresnel * 0.85);
    color += vec3(0.02, 0.08, 0.07) * bands;
    float alpha = uOpacity * (0.62 + fresnel * 0.42);
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;function S(s,c){const l=new D,d=new v(new j(s,.008,6,240),new C({color:new p(c),transparent:!0,opacity:.14,depthWrite:!1})),u=new j(s,.016,8,240),i=new v(u,new C({color:new p(c),transparent:!0,opacity:.9,depthWrite:!1}));return i.rotation.z=-Math.PI/2,l.add(d,i),{group:l,bright:i,maxIndex:u.index?.count??0}}function ae({calories:s,water:c,glucose:l}){const d=k.useMemo(()=>({calories:s,water:c,glucose:l}),[s,c,l]),u=_(i=>{const o=new D;i.scene.add(o);const z=X("#2fe0b0",256),m=new Y(new q({map:z,color:3992e3,transparent:!0,opacity:.5,depthWrite:!1,blending:W}));m.scale.setScalar(6.4),m.position.z=-1.6,i.scene.add(m);const N={uTime:{value:0},uAmp:{value:1},uColorDeep:{value:new p("#052029")},uColorMid:{value:new p("#0d6f68")},uColorRim:{value:new p("#63f5c8")},uOpacity:{value:.96}},R=new v(new E(1.28,96,72),new H({vertexShader:Z,fragmentShader:$,uniforms:N,transparent:!0,depthWrite:!1}));o.add(R);const I=new v(new E(1.42,48,32),new C({color:3137712,transparent:!0,opacity:.04,side:J,depthWrite:!1}));o.add(I);const w=S(1.76,"#ffbe5c");w.group.rotation.set(1.24,.16,-.22);const M=S(2.02,"#4cc9f0");M.group.rotation.set(1.62,-.42,.5);const g=S(1.58,"#2fe0b0");g.group.rotation.set(.92,.86,.12),o.add(w.group,M.group,g.group);const A=260,f=new Float32Array(A*3);for(let e=0;e<A;e+=1){const t=2.1+Math.random()*1.5,a=Math.random()*Math.PI*2,n=Math.acos(2*Math.random()-1);f[e*3]=t*Math.sin(n)*Math.cos(a),f[e*3+1]=t*Math.cos(n)*.8,f[e*3+2]=t*Math.sin(n)*Math.sin(a)}const P=new K;P.setAttribute("position",new L(f,3));const x=new Q(P,new U({size:.035,color:8253648,transparent:!0,opacity:.6,depthWrite:!1,sizeAttenuation:!0,blending:W}));o.add(x);const r={calories:0,water:0,glucose:0};let h={calories:0,water:0,glucose:0},y=0,b=0,G=0;const T=(e,t)=>{const a=Math.max(.001,Math.min(1,t)),n=Math.floor(a*e.maxIndex/3)*3;e.bright.geometry.setDrawRange(0,n),e.bright.material.opacity=.55+a*.4},B=e=>{h={calories:Math.max(.02,Math.min(1,e.calories)),water:Math.max(.02,Math.min(1,e.water)),glucose:Math.max(.02,Math.min(1,e.glucose))}};B({calories:s,water:c,glucose:l});const O=(e,t)=>{N.uTime.value=t,G+=1;const a=Math.min(1,e*3.2);r.calories+=(h.calories-r.calories)*a,r.water+=(h.water-r.water)*a,r.glucose+=(h.glucose-r.glucose)*a,G%3===0&&(T(w,r.calories),T(M,r.water),T(g,r.glucose)),y+=(i.pointer.x-y)*Math.min(1,e*2.4),b+=(i.pointer.y-b)*Math.min(1,e*2.4),o.rotation.y=t*.13+y*.45,o.rotation.x=Math.sin(t*.22)*.06+b*.18,x.rotation.y=-t*.05,x.rotation.x=Math.sin(t*.12)*.08;const n=1+Math.sin(t*1.4)*.04;R.scale.setScalar(n),m.material.opacity=.4+Math.sin(t*1.1)*.08},V=(e,t)=>{const a=e/Math.max(1,t);a>1.9?(o.position.set(1.85,0,0),o.scale.setScalar(1.02)):a>1.3?(o.position.set(1.4,.18,0),o.scale.setScalar(.8)):(o.position.set(.95,.5,0),o.scale.setScalar(.68)),m.position.set(o.position.x,o.position.y,-1.6)};return V(i.width,i.height),{update:O,setParams:B,resize:V,dispose:()=>{z.dispose()}}},d);return F.jsx("div",{className:"orb-scene",ref:u})}export{ae as OrbScene};
