const {open,ok,O}=require('./lib.js');(async()=>{await Promise.all([[1180,820],[820,1180],[1600,900]].filter(z=>!process.argv[2]||z[0]==process.argv[2]).flatMap(z=>['a','b'].map(s=>[...z,s])).map(async([w,h,side])=>{const[br,p]=await open('S',w,h,`localStorage.setItem('duet:kozeluh-sonata-1',JSON.stringify({loop:true,a:32,b:40,countIn:0,bpm:120}))`);
await p.emulateMedia({reducedMotion:'reduce'});const bad=[];let n=0;
for(const [a,b] of [[32,40],[34,38],[32,60],[33,34]])for(const where of['grip','line','strip'])for(const miss of[-22,-12,0,12,22])for(const go of['jitter','out','in']){
await p.evaluate(([a,b])=>{Object.assign(duet.S,{loop:true,a,b});},[a,b]);await p.evaluate(()=>document.querySelector('#map button').click());await p.evaluate(([a,b,s])=>{duet.setLoop(a,b,true);if(s=='b'&&b>a+16&&!duet.G.stack)duet.show(b)},[a,b,side]);await p.waitForTimeout(20);
const q=await p.evaluate(([w,t,s])=>{const G=duet.G,m=G.win.getScreenCTM(),r=document.getElementById('ov').getBoundingClientRect();return w=='strip'?[r.left+(C=>{let i=0;while(i<14&&t>=C[i+1])i++;return(i+(t-C[i])/(C[i+1]-C[i]))/15})([0,8,16,26,32,40,48,56,68,76,84,94,100,108,118,126].map(v=>v*4))*r.width,r.bottom-8]:(q=>[q[0],q[w=='grip'?2:1]])(duet.at(t,s=='b'))},[where,side=='a'?a:b,side]);
if(w==820&&q[0]+miss>803)continue;/* outside the card */const x=q[0]+miss,sg=(side=='a'?-1:1)*(go=='in'?-1:1),d=go=='jitter'?3:where=='strip'?22:90;
await p.mouse.move(x,q[1]);await p.mouse.down();for(let i=1;i<=5;i++){await p.mouse.move(Math.min(w-3,x+sg*d*i/5),q[1]);await p.waitForTimeout(12)}if(go=='out'&&side=='b'&&w==820&&where!='strip')await p.waitForTimeout(550);await p.mouse.up();
const s=await p.evaluate(()=>[duet.S.a,duet.S.b]);n++;
// for a loop narrower than the miss, either end may be the nearest one, but one end must always survive
const narrow=where=='strip'&&b-a<=(w==820?28:8)||b-a==1,kept=narrow?(s[0]==a||s[1]==b):side=='a'?s[1]==b:s[0]==a,grew=go!='out'||narrow||(side=='a'?s[0]<a:s[1]>b),still=go!='jitter'||(s[0]==a&&s[1]==b);
if(!kept||!grew||!still||s[1]-s[0]<1)bad.push([a,b,side,where,'miss',miss,go,'->',s].join(' '))}
if(side=='a')await p.emulateMedia({reducedMotion:'no-preference'});ok(`${w} ${side}: ${n} presses on and around both handles, the loop always survives`,!bad.length,bad.slice(0,12));
if(side=='b')return br.close();
// add two measures backwards by the left handle, starting right after playing
await p.evaluate(()=>duet.setLoop(32,40,true));await p.click('#play');await p.waitForTimeout(700);await p.click('#play');await p.waitForTimeout(400);
const at=t=>p.evaluate(t=>{const G=duet.G,m=G.win.getScreenCTM();return[m.e+duet.bx(t)*m.a,m.f+G.ry*m.d]},t);await p.screenshot({path:O+'lh'+w+'.png'});
let c=await at(32),d=await at(28);await p.mouse.move(...c);await p.mouse.down();await p.mouse.move(Math.max(4,d[0]+4),c[1],{steps:12});if(w==820)await p.waitForFunction(()=>duet.G.lx[0]<=duet.bx(28)+60,null,{polling:'raf',timeout:8000});await p.mouse.up();
await p.waitForTimeout(400);const gap=await p.evaluate(()=>{const A=duet.at(duet.S.a,false),B=duet.at(duet.S.b,true),q=[...document.querySelectorAll('.pane:not(.off)')].map(e=>({c:e.className,r:e.getBoundingClientRect()}));const l=q.find(x=>x.c.includes('before')),e=q.find(x=>x.c.includes('after'));return[l?Math.round(l.r.right-A[0]):null,e?Math.round(e.r.left-B[0]):null,q.length]});ok(w+': only the music outside the loop is blurred',gap[2]>0&&(gap[0]==null||Math.abs(gap[0])<2)&&(gap[1]==null||(gap[1]<=0&&gap[1]>-12)),gap);await p.waitForTimeout(300);await p.screenshot({path:O+'col'+w+'.png'});
const s=await p.evaluate(()=>[duet.S.a,duet.S.b]);ok(w+': left handle adds the measure before',(s[0]==28||s[0]==27)&&s[1]==40,s);
await br.close()}))})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
