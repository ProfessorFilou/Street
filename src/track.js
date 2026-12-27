// Endlose Straße: der Kurswinkel bleibt unter 72°, darum läuft sie nie in sich selbst und z fällt immer
export const ROAD=3.9,STEP=2;
let S0=1;export const setSeed=s=>{S0=(s*7919)|0};
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(S0,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;h=Math.imul(h,2246822519);return((h^h>>>15)>>>0)/4294967296};
export {hash};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);const p=hash(i,j),q=hash(i+1,j),r=hash(i,j+1),s=hash(i+1,j+1);return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*noise(x,y);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+31.7}return s/t};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const W=150;
export class Road{
 constructor(seed,curvy=1,map=0){this.map=map;setSeed(seed);this.cv=curvy;this.x=[];this.z=[];this.y=[];this.tx=[];this.tz=[];this.k=[];this.xs=[];this.ys=[];this.sx=[0];this.sy=[0];this.px=0;this.pz=1400;this.rc=[new Map(),new Map()];this.ensureN(1200)}
 head(s){if(this.cv<.2)s/=2.9;const q=(noise(s/520,3.5)*2-1)*1.75+(noise(s/210,9.5)*2-1)*.62*this.cv+(noise(s/1500,5.5)*2-1)*.5;return 1.24*Math.tanh(q*(.75+.35*this.cv))}
 elev(s){if(this.map==1)return 11+17*noise(s/900+.2,71.5)+5*noise(s/310,33.5);if(this.map==2)return 30+30*noise(s/1400,71.5)+8*noise(s/420,33.5);if(this.map==3)return 12+5*noise(s/900,71.5);return 7.5+92*ss(700,3200,s)*ss(.26,.80,noise(s/5200+.35,71.5))+9*noise(s/430,33.5)}
 ensureN(n){while(this.x.length<n+W*2){const i=this.x.length,s=i*STEP,h=this.head(s),h2=this.head(s+STEP);const tx=Math.sin(h),tz=-Math.cos(h);this.px+=Math.sin((h+h2)/2)*STEP;this.pz-=Math.cos((h+h2)/2)*STEP;const y=this.elev(s);this.x.push(this.px);this.z.push(this.pz);this.y.push(y);this.tx.push(Math.sin(h2));this.tz.push(-Math.cos(h2));this.k.push((this.head(s+2*STEP)-h)/(2*STEP));this.sx.push(this.sx[i]+this.px);this.sy.push(this.sy[i]+y)}
  while(this.xs.length<this.x.length-W){const i=this.xs.length,a=Math.max(0,i-W),b=i+W;this.xs.push((this.sx[b]-this.sx[a])/(b-a));this.ys.push((this.sy[b]-this.sy[a])/(b-a))}}
 ensureZ(z){while(this.z[this.xs.length-1]>z)this.ensureN(this.x.length+400)}
 bank(i){return clamp(this.k[i]*2.2,-.05,.05)}
 idx(z){let a=0,b=this.xs.length-2;if(z>=this.z[0])return 0;if(z<=this.z[b])return b;while(b-a>1){const m=(a+b)>>1;if(this.z[m]>=z)a=m;else b=m}return a}
 // nächster Straßenpunkt, liefert Index und seitlichen Abstand
 proj(x,z,i){const n=this.xs.length-2;let f=i;for(let k=0;k<7;k++){const j=clamp(Math.round(f),0,n),e=((x-this.x[j])*this.tx[j]+(z-this.z[j])*this.tz[j])/STEP/(1+clamp(Math.abs(x-this.x[j])*.004,0,.6));f=clamp(j+e,0,n);if(Math.abs(e)<=.52)break}const j=Math.round(f);this._i=j;const a=x-this.x[j],b=z-this.z[j],t=a*this.tx[j]+b*this.tz[j];this._t=t;this._d=-a*this.tz[j]+b*this.tx[j]-.5*this.k[j]*t*t;return j}
 raw(x,z,j){const u0=this.z[j]-z,l=clamp(u0/Math.max(.05,this.z[j]-this.z[j+1]),0,1),X=this.xs[j]+(this.xs[j+1]-this.xs[j])*l,Y=this.ys[j]+(this.ys[j+1]-this.ys[j])*l;const u=x-X,au=Math.abs(u);if(this.map)return this.land(x,z,u,au,Y);
  const lk=ss(36,17,Y)*ss(.33,.44,noise(z/1700+(u>0?50:0),11.5)+(u>0?.4:-.1)*ss(-2600,-600,z));
  let h=Y+(fbm(x/420,z/420,3)-.42)*78*ss(14,260,au)+(fbm(x/62,z/62,2)-.5)*6*ss(6,60,au);
  const m=ss(170,1900,au);if(m>0){const r=1-Math.abs(2*fbm(x/1900+7,z/1900,5)-1);h+=r*r*690*m*(.4+noise(z/5000,2.5))+ (au>500?(fbm(x/240,z/240,3)-.5)*90*m:0)}
  if(lk>0){const L=lk*ss(12,85,au)*(1-ss(420,1050,au+(noise(z/600,x>X?4.5:8.5)-.5)*420));h+=(-15-h)*L}
  return h}
 // Küste, Wüste, Stadt
 land(x,z,u,au,Y){if(this.map==1){if(u>0){const w=46+90*noise(z/520,21.5),c=ss(9,w,au);let h=Y+(fbm(x/46,z/46,2)-.5)*5*ss(6,40,au)-(Y+15)*c;if(au>700)h=Math.max(h,-15+190*ss(.60,.80,fbm(x/1300+3,z/1300,4))*ss(700,1300,au));return h}
   let h=Y+(fbm(x/330,z/330,3)-.36)*95*ss(14,260,au)+(fbm(x/62,z/62,2)-.5)*7*ss(6,60,au);const m=ss(200,1700,au);if(m>0){const r=1-Math.abs(2*fbm(x/1500+7,z/1500,4)-1);h+=r*r*330*m}return Math.max(h,3+Y*.2)}
  if(this.map==2){let h=Y+(fbm(x/310,z/310,3)-.45)*30*ss(14,190,au)+(fbm(x/70,z/70,2)-.5)*4*ss(6,60,au);const M=fbm(x/820+3,z/820+9,4),k=ss(34,150,au);const a=ss(.515,.545,M),b=ss(.585,.605,M),c=ss(.64,.655,M),q=noise(x/1700+5,z/1700);h+=k*(a*(34+30*q)+b*(38+34*q)+c*52);if(au>900){const r=ss(.50,.53,fbm(x/2300+21,z/2300,4));h+=r*(150+120*noise(x/900,z/900))*ss(900,1900,au)}return Math.max(h,9)}
  let h=Y+(fbm(x/200,z/200,2)-.5)*1.5*ss(20,200,au);if(au>900)h+=fbm(x/900,z/900,4)*190*ss(900,2600,au);return h}
 // sichtbare Höhe; low: Absenkung unter dem Straßenrand-Netz. this.D = Abstand zur Fahrbahnmitte
 height(x,z,low=0,i=-1){const j=this.idx(z);let h=this.raw(x,z,j);this.D=500;if(Math.abs(x-this.x[j])<200){const k=this.proj(x,z,i<0?j:i),d=this._d,ad=Math.abs(d);this.D=ad;if(ad<56){const s=this.surf(k,clamp(d,-7,7),this._t),t=ss(6.5,52,ad);h=s+(h-s)*t-.28*ss(4.2,5.6,ad)*(1-ss(6.2,8.5,ad));if(low)h-=.55*(1-ss(9.5,14,ad))+(ad<6?.5:0)}}return h}
 surf(i,d,t=0){return this.y[i]+(this.y[i+1]-this.y[Math.max(0,i-1)])/(STEP*(i?2:1))*t-this.bank(i)*d}
 dropRaw(i,sd){const m=this.rc[sd];let v=m.get(i);if(v===undefined){const d=(sd?1:-1)*24,x=this.x[i]-this.tz[i]*d,z=this.z[i]+this.tx[i]*d;v=this.raw(x,z,this.idx(z))<this.y[i]-3.4?1:0;const o=(sd?1:-1)*44,x2=this.x[i]-this.tz[i]*o,z2=this.z[i]+this.tx[i]*o;if(!v&&this.raw(x2,z2,this.idx(z2))<1)v=1;m.set(i,v)}return v}
 rail(i,sd){if(i<8)return 0;if(this.map==3)return 1;const a=i&~7;return this.dropRaw(a,sd)||this.dropRaw(a+8,sd)||this.dropRaw(Math.max(0,a-8),sd)}
}
