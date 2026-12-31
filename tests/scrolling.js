// Two fingers scroll the score; loops, hands and playing are left alone.
const {open,ok,O}=require('./lib.js');(async()=>{await Promise.all([['L',1180,820,'P'],['P',820,1180,'S']].map(async([n,w,h,me])=>{const[b,p]=await open(me,w,h),c=await p.context().newCDPSession(p);
const send=(type,xs,y=h/2)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:xs.map((x,id)=>({x,y:y+id*40,id}))}),wait=t=>p.waitForTimeout(t);
const st=()=>p.evaluate(()=>{const{S,G,T}=duet;return{a:S.a,b:S.b,loop:S.loop,x:G.V.x,ws:G.ws,m:+document.getElementById('mnum').textContent,pos:T.pos,on:T.on,off:S.off.length,rows:G.stack?.rows.length||0,rest:Math.abs(G.m[G.ws-1].cx-G.V.x)<2,hold:!!G.hold}});
const drag=async(x,d,{late=0,still=120,steps=12}={})=>{await send('touchStart',[x]);if(late)await send('touchMove',[x+late]);await send('touchStart',[x+late,x+90]);for(let i=1;i<=steps;i++){await send('touchMove',[x+late+d*i/steps,x+90+d*i/steps]);await wait(16)}await wait(still);const mid=await st();await send('touchEnd',[]);await wait(1150);return[mid,await st()]};
const a0=await st(),px=await p.evaluate(()=>duet.G.win.getScreenCTM().a);let[m1,s]=await drag(w*.6,-w*.4);
ok(n+' music follows two fingers',Math.abs((m1.x-a0.x)*px-w*.4)<12,((m1.x-a0.x)*px).toFixed(0)+' of '+w*.4);
ok(n+' rests on a measure, place moves along, no loop',s.rest&&s.m==s.ws&&s.m>1&&s.pos==(s.m-1)*4&&!s.loop&&!s.hold,JSON.stringify(s));const at=s.m;
[,s]=await drag(w*.6,-w*.3,{late:-20});ok(n+' second finger a little late: still scrolls, no loop',!s.loop&&s.m>at,s.m);
[,s]=await drag(w*.3,w*.5,{still:0,steps:5});ok(n+' a flick goes further, stops at the start',s.m<at&&s.rest,s.m);
await p.evaluate(()=>duet.setLoop(18,26,true));await wait(500);[,s]=await drag(w*.6,-w*.4);ok(n+' the loop stays as it was',s.loop&&s.a==18&&s.b==26&&s.off==0,JSON.stringify(s));await p.screenshot({path:O+'scroll'+n+'.png'});
await p.evaluate(()=>duet.setLoop(32,80,true));await wait(500);const r=(await st()).rows;[m1,s]=await drag(w*.7,-w*.6);ok(n+' long loop in rows scrolls on from its end',r>1&&!m1.rows&&m1.ws>=17&&s.a==32&&s.b==80,JSON.stringify([r,m1.ws,s.ws,s.rows]));
// a loop being dragged for a while ignores a second finger
await p.evaluate(()=>{duet.S.loop=false;duet.setLoop(0,4,false);duet.go(0)});await wait(400);await send('touchStart',[w*.3]);for(let i=1;i<=20;i++){await send('touchMove',[w*.3+i*10]);await wait(24)}await send('touchStart',[w*.3+200,w*.8]);await send('touchMove',[w*.3+210,w*.8]);await wait(60);await send('touchEnd',[]);await wait(300);s=await st();ok(n+' a loop under way ignores a stray finger',s.loop,JSON.stringify(s));
// coming to rest is gentle: from standing it starts slowly, after a flick it keeps the fingers' speed, and it never turns back or jolts to a stop
const glide=async(d,steps,still)=>{await p.evaluate(()=>{duet.S.loop=false;duet.setLoop(0,4,false);duet.go(160)});await wait(500);await send('touchStart',[w*.6]);await send('touchStart',[w*.6,w*.6+90]);for(let i=1;i<=steps;i++){await send('touchMove',[w*.6+d*i/steps,w*.6+90+d*i/steps]);await wait(16)}await wait(still);
 const rec=p.evaluate(()=>new Promise(r=>{const a=[],k=duet.G.win.getScreenCTM().a,t0=performance.now(),f=t=>{a.push([t,duet.G.V.x*k,duet.G.V.w]);t-t0<1300?requestAnimationFrame(f):r(a)};requestAnimationFrame(f)}));await wait(60);await send('touchEnd',[]);const A=(await rec),i=A.findIndex((q,i)=>i&&q[1]!=A[i-1][1]),B=A.slice(Math.max(0,i-1)),v=B.slice(1).map((q,j)=>(q[1]-B[j][1])/(q[0]-B[j][0])*1000),e=B.findLastIndex((q,j)=>j&&q[1]!=B[j-1][1]);return{v:v.slice(0,e),ms:B[e][0]-B[0][0],px:B[e][1]-B[0][1]}};
let g=await glide(-w*.23,12,160),mx=Math.max(...g.v.map(Math.abs));ok(n+' settles gently from rest',g.ms>400&&Math.abs(g.v[0])<mx*.35&&Math.abs(g.v.at(-1))<mx*.2&&g.v.every(q=>q*g.px>=-1),`${g.px.toFixed(0)} px in ${g.ms.toFixed(0)} ms, first ${g.v[0].toFixed(0)}, most ${mx.toFixed(0)}, last ${g.v.at(-1).toFixed(0)} px/s`);
// trackpad
await p.evaluate(()=>{duet.setLoop(0,4,false);duet.S.loop=false;duet.go(40)});await wait(400);const t0=await st();await p.mouse.move(w/2,h/2);for(let i=0;i<10;i++){await p.mouse.wheel(40,0);await wait(16)}await wait(1150);s=await st();ok(n+' trackpad scrolls',s.m>t0.m&&s.rest,[t0.m,s.m].join());
// while playing: a look ahead, then back to the music
await p.click('#play');await wait(3000);[m1,s]=await drag(w*.8,-w*.7);ok(n+' playing goes on, page returns to the music',s.on===true&&m1.ws>s.ws&&s.m>=s.ws&&s.m<=s.ws+3,JSON.stringify([m1.ws,s.ws,s.m]));
await b.close()}))})().catch(e=>console.log('FAIL',e.message))
