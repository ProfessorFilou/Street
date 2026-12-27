import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'esm',target:'es2022',write:false,loader:{'.glb':'binary','.bin':'binary','.webp':'dataurl'},logLevel:'error',legalComments:'none'});
let js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');let h=fs.readFileSync('src/index.html','utf8').replace('FONT','data:font/woff2;base64,'+fs.readFileSync('assets/font.woff2').toString('base64')).replace('FONB','data:font/woff2;base64,'+fs.readFileSync('assets/font2.woff2').toString('base64')).replace('/*GAME*/',()=>js);
fs.writeFileSync('index.html',h);console.log((h.length/1e6).toFixed(1),'MB');
