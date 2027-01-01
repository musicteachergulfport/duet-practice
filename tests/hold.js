// One finger: a swipe scrolls, press and hold makes a loop, the red dots move its ends, Undo brings a replaced loop back.
const {open,ok,O}=require('./lib.js');(async()=>{await Promise.all([['L',1180,820,'P'],['P',820,1180,'S']].map(async([n,w,h,me])=>{const[b,p]=await open(me,w,h),c=await p.context().newCDPSession(p),wait=t=>p.waitForTimeout(t);
const send=(type,xs,y=h/2)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:xs.map((x,id)=>({x,y:y+id*40,id}))}),up=()=>send('touchEnd',[]);
const st=()=>p.evaluate(()=>{const{S,G,T}=duet;return{a:S.a,b:S.b,loop:S.loop,x:G.V.x,ws:G.ws,m:+document.getElementById('mnum').textContent,pos:T.pos,on:T.on,rest:Math.abs(duet.bx(T.pos)-G.V.x)<2,hold:!!G.hold,press:document.querySelectorAll('.press').length}});
const X=t=>p.evaluate(t=>{const G=duet.G,m=G.win.getScreenCTM();return m.e+(duet.bx(t)-(G.stack?0:0))*m.a},t),dot=(t,end)=>p.evaluate(([t,e])=>{const q=duet.at(t,e);return[q[0],q[2]]},[t,end]);
const reset=async(t=0)=>{await p.evaluate(t=>{duet.setLoop(0,4,false);duet.S.loop=false;duet.S.made=false;duet.go(t)},t);await wait(450)};
const swipe=async(x,d,{y,still=120,steps=12}={})=>{await send('touchStart',[x],y);for(let i=1;i<=steps;i++){await send('touchMove',[x+d*i/steps],y);await wait(16)}await wait(still);const mid=await st();await up();await wait(1150);return[mid,await st()]};
const px=await p.evaluate(()=>duet.G.win.getScreenCTM().a);let s=await st(),x0=s.x,m;
[m,s]=await swipe(w*.7,-w*.4);ok(n+' a swipe moves the music',Math.abs((m.x-x0)*px-w*.4)<w*.4/12+12&&!m.loop,((m.x-x0)*px).toFixed(0)+' of '+w*.4);ok(n+' comes to rest on a beat, no loop, no lines left',s.rest&&s.m>1&&!s.loop&&!s.hold&&!s.press,JSON.stringify(s));
const at=s.m;[,s]=await swipe(w*.75,-w*.3,{still:0,steps:5});for(let i=0;i<20&&!s.rest;i++){await wait(100);s=await st()}ok(n+' a flick runs on',s.m>at&&s.rest,[at,s.m]);
// tap
await reset();await send('touchStart',[await X(5.5)]);await wait(60);await up();await wait(350);s=await st();ok(n+' a tap moves the place to that measure',s.m==2&&!s.loop,s.m);
// hold and lift: that measure
await reset();x0=(await st()).x;await send('touchStart',[await X(5.5)]);await wait(60);ok(n+' nothing shows at once',!(await st()).press);await wait(190);await p.screenshot({path:O+'hold'+n+'1.png'});ok(n+' then the lines run out, no loop yet',await p.evaluate(()=>document.querySelectorAll('.press').length)==1&&!(await st()).loop);
await wait(330);await p.screenshot({path:O+'hold'+n+'2.png'});await up();await wait(600);s=await st();ok(n+' hold and lift loops that measure, page still',s.loop&&s.a==4&&s.b==8&&!s.press&&Math.abs(s.x-x0)<2,JSON.stringify(s));await p.screenshot({path:O+'hold'+n+'3.png'});
// hold and draw on, beat by beat, and back the other way
const draw=async(t0,...to)=>{await send('touchStart',[await X(t0)]);await wait(520);let x=await X(t0);for(const t of to){const z=await X(t);for(let i=1;i<=8;i++){await send('touchMove',[x+(z-x)*i/8]);await wait(16)}x=z}await wait(40);await up();await wait(500);return st()};
await reset();s=await draw(1.5,6.1);ok(n+' hold and draw right stretches it to the beat',s.loop&&s.a==0&&s.b==6,[s.a,s.b]);
await reset();s=await draw(9.5,5.1);ok(n+' draw left stretches it back',s.loop&&s.a==5&&s.b==12,[s.a,s.b]);
await reset();s=await draw(5.5,10.1,6.5);ok(n+' coming back gives the measure again',s.a==4&&s.b==8,[s.a,s.b]);
// released or moved too early
await reset();await send('touchStart',[await X(5.5)]);await wait(300);await up();await wait(300);s=await st();ok(n+' let go early: no loop, lines gone',!s.loop&&!s.press,JSON.stringify(s));
await reset();x0=(await st()).x;await send('touchStart',[w*.7]);await wait(280);for(let i=1;i<=10;i++){await send('touchMove',[w*.7-i*20]);await wait(16)}await wait(400);await up();await wait(1100);s=await st();ok(n+' moved early: scrolls instead',!s.loop&&s.x>x0&&!s.press,JSON.stringify(s));
await reset();await send('touchStart',[await X(5.5)]);await wait(80);await send('touchMove',[await X(5.5)+4]);await wait(450);await up();await wait(400);s=await st();ok(n+' a finger that trembles still holds',s.loop&&s.a==4,JSON.stringify(s));
// with a loop on, a swipe across it only scrolls, also along its dotted edges
for(const t of[2,4,6]){await p.evaluate(()=>{duet.go(0);duet.setLoop(4,8,true)});await wait(500);const z=await X(t);[,s]=await swipe(Math.max(z,w*.2),-w*.15);ok(n+' swipe at beat '+t+' leaves the loop alone',s.loop&&s.a==4&&s.b==8,JSON.stringify(s))}
// the red dots: no waiting, a little off is fine
const pull=async(t,end,to,ox=0,oy=0)=>{await p.evaluate(()=>{duet.go(0);duet.setLoop(4,8,true)});await wait(500);const[q,y]=await dot(t,end),z=await X(to);await send('touchStart',[q+ox],y+oy);for(let i=1;i<=8;i++){await send('touchMove',[q+ox+(z-q)*i/8],y+oy);await wait(16)}await up();await wait(500);return st()};
s=await pull(8,true,10);ok(n+' right dot moves the end',s.a==4&&s.b==10,[s.a,s.b]);s=await pull(8,true,10,20,-22);ok(n+' also when touched a little beside it',s.a==4&&s.b==10,[s.a,s.b]);s=await pull(4,false,2);ok(n+' left dot moves the start',s.a==2&&s.b==8,[s.a,s.b]);
// replaced loop and Undo
await p.evaluate(()=>{duet.go(0);duet.setLoop(0,4,true)});await wait(500);s=await draw(9.5);ok(n+' holding elsewhere makes a new loop',s.a==8&&s.b==12,[s.a,s.b]);ok(n+' Undo is offered',await p.isVisible('.undo'));await p.screenshot({path:O+'hold'+n+'4.png'});const q=await p.locator('.undo').boundingBox();await p.touchscreen?.tap;await send('touchStart',[q.x+q.width/2],q.y+q.height+6);await up();await wait(500);s=await st();ok(n+' Undo brings the old loop back',s.a==0&&s.b==4&&s.loop&&!await p.isVisible('.undo'),JSON.stringify(s));
s=await draw(9.5);await wait(7200);ok(n+' Undo goes away by itself',!await p.isVisible('.undo'));
// catching the page while it glides, then holding
await reset();await send('touchStart',[w*.8]);for(let i=1;i<=5;i++){await send('touchMove',[w*.8-i*w*.08]);await wait(16)}await up();await wait(90);await send('touchStart',[w*.5]);await wait(60);const s1=await st();await wait(30);const s2=await st();await up();await wait(900);s=await st();ok(n+' a touch stops the gliding page and is no tap',Math.abs(s1.x-s2.x)<1&&s.rest&&!s.loop,JSON.stringify([s1.x,s2.x,s.x]));
await send('touchStart',[w*.8]);for(let i=1;i<=5;i++){await send('touchMove',[w*.8-i*w*.08]);await wait(16)}await up();await wait(90);await send('touchStart',[w*.5]);await wait(560);await up();await wait(700);s=await st();ok(n+' stop it and hold on: a loop of one measure',s.loop&&s.b-s.a==4&&!s.hold,JSON.stringify(s));
// long loop in rows: hold inside a lower row
await p.evaluate(()=>{duet.go(32);duet.setLoop(32,80,true)});await wait(600);const r=await p.evaluate(()=>{const G=duet.G;if(!G.stack)return null;const o=G.stack.rows.at(-1),m=G.win.getScreenCTM();return[m.e+300*m.a,m.f+(o.y+(G.staff[0][0]+G.staff[1][1])/2)*m.d,o.ws]});await send('touchStart',[r[0]],r[1]);await wait(300);await p.screenshot({path:O+'hold'+n+'5.png'});await wait(260);await up();await wait(700);s=await st();ok(n+' hold in a lower row loops the measure there',s.loop&&s.a==(r[2]-1)*4&&s.b==s.a+4,JSON.stringify([r[2],s.a,s.b]));
// while playing
await p.evaluate(()=>{duet.S.countIn=0;duet.setLoop(0,4,false);duet.S.loop=false;duet.go(0)});await p.click('#play');await wait(900);[m,s]=await swipe(w*.8,-w*.5);ok(n+' playing: a look ahead, then back',s.on===true&&!s.loop&&m.x>s.x,JSON.stringify([m.x,s.x]));await p.click('#play');
await b.close()}))})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
