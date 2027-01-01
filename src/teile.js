// Werkstatt: was wann frei wird. Jedes Teil gibt es ab einem Werkstatt-Level umsonst, früher gegen RaceCoins oder als Geschenk vom Admin
import {L,nf} from './lang.js';
const T=(d,e)=>L.en?e:d;
const COL=[['#07401f','Tannengrün','Forest green',2,60],['#d9a400','Gelb','Yellow',2,60],['#b04c18','Kupfer','Copper',3,80],['#ff5a1f','Orange','Orange',4,100],['#19b5fe','Himmelblau','Sky blue',5,120],['#3f4a3a','Olive','Olive',6,120],['#9be00f','Giftgrün','Lime',7,150],['#7a2cff','Violett','Violet',8,150],['#ff2d87','Pink','Pink',9,180],['#c9a24a','Gold','Gold',11,220]],FEST=['#980404','#0b2478','#8b9096','#e9e8e2','#07070a',...COL.map(q=>q[0])];
// [Regler, Wert, Deutsch, Englisch, Level, RaceCoins]. Wert * heißt: jede Farbe
export const TGR=[
 ['wlack','Lack','Paint',[...COL.map(([h,d,e,l,p])=>['col',h,d,e,l,p]),['fin',1,'Metallic','Metallic',3,100],['fin',2,'Matt','Matte',5,180],['fin',3,'Perleffekt','Pearl finish',8,250],['fin',4,'Chrom','Chrome',12,500],['col','*','Eigene Lackfarbe','Custom paint colour',13,300]]],
 ['wfolie','Folie','Wrap',[['lv',1,'Rennstreifen','Racing stripes',2,80],['lv',2,'Mittelstreifen','Centre stripe',3,100],['lv',3,'Zweifarbig','Two-tone',4,120],['lv',4,'Schwung','Swoosh',5,150],['lv',5,'Raute','Diamond',7,180],['lv',6,'Tarnung','Camouflage',9,250],['lv',7,'Karo','Chequered',11,300]]],
 ['wfelge','Felgen','Wheels',[['rim',1,'Doppel','Double spoke',2,80],['rim',2,'Zehn','Ten spoke',3,120],['cal','*','Bunte Bremssättel','Coloured calipers',3,100],['rimc','*','Felgenfarbe','Wheel colour',4,120],['rim',3,'Stern','Star',5,160],['rim',4,'Turbine','Turbine',7,220],['rim',5,'Sieben','Seven spoke',9,260],['rim',6,'Aero','Aero',12,350]]],
 ['wanbau','Anbau','Body',[['spo',1,'Lippe','Lip spoiler',2,80],['tint',.96,'Schwarze Scheiben','Black windows',3,80],['low',1,'Tiefes Fahrwerk','Lowered',4,150],['spo',2,'Sportflügel','Sport wing',5,200],['neon','*','Unterbodenlicht','Underglow',6,300],['wide',true,'Breitbau','Widebody',8,350],['spo',3,'Rennflügel','Race wing',10,400]]],
 ['winnen','Innen','Interior',[['led','*','Farbiges Leder','Coloured leather',4,100],['amb','*','Ambientelicht','Ambient light',6,150]]],
 ['wkraft','Leistung','Performance',[['rei',1,'Sportreifen','Sport tyres',2,100],['mot',1,'Motor Stufe 1','Engine stage 1',3,150],['bre',1,'Sportbremsen','Sport brakes',3,120],['get',0,'Kurzes Getriebe','Short gearbox',4,80],['get',2,'Langes Getriebe','Long gearbox',4,80],['gew',1,'Leichtbau','Lightweight',5,200],['rei',2,'Semi-Slicks','Semi-slicks',6,250],['mot',2,'Motor Stufe 2','Engine stage 2',6,350],['bre',2,'Keramikbremsen','Ceramic brakes',8,300],['gew',2,'Carbon','Carbon',10,500],['rei',3,'Slicks','Slicks',11,500],['mot',3,'Rennmotor','Race engine',12,700],['mot',4,'Irrsinnsmotor','Insane engine',15,1500]]]];
