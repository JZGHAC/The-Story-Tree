/* Saves the whole game on this device, so it plays without internet. */
(()=>{let msg='',ok=false,reg=null;const NAME='story-tree';
const show=()=>{const m=document.querySelector('.menu h1.logo')?.parentNode;if(!m||!msg)return;let e=m.querySelector('.offl');if(!e){e=document.createElement('p');e.className='offl';e.style.cssText='margin:0;font-size:14px;font-weight:700;line-height:1.2';m.append(e)}if(e.textContent!==msg)e.textContent=msg;e.style.color=ok?'#1d6b4d':'#5f5078'};
new MutationObserver(show).observe(document.getElementById('screen'),{childList:true});
const say=(t,o=false)=>{msg=t;ok=o;show()};
if(!('serviceWorker' in navigator)||!window.caches)return;
const sleep=t=>new Promise(r=>setTimeout(r,t));
async function save(){
 let list;try{list=await(await fetch('files.json',{cache:'no-store'})).json()}catch{const c=await caches.open(NAME);const d=await c.match('done');if(d)say('Ready to play without internet',true);return}
 const c=await caches.open(NAME),keys=Object.entries(list).map(([p,h])=>p+'?h='+h),have=new Set((await c.keys()).map(r=>r.url)),need=keys.filter(k=>!have.has(new URL(k,location).href));let n=keys.length-need.length;
 if(need.length){const go=async()=>{while(need.length){const k=need.shift(),p=k.split('?')[0];for(let t=0;;t++){try{const r=await fetch(k.replace('?h=','?fresh='),{cache:'no-cache'});if(!r.ok)throw 0;await c.put(k,r);break}catch(e){if(t>4)throw e;await sleep(1500*(t+1))}}n++;say(`Saving for offline play: ${Math.floor(n/keys.length*100)}%`)}};
  try{await Promise.all([go(),go(),go()])}catch{say('Saving paused. Open the game again with internet to finish.');return}}
 const keep=new Set([...keys,'done'].map(k=>new URL(k,location).href));for(const r of await c.keys())if(!keep.has(r.url))await c.delete(r);
 await c.put('done',new Response('1'));
 try{await reg.update();const w=reg.installing;if(w)await new Promise(r=>w.addEventListener('statechange',()=>{if(w.state!=='installing')r()}));reg.waiting?.postMessage('use-new')}catch{}
 say('Ready to play without internet',true)}
addEventListener('load',async()=>{try{reg=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});navigator.storage?.persist?.();await navigator.serviceWorker.ready;await sleep(1500);await save();addEventListener('online',save)}catch{}})})();
