import{r as O,j as B}from"./index-lAr-8UK_.js";import{u as X}from"./engine-zIgseiYB.js";import{h as Y,D as H,i as U,G as J,j as R,k as v,M as c,l as A,d as E,T as G,m as K,C as I,n as Q,c as Z,b as $,I as ee,o as ae,O as te,V as se}from"./three-CemtENC_.js";const ne=`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    vec3 p = position;
    float d = length(p.xy);
    p.z += sin(d * 13.0 - uTime * 2.0) * 0.011
         + sin(p.x * 7.0 + uTime * 1.3) * 0.006
         + sin(p.y * 5.0 - uTime * 1.7) * 0.005;
    vPos = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,oe=`
  uniform vec3 uColor;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float edge = smoothstep(0.72, 1.0, d);
    float shimmer = 0.5 + 0.5 * sin(vPos.x * 18.0 + vPos.y * 14.0 + uTime * 2.2);
    vec3 color = mix(uColor, vec3(0.82, 0.97, 1.0), 0.3 + shimmer * 0.28);
    float alpha = 0.9 - edge * 0.3;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;function le({fill:g}){const y=O.useMemo(()=>({fill:g}),[g]),D=X(e=>{e.renderer.localClippingEnabled=!0,e.camera.position.set(0,.18,3.65),e.camera.lookAt(0,-.02,0),e.scene.add(new Y(12577279,1.1));const f=new H(16777215,2.2);f.position.set(-2.6,4,3),e.scene.add(f);const w=new U(5032432,22,8,2);w.position.set(2.2,.6,1.8),e.scene.add(w);const b=new U(3137712,8,8,2);b.position.set(-2,-1.4,1.4),e.scene.add(b);const s=new J;e.scene.add(s);const F=new R({color:13496319,transparent:!0,opacity:.14,roughness:.06,metalness:.05,side:v,depthWrite:!1,clearcoat:1,clearcoatRoughness:.1}),_=new c(new A(1.06,.9,2.34,72,1,!0),F);s.add(_);const P=new E({color:10479359,transparent:!0,opacity:.38}),d=new c(new G(1.06,.012,8,96),P);d.rotation.x=Math.PI/2,d.position.y=1.17;const u=new c(new G(.9,.012,8,96),P);u.rotation.x=Math.PI/2,u.position.y=-1.17,s.add(d,u);const T=new K(new se(0,-1,0),.9),j=new R({color:3123416,roughness:.16,metalness:.08,transparent:!0,opacity:.88,emissive:new I(671828),emissiveIntensity:.65,clippingPlanes:[T],side:v}),k=new c(new A(1,.86,2.3,72,1,!1),j);s.add(k);const x={uTime:{value:0},uColor:{value:new I("#47c9ef")}},p=new c(new Q(1,96),new Z({vertexShader:ne,fragmentShader:oe,uniforms:x,transparent:!0,depthWrite:!1,side:v}));p.rotation.x=-Math.PI/2,s.add(p);const h=46,V=new $(.024,8,8),W=new E({color:12447743,transparent:!0,opacity:.55,depthWrite:!1}),l=new ee(V,W,h);l.instanceMatrix.setUsage(ae);const z=Array.from({length:h},()=>({angle:Math.random()*Math.PI*2,radius:.12+Math.random()*.72,y:-1.1+Math.random()*2.1,speed:.12+Math.random()*.28,scale:.5+Math.random()*1.1}));s.add(l);const m=new te;let i=0,M=0;C(y.fill),i=M*.72;function C(t){M=Math.max(.02,Math.min(1,Number.isFinite(t)?t:0))}const L=(t,r)=>{i+=(M-i)*Math.min(1,t*3.6);const o=-1.08+i*2.08;T.constant=o,p.position.y=o,x.uTime.value=r;for(let n=0;n<h;n+=1){const a=z[n];a.y+=a.speed*t*(.7+i*.8),a.y>o-.03&&(a.y=-1.12,a.angle=Math.random()*Math.PI*2,a.radius=.12+Math.random()*.72);const N=Math.cos(a.angle)*a.radius,q=Math.sin(a.angle)*a.radius;m.position.set(N,a.y,q),m.scale.setScalar(a.scale*(.7+Math.sin(r*3+n)*.15)),m.updateMatrix(),l.setMatrixAt(n,m.matrix)}l.instanceMatrix.needsUpdate=!0,s.rotation.y=r*.07+e.pointer.x*.18,s.rotation.x=e.pointer.y*.06},S=(t,r)=>{const o=t/Math.max(1,r),n=o<.95?4.5:3.65;e.camera.position.set(0,o<.95?.1:.18,n),e.camera.lookAt(0,-.05,0)};return S(e.width,e.height),{update:L,setParams:t=>C(t.fill),resize:S}},y);return B.jsx("div",{className:"water-scene__canvas",ref:D,style:{position:"absolute",inset:0}})}export{le as WaterScene};
