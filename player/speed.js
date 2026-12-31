/* Only at the address ending in #fps: frames per second of the last movement, and a speed test that moves the music in several ways on the device itself. */
if(location.hash=='#fps'){const box=document.createElement('div'),say=document.createElement('div'),btn=document.createElement('button');box.id='fps';box.style.cssText='position:fixed;right:24px;top:110px;z-index:9;background:#121214;color:#fff;padding:12px 16px;border-radius:12px;font-size:17px;line-height:1.5;white-space:pre';say.textContent='Scroll the score, or:';btn.className='btn';btn.textContent='Run speed test';box.append(say,btn);document.body.append(box);
 let last=0,a=[],was=false,busy=false;const watch=t=>{const on=!!G.glide&&!busy;if(on&&was)a.push(t-last);if(!on&&was&&a.length>15)say.textContent=rate(a);if(!on)a=[];was=on;last=t;requestAnimationFrame(watch)},rate=a=>`${Math.round(a.length/a.reduce((x,y)=>x+y,0)*1000)} fps, longest ${Math.round(Math.max(...a))} ms`;requestAnimationFrame(watch);
 const wait=t=>new Promise(r=>setTimeout(r,t)),run=(ms,f)=>new Promise(r=>{const a=[];let t0=0,l=0;const g=t=>{t0||=t;if(l)a.push(t-l);l=t;f(t-t0);if(t-t0<ms)requestAnimationFrame(g);else r(rate(a.slice(2)))};requestAnimationFrame(g)});
 btn.onclick=async()=>{if(T.on)stop();busy=true;btn.hidden=true;S.loop=false;ui();const out=[`${innerWidth} x ${innerHeight}, sharpness ${devicePixelRatio}`],step=async(n,ms,f)=>{say.textContent='Testing '+(out.length)+' of 6. Please do not touch.';await wait(500);out.push(n+': '+await run(ms,f))};
  try{jump(29*LEN);await wait(900);const F=G.film,x0=G.fx,put=(e,x)=>{e.style.transform=`translate3d(${-x}px,0,0)`};
   await step('1 nothing moves',1000,()=>{});
   await step('2 sliding',1700,t=>put(F,x0+t/2));put(F,x0);
   const wheel=d=>()=>$('stage').dispatchEvent(new WheelEvent('wheel',{deltaX:d,bubbles:true,cancelable:true}));
   await step('3 scrolling',2000,wheel(8));await wait(900);await step('4 scrolling fast',2000,wheel(30));await wait(900);
   setLoop(40*LEN,42*LEN,true);await wait(900);await step('5 scrolling with a loop',2000,wheel(8));S.loop=false;ui();
   jump(9*LEN);await wait(900);await step('6 turning the page',900,(()=>{let k=0;return()=>{if(!k++)turn(13,4)}})());
  }catch(e){out.push('Stopped: '+e.message)}
  G.ft='';say.textContent=out.join('\n');btn.hidden=false;btn.textContent='Run again';jump(0);await wait(1000);busy=false}}
