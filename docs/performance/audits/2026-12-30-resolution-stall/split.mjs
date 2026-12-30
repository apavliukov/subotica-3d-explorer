// Splits one resolution step on the dev server: canvas width, canvas height, effect targets, GPU wait.
// SITE=/abs/site/ V=both,composer,drain,same,none CHROME_ARGS="--ignore-gpu-blocklist --use-angle=gl-egl" node split.mjs
import {createRequire} from 'node:module'; import {writeFileSync,readFileSync} from 'node:fs'; import os from 'node:os';
const site=process.env.SITE; // absolute path of site/ with node_modules, ending in a slash
const {createServer}=await import(site+'node_modules/vite/dist/node/index.js'); process.env.NODE_ENV='development';
const require=createRequire(import.meta.url); import {execFileSync} from 'node:child_process';
const {chromium}=require(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim()+'/@playwright/cli/node_modules/playwright');
const W=+(process.env.W??1280),H=+(process.env.H??720),SEC=+(process.env.SEC??50),time=process.env.TIME_OF??'golden',variants=(process.env.V??'both,canvas,composer,drain').split(',');
const plug={name:'probe',enforce:'pre',transform(code,id){ if(!id.endsWith('/src/main.js'))return;
 const a=code.indexOf('    function useRatio(ratio) {'),b=code.indexOf('    function placeMapMarker');
 if(a<0||b<0)throw Error('patch');
 code=code.slice(0,a)+`    let probeN=0, probeLast=0; const V=${JSON.stringify(variants)}; const S=[1,.85,.7225,.78,.8427,.91];
    window.__ev=[]; let probeRatio=null;
    function useRatio(ratio){ const now=performance.now();
      if(probeRatio===null){probeRatio=1;renderer.setPixelRatio(1);composer?.setPixelRatio(1);probeLast=now+3000;return}
      window.__rz=null; if(now-probeLast<700||!window.__go)return; probeLast=now; probeN++;
      const v=V[(probeN+Math.floor(probeN/V.length))%V.length]; const next=S[probeN%S.length];
      const gl=renderer.getContext(); const e={v,from:probeRatio,to:next}; let t=performance.now();
      if(v==='drain'){gl.bindFramebuffer(gl.FRAMEBUFFER,null);renderer.resetState();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); const n=performance.now(); e.finish=n-t; t=n;}
      const cv=renderer.domElement; if(v==='same'){cv.width=cv.width;} else if(v!=='composer'&&v!=='none'){const c=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'width'),h=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'height'); Object.defineProperty(cv,'width',{configurable:true,get(){return c.get.call(this)},set(x){const q=performance.now();c.set.call(this,x);e.w=performance.now()-q}}); Object.defineProperty(cv,'height',{configurable:true,get(){return h.get.call(this)},set(x){const q=performance.now();h.set.call(this,x);e.h=performance.now()-q}}); renderer.setPixelRatio(next); delete cv.width; delete cv.height;} let n=performance.now(); e.canvas=n-t; t=n;
      if(v!=='canvas'&&v!=='none'&&v!=='same')composer?.setPixelRatio(next); n=performance.now(); e.composer=n-t;
      probeRatio=next; e.t=n; window.__rz=e; window.__calls={}; window.__ev.push(e);
    }

`+code.slice(b);
 code=code.replace('        lightTransition.afterDraw();','        if(window.__rz){window.__rz.draw=performance.now()-window.__rz.t; window.__rz.calls=window.__calls; window.__rz.n=window.__ev.length} window.__calls=null; window.__rz=null; lightTransition.afterDraw();');
 return code;}};
const server=await createServer({root:site,logLevel:'warn',server:{host:'127.0.0.1',port:0,hmr:false},plugins:[plug]}); await server.listen();
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--mute-audio',...(process.env.CHROME_ARGS??'--ignore-gpu-blocklist').split(' ').filter(Boolean)]});
try{ const page=await browser.newPage({viewport:{width:W,height:H}});
 page.on('pageerror',e=>console.log('ERR',e.message));
 await page.addInitScript(()=>{ window.__calls=null; const P=WebGL2RenderingContext.prototype;
  for(const k of Object.getOwnPropertyNames(P)){ const d=Object.getOwnPropertyDescriptor(P,k); if(typeof d.value!=='function')continue; const f=d.value;
   P[k]=function(...a){ if(!window.__calls)return f.apply(this,a); const t=performance.now(); const r=f.apply(this,a); const x=performance.now()-t; if(x>0.3){(window.__calls[k]??=[0,0]);window.__calls[k][0]+=x;window.__calls[k][1]++} return r; } }
  window.__iv=[];let l=0;(function tick(t){ if(l)window.__iv.push([t,t-l]); l=t; requestAnimationFrame(tick)})(0);});
 const load0=os.loadavg()[0]; await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/?mute=1&time=${time}&clouds=cumulus&moon=full`);
 await page.waitForFunction(()=>!document.querySelector('#start').disabled,null,{timeout:90000}); await page.evaluate(()=>document.querySelector('#start').click()); await page.waitForTimeout(4000);
 await page.evaluate(()=>{window.__go=true}); await page.waitForTimeout(SEC*1000);
 const r=await page.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2');const x=g.getExtension('WEBGL_debug_renderer_info');return {gpu:g.getParameter(x.UNMASKED_RENDERER_WEBGL),ev:window.__ev,iv:window.__iv}});
 const q=(a,p)=>{a=a.filter(x=>x!=null).sort((x,y)=>x-y);return a.length?+a[Math.min(a.length-1,Math.floor(a.length*p))].toFixed(1):null};
 for(const e of r.ev){ const j=r.iv.findIndex(x=>x[0]>e.t); e.gap=Math.max(...r.iv.slice(j,j+2).map(x=>x[1])); }
 console.log(r.gpu,'load',load0.toFixed(1),os.loadavg()[0].toFixed(1),'frames median',q(r.iv.map(x=>x[1]),.5));
 for(const v of variants){const E=r.ev.filter(e=>e.v===v); console.log(v.padEnd(9),'n',E.length,...['finish','w','h','canvas','composer','draw','gap'].map(k=>k+' '+q(E.map(e=>e[k]),.5)+'/'+q(E.map(e=>e[k]),.9)));
  const c={};for(const e of E)for(const[k,[ms,n]]of Object.entries(e.calls??{})){(c[k]??=[0,0]);c[k][0]+=ms/E.length;c[k][1]+=n/E.length} console.log('   ',Object.entries(c).sort((a,b)=>b[1][0]-a[1][0]).slice(0,5).map(([k,[m,n]])=>`${k} ${m.toFixed(1)}ms x${n.toFixed(1)}`).join(', '));}
 if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(r));
}finally{await browser.close();await server.close()}
process.exit(0)
