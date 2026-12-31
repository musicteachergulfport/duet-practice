// A loop repeats evenly at a fast tempo, with a one-bar count-in, and settings saved by older versions do no harm.
const {open,ok,O}=require('./lib.js');(async()=>{const[b,p]=await open('S',1180,820,()=>localStorage.setItem('duet:kozeluh-sonata-1',JSON.stringify({bpm:190,trainer:true,add:5,every:1,spots:[{from:25,to:26,name:'x'}],loop:true,from:25,to:26,metro:false,countIn:1})));
await p.click('#play');await p.waitForTimeout(13000);const L=await p.evaluate(()=>[duet.log,duet.S.bpm,'trainer'in duet.S]);const n=L[0].filter(x=>x[0]=='n'),c=L[0].filter(x=>x[0]=='c');
ok('count-in = 4 beats at 190',Math.abs(n[0][1]-c[0][1]-240/190)<.01);
const f=n.filter(x=>x[2]==78).map(x=>x[1]),per=f.slice(1).map((x,i)=>+(x-f[i]).toFixed(3));
ok('every loop takes two measures and a count',per.length>1&&per.every(x=>Math.abs(x-12*60/190)<.01),per);
ok('the tempo stays, the old speed trainer setting is gone',L[1]==190&&!L[2]);await p.screenshot({path:O+'loop.png'});await b.close()})()
