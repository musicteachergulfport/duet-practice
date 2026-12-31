const {open,ok,O}=require('./lib.js');(async()=>{await Promise.all([['L',1180,820],['P',820,1180]].map(async([n,w,h])=>{const[b,p]=await open('S',w,h);
const st=()=>p.evaluate(()=>({a:duet.S.a,b:duet.S.b,loop:duet.S.loop,x:duet.G.V.x,m:document.getElementById('mnum').textContent}));
const X=t=>p.evaluate(t=>{const G=duet.G,m=G.win.getScreenCTM(),i=Math.round(t/4),q=Math.abs(t-i*4)<1e-6?(i==126?G.m[125].r:G.m[i].cx):duet.bx(t);return m.e+q*m.a},t);
const Ys=()=>p.evaluate(()=>{const G=duet.G,m=G.win.getScreenCTM();return[m.f+G.staff[1][0]*m.d,m.f+G.ry*m.d]});const[Y,Yg]=await Ys();
// follow: at each mouse step the drawn edge must sit under the pointer; view must not move
const watch=async(x0,x1,y,steps)=>{const v0=(await st()).x;let worst=0;for(let i=1;i<=steps;i++){const x=x0+(x1-x0)*i/steps;await p.mouse.move(x,y);await p.waitForTimeout(24);worst=Math.max(worst,await p.evaluate(x=>{const G=duet.G,m=G.win.getScreenCTM();return Math.min(...G.lx.map(q=>Math.abs(m.e+q*m.a-x)))},x))}return[worst,Math.abs((await st()).x-v0)]};
let x0=await X(2)+3,x1=await X(6)+5;await p.mouse.move(x0,Y);await p.mouse.down();await p.mouse.move(x0+8,Y);let q=await watch(x0+8,x1,Y,14);ok(n+' edge stays under the pointer, page still',q[0]<2.5&&q[1]<1,q.map(v=>v.toFixed(2)));const v=(await st()).x;await p.mouse.up();await p.waitForTimeout(350);let s=await st();ok(n+' selects 1 beat 3 to 2 beat 2',s.a==2&&s.b==6&&s.loop,[s.a,s.b]);ok(n+' nothing moves on release',Math.abs(s.x-v)<1);
await p.screenshot({path:O+'g'+n+'1.png'});
// shrink backwards, then through the start and out the other side
x0=await X(6);await p.mouse.move(x0+3,Y);ok(n+' resize cursor on hover',await p.evaluate(()=>document.getElementById('stage').style.cursor)=='ew-resize');await p.mouse.down();x1=await X(4)+6;q=await watch(x0+3,x1,Y,12);await p.mouse.up();s=await st();ok(n+' shrinks backwards',s.a==2&&s.b==4&&q[0]<5,[s.a,s.b,q[0].toFixed(1)]);await p.waitForTimeout(300);
x0=await X(4);await p.mouse.move(x0,Yg);await p.mouse.down();q=await watch(x0,await X(1)+3,Yg,16);await p.mouse.up();s=await st();ok(n+' end handle stops one beat from the start, start untouched',s.a==2&&s.b==3,[s.a,s.b]);await p.waitForTimeout(300);
x0=await X(3);await p.mouse.move(x0,Yg);await p.mouse.down();await watch(x0,await X(5)+2,Yg,16);await p.mouse.up();s=await st();ok(n+' same handle opens it up again',s.a==2&&s.b==5,[s.a,s.b]);await p.waitForTimeout(300);
// drag right to left, loop off
await p.evaluate(()=>duet.S.loop=false);
x0=await X(7);await p.mouse.move(x0+2,Y);await p.mouse.down();await watch(x0,await X(5.5)-0,Y,3);await p.mouse.move(await X(6)-2,Y);await p.mouse.up();s=await st();ok(n+' right to left makes a loop',s.a==6&&s.b==7,[s.a,s.b]);await p.waitForTimeout(300);
await p.evaluate(()=>duet.S.loop=false);
const R=await p.evaluate(()=>{const G=duet.G,m=G.win.getScreenCTM();return m.e+(G.V.x+G.V.w)*m.a});await p.mouse.move(await X(4)+3,Y);await p.mouse.down();await p.mouse.move(w-6,Y,{steps:8});
const fr=await p.evaluate(()=>new Promise(r=>{const a=[];let k=0;const f=()=>{a.push(duet.G.V.x+duet.G.V.w);++k<70?requestAnimationFrame(f):r(a)};f()}));const d=fr.slice(1).map((v,i)=>v-fr[i]);const V=await p.evaluate(()=>duet.G.V.w);ok(n+' glides, no jump over 6% of the page',Math.max(...d)<V*.06&&fr.at(-1)-fr[0]>V*.25,`max step ${(Math.max(...d)/V*100).toFixed(1)}%`);
await p.waitForTimeout(900);await p.mouse.move(R-60,Y);await p.waitForTimeout(60);const vb=(await st()).x;await p.screenshot({path:O+'g'+n+'2.png'});await p.mouse.up();await p.waitForTimeout(350);s=await st();ok(n+' loop past the first page: all of it on screen',s.a==4&&s.b>(w>h?16:8)&&await p.evaluate(()=>duet.wholeLoop()),[s.a,s.b]);await p.screenshot({path:O+'fit'+n+'.png'});
await p.click('#play');await p.waitForTimeout(700);s=await st();ok(n+' play brings the loop start back',s.x<=await p.evaluate(()=>duet.G.m[1].cx)+1);await p.click('#play');
// slider
await p.evaluate(()=>{duet.S.loop=false;duet.setLoop(0,8,false)});await p.locator('#pos').fill('90');await p.waitForTimeout(350);ok(n+' slider goes to 90',(await st()).m=='90'&&!(await st()).loop);const vv=(await st()).x;await p.mouse.click(await X(4*90+1)+4,Y);await p.waitForTimeout(350);s=await st();ok(n+' tap moves playhead, page still',s.m=='91'&&Math.abs(s.x-vv)<1,s.m);
await p.locator('[data-tab=practice]:visible').click();await p.click('.spot button');await p.click('[data-step=ab] button:last-child');await p.click('[data-step=ab] button:last-child');await p.click('[data-step=bb] button:first-child');s=await st();ok(n+' beat steppers',s.a==98&&s.b==103,[s.a,s.b]);await p.click('#save');ok(n+' beat spot saved',(await p.locator('.spot').count())==2);await p.waitForTimeout(300);await p.screenshot({path:O+'g'+n+'3.png'});
await b.close()}));
const[b,p]=await open('S',1180,820,()=>localStorage.setItem('duet:kozeluh-sonata-1',JSON.stringify({bpm:160,loop:true,a:98,b:102,countIn:1,metro:false})));await p.click('#play');await p.waitForTimeout(9500);
const L=await p.evaluate(()=>duet.log),c=L.filter(x=>x[0]=='c'),k=L.filter(x=>x[0]=='n'),B=60/160,z=c[0][1];const nb=[...new Set(k.map(x=>Math.round((x[1]-z)/B*2)/2))];
ok('count-in 1 2 3 4 1 2',c.slice(0,6).map(x=>+x[2]).join('')=='100010');ok('repeat timing',nb[0]==6&&nb.every(x=>x%10>=6)&&nb.some(x=>x>=16));await b.close()})()
