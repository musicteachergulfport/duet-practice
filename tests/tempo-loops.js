const {open,ok}=require('./lib.js');(async()=>{const[b,p]=await open('S',1180,820,()=>localStorage.setItem('duet:kozeluh-sonata-1',JSON.stringify({bpm:190,trainer:true,add:5,every:1,loop:true,from:25,to:26,metro:false,countIn:1})));
await p.click('#play');await p.waitForTimeout(16500);const L=await p.evaluate(()=>[duet.log,duet.S.bpm]);const n=L[0].filter(x=>x[0]=='n'),c=L[0].filter(x=>x[0]=='c');
const st=n.filter(x=>x[2]==78&&x[3]=='P').map(x=>x[1]);console.log('clicks',c.length,'bpm now',L[1]);
const t0=c[0][1],s1=n[0][1];ok('count-in = 4 beats at 190',Math.abs(s1-t0-240/190)<.01,(s1-t0).toFixed(3));
const F5s=n.filter(x=>x[2]==78).map(x=>x[1]);const per=F5s.slice(1).map((x,i)=>+(x-F5s[i]).toFixed(3));
ok('loop periods at 190 then 195',Math.abs(per[0]-(8*60/190+4*60/195))<.01&&Math.abs(per[1]-(8*60/195+4*60/200))<.01,per);
ok('goes to 200 max',L[1]==200);await p.screenshot({path:require('./lib.js').O+'loop.png'});await b.close()})()
