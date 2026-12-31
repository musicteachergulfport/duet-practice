const {open,ok,O}=require('./lib.js');
(async()=>{await Promise.all([['L',1180,820],['P',820,1180],['mini',744,1133]].map(async([n,w,h])=>{
  const [b,p]=await open('S',w,h);
  await p.evaluate(()=>{duet.S.hear='both';duet.S.countIn=0;duet.S.bpm=120});
  const c=i=>p.evaluate(i=>{const r=document.querySelectorAll('.hand')[i].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width,r.height]},i);
  const heard=async()=>{
    await p.evaluate(()=>{duet.log.length=0;duet.go(0)});
    await p.click('#play');await p.waitForTimeout(3600);await p.click('#play');
    return p.evaluate(()=>{const by=k=>duet.EV.filter(e=>e.t<6&&e.k==k).reduce((s,e)=>s+e.ns.length,0);return{t:duet.log.filter(x=>x[0]=='n').length,by:Object.fromEntries(duet.SK.map(k=>[k,by(k)]))}})};
  const m0=await p.evaluate(()=>document.getElementById('mnum').textContent);
  let q=await c(3);await p.mouse.click(q[0],q[1]);
  let s=await p.evaluate(()=>[duet.S.off.join(),document.querySelectorAll('.strip .hoff').length,document.getElementById('mnum').textContent]);
  ok(n+' tapping LH switches that hand off and nothing else',s[0]=='S2'&&s[1]>=126&&s[2]==m0,[...s,q.map(Math.round)]);
  q=await c(0);await p.mouse.click(q[0],q[1]);
  s=await p.evaluate(()=>duet.S.off.join());ok(n+' any mix of hands',s=='S2,P1',s);
  await p.screenshot({path:O+'hand'+n+'.png'});
  if(n=='L'){
    await p.evaluate(()=>{duet.S.off=[]});const full=await heard();
    await p.evaluate(()=>{duet.S.off=['S2','P1']});const part=await heard();
    ok('off hands are silent, the others play on',part.t>=full.by.P2+full.by.S1&&part.t<full.t-full.by.P1*.6,JSON.stringify([full,part.t]))}
  await p.evaluate(()=>duet.setLoop(32,64,true));await p.waitForTimeout(450);
  q=await c(2);await p.mouse.click(q[0],q[1]);
  s=await p.evaluate(()=>[duet.S.off.includes('S1'),duet.S.a,duet.S.b]);
  ok(n+' works while a long loop is showing, loop untouched',s[0]&&s[1]==32&&s[2]==64,[...s,q.map(Math.round)]);
  await p.screenshot({path:O+'handl'+n+'.png'});
  await b.close()}))})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
