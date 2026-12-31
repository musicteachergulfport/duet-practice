const {open,ok,O}=require('./lib.js');(async()=>{const[b,p]=await open('P',820,1180,()=>localStorage.setItem('duet:kozeluh-sonata-1',JSON.stringify({bpm:160,countIn:0})));
await p.click('#map button:nth-child(15)',{force:true});await p.click('#next');await p.click('#next');await p.click('#next');await p.click('#play');await p.waitForTimeout(3500);await p.screenshot({path:O+'end.png'});await p.waitForTimeout(6500);
ok('stops at end, returns to 1',await p.evaluate(()=>duet.T.on)===false&&await p.textContent('#mnum')=='1',await p.textContent('#mnum'));await b.close()})()
