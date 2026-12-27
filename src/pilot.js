// Autopilot und Verkehr. Läuft ohne Grafik, damit es sich in langen Testfahrten prüfen lässt.
import {ROAD,clamp} from './track.js';
const G0=9.81,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const RIGHT=1.85,LEFT=-1.85;
// Fahrweise: Querbeschleunigung, Beschleunigen, Bremsen, Folgeabstand (s), Spurwechsel (s), ab welchem Mehrtempo überholt wird
export const STYLE=[{name:'Entspannt',ay:2.7,ax:1.9,bx:2.0,gap:1.9,lc:4.4,dv:3.5,k:.010},{name:'Normal',ay:4.0,ax:3.1,bx:2.9,gap:1.5,lc:3.3,dv:1.8,k:.0145},{name:'Sportlich',ay:7.2,ax:20,bx:5.6,gap:1.1,lc:2.8,dv:1,k:.016}];
const quint=(d0,v0,d1,T)=>{const D=d1-d0;const a3=(10*D-6*v0*T)/T**3,a4=(-15*D+8*v0*T)/T**4,a5=(6*D-3*v0*T)/T**5;return t=>t>=T?[d1,0]:[d0+v0*t+a3*t**3+a4*t**4+a5*t**5,v0+3*a3*t*t+4*a4*t**3+5*a5*t**4]};
export class Pilot{
 constructor(W,P,cars){this.W=W;this.P=P;this.cars=cars;this.f={};this.reset()}
 reset(){this.st='frei';this.t=0;this.bl=0;this.d=RIGHT;this.dv=0;this.to=RIGHT;this.path=null;this.pt=0;this.a=0;this.lead=null;this.why='';this.plan=null;this.cool=0;this.left=LEFT;this.no='';this.prep=false;this.rs='';this.rt=this.sk=0;this.rv=0}
 go(st){this.st=st;this.t=0}
 lane(d,T){if(this.to===d)return;this.to=d;this.path=quint(this.d,this.dv,d,T);this.pt=0}
 scan(){const L=[],O=[],s=this.P.c.s;for(const o of this.cars)if(o.on&&!(o.wr&&Math.abs(o.dd)>4.7)){const g=(o.s-s)*2;(o.wr?o.dd>-.6:o.dir>0)?L.push({g,v:o.wr?Math.max(0,o.vs):o.v,o}):O.push({g,v:o.wr?0:o.v,o})}L.sort((a,b)=>a.g-b.g);O.sort((a,b)=>a.g-b.g);this.L=L;this.O=O}
 // höchstes Tempo an einer Stelle voraus (m)
 kAt(x){const R=this.W.R;return Math.abs(R.k[Math.min(R.k.length-2,Math.max(0,Math.round(this.P.c.s+x/2)))])}
 vCurve(x,S){return Math.sqrt(S.ay*(this.ayf||1)*this.g/Math.max(this.kAt(x),2e-5))}
 cap(v){const P=this.P;return Math.min(P.C.mu*P.mu*(P.C.split>.1?.9:.62)*G0,P.P0*.8/P.m/Math.max(v,6))-P.C.cda*.6*v*v/P.m}
 // simuliert das Überholen einer Gruppe: Zeit, Weg, und ob Gegenverkehr und Kurven es erlauben
 pass(j,cr,S,left){const P=this.P,L=this.F;let e=j,vl=L[j].v;while(L[e+1]&&L[e+1].g-L[e].g<20+L[e].v*.95){e++;vl=Math.max(vl,L[e].v)}const vmax=Math.min(cr*1.1+1,P.vmax/3.6),ax=Math.min(S.ax*1.45,20);let v=Math.max(P.u,1),x=0,t=0,k=0;const end=L[e].g+10+vl*.42;const wait=left?0:.5;
  for(;t<22;){const c=this.vCurve(x,S);const a=v>c?-S.bx:v<vmax&&t>=wait?Math.min(ax,Math.max(0,this.cap(v))):0;v=Math.min(Math.max(v+a*.2,1),vmax);x+=v*.2;t+=.2;k=Math.max(k,this.kAt(x));if(x-vl*t>end)break}
  const lc=S.lc*.75,T=t+lc,X=x+v*lc;let ok=t<(left?21:16)&&k<S.k*(left?1.6:1),room=1e9,no=t>=(left?21:16)?'lang':ok?'':'kurve';for(const o of this.O){if(o.g<-4)continue;const m=o.g-o.v*T-X;room=Math.min(room,m)}if(room<12+v*.55+(left?0:Math.max(0,1-P.mu)*230))ok=false;if(!left&&X+27*T>1050&&!this.O.length){const q=X+27*T<1500;if(!q)no='sicht';ok=ok&&q}if(!ok&&!no)no='gegen';return{no,ok,T,X,room,e,v,t}}
 think(dt,cr,S){const P=this.P,v=Math.max(P.u,0);this.t+=dt;this.cool-=dt;this.scan();const F=this.F=this.L.filter(q=>q.g>1.5),A=F[0];this.lead=A||null;const near=A&&A.g<14+v*S.gap*1.7+Math.max(0,v-A.v)*6.5,slow=near&&Math.min(cr,this.vCurve(40,S))>A.v+S.dv;const st=this.st;
  if(st=='frei'||st=='folgt'){this.bl=0;this.lane(RIGHT,S.lc);this.prep=false;if(slow){if(st=='frei')this.go('folgt');if(this.cool<0&&(v>6||A.v<4)){const w=A.o.wr?A.o.dd:null;this.left=w==null?LEFT:clamp(Math.min(LEFT,w-2.35),-3.1,LEFT);this.plan=this.pass(0,cr,S,false);this.no=this.plan.no;if(this.plan.ok)this.go('blinkt');else if(this.no=='gegen'){const O=this.O;this.O=O.filter(q=>q.g>(v+q.v)*3.2);this.prep=O.length>this.O.length&&this.pass(0,cr,S,false).ok;this.O=O}}else if(this.cool>=0)this.no=''}else if(st=='folgt'&&!near)this.go('frei')}
  else if(st=='blinkt'){this.bl=-1;if(!slow)this.go('folgt');else{this.plan=this.pass(0,cr,S,false);if(!this.plan.ok)this.go('folgt');else if(this.t>(S.lc>4?1.3:.9)){this.go('überholt');this.lane(this.left,S.lc)}}}
  else if(st=='überholt'){this.bl=this.t<S.lc*.8?-1:0;const on=this.O.find(q=>q.g>-3),ttc=on?on.g/(v+on.v):99;const B=F.find(q=>q.g>=0);
   const more=B&&B.g<26+v*.9&&this.pass(F.indexOf(B),cr,S,true);this.plan=more||this.plan;const eng=more&&!more.ok||ttc<6,side=this.L.filter(q=>q.g>-(eng?8.5:7+q.v*.30)&&q.g<9),mid=this.L.some(q=>q.g>-15&&q.g<=6.5);this.block=B&&more&&!more.ok&&B.g>4?B:B&&B.g<40&&!more?B:null;this.push=side.length||more&&more.room<v*.8;
   const free=!side.length&&!(B&&B.g<(eng?6.5+Math.max(0,v-B.v)*1.5+v*.18:8+v*.55));
   if(!side.length&&free&&!(more&&more.ok&&cr>B.v+S.dv))this.go('schert ein');
   else if(!mid&&B&&!free&&more&&more.room<-4-v*.3)this.go('bricht ab');
   else if(!mid&&B&&!free&&cr<B.v+1)this.go('bricht ab')}
  else if(st=='schert ein'){this.bl=1;this.lane(RIGHT,S.lc);if(this.pt>S.lc*.8&&Math.abs(P.c.d-RIGHT)<.5){this.cool=.4;this.go('frei')}}
  else if(st=='bricht ab'){this.bl=1;const s=this.L.some(q=>q.g>-9&&q.g<7+Math.max(0,v-q.v)*1.5);if(!s)this.lane(RIGHT,S.lc*.75);if(this.to===RIGHT&&Math.abs(P.c.d-RIGHT)<.5){this.cool=2.5;this.go('folgt')}}
  if(this.path){this.pt+=dt;[this.d,this.dv]=this.path(this.pt)}}
 // Lenken: Vorsteuerung aus der Krümmung, dazu Richtungs- und Spurfehler
 steer(dt,I){const P=this.P,R=this.W.R,v=Math.max(P.u,.5),n=R.k.length-3,f=this.f,K=this.kf||R.k;this.W.at(P.x+Math.sin(P.yaw)*P.a,P.z-Math.cos(P.yaw)*P.a,P.c.i,f);const i=Math.min(n,Math.max(0,f.s+v*.045)),a=i|0,k=K[a]+(K[a+1]-K[a])*(i-a);const cut=this.kf?0:(clamp(k*32,-.22,.28)+(this.O?.some(q=>q.g>-4&&q.g<v*2.4+20)?.24:0))*(Math.abs(this.d-RIGHT)<.4?1:0);this.cut=(this.cut||0)+(cut-(this.cut||0))*Math.min(1,dt*1.3);const er=f.d-(this.d+this.cut),psi=wrap(Math.atan2(f.tx,-f.tz)-P.yaw),ay=v*v*k;I.delta=clamp(psi+Math.atan(this.dv/Math.max(v,5))-Math.atan(1.35*er/(v*.22+5))+ay/(P.mu*P.C.mu*G0)*.085-(P.r-v*k)*.055,-.6,.6);if(P.u>8){const fa=Math.atan2(P.v+P.a*P.r,P.u);I.delta=clamp(I.delta,fa-.19,fa+.19)}if(P.u<.3)I.delta=clamp(I.delta,-.3,.3);I.analog=true}
 // Tempo: Kurven vorausschauend, Abstand nach dem Vordermann, dann über das Motormodell in Gas und Bremse übersetzt
 speed(dt,I,cr,S,steers){const P=this.P,v=Math.max(P.u,0);let t=Math.min(cr,P.vmax/3.6);this.why='';const over=this.st=='überholt';if(over)t=Math.min(t*(this.push?1.2:1.1)+1,P.vmax/3.6);const H=v*v/(2*S.bx)+v*1.2+20;if(over&&this.block)t=Math.min(t,Math.sqrt(this.block.v**2+2*S.bx*.9*Math.max(0,this.block.g-13-v*.2))+1.5);let vt=t;for(let x=0;x<H;x+=4){const c=this.vCurve(x,S),q=Math.sqrt(c*c+2*S.bx*.82*Math.max(0,x-v*.12));if(q<vt){vt=q;this.why='kurve'}}
  this.vt=vt;let a=clamp((vt-v)*(vt<v?1.6:1.1),-S.bx*1.25,Math.min(S.ax*(over?1.7:1),30));if(vt>=v&&S.ax<10)a=Math.min(a,S.ax*(over?1.7:1)*(1-(v/Math.max(vt,1))**(over?8:4))+.15);if(Math.abs(P.c.d)>4.6&&v>13)a=Math.min(a,-3);
  // Vordermann (nur in der eigenen Spur)
  const lat=steers?(this.st=='überholt'&&this.to<0?Math.min(P.c.d,this.d+.5):P.c.d):P.c.d,pull=this.st=='blinkt'||this.st=='überholt'||this.prep;for(const q of this.L){if(q.g<2||Math.abs(q.o.dd-lat)>2.35&&!((this.to===RIGHT||this.st=='bricht ab')&&this.st!='frei'&&this.st!='folgt'&&q.g>4))continue;const gp=Math.max(q.g-4.9,.3),dv=v-q.v,ss=2.5+v*S.gap*(pull?.4:1);let i=clamp(.11*(gp-ss)-.62*dv,-S.bx,Math.min(S.ax,4));if(dv>0){const rq=dv*dv/(2*Math.max(gp-2.5-v*.12,.4));if(rq>S.bx*.75)i=Math.min(i,-rq*1.12)}if(i<a){a=Math.max(i,-P.C.mu*P.mu*G0*.92);this.why='auto'}break}
  if(this.st=='bricht ab'){const q=this.L.find(q=>q.g>-7&&q.g<=8);if(q){a=Math.min(a,clamp((q.v-3.5-v)*1.2,-6,1));this.why='auto'}}
  const on=this.O?.find(q=>q.g>1&&Math.abs(q.o.dd-P.c.d)<1.9);if(on){const tt=on.g/(v+on.v);if(tt<2.4&&!(this.st=='überholt'&&this.L.some(q=>q.g>-6&&q.g<4&&v>q.v+3))&&!(this.st=='schert ein'&&this.L.some(q=>q.g>-32&&q.g<3))){a=Math.min(a,-7);this.why='gegen'}}
  if(cr<.5||v<.2&&vt<.5)a=-3;this.pedal(dt,I,a,S,v,vt)}
 pedal(dt,I,a,S,v,vt){const P=this.P;const j=(a<this.a?(a<-4?40:7):S.ax>10?30:4.5)*dt;this.a+=clamp(a-this.a,-j,j);
  // Kraft → Pedale
  const C=P.C,F=P.m*(this.a+P.gf*G0+.012*G0)+.6*C.cda*v*v,gr=P.gear>0?P.gearF():1,Fm=Math.max(500,P.torque(Math.max(P.rpm,C.idle))*gr*.9/P.R);if(F>=0||this.a>-.25){I.thr=clamp(F/Fm,0,1);I.brk=0}else{I.thr=0;const eb=C.nm*.26*clamp((P.rpm-C.idle)/C.rpm,0,1)*gr/P.R;I.brk=clamp((-F-eb)/(P.m*C.brk*25.1),0,1);if(I.brk<.012)I.brk=0}if(v<.4&&vt<.6){I.thr=0;I.brk=.4}}
 // Zurück auf die Straße: anfahren, bei Bedarf rangieren
 rescue(dt,I){const P=this.P,p=this.W.pos(P.c.s+7,RIGHT,this.rp||(this.rp={})),al=wrap(Math.atan2(p.x-P.x,-(p.z-P.z))-P.yaw);if(Math.abs(al)<1.3)this.rd=0;else if(!this.rd)this.rd=Math.sign(al)||1;const sg=this.rd||Math.sign(al)||1;this.fw=(this.fw||0)-dt;this.rt+=dt;this.sk=Math.abs(P.u)<.7?this.sk+dt:0;if(this.rv>0){this.rv-=dt;I.delta=-sg*.6;I.thr=0;I.brk=P.u>-4.2?.5:0;if(this.rv<=0){this.sk=0;this.fw=2.6}}else{I.delta=clamp(this.rd?sg*.62:al*1.1,-.62,.62);const vt=Math.abs(al)>.8?4.5:8.5;I.thr=clamp((vt-P.u)*.22+.10,0,.7);I.brk=P.u>vt+2?.4:0;if(this.sk>1.3||Math.abs(al)>1.9&&P.u<3&&this.fw<=0){this.rv=2.4;this.sk=0}}I.analog=true;this.st='rettet';this.bl=0;this.d=clamp(P.c.d,-3,3);this.dv=0;this.to=NaN;this.path=null}
 run(dt,I,o){{const P=this.P,psi=Math.abs(wrap(Math.atan2(P.c.tx,-P.c.tz)-P.yaw)),bad=Math.abs(P.c.d)>5.4||psi>1.15;if(o.steer&&o.gas&&(this.st=='rettet'?Math.abs(P.c.d)>3.5||psi>.45:bad&&Math.abs(P.v)<3&&P.u<14)){this.scan();return this.rescue(dt,I)}if(this.st=='rettet'){this.st='frei';this.rt=0}}
  const S0=STYLE[o.style],m=this.P.mu*Math.min(1.12,this.P.C.mu),S={...S0,bx:S0.bx*(.45+.55*Math.min(1,this.P.mu)),ay:Math.min(S0.ay,this.P.C.mu*G0*.62),lc:S0.lc};this.g=this.P.mu;const cr=o.gas?o.cruise/3.6:Math.max(this.P.u+3,10);this.ayf=o.style==2&&this.st!='frei'&&this.st!='folgt'?.68:1;this.think(dt,cr,S);if(!o.steer){this.d=clamp(this.P.c.d,-3,3);this.dv=0;this.to=NaN;this.path=null;if(this.st!='folgt')this.st='frei';this.bl=0}if(o.steer)this.steer(dt,I);if(o.gas)this.speed(dt,I,cr,S,o.steer)}
}
// ---------- Verkehr ----------
export class Flow{
 constructor(P,cars){this.P=P;this.cars=cars;this.t=0}
 step(dt,n,first){const P=this.P,s=P.c.s,v=Math.max(P.u,0),cs=this.cars;const obs=cs.filter(c=>c.on);obs.push({s,dd:P.c.d,vs:P.u,me:1});let same=0,opp=0;for(const c of obs)if(!c.me)c.dir>0?same++:opp++;this.t-=dt;
  cs.forEach((c,i)=>{const far=(c.s-s)*2;if(c.on&&(i>=n||far>1500+v*4||far<(c.dir>0?-320:-160)))c.on=false;if(!c.on&&i<n&&(first||this.t<0)){let far0=-1e9;for(const o of cs)if(o.on&&o.dir<0)far0=Math.max(far0,(o.s-s)*2);const dir=first?(i%2?-1:1):opp<n/2&&far0<980+v*2.2-(this.gap??600)?-1:same<n/2?1:0;if(!dir)return;let q;if(first)q=dir<0?260+i*170+Math.random()*120:110+i*110+Math.random()*60;else if(dir<0)q=980+v*2.2+Math.random()*320;else q=v>22?420+v*3.4+Math.random()*320:-170-Math.random()*110;const x=s+q/2;if(x>40&&!cs.some(o=>o.on&&o.dir==dir&&Math.abs(o.s-x)<(dir>0?60:16))){c.spawn(x,dir,(c.truck?19.5:22)+Math.random()*(c.truck?2:4.5));if(dir>0)same++;else{opp++;this.gap=Math.random()<.4?45+Math.random()*40:480+Math.random()*750}this.t=.35}}if(c.on&&dt)c.step(dt,obs)})}
}
