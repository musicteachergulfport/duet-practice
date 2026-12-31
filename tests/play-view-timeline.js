const {open,ok,O}=require('./lib.js');
(async()=>{await Promise.all([['L',1180,820,'S'],['P',820,1180,'P'],['W',1366,650,'P']].map(async([n,w,h,me])=>{const[b,p]=await open(me,w,h);
 await p.screenshot({path:O+`fo${n}0.png`});
 // every beat boundary keeps clear of the notes on both sides, and is centred when a note starts there
 const c=await p.evaluate(()=>{const G=duet.G;let hit=[],off=[],mono=0,x0=-1;for(let t=0;t<=504;t++){const x=duet.bx(t);if(x<=x0)mono++;x0=x;if(t%4==0)continue;const m=G.m[t/4|0],q=t%4;for(const e of m.ev)if(x>e.l-15&&x<e.r+15)hit.push(t);const pv=m.ev.filter(e=>e.t<q).at(-1),nx=m.ev.find(e=>e.t>=q);if(pv&&nx&&nx.t==q&&!m.full.length&&Math.abs((x-pv.r)-(nx.l-x))>30)off.push([t,Math.round(x-pv.r),Math.round(nx.l-x)])}return{hit,off:off.slice(0,8),n:off.length,mono}});
 ok(n+' loop edges fall clear of notes, centred, in order',!c.hit.length&&!c.n&&!c.mono,JSON.stringify(c));
 // timeline
 const o=await p.locator('#ov').boundingBox();const tap=async(i,f=.5)=>{await p.mouse.click(o.x+(i+f)*o.width/15,o.y+20);await p.waitForTimeout(350)};
 const st=()=>p.evaluate(()=>({m:+document.getElementById('mnum').textContent,loop:duet.S.loop,a:duet.S.a,b:duet.S.b,l:document.querySelector('[data-loop]').innerText.replace(/\s+/g,' ')}));
 await tap(1);let s=await st();ok(n+' tapping a section goes there, Loop stays off',s.m==9&&!s.loop&&/this 9-16/.test(s.l),JSON.stringify(s));
 await p.mouse.click(o.x+1.8*o.width/15,o.y+o.height-8);await p.waitForTimeout(350);s=await st();ok(n+' tapping the rail goes to that measure',s.m==15&&!s.loop,JSON.stringify(s));
 await p.click('[data-loop]:visible');await p.waitForTimeout(500);s=await st();ok(n+' Loop this loops the section',s.loop&&s.a==32&&s.b==64&&/on 9-16/.test(s.l),JSON.stringify(s));await p.screenshot({path:O+`fo${n}1.png`});
 // dotted line only while adjusting
 const vis=()=>p.evaluate(()=>[...document.querySelectorAll('.edge')].map(e=>e.hidden?0:+getComputedStyle(e).opacity));
 await p.evaluate(()=>duet.setLoop(18,26,true));await p.waitForTimeout(900);const v0=await vis();const q=await p.evaluate(()=>duet.at(26,true));await p.mouse.move(q[0],q[2]);await p.mouse.down();await p.mouse.move(q[0]-70,q[2],{steps:8});await p.waitForTimeout(250);const v1=await vis();await p.screenshot({path:O+`fo${n}2.png`});await p.waitForTimeout(700);const v2=await vis();await p.mouse.up();await p.waitForTimeout(1100);const v3=await vis();
 ok(n+' dotted line only while adjusting',Math.max(...v0)==0&&Math.max(...v1)==1&&Math.max(...v2)==1&&Math.max(...v3)==0,JSON.stringify([v0,v1,v2,v3]));await p.screenshot({path:O+`fo${n}3.png`});
 // play view
 const H=()=>p.evaluate(()=>document.getElementById('score').clientHeight),h0=await H(),pb=()=>p.locator('#play').boundingBox(),b0=await pb();await p.click('#play');await p.waitForTimeout(1500);const h1=await H(),b1=await pb();
 const seen=await p.evaluate(()=>[...document.querySelectorAll('.top,.tl,.panel,#prev,[data-tab],[data-set]')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!='hidden').length),keep=await p.evaluate(()=>['play','bpm','beats','metro','tap'].every(i=>document.getElementById(i).offsetWidth));await p.screenshot({path:O+`fo${n}4.png`});
 ok(n+' playing shows only the music, beat, tempo, Pause',!seen&&keep&&h1>h0&&b0.x==b1.x&&b0.y==b1.y,JSON.stringify([seen,keep,h0,h1]));
 await p.click('#play');await p.waitForTimeout(500);ok(n+' pausing brings everything back',await H()==h0&&await p.locator('.tl').isVisible());
 await b.close()}))})().catch(e=>console.log('FAIL',e.message))
