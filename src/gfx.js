import * as THREE from 'three';
// ---------- gemeinsame Uniforms für alle Materialien ----------
export const G={gSun:{value:new THREE.Vector3(0,1,0)},gGlow:{value:new THREE.Color()},gFog:{value:new THREE.Color()},gFogP:{value:new THREE.Vector4(.0011,.012,0,0)},gT:{value:0},gWet:{value:0},gField:{value:null},gSea:{value:new THREE.Vector2()},gMap:{value:0},gNit:{value:0},gNear:{value:new THREE.Vector3(0,0,0)}};
const C=THREE.ShaderChunk;
C.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif';
C.fog_vertex='#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
C.fog_pars_fragment=`#ifdef USE_FOG
varying vec3 vFogV;uniform vec3 gSun,gGlow,gFog;uniform vec4 gFogP;
vec3 applyFog(vec3 c){vec3 w=(vec4(vFogV,0.)*viewMatrix).xyz;float L=length(w);vec3 d=w/max(L,1e-3);
 float k=gFogP.y*w.y;float a=gFogP.x*exp(-gFogP.y*max(cameraPosition.y-gFogP.z,-10.))*L*(abs(k)>1e-3?(1.-exp(-k))/k:1.);
 float f=1.-exp(-max(a-gFogP.x*18.,0.));float s=max(dot(d,gSun),0.);
 return mix(c,gFog+gGlow*(pow(s,5.)*.35+pow(s,40.)*.6),f);}
#endif`;
C.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=applyFog(gl_FragColor.rgb);\n#endif';
// durchscheinendes Laub/Gras
C.lights_fragment_begin=C.lights_fragment_begin.replace(/(getSunLightInfo[\s\S]*?RE_Direct\([^;]*;)/,`$1
#ifdef TRANSL
 {float bl=max(dot(-geometryNormal,directLight.direction),0.)*.55+pow(max(dot(-geometryViewDir,directLight.direction),0.),6.)*.9;reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.05,1.15,.45)*bl*.3183*TRANSL;}
#endif`);
export function patch(m,key,fn){m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);fn&&fn(s)};m.customProgramCacheKey=()=>key;return m}
THREE.Material.prototype.onBeforeCompile=function(s){if(s.uniforms)Object.assign(s.uniforms,G)};
// Auf schwachen Geräten halb so viele Rauschstufen in allen Materialien
export const LQ=(()=>{try{const q=JSON.parse(localStorage.getItem('street.set')||'{}');return q.q?q.q=='spar'||!(q.qv>=2)&&/Android/i.test(navigator.userAgent):/Android/i.test(navigator.userAgent)}catch(e){return false}})(),OC=LQ?2:4,ON=LQ?'.75':'.9375';
export const NOISE=`
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<${OC};i++){s+=a*vn(p);p=p*2.03+17.3;a*=.5;}return s/${ON};}
float vP(vec2 w,float n){vec2 p=w*(n/8192.),i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,n),b=mod(i+1.,n);return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
float fP(vec2 w,float n){float s=0.,a=.5;for(int i=0;i<${OC};i++){s+=a*vP(w+float(i)*37.,n);n*=2.;a*=.5;}return s/${ON};}`;

