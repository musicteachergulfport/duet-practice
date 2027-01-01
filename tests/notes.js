// The page holds the score: every note, every slur, and a cursor that only moves forward.
const {open,ok}=require('./lib.js'),fs=require('fs'),path=require('path');(async()=>{const[b,p]=await open('S'),s=JSON.parse(fs.readFileSync(path.join(__dirname,'../scores/kozeluh-sonata-1/score.json')));
const q=await p.evaluate(()=>duet.EV.flatMap(e=>e.ns.map(n=>[e.t,n,e.p].join()))),w=[],sl={P:0,S:0};s.measures.forEach((m,i)=>Object.entries(m.staves).forEach(([k,ev])=>ev.forEach(e=>{e.slurStart&&sl[k[0]]++;e.midi.forEach(n=>w.push([i*4+e.t,n,k[0]].join()))})));
ok('all notes in player = score.json',q.length==w.length&&q.sort().join('|')==w.sort().join('|'),q.length);
const r=await p.evaluate(()=>['P','S'].map(k=>document.querySelectorAll('.strip .slur.pt-'+k).length));ok('slurs per part match the score',r[0]==sl.P&&r[1]==sl.S,r);
const mono=await p.evaluate(()=>{let bad=0;for(let i=0;i<125*16;i++)if(duet.xAt((i+1)/4)<=duet.xAt(i/4)&&(i+1)%16)bad++;return bad});ok('cursor always moves forward',mono==0,mono);await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