export const TEILE=[],NACH=new Map();for(const g of TGR)g[3]=g[3].map(([k,v,d,e,l,p])=>{const w={id:'w'+k+(v==='*'?'x':k=='col'?COL.findIndex(q=>q[0]==v):Math.round(+v*100))+'_'+p,teil:1,g:g[0],k,v,d,e,l,p,w:v};TEILE.push(w);NACH.set(k+'|'+v,w);return w});
export const MAXL=15,brauch=n=>Math.round(30*Math.max(0,n-1)**1.7),level=x=>{let n=1;while(n<MAXL&&x>=brauch(n+1))n++;return n};
// Welches Teil hinter einer Auswahl steckt, null wenn es immer frei ist
export const teilVon=(k,v)=>v==null||v===0&&k!='get'||v===false?null:NACH.get(k+'|'+v)||(k=='col'?FEST.includes(v)?null:NACH.get('col|*'):NACH.get(k+'|*')||null);
export class Werk{
 constructor(X,O,mods){this.X=X;this.O=O;const a=X.LS.get('wk',null);
  // Wer schon ein getuntes Auto hat, behält alles, was gerade dran ist
  this.S=a||{x:0,f:[...new Set(Object.values(mods).flatMap(m=>Object.entries(m||{}).map(([k,v])=>teilVon(k,v)?.id)).filter(Boolean))],h:[],u:null};if(!a)this.halte();this.l=level(this.S.x);this.sig=this.zeichen;setInterval(()=>this.takt(),1000)}
 halte(){this.X.LS.set('wk',this.S);this.dreck=0;const K=this.X.K;if(K?.S&&this.X.LS.get('kar',null))K.S.wk={x:this.S.x,f:this.S.f}}
 get zeichen(){return this.l+'|'+(this.O.rc?.W?.wkf?1:0)+'|'+this.S.h.join()+'|'+this.S.f.join()}
 hat(w){return !w||!!this.O.rc?.W?.wkf||this.l>=w.l||this.S.h.includes(w.id)||this.S.f.includes(w.id)}
 // Gesperrtes fällt auf Serie zurück, zum Beispiel wenn der Admin etwas wegnimmt
 sieb(m){if(!m)return m;const o={};for(const k in m)if(this.hat(teilVon(k,m[k])))o[k]=m[k];return o}
 // Erfahrung: Kilometer und alles, was auch für die Aufgaben zählt
 plus(k,v){const n={km:10*v,ren:80,flu:80,tag:100,zer:12*v,tri:6,spr:Math.min(12,v/8)}[k];if(!(n>0))return;const a=this.l;this.S.x+=n;this.dreck=1;this.l=level(this.S.x);if(this.l>a){this.halte();if(this.X.LS.get('kar',null))this.X.K.save();this.feier(a)}}
 feier(a){const X=this.X,N=TEILE.filter(w=>w.l>a&&w.l<=this.l&&!this.S.h.includes(w.id)),t=N.slice(0,3).map(w=>T(w.d,w.e)).join(', ')+(N.length>3?T(' und ',' and ')+(N.length-3)+T(' mehr',' more'):'');X.popup(N.length?T('Neu in der Werkstatt: ','New in the garage: ')+t:T('Werkstatt','Garage'),'Level '+this.l);X.schm?.jubel('konf');[660,880,1175].forEach((f,i)=>setTimeout(()=>X.snd.beep(f,.16,.1),i*110));this.neu=(this.neu||0)+N.length}
 takt(){const X=this.X,O=this.O,S=this.S,u=O.u&&O.p?O.u.uid:null;
  if(u){if(S.u&&S.u!=u){S.x=0;S.f=[];S.h=[]}if(S.u!=u){S.u=u;S.m=0;this.dreck=1}
   const k=X.K.S?.wk;if(k&&!O.wahl&&(k.x>S.x||k.f?.some(q=>!S.f.includes(q)))){S.x=Math.max(S.x,+k.x||0);S.f=[...new Set([...S.f,...(k.f||[])])];this.l=level(S.x);this.dreck=1}
   // Schon gefahrene Kilometer zählen einmal mit
   if(!S.m&&O.ak){S.m=1;if(O.ak.seit&&!k)S.x+=Math.min(1200,(+O.ak.m||0)/100);this.l=level(S.x);this.dreck=1}
   if(O.rc.k&&O.rc.u==u){const h=Object.keys(O.rc.k.k).filter(q=>q[0]=='w'&&TEILE.some(w=>w.id==q)).sort();if(h.join()!=S.h.join()){S.h=h;this.dreck=1}}}
  if(this.dreck&&(this.n=(this.n||0)+1)%8==0)this.halte();
  const z=this.zeichen;if(z!=this.sig&&(X.state=='menu'||X.state=='shop')){this.sig=z;this.halte();X.werkNeu()}}
 // Kaufen mit RaceCoins: der Server prüft den Preis wie im Shop
 async kauf(w){const R=this.O.rc,X=this.X;if(this.kz||this.hat(w))return;if(!this.O.p||!R.k)return T('Dafür brauchst du ein Konto','You need an account for this');const p=R.preis(w);if(R.rc<p){X.snd.beep(180,.2);return T('Dir fehlen noch ','You are short of ')+nf(p-R.rc)+' RC'}this.kz=1;try{await R.schreib(k=>k.k[w.id]||k.rc<p?null:{rc:k.rc-p,k:{...k.k,[w.id]:1},z:w.id});this.S.h=[...this.S.h,w.id].sort();this.halte();this.sig=this.zeichen;X.snd.beep(990,.1);setTimeout(()=>X.snd.beep(1480,.16),90);X.schm?.jubel('konf');return''}catch(e){console.warn('Kauf',e?.code);return/permission/.test(e?.code||'')?T('Der Server hat den Kauf abgelehnt','The server refused the purchase'):T('Keine Verbindung','No connection')}finally{this.kz=0}}
 kopf(rcs){const S=this.S,a=brauch(this.l),b=brauch(this.l+1),max=this.l>=MAXL;return`<b>Level ${this.l}</b><i><u style="width:${max?100:Math.max(2,Math.min(100,(S.x-a)/(b-a)*100)).toFixed(0)}%"></u></i><span>${max?T('Alles frei','Everything unlocked'):nf(Math.max(1,Math.ceil(b-S.x)))+T(' bis Level ',' to level ')+(this.l+1)}</span>${this.O.rc.k?`<em>${rcs(1.1)}${nf(this.O.rc.rc)}</em>`:''}`}
}