// ---------- Himmel: Streulicht + volumetrische Wolken, einmal gebacken ----------
const SKYF=`varying vec3 vD;uniform vec3 uSun;uniform float uCover,uEnv,uNight,uDark,uGray;uniform int uSteps;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*n3(p);p=p*2.07+vec3(3.1,1.7,5.3);a*=.5;}return s;}
const float R0=6371e3,RA=6471e3;const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6);const float bM=6e-6;
float sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;return h<0.?-1.:-b+sqrt(h);}
vec3 trans(vec3 p,vec3 s){float L=sph(p,s,RA)/8.;vec2 od=vec2(0);for(int j=0;j<8;j++){float h=length(p+s*L*(float(j)+.5))-R0;if(h<-2e4)return vec3(0);od+=exp(-max(h,0.)/vec2(8e3,1.2e3))*L;}
 return exp(-bR*(od.x+vec3(.35,.55,.03)*od.x*.25)-bM*1.1*od.y);}
vec3 atmos(vec3 d,vec3 s){vec3 o=vec3(0,R0+200.,0);float L=sph(o,d,RA)/24.;vec2 od=vec2(0);vec3 r=vec3(0),m=vec3(0);
 for(int i=0;i<24;i++){vec3 p=o+d*L*(float(i)+.5);float h=max(length(p)-R0,0.);vec2 k=exp(-h/vec2(8e3,1.2e3))*L;od+=k;vec3 T=trans(p,s)*exp(-bR*od.x-bM*1.1*od.y);r+=T*k.x;m+=T*k.y;}
 float mu=dot(d,s),g=.78;float pr=.0597*(1.+mu*mu),pm=.1194*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
 return 22.*(r*bR*pr*1.25+m*bM*pm)+22.*r*bR*.012;}
float dens(vec3 p,int o){float h=(p.y-1500.)/1500.;float b=fbm(p*vec3(.00032,.00042,.00032),o);float c=mix(.66,.30,uCover);return clamp((b-c-.16*abs(h*2.-.8))*4.5,0.,1.);}
void main(){vec3 d=normalize(vD);vec3 q=normalize(vec3(d.x,max(d.y,.004),d.z));vec3 s=uSun;vec3 col=atmos(q,s);
 vec3 sc=trans(vec3(0,R0+200.,0),normalize(vec3(s.x,max(s.y,.02),s.z)))*22.;
 col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*vec3(.93,.98,1.06),uGray);
 if(uEnv<.5&&uGray<.5){float a=dot(d,s);col+=sc*(smoothstep(.99994,.99997,a)*14.);}
 if(uNight>0.){col=mix(vec3(.010,.016,.034),vec3(.03,.04,.062),exp(-q.y*5.));float a=dot(d,s);if(uEnv<.5)col+=vec3(.9,.95,1.)*smoothstep(.99990,.99994,a)*(.7+.5*n3(d*420.));col+=vec3(.05,.06,.09)*pow(max(a,0.),60.);
  vec3 st=d*430.;vec3 id=floor(st);float r=h31(id);float g=smoothstep(.42,.0,length(fract(st)-.5));if(uEnv<.5&&r>.99)col+=vec3(.8,.9,1.1)*g*pow((r-.99)/.01,4.)*1.6*smoothstep(.02,.2,d.y);
  col+=vec3(.05,.03,.012)*exp(-q.y*14.);sc=vec3(.10,.13,.19);}
 if(q.y>.012){float t0=1500./q.y,t1=min(3000./q.y,t0+16000.),dt=(t1-t0)/float(uSteps);float T=1.;vec3 L=vec3(0);float jit=h31(d*913.7);
  vec3 amb=mix(col,vec3(dot(col,vec3(.33))),.6)*1.15+.02*(1.-uNight);if(uGray>.5)amb=vec3(.62,.68,.76)*.75;
  for(int i=0;i<uSteps;i++){if(T<.02)break;vec3 p=q*(t0+(float(i)+jit)*dt);p.xz+=4100.;float a=dens(p,5);if(a>.001){float l=0.;for(int j=1;j<=4;j++)l+=dens(p+s*float(j*j)*55.,3)*float(j)*2.;
   float mu=dot(d,s);float ph=.55+1.6*pow(max(mu,0.),9.);vec3 e=sc*.055*ph*(exp(-l*.55)+.28*exp(-l*.13))*(1.-exp(-a*6.)*.5)*(1.-uGray*.8)+amb*(.35+.5*clamp((p.y-1500.)/1500.,0.,1.));
   float ab=1.-exp(-a*dt*.0042);L+=T*ab*e;T*=1.-ab;}}
  float f=exp(-t0/42000.);col=mix(col,col*T+L,f*smoothstep(.012,.06,q.y));}
 if(uGray>.5)col*=mix(.74,.86,smoothstep(0.,.8,q.y));
 col*=uDark;
 if(uEnv>.5){ // Spiegelbild der Umgebung: Waldkante + Boden
  float az=atan(d.z,d.x);float tl=.05+.07*n3(vec3(cos(az)*4.,sin(az)*4.,1.))+.03*n3(vec3(cos(az)*31.,sin(az)*31.,4.));
  float sunv=max(uSun.y,.0);vec3 gr=(sc*.32*(sunv+.05)+col*1.2)*uDark;vec3 tree=gr*vec3(.05,.062,.028)*(.6+.8*n3(vec3(d.xz*40.,d.y*60.)));
  col=mix(tree,col,smoothstep(tl-.012,tl+.012,d.y));col=mix(gr*vec3(.115,.12,.105),col,smoothstep(-.10,-.02,d.y));}
 gl_FragColor=vec4(min(col,vec3(uEnv>.5?30.:180.)),1.);}`;
