// real scheduler, whole piece, on a sped-up clock
const {open,ok}=require('./lib.js');(async()=>{const[b,p]=await open('S',1180,820,()=>{localStorage.setItem('duet:kozeluh-sonata-1',JSON.stringify({bpm:160,countIn:2}))});
const r=await p.evaluate(async()=>{let now=1;Object.defineProperty(BaseAudioContext.prototype,'currentTime',{get:()=>now});AudioScheduledSourceNode.prototype.start=function(){};AudioBufferSourceNode.prototype.start=function(){};AudioScheduledSourceNode.prototype.stop=function(){};
 const iv=setInterval(()=>now+=.14,25);document.getElementById('play').click();while(duet.T.on===true)await new Promise(r=>setTimeout(r,50));clearInterval(iv);
 const n=duet.log.filter(x=>x[0]=='n'),c=duet.log.filter(x=>x[0]=='c'),t0=c[8][1],spq=60/160;
 const w=[];duet.EV.forEach(e=>e.ns.forEach(m=>w.push([e.t,m,e.p])));let off=0,used=new Set;
 for(const[t,m,q]of w){let best=1,bi=-1;n.forEach((x,i)=>{if(!used.has(i)&&x[2]==m&&x[3]==q){const d=Math.abs(x[1]-t0-t*spq);if(d<best){best=d;bi=i}}});used.add(bi);off=Math.max(off,best)}
 return{notes:n.length,want:w.length,clicks:c.length,off}});
ok('scheduler plays every note once',r.notes==r.want,JSON.stringify(r));ok('clicks = 8 count-in + 504',r.clicks==512);ok('timing within 14 ms',r.off<.014);await b.close()})()
