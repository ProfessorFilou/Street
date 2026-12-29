// Rennen: Ideallinie, Renn-KI mit derselben Physik wie das eigene Auto, Ablauf und Wertung. Läuft ohne Grafik.
import {clamp} from './track.js';import {Player,clash} from './car.js';import {Pilot} from './pilot.js';
const G0=9.81,LIM=2.55;
// Linie mit der kleinsten Krümmung zwischen den Fahrbahnrändern, grob nach fein gerechnet
export class Line{
 constructor(R,a,b){R.ensureN(b+600);this.a=a;const N=this.N=b-a;let d=null,hp=0;for(const q of[16,8,4,2,1]){const n=Math.floor(N/q)+1,h=q*2,k=new Float64Array(n),D=new Float64Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<q;j++)s+=R.k[Math.min(R.k.length-1,a+i*q+j-(q>>1))]||0;k[i]=s/q;if(d){const x=i/2,m=Math.min(d.length-2,x|0);D[i]=d[m]+(d[m+1]-d[m])*Math.min(1,x-m)}}
   const e=i=>i<1||i>n-2?0:k[i]+(D[i-1]-2*D[i]+D[i+1])/(h*h);for(let it=q>4?700:q>1?160:50;it--;)for(let i=2;i<n-2;i++)D[i]=clamp(D[i]-(e(i-1)-2*e(i)+e(i+1))*h*h/6-D[i]*2e-5,-LIM,LIM);d=D}
  const n=this.d=new Float32Array(R.k.length),k=this.k=new Float32Array(R.k.length);for(let i=0;i<n.length;i++){const j=clamp(i-a,0,d.length-1);n[i]=d[j]}for(let i=2;i<n.length-2;i++)k[i]=(R.k[i-1]+2*R.k[i]+R.k[i+1])/4+(n[i-2]-2*n[i]+n[i+2])/16;this.R=R}
 at(A,s){const i=clamp(s,0,A.length-2),a=i|0;return A[a]+(A[a+1]-A[a])*(i-a)}
}
export class Racer extends Pilot{
 constructor(W,P,line,all,skill=.9){super(W,P,[]);this.line=line;this.all=all;this.skill=skill;this.kf=line.k;this.off=0;this.ov=0;this.tg=null;this.n=Math.random()*99;this.L=this.O=[]}
 // Grenztempo überall, rückwärts gerechnet: Bremsen und Kurvenkraft teilen sich den Grip
 profile(){const P=this.P,L=this.line,n=L.k.length,V=this.V=new Float32Array(n),C=P.C,mu=C.mu*P.mu*.90;this.Vm=P.mu;this.Vs=P.tune;const top=P.vmax/3.6;V[n-1]=top;for(let i=n-2;i>=0;i--){const k=Math.abs(L.k[i]),q=k-mu*.48*C.cl/P.m;let v=q<1e-4?top:Math.min(top,Math.sqrt(mu*G0/q));{const Y=this.R?.y||P.W.R.y,j=Math.min(Y.length-5,Math.max(4,i)),h=(2*Y[j]-Y[j-4]-Y[j+4])/64;if(h>.002)v=1/Math.sqrt(1/(v*v)+h/11)}const w=V[i+1],lim=mu*G0+.48*C.cl*w*w/P.m,use=Math.min(1,w*w*k/lim),br=.86*(this.late||1)*lim*Math.sqrt(Math.max(0,1-use*use))+.6*C.cda*w*w/P.m;V[i]=Math.min(v,Math.sqrt(w*w+4*br))}}
 run(dt,I,o={}){const P=this.P,Ln=this.line,s=P.c.s,v=Math.max(P.u,0),R=this.W.R;const psi=Math.abs(Math.atan2(Math.sin(Math.atan2(P.c.tx,-P.c.tz)-P.yaw),Math.cos(Math.atan2(P.c.tx,-P.c.tz)-P.yaw)));
  if(this.st=='rettet'?Math.abs(P.c.d)>3.6||psi>.45:(Math.abs(P.c.d)>5.6&&v<16||psi>1.15)&&Math.abs(P.v)<4)return this.rescue(dt,I);if(this.st=='rettet'){this.st='rennt';this.rt=0;this.off=P.c.d-Ln.at(Ln.d,s);this.ov=0}
  this.st='rennt';const base=Ln.at(Ln.d,s),near=[];for(const q of this.all)if(q!==P){const g=(q.c.s-s)*2;if(g>-14&&g<90)near.push({g,d:q.c.d,v:q.u})}
  // Ausweichen und Überholen: Spur mit den geringsten Kosten
  let bc=1e9,bt=base;const cur=P.c.d,ahead=Ln.at(Ln.d,s+v*.6);for(let c=-2.75;c<2.76;c+=.5){let w=Math.abs(c-ahead)*(near.some(q=>q.g>0&&q.g<26)?.28:.55)+Math.abs(c-(this.tg??cur))*.35;for(const q of near){const l=Math.abs(c-q.d),cl=v-q.v;if(Math.abs(q.g)<5.6){if(l<2.2)w+=26*(2.2-l);if((q.d-cur)*(c-q.d)>0)w+=50}else if(q.g>0&&q.g<Math.max(cl,1)*2.6+12&&l<2.15)w+=(2.15-l)*(cl>-1?5:1.5);else if(q.g<0&&q.g>-11&&cl<1&&l<2)w+=1.2*(2-l)}if(w<bc){bc=w;bt=c}}
  const free=bc<.5+Math.abs(ahead-(this.tg??cur))*.4&&!near.some(q=>q.g>-9&&q.g<30);this.tg=free?null:bt;const to=free?0:bt-base;this.ov+=(clamp((to-this.off)*1.7,-2.6,2.6)-this.ov)*Math.min(1,dt*5);this.off+=this.ov*dt;
  const L=LIM+.25;this.d=clamp(base+this.off,-L,L);this.dv=(Ln.at(Ln.d,s+1)-Ln.at(Ln.d,s-1))/4*v+this.ov;this.steer(dt,I);
  // Tempo aus der Linie, Bremspunkt vorausschauend
  const sk=this.skill*(1+.012*Math.sin(s*.013+this.n))*(o.slow||1);if(!this.V||Math.abs(this.Vm-P.mu)>.01||this.Vs!==P.tune)this.profile();const wear=1-.2*Math.max(...P.dm.ty),V=x=>Math.min(o.max||999,Ln.at(this.V,x)*sk*wear*(1-.04*Math.min(3,Math.abs(this.off)))),mu=P.C.mu*P.mu*this.skill,br=mu*G0*.85*(this.late||1),vt=V(s+v*.05),sl=(V(s+v*.05+3)-vt)/6*v;
  let a=vt>v+.3?Math.min(30,(vt-v)*7+Math.max(sl,-6)):Math.max(-br*1.2,(vt-v)*3+Math.max(-br,Math.min(sl,3)));const ay=v*v*Math.abs(Ln.at(Ln.k,s)),lim=mu*G0+.6*P.C.cl*v*v/P.m;if(a>0)a=Math.min(a,Math.max(.6,mu*G0*(.55+.45*P.C.split)*Math.sqrt(Math.max(0,1-(ay/lim)**2))));if(Math.abs(P.v)>.11*v&&v>8&&a>0)a=0;for(const q of near)if(q.g>0&&Math.abs(q.d-cur)<1.95){const gp=Math.max(.2,q.g-4.9),cl=v-q.v;a=Math.min(a,cl>0?-cl*cl/(2*Math.max(.4,gp-1))*1.1+(gp>cl*1.4+3?30:0):(gp-1.2-v*.05)*2)}
  if(Math.abs(cur)>4.1&&v>12)a=Math.min(a,1.5);this.pedal(dt,I,a,{ax:20,bx:br},v,vt)}
}
export const LEVEL=[{name:'Leicht',sk:.79,band:.08,pw:.86},{name:'Mittel',sk:.875,band:.04,pw:.95},{name:'Schwer',sk:.95,band:0,pw:1}];
export const NAMES=['Mika','Jule','Toni','Lena','Kaan','Nele','Emil'];
export class Race{
 // o: {start, km, n, lv, kinds:[...], geo:k=>räder, mu, tune, hurt}
 constructor(W,P,o){this.W=W;this.P=P;this.o=o;this.phase='grid';this.t=-4.2;this.s0=o.start;this.s1=o.start+Math.round(o.km*500);this.line=new Line(W.R,o.start-120,this.s1+500);this.all=[P];this.rv=[];const L=LEVEL[o.lv];
  for(let i=0;i<o.n;i++){const q=new Player(W,o.geo(o.kinds[i]));q.setCar(o.kinds[i],o.geo(o.kinds[i]),o.cfgs?.[i]||o.cfg);if(o.fix)q.setTune(q.tune*(o.pw||1));else {const M=P.C,C=q.C,w=.55;C.vmax=Math.max(C.vmax,M.vmax*.98);C.mu+=(M.mu-C.mu)*w;C.brk+=(M.brk-C.brk)*w;C.cda+=(M.cda*(C.m/M.m)-C.cda)*w;C.cl+=(M.cl-C.cl)*w;const T=(P.tune||1)*M.ps/M.m*C.m/C.ps;q.setTune(T*(o.pw||L.pw))}q.mu=o.mu;q.hurt=o.hurt;q.mode='komfort';this.all.push(q);this.rv.push({P:q,name:o.names?.[i]||NAMES[i],ai:new Racer(W,q,this.line,this.all,(o.sk||L.sk)*(1+(o.n>1?(i/(o.n-1)-.5):0)*.05)),I:{},fin:0,idx:i})}
  if(o.late)for(const r of this.rv)r.ai.late=o.late;this.me={P,name:'Du',me:true,fin:0};this.auto=new Racer(W,P,this.line,this.all,.955);this.grid();this.rank()}
 grid(){const n=this.rv.length;const put=(P,i)=>{P.reset(this.s0-4-i*4.5,i%2?1.75:-1.75);P.qi=0;P.step(1/120,{steer:0,thr:0,brk:1,hold:1})};const pl=this.o.platz??n;this.rv.forEach((r,i)=>put(r.P,i<pl?i:i+1));const k=[this.P.mode,this.P.auto,this.P.assist];put(this.P,pl);[this.P.mode,this.P.auto,this.P.assist]=k}
 rank(){const A=[this.me,...this.rv];for(const a of A)a.s=a.P.c.s;A.sort((a,b)=>a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.s-a.s);this.order=A;this.pos=A.indexOf(this.me)+1;return A}
 // Zeitabstand zum Auto davor und dahinter
 gap(k){const i=this.pos-1+k,o=this.order[i];return o?{n:o.name,t:Math.abs(o.s-this.me.s)*2/Math.max(8,(k<0?this.P.u:o.P.u))}:null}
 step(dt){if(this.o.live)this.t=Math.max(-9,this.o.uhr());else this.t+=dt;for(const a of this.all){let f=0;for(const b of this.all){const g=(b.c.s-a.c.s)*2;if(g>3&&g<45&&Math.abs(a.c.d-b.c.d)<1.5)f=Math.max(f,.38*(1-(g-3)/42)*clamp(b.u/30,0,1))}a.draft=(a.draft||0)+(f-(a.draft||0))*Math.min(1,dt*3)}if(this.phase=='grid'&&this.t>=0){this.phase='run';this.go=true}
  const B=LEVEL[this.o.lv].band;for(const r of this.rv){if(this.o.live)continue;const I=r.I;I.steer=I.thr=I.brk=0;I.hold=false;I.rev=0;if(this.phase=='grid'){I.hold=true;I.rev=Math.max(0,.35+.35*Math.sin(this.t*7+r.idx*2));I.delta=0}else{if(this.t<.12+r.idx*.045){I.hold=true}const lead=(r.P.c.s-this.P.c.s)*2;r.ai.run(dt,I,{slow:r.fin?.55:1-clamp((lead-60)/500,-.4,1)*B,max:r.fin?24:999});if(r.ai.rt>9){r.P.reset(r.P.c.i,0);r.P.roll0(5);r.ai.reset()}}for(let q=0;q<2;q++)r.P.step(dt/2,I);if(!r.fin&&r.P.c.s>=this.s1)r.fin=this.t}
  for(let i=1;i<this.all.length;i++)for(let j=0;j<i;j++){const A=this.all[i],B=this.all[j];if(this.o.live&&(A!==this.P&&B!==this.P||Math.abs(A.y-B.y)>1.15))continue;clash(A,B)}if(this.phase=='run'&&!this.me.fin&&this.P.c.s>=this.s1){this.me.fin=this.t;this.phase='done';this.over=true}this.rank()}
 result(){const A=this.order,me=this.me.fin||this.t;return A.map((a,i)=>({pos:i+1,name:a.name,me:!!a.me,t:a.fin||me+Math.max(.1,(this.s1-a.s)*2/Math.max(20,a.P.u)),est:!a.fin}))}
}