export class Sky{
 constructor(r,hi){this.r=r;this.hi=hi;this.sc=new THREE.Scene();this.m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uSun:{value:new THREE.Vector3()},uCover:{value:.5},uEnv:{value:0},uNight:{value:0},uDark:{value:1},uGray:{value:0},uSteps:{value:28}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKYF});
  this.sc.add(new THREE.Mesh(new THREE.BoxGeometry(10,10,10),this.m));this.pm=new THREE.PMREMGenerator(r)}
 async bake(P,size,tick){const mk=(n,mip)=>new THREE.WebGLCubeRenderTarget(n,{type:THREE.HalfFloatType,generateMipmaps:mip,minFilter:mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter});
  const u=this.m.uniforms;u.uSun.value.copy(P.dir);u.uCover.value=P.cover;u.uNight.value=P.night?1:0;u.uGray.value=P.gray||0;u.uDark.value=P.dark||1;u.uSteps.value=size>600?34:20;
  const go=async(rt,env)=>{u.uEnv.value=env;const cc=new THREE.CubeCamera(.1,50,rt);cc.coordinateSystem=this.r.coordinateSystem;cc.updateCoordinateSystem();cc.updateMatrixWorld(true);for(let f=0;f<6;f++){this.r.setRenderTarget(rt,f);if(f==5)rt.texture.generateMipmaps=rt._mip;else{rt._mip=rt._mip??rt.texture.generateMipmaps;rt.texture.generateMipmaps=false}this.r.render(this.sc,cc.children[f]);tick&&await tick()}this.r.setRenderTarget(null)};
  const o1=this.bg,o2=this.env,nb=mk(size,true);await go(nb,0);const e=mk(Math.min(256,size),false);await go(e,1);this.env=this.pm.fromCubemap(e.texture);this.bg=nb;e.dispose();this.old=()=>{o1?.dispose();o2?.dispose()};return this}
}

// ---------- Nachbearbeitung ----------
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COMMON=`varying vec2 vUv;uniform sampler2D tC,tD;uniform mat4 uPI,uVI,uP,uV,uPrev;uniform vec2 uR;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 vp(vec2 u){float z=texture2D(tD,u).x;vec4 p=uPI*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}`;
const AOF=COMMON+`void main(){vec3 p=vp(vUv);if(-p.z>160.){gl_FragColor=vec4(1);return;}
 vec3 dx=dFdx(p),dy=dFdy(p);vec2 e=1./uR;vec3 a=vp(vUv+vec2(e.x,0))-p,b=p-vp(vUv-vec2(e.x,0)),c=vp(vUv+vec2(0,e.y))-p,d=p-vp(vUv-vec2(0,e.y));
 vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float ph=ign(gl_FragCoord.xy)*6.283,o=0.;float R=.9+min(-p.z*.02,1.5);float rs=R*uP[1][1]*.5/-p.z;rs=min(rs,.25);
 for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),t=ph+float(i)*2.39996;vec2 u=vUv+vec2(cos(t)*uR.y/uR.x,sin(t))*r*rs;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 v=vp(u)-p;float l=length(v);o+=max(dot(v/max(l,1e-3),n)-.08-.0006*-p.z,0.)*smoothstep(R*1.4,R*.3,l);}
 gl_FragColor=vec4(clamp(1.-o/12.*2.1,0.,1.));}`;
