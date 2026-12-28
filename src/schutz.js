// Herkunftsprüfung. Erlaubte Adressen stehen nur als Zahl im Code. Neue Partnerseite: node werkzeug/adresse.mjs beispiel.de
export const zahl=s=>{let h=2166136261;for(const c of s.toLowerCase().replace(/^www\./,''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const OK=[116571350,2848269372,22050618,144953630],host=u=>{try{return new URL(u).hostname}catch{return''}},gut=h=>OK.includes(zahl(h));
// 0 in Ordnung, 1 fremd eingebettet, 2 Kopie auf fremder Adresse
export function woher(l=location,w=window,ref=document.referrer){let rahmen=true;try{rahmen=w.self!==w.top}catch{}
 const eigen=l.protocol=='file:'?!rahmen:gut(l.hostname);if(!eigen)return 2;if(!rahmen)return 0;
 const a=l.ancestorOrigins;if(a&&a.length)return[...a].every(o=>gut(host(o)))?0:1;
 try{return gut(w.top.location.hostname)?0:1}catch{}return gut(host(ref))?0:1}
