const {open,ok,O,cut}=require('./lib.js');(async()=>{await Promise.all([['L',1180,820],['P',820,1180],['mini',1133,744],['miniP',744,1133]].map(async([n,w,h])=>{const[b,p]=await open('S',w,h);
await p.locator('[data-tab=rhythm]:visible').click();await p.click('#rgrid [data-id=salsa]');await p.waitForTimeout(300);if(n=='L')ok('tapping a rhythm plays a sample of it',await p.evaluate(()=>duet.log.filter(x=>x[0]=='r').length)>40);
await p.click('.chips .btn:nth-child(3)');await p.screenshot({path:O+'h'+n+'.png'});
const q=await cut(p);ok(n+' Rhythm panel: nothing cut off',!q.length,q);
if(n=='L')for(const[bpm,every]of[[100,1],[190,2],[40,.5]]){await p.evaluate(b=>{duet.S.bpm=b;duet.S.countIn=0;duet.log.length=0;duet.S.mute={}},bpm);await p.click('#rew');await p.click('#play');await p.waitForTimeout(bpm==40?6200:5200);await p.click('#play');
 const r=await p.evaluate(()=>({c:duet.log.filter(x=>x[0]=='r'&&x[2]=='clave').map(x=>x[1]),k:duet.log.filter(x=>x[0]=='c').length,n:duet.log.find(x=>x[0]=='n')[1]})),q=60/bpm*every/4,g=r.c.map(x=>Math.round((x-r.c[0])/q*10)/10).slice(0,5);
 ok('salsa clave on the grid at '+bpm+' bpm, no clicks',g.map(Math.round).join()=='0,3,6,10,12'&&r.k==0,g.join()+' first hit vs first note '+((r.c[0]-r.n)*1000).toFixed(0)+' ms')}
await b.close()}));})()