const MBF=COMMON+`uniform sampler2D tAO;uniform float uAO,uMB,uSSR;uniform mat4 uCarI;uniform vec3 uCar;uniform int uN;uniform float gT;
${NOISE}
bool inCar(vec3 w){vec3 q=abs((uCarI*vec4(w,1.)).xyz-vec3(0,uCar.z>3.?.6:.73,0));return all(lessThan(q,uCar));}
vec3 wp(vec2 u){return(uVI*vec4(vp(u),1.)).xyz;}
void main(){vec4 c0=texture2D(tC,vUv);vec3 P=vp(vUv);vec3 W=(uVI*vec4(P,1.)).xyz;vec3 col=c0.rgb;
 if(uSSR>0.&&c0.a>1.02){float wet=clamp(c0.a-1.,0.,1.);vec2 rp=W.xz*7.;float t=gT*3.;vec3 n=normalize(vec3((vn(rp+t)-.5)*.018,1.,(vn(rp.yx-t)-.5)*.018));vec3 I=normalize(W-(uVI*vec4(0,0,0,1)).xyz),r=reflect(I,n);
  vec3 vr=(uV*vec4(r,0.)).xyz;float st=(.25+max(-P.z,0.)*.012)*(1.+ign(gl_FragCoord.xy));vec3 q=P;vec3 hit=vec3(0);float h=0.;
  for(int i=0;i<34;i++){q+=vr*st;st*=1.13;vec4 s=uP*vec4(q,1.);vec2 u=s.xy/s.w*.5+.5;if(u.x<0.||u.x>1.||u.y>1.||u.y<0.||q.z>0.)break;float z=vp(u).z;float df=z-q.z;if(df>0.&&df<st*2.2+.4){vec3 lo=q-vr*st/1.13,hi=q;for(int k=0;k<5;k++){vec3 m=(lo+hi)*.5;vec4 b=uP*vec4(m,1.);u=b.xy/b.w*.5+.5;if(vp(u).z>m.z)hi=m;else lo=m;}hit=min(texture2D(tC,u).rgb,vec3(12.));vec2 ed=min(u,1.-u);h=smoothstep(0.,.08,min(ed.x,ed.y));break;}}
  float F=.03+.97*pow(1.-max(dot(-I,n),0.),5.);col=mix(col,hit*F*1.0+col*(1.-F),h*wet*.92);}
 if(uAO>0.){vec2 e=1./uR;float a=0.,w=0.;for(int x=-2;x<=1;x++)for(int y=-2;y<=1;y++){vec2 u=vUv+(vec2(x,y)+.5)*e*2.;float k=exp(-abs(vp(u).z-P.z)*2.5/(1.+.03*-P.z))+1e-3;a+=texture2D(tAO,u).r*k;w+=k;}a/=w;col*=mix(1.,a,uAO*smoothstep(150.,60.,-P.z));}
 if(uMB>0.&&!inCar(W)){vec4 q=uPrev*vec4(W,1.);vec2 v=(vUv-(q.xy/q.w*.5+.5))*uMB;float l=length(v);v*=min(1.,.045/max(l,1e-5));if(l*uR.x>1.5){float j=ign(gl_FragCoord.xy)-.5;vec3 s=col;float w=1.;for(int i=0;i<uN;i++){vec2 u=vUv+v*((float(i)+.5+j)/float(uN)-.5);if(inCar(wp(u)))continue;s+=texture2D(tC,u).rgb;w+=1.;}col=s/w;}}
 gl_FragColor=vec4(max(col,0.),1.);}`;
