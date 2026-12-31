const {open,ok}=require('./lib.js'),fs=require('fs');(async()=>{const[b,p]=await open('S');
const r=await p.evaluate(async()=>{const{S,T,log}=duet;S.bpm=160;S.metro=true;S.countIn=1;document.getElementById('play').click();
 const t0=performance.now();while(T.on===true&&performance.now()-t0<1000)await new Promise(r=>setTimeout(r,20));
 return{n:log.length,first:log.slice(0,8)}});console.log(JSON.stringify(r));
// offline: step the scheduler directly
const q=await p.evaluate(()=>{document.getElementById('play').click();const D=duet.D,out=[];for(const e of duet.EV)for(const n of e.ns)out.push([e.t,n,e.p].join());return out});
const s=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../scores/kozeluh-sonata-1/score.json')));const w=[];s.measures.forEach((m,i)=>Object.entries(m.staves).forEach(([k,ev])=>ev.forEach(e=>e.midi.forEach(n=>w.push([i*4+e.t,n,k[0]].join())))));
ok('all notes in player = score.json',q.length==w.length&&q.sort().join('|')==w.sort().join('|'),q.length);
const mono=await p.evaluate(()=>{let bad=0;for(let i=0;i<125*16;i++){const a=duet.xAt(i/4),b=duet.xAt((i+1)/4);if(b<=a&&(i+1)%16)bad++}return bad});ok('cursor always moves forward',mono==0,mono);
const lv=await p.evaluate(()=>[['P',0],['P',32],['P',75],['P',79],['P',111],['P',115],['P',119],['S',256],['S',260],['P',472],['S',472],['P',500]].map(([a,t])=>a+'m'+(Math.floor(t/4)+1)+'b'+(t%4+1)+'='+duet.level(a,t).toFixed(2)));console.log(lv.join(' '));
await b.close()})()
