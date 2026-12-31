const {open,ok}=require('./lib.js');
(async()=>{await Promise.all([['P','P1','P2','S'],['P','P2','P1','S'],['S','S2','S1','P'],['S','S1','S2','P']].map(async([me,tap,left,oth])=>{const[b,p]=await open(me,1180,820);await p.evaluate(()=>{duet.S.hear='other';duet.S.countIn=0;duet.S.bpm=140});
 const click=k=>p.evaluate(k=>{const r=document.querySelectorAll('.hand')[duet.SK.indexOf(k)].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},k).then(q=>p.mouse.click(...q));
 const N=`${me} practising without ${tap}:`;await click(tap);let s=await p.evaluate(()=>[duet.S.hear,duet.S.off.join(),document.getElementById('info').innerText]);ok(N,s[0]=='both'&&s[1]==tap,JSON.stringify(s));
 await p.waitForTimeout(200);await p.evaluate(()=>{duet.log.length=0;duet.go(0)});await p.click('#play');await p.waitForTimeout(3200);await p.click('#play');
 const r=await p.evaluate(({left,tap})=>{const c=(k,T)=>duet.EV.filter(e=>e.t<T&&e.k==k).reduce((s,e)=>s+e.ns.length,0);const T=6;return{played:duet.log.filter(x=>x[0]=='n').length,left:c(left,T),off:c(tap,T),all:duet.SK.filter(k=>k!=tap).reduce((s,k)=>s+c(k,T),0)}},{left,tap});
 ok(N+' the remaining hand and the partner are sounded',r.played>=r.all,JSON.stringify(r));
 const L=await p.evaluate(k=>[document.querySelectorAll('.strip .h-'+k+'.hoff').length>0],tap);ok(N+' that hand is faded',L[0]);
 await click(tap);ok(N+' switching it on restores Hear',await p.evaluate(()=>duet.S.hear=='other'&&!duet.S.off.length));
 await b.close()}))})().catch(e=>console.log('FAIL',e.message))