const DN=`varying vec2 vUv;uniform sampler2D tC;uniform vec2 uE;uniform float uT;vec3 ok(vec3 c){return any(isnan(c))||any(isinf(c))?vec3(0.):clamp(c,0.,6e4);}void main(){vec3 s=ok(texture2D(tC,vUv).rgb)*4.;s+=ok(texture2D(tC,vUv+uE).rgb)+ok(texture2D(tC,vUv-uE).rgb)+ok(texture2D(tC,vUv+vec2(uE.x,-uE.y)).rgb)+ok(texture2D(tC,vUv+vec2(-uE.x,uE.y)).rgb);s/=8.;if(uT>0.){s=min(s,vec3(40.));float l=max(s.r,max(s.g,s.b));s*=max(l-uT,0.)/max(l,1e-4);s/=1.+max(l,0.)*.04;}gl_FragColor=vec4(s,1.);}`;
const UP=`varying vec2 vUv;uniform sampler2D tC;uniform vec2 uE;void main(){vec3 s=(texture2D(tC,vUv+vec2(uE.x,0)*2.).rgb+texture2D(tC,vUv-vec2(uE.x,0)*2.).rgb+texture2D(tC,vUv+vec2(0,uE.y)*2.).rgb+texture2D(tC,vUv-vec2(0,uE.y)*2.).rgb)+2.*(texture2D(tC,vUv+uE).rgb+texture2D(tC,vUv-uE).rgb+texture2D(tC,vUv+vec2(uE.x,-uE.y)).rgb+texture2D(tC,vUv+vec2(-uE.x,uE.y)).rgb);gl_FragColor=vec4(s/12.,1.);}`;
const FIN=`varying vec2 vUv;uniform sampler2D tC,tB;uniform float uEx,uBl,gT,uRain,uFade,uSp;uniform vec2 uR;${NOISE}
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec2 u=vUv,c=u-.5;vec2 of=vec2(0);
 if(uRain>0.){for(int k=0;k<2;k++){float sc=k==0?9.:17.;vec2 g=vec2(u.x*uR.x/uR.y,u.y)*sc;vec2 id=floor(g);float r=h21(id+float(k)*51.);if(r>.72){float ph=fract(gT*(.12+.2*r)+r*17.);vec2 o=vec2(h21(id+3.),h21(id+9.))*.5+.25;vec2 q=fract(g)-o;float s=(.10+.10*r)*(1.-ph*.6);float m=smoothstep(s,s*.35,length(q*vec2(1.,.8)));of+=-q*m*.045*uRain*(1.-ph)*smoothstep(.12,.45,length(c));}}}
 u+=of;float ca=dot(c,c)*.0022;vec3 x=vec3(texture2D(tC,u+c*ca).r,texture2D(tC,u).g,texture2D(tC,u-c*ca).b);
 // Tempogefühl: zum Rand hin nach außen gezogen und leicht aufgefächert
 if(uSp>.01){float rr=smoothstep(.10,.62,length(c*vec2(1.,.8))),am=rr*rr*uSp*.075;if(am>.0006){vec3 y=x;for(int i=1;i<6;i++){float f=float(i)/5.*am;y+=vec3(texture2D(tC,u-c*f*1.12).r,texture2D(tC,u-c*f).g,texture2D(tC,u-c*f*.88).b);}x=y/6.;}}
 if(any(isnan(x))||any(isinf(x)))x=vec3(0.);{vec3 bb=texture2D(tB,u).rgb;if(!(any(isnan(bb))||any(isinf(bb))))x+=bb*uBl;}x*=uEx;x*=mix(1.,.70,smoothstep(.18,.62,dot(c,c)*1.35));x=aces(x*1.0);
 x=mix(12.92*x,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x));
 x+=(h21(gl_FragCoord.xy+fract(gT)*91.)-.5)*.018;gl_FragColor=vec4(x*uFade,1.);}`;
