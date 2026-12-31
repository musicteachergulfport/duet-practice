const {open,ok,O}=require('./lib.js');
(async()=>{await Promise.all([['L',1180,820,'S'],['P',820,1180,'P'],['W',1366,650,'P']].map(async([n,w,h,me])=>{const[b,p]=await open(me,w,h);
 await p.screenshot({path:O+`fo${n}0.png`});
 // every beat boundary keeps clear of the notes on both sides, and is centred when a note starts there
 const c=await p.evaluate(()=>{const G=duet.G;let hit=[],off=[],mono=0,x0=-1;for(let t=0;t<=504;t++){const x=duet.bx(t);if(x<=x0)mono++;x0=x;if(t%4==0)continue;const m=G.m[t/4|0],q=t%4;const pv=m.ev.filter(e=>e.t<q).at(-1),nx=m.ev.find(e=>e.t>=q),tight=pv&&nx&&nx.l-pv.r<30; /* notes in different staves overlap: no clear column, so only just touching is right */for(const e of m.ev)if(tight?x>e.l+40&&x<e.r-40:x>e.l-15&&x<e.r+15)hit.push(t);if(pv&&nx&&nx.t==q&&!m.full.length&&!tight&&Math.abs((x-pv.r)-(nx.l-x))>30)off.push([t,Math.round(x-pv.r),Math.round(nx.l-x)])}return{hit,off:off.slice(0,8),n:off.length,mono}});
 ok(n+' loop edges fall clear of notes, centred, in order',!c.hit.length&&!c.n&&!c.mono,JSON.stringify(c));
 // small measure numbers: only at the printed line starts, clear of the loop rail and the top edge
 const nm=await p.evaluate(()=>{const G=duet.G,t=G.nums.filter(e=>e.textContent);return{same:t.map(e=>+e.textContent).join()==duet.D.systems.slice(1).join(),n:t.length,clear:t.every(e=>{const y=+e.getAttribute('y'),h=.8*e.parentNode.getAttribute('font-size');return y-h>G.top&&(!G.up||y-h>G.ry+18)})}});ok(n+' measure numbers only where printed',nm.same&&nm.n==23&&nm.clear,JSON.stringify(nm));
 // opening view and the slider
 const v=await p.evaluate(()=>({m:+document.getElementById('mnum').textContent,first:duet.G.ws,last:duet.G.we,loop:duet.S.loop,bpm:document.getElementById('bpm').textContent}));ok(n+' opens on measures 1-4, loop off, 100 bpm',v.m==1&&v.first==1&&v.last==4&&!v.loop&&v.bpm=='100',JSON.stringify(v));
 const o=await p.locator('#pos').boundingBox();await p.mouse.move(o.x+13,o.y+o.height/2);await p.mouse.down();const seen0=[];for(let i=1;i<=10;i++){await p.mouse.move(o.x+13+(o.width-26)*i/20,o.y+o.height/2);await p.waitForTimeout(30);seen0.push(+await p.textContent('#mnum'))}await p.mouse.up();
 ok(n+' slider moves through the piece, loop untouched',Math.abs(seen0.at(-1)-63)<=2&&seen0.every((x,i)=>!i||x>=seen0[i-1])&&!await p.evaluate(()=>duet.S.loop),seen0.join());
 const bar=await p.evaluate(()=>{const t=document.querySelector('.top'),r=t.getBoundingClientRect();return[Math.round(r.height),[...t.children].filter(e=>e.offsetWidth).every(e=>{const q=e.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1}),document.querySelector('#map,#ov')]});ok(n+' one slim menu bar',bar[0]<=46&&bar[1]&&!bar[2],JSON.stringify(bar));
 await p.click('[data-loop]:visible');await p.waitForTimeout(500);await p.screenshot({path:O+`fo${n}1.png`});
 // dotted line only while adjusting
 const vis=()=>p.evaluate(()=>[...document.querySelectorAll('.edge')].map(e=>e.hidden?0:+getComputedStyle(e).opacity));
 await p.evaluate(()=>duet.setLoop(18,26,true));await p.waitForTimeout(900);const v0=await vis();const q=await p.evaluate(()=>duet.at(26,true));await p.mouse.move(q[0],q[2]);await p.mouse.down();await p.mouse.move(q[0]-70,q[2],{steps:8});await p.waitForTimeout(250);const v1=await vis();await p.screenshot({path:O+`fo${n}2.png`});await p.waitForTimeout(700);const v2=await vis();await p.mouse.up();await p.waitForTimeout(1100);const v3=await vis();
 ok(n+' dotted line only while adjusting',Math.max(...v0)==0&&Math.max(...v1)==1&&Math.max(...v2)==1&&Math.max(...v3)==0,JSON.stringify([v0,v1,v2,v3]));await p.screenshot({path:O+`fo${n}3.png`});
 // play view
 const H=()=>p.evaluate(()=>document.getElementById('score').clientHeight),h0=await H(),pb=()=>p.locator('#play').boundingBox(),b0=await pb();await p.click('#play');await p.waitForTimeout(1500);const h1=await H(),b1=await pb();
 const seen=await p.evaluate(()=>[...document.querySelectorAll('.top,.panel,#prev,[data-tab],[data-set]')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!='hidden').length),keep=await p.evaluate(()=>['play','bpm','mnum','metro','tap'].every(i=>document.getElementById(i).offsetWidth));await p.screenshot({path:O+`fo${n}4.png`});
 ok(n+' playing shows only the music, measure, tempo, Pause',!seen&&keep&&h1>h0&&b0.x==b1.x&&b0.y==b1.y,JSON.stringify([seen,keep,h0,h1]));
 await p.click('#play');await p.waitForTimeout(500);ok(n+' pausing brings everything back',await H()==h0&&await p.locator('.top').isVisible());
 await b.close()}))})().catch(e=>console.log('FAIL',e.message))