export class Post{
 constructor(r){this.r=r;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s=new THREE.Scene();this.s.add(this.q);
  const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});const v=x=>({value:x});
  this.u={tC:v(null),tD:v(null),uPI:v(new THREE.Matrix4()),uVI:v(new THREE.Matrix4()),uP:v(new THREE.Matrix4()),uV:v(new THREE.Matrix4()),uPrev:v(new THREE.Matrix4()),uR:v(new THREE.Vector2()),tAO:v(null),uAO:v(.85),uMB:v(.5),uSSR:v(0),uCarI:v(new THREE.Matrix4()),uCar:v(new THREE.Vector3(1.35,1.1,2.65)),uN:v(10),gT:G.gT};
  this.ao=M(AOF,this.u);this.mb=M(MBF,this.u);this.dn=M(DN,{tC:v(null),uE:v(new THREE.Vector2()),uT:v(0)});this.up=M(UP,{tC:v(null),uE:v(new THREE.Vector2())});this.up.blending=THREE.AdditiveBlending;this.up.transparent=true;
  this.fin=M(FIN,{tC:v(null),tB:v(null),uEx:v(1),uBl:v(.06),gT:G.gT,uRain:v(0),uFade:v(1),uSp:v(0),uR:this.u.uR});this.opt={ao:true,mb:true,ssr:true,samples:4,n:10};this.pvp=new THREE.Matrix4()}
 size(w,h){for(const k of['A','AO','B'])this[k]?.dispose();this.bl?.forEach(t=>t.dispose());const H=THREE.HalfFloatType,o={type:H,depthBuffer:false};
  this.A=new THREE.WebGLRenderTarget(w,h,{type:H,samples:this.opt.samples});this.A.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
  this.AO=new THREE.WebGLRenderTarget(w>>1,h>>1,{depthBuffer:false});this.B=new THREE.WebGLRenderTarget(w,h,o);this.bl=[];for(let i=1;i<=6;i++)this.bl.push(new THREE.WebGLRenderTarget(Math.max(2,w>>i),Math.max(2,h>>i),o));this.w=w;this.h=h;this.u.uR.value.set(w,h)}
 pass(m,t,clear=true){this.q.material=m;this.r.setRenderTarget(t);const a=this.r.autoClear;this.r.autoClear=clear;this.r.render(this.s,this.cam);this.r.autoClear=a}
 render(scene,cam,carI,dt,out=null){const r=this.r,u=this.u,o=this.opt;r.setRenderTarget(this.A);r.render(scene,cam);
  u.tC.value=this.A.texture;u.tD.value=this.A.depthTexture;u.uPI.value.copy(cam.projectionMatrixInverse);u.uVI.value.copy(cam.matrixWorld);u.uP.value.copy(cam.projectionMatrix);u.uV.value.copy(cam.matrixWorldInverse);u.uPrev.value.copy(this.pvp);u.uCarI.value.copy(carI);
  u.uAO.value=o.ao?.85:0;u.uMB.value=o.mb&&dt>0?Math.min(1.2,.011/dt)*.9:0;u.uN.value=o.n;u.uSSR.value=o.ssr?1:0;
  if(o.ao)this.pass(this.ao,this.AO);u.tAO.value=this.AO.texture;const lite=!o.ao&&!o.mb&&!o.ssr,N=lite?4:6,fin=lite?this.A:this.B;if(!lite)this.pass(this.mb,this.B);this.pvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  let src=fin;for(let i=0;i<N;i++){const t=this.bl[i];this.dn.uniforms.tC.value=src.texture;this.dn.uniforms.uE.value.set(1/src.width,1/src.height);this.dn.uniforms.uT.value=i?0:this.bloomT??1.6;this.pass(this.dn,t);src=t}
  for(let i=N-1;i>0;i--){this.up.uniforms.tC.value=this.bl[i].texture;this.up.uniforms.uE.value.set(.7/this.bl[i].width,.7/this.bl[i].height);this.pass(this.up,this.bl[i-1],false)}
  this.fin.uniforms.tC.value=fin.texture;this.fin.uniforms.tB.value=this.bl[0].texture;this.pass(this.fin,out);r.setRenderTarget(null)}
}
export const PRESETS={
 daemm:{name:'Abendrot',el:5.5,az:318,sun:[1,.47,.22],si:9,fog:[.44,.33,.36],glow:[3.0,1.15,.42],fd:.00034,cover:.50,ex:2.25,wet:0},
 gold:{name:'Morgen',el:17,az:62,sun:[1,.70,.43],si:10.5,fog:[.52,.47,.46],glow:[2.4,1.35,.65],fd:.00030,cover:.44,ex:1.4,wet:0},
 tag:{name:'Mittag',el:46,az:120,sun:[1,.93,.84],si:9,fog:[.50,.64,.84],glow:[.5,.45,.35],fd:.00020,cover:.50,ex:.80,wet:0},
 regen:{name:'Regen',el:38,az:120,sun:[.8,.9,1],si:.55,fog:[.33,.365,.405],glow:[0,0,0],fd:.0013,cover:1.05,gray:1,ex:1.6,wet:1,dark:.9},
 nacht:{name:'Nacht',el:30,az:325,sun:[.55,.72,1],si:1.9,fog:[.026,.038,.066],glow:[.03,.04,.06],fd:.00030,cover:.40,night:1,ex:2.2,wet:0}};
for(const p of Object.values(PRESETS)){const e=p.el*Math.PI/180,a=p.az*Math.PI/180;p.dir=new THREE.Vector3(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*-Math.cos(a))}
