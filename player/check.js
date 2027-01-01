/* Test Me: the student plays alone, the iPad listens and marks the notes on the score as they are played. */
let CK=null; // {state:'opening'|'run'|'done'|'error', a, b, ...}
const TRY=()=>location.hash=='#listen-test'; // for the teacher: only at this address is the sound kept after a run, and can be shared
/* The metronome while listening: a very short tick above the notes the ear listens to. An ordinary click would be taken for a key. */
let tickB;function highTick(when,hi){if(!tickB||tickB.sampleRate!=ac.sampleRate){const n=Math.round(.03*ac.sampleRate);tickB=ac.createBuffer(1,n,ac.sampleRate);const x=tickB.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.min(1,i/(.0007*ac.sampleRate))*Math.exp(-i/(.004*ac.sampleRate))}
 log.push(['t',when,hi]);let o=ac.createBufferSource(),s=o;o.buffer=tickB;for(const[t,f]of[['highpass',7600],['highpass',7600],['lowpass',10300]]){const q=ac.createBiquadFilter();q.type=t;q.frequency.value=f;s.connect(q);s=q}const g=ac.createGain();g.gain.value=hi?2.6:1.5;s.connect(g);g.connect(busC);o.start(when);live.add(o);o.onended=()=>live.delete(o)}
/* How long the iPad takes from sending a click to hearing it: the count-in clicks, found again in the microphone. The student hears the click
   that late too, so this is where "on the beat" is. edge: [time, sharpness] pairs. */
function roundTrip(clicks,edge){const v=edge.map(e=>e[1]).sort((a,b)=>a-b);if(!v.length)return null;const thr=Math.max(8*v[v.length>>1],.2*v.at(-1)),on=[];let last=-1;for(const[t,e]of edge)if(e>thr){if(t-last>.08)on.push(t);last=t}
 let best=null;for(const o of on){const d=o-clicks[0];if(d<-.01||d>1.6)continue;const m=clicks.map(c=>on.find(x=>Math.abs(x-c-d)<.015)).map((x,i)=>x==null?null:x-clicks[i]).filter(x=>x!=null);if(m.length>=Math.max(2,clicks.length-1)&&(!best||m.length>best.length))best=m}
 return best&&best.sort((a,b)=>a-b)[best.length>>1]}
/* ---- marks on the score ---- */
const steps=m=>Math.floor(m/12)*7+[0,0,1,2,2,3,3,4,5,5,6,6][m%12];
function clearMarks(){$$('.ck').forEach(e=>e.remove());$$('.ck-right,.ck-missed').forEach(e=>e.classList.remove('ck-right','ck-missed'))}
function mark(q,k,late){q.marks?.forEach(e=>e.remove());q.marks=[];q.heads.forEach(h=>{h.el.classList.toggle('ck-right',k=='right');h.el.classList.toggle('ck-missed',k=='missed');
  if(k=='missed')q.marks.push(G.mk('circle',{class:'ck ring',cx:h.x,cy:h.y,r:175},h.el));
  if(late){const s=late>0?1:-1;q.marks.push(G.mk('path',{class:'ck arrow',d:`M${h.x+s*175} ${h.y-95}l${s*125} 95l${-s*125} 95z`},h.el))}})}
function wrongKey(c,f,h){const t=clamp(c.a+(h.at-c.t0-c.rt)/c.spq,c.a,c.b-1e-3),n=f||c.notes.slice().sort((x,y)=>Math.abs(x.q-t)-Math.abs(y.q-t)||Math.abs(x.m-h.m)-Math.abs(y.m-h.m))[0],p=n&&n.heads[0];if(!p)return;
 const half=(G.staff[0][1]-G.staff[0][0])/8,x=f?p.x+330:xAt(t),y=p.y-(steps(h.m)-steps(n.m))*half,r=90;h.x=x;G.mk('path',{class:'ck cross',d:`M${x-r} ${y-r}l${2*r} ${2*r}M${x+r} ${y-r}l${-2*r} ${2*r}`},G.m[mOf(f?f.q:t)-1].el)}
/* ---- the run ---- */
const myNotes=(a,b)=>{const by=new Map;EV.filter(e=>e.p==S.me&&!S.off.includes(e.k)&&e.t>=a-1e-6&&e.t<b-1e-6).forEach(e=>e.ns.forEach(m=>{const k=e.t+'/'+m,h=G.heads.get(e.k+'/'+k);if(!by.has(k))by.set(k,{q:e.t,m,heads:[]});if(h)by.get(k).heads.push(h)}));return[...by.values()].sort((x,y)=>x.q-y.q||x.m-y.m).map((n,id)=>({...n,id}))};
async function check(){if(!ready||CK?.state=='opening'||T.on)return;closeCard();clearMarks();const a=S.loop?S.a:Math.floor((T.view??T.pos)/LEN+1e-6)*LEN,b=S.loop?S.b:N*LEN,c=CK={state:'opening',a,b,edge:[],clicks:[],hold:[],delays:[],rec:[],notes:myNotes(a,b)};
 if(!c.notes.length){CK={state:'error',say:'There are no notes for you here. Move to another place, or switch your hands back on.'};ui();return}ui();
 try{c.ear=await openEar(f=>{if(CK!=c||c.state!='run')return;c.now=f.t;if(!c.judge){if(f.t>c.start-c.ear.offset()-.5)c.hold.push(f);if(f.t<c.start-c.ear.offset()-.06)return;listenFrom(c);c.hold.forEach(g=>c.judge.frame(g.t,g.P));return}c.judge.frame(f.t,f.P)},
   (x,t,busy)=>{c.busy=busy;if((TRY()||!c.rec.length)&&c.rec.length<25000)c.rec.push({t,b:x});if(c.judge)return;let e=0;for(let i=2;i<x.length;i++){e=Math.max(e,Math.abs(x[i]-2*x[i-1]+x[i-2]));if(i%128==127){c.edge.push([t+(i-64)/ac.sampleRate,e]);e=0}}});
  if(CK!=c){c.ear.close();return}
  c.spq=60/S.bpm/BEAT;c.bpm=S.bpm;c.state='run';T.check=c;tab=null;stopSample();T.on=true;seek(a);T.view=a;T.rep=1;T.q=[];T.time=ac.currentTime+.7;T.count=T.total=count(S.countIn||1,a);c.start=T.time+T.count*c.spq;tick();raf();wake(true);ui()}
 catch(e){console.warn(e);c.ear?.close();CK={state:'error',say:e.name=='NotAllowedError'?'The microphone is not allowed. In Safari, tap the icon at the left of the address, then Website Settings, and set Microphone to Allow.':'The microphone could not be opened. '+e.message};ui()}}
function listenFrom(c){const off=c.ear.offset();c.t0=c.start-off;c.heard=roundTrip(c.clicks.map(x=>x-off),c.edge);let keep;try{keep=+localStorage.getItem('duet:trip')||0;if(c.heard!=null)localStorage.setItem('duet:trip',c.heard)}catch(e){}c.rt=c.heard??(keep||.2);
 c.notes.forEach(n=>n.t=c.t0+(n.q-c.a)*c.spq);const lateBy=Math.max(.12,.2*c.spq*BEAT);
 c.judge=listenJudge(c.notes,(k,q,i)=>{if(k=='extra'){wrongKey(c,q,i);return}const late=k=='right'&&Math.abs(i.off)>lateBy?i.off:0;q.off=i.off;q.late=late;mark(q,k,late);if(k=='right'&&!late)c.delays.push(c.now+.07-i.at)},{shift:c.rt,learn:false,to:c.t0+(c.b-c.a)*c.spq-.05,from:c.t0+c.rt-Math.min(.3,.45*c.spq*BEAT)})}
/* called by stop(): the end was reached, or Pause was pressed */
function endCheck(){const c=T.check;T.check=null;c.ear.close();if(!c.judge){CK=null;tab='test';return}
 const d=c.judge.done(c.now),A=c.judge.all.filter(q=>q.st),per={};A.forEach(q=>{const p=per[mOf(q.q)]??={bad:0,off:[]};if(q.st=='missed')p.bad++;if(q.st=='right')p.off.push(q.off)});c.judge.extras.forEach(h=>{const m=mOf(clamp(c.a+(h.at-c.t0-c.rt)/c.spq,c.a,c.b-1e-3));(per[m]??={bad:0,off:[]}).bad+=h.for==null?1:.25});
 const med=l=>l.slice().sort((x,y)=>x-y)[l.length>>1],late=[],early=[],bad=[];for(const m in per){const p=per[m];if(p.bad>=1)bad.push(+m);if(p.off.length>1){const o=med(p.off);if(o>.12)late.push(+m);else if(o<-.12)early.push(+m)}}
 const list=l=>{const g=[];l.forEach(m=>g.length&&g.at(-1)[1]==m-1?g.at(-1)[1]=m:g.push([m,m]));const s=g.slice(0,3).map(x=>rng(...x));return(g.length==1&&g[0][0]==g[0][1]?'measure ':'measures ')+(s.length>1?s.slice(0,-1).join(', ')+' and '+s.at(-1):s[0])};
 const quiet=!d.right&&!d.extra,w=[`${d.right} of ${d.total} notes right.`];if(quiet)w.splice(0,1,'No piano was heard.');else{if(late.length)w.push(`Late in ${list(late)}.`);if(early.length)w.push(`Early in ${list(early)}.`);if(!late.length&&!early.length&&d.right>5)w.push('Steady.');if(d.unsure)w.push(`Not sure about ${d.unsure}.`);if(bad.length)w.push(`Look again at ${list(bad)}.`)}
 const all=[...new Set([...bad,...late,...early])].sort((x,y)=>x-y),src=bad.length?bad:all;let z=null;if(src.length&&!quiet){const k=src.slice().sort((x,y)=>per[y].bad-per[x].bad)[0];let p=k,q=k;while(src.includes(p-1))p--;while(src.includes(q+1))q++;z=[(p-1)*LEN,q*LEN]}
 /* The two figures of the card. Notes: right ones out of all the app could judge, keys that belong to no note counted against; where it is not sure it says so and does not
    count the note. Timing: right notes that were on the beat (no arrow). Rounded down, so that 100 is really all of them. */
 const lost=new Set(A.filter(q=>q.st=='missed'));c.judge.extras.forEach(h=>{if(h.for!=null)lost.forEach(q=>q.id===h.for&&lost.delete(q))});
 const stray=c.judge.extras.filter(h=>{if(h.for!=null)return false;const t=c.a+(h.at-c.t0-c.rt)/c.spq,q=[...lost].filter(q=>Math.abs(q.q-t)*c.spq<.35).sort((x,y)=>Math.abs(x.m-h.m)-Math.abs(y.m-h.m))[0];if(q)lost.delete(q);return !q}).length, // a wrong key in place of a missed note is one mistake, not two
  ok=A.filter(q=>q.st=='right'),beat=ok.filter(q=>!q.late).length,sure=d.right+d.missed+stray,pct=(x,n)=>n?Math.floor(100*x/n+1e-9):null,lastQ=Math.max(c.a,...A.map(q=>q.q)),
  res=quiet||!sure?null:{a:c.a,b:d.total<c.notes.length?Math.min(c.b,mOf(lastQ)*LEN):c.b,bpm:c.bpm,notes:pct(d.right,sure),timing:pct(beat,ok.length),right:d.right,of:d.right+d.missed,stray,unsure:d.unsure,beat,say:w.slice(1).filter(x=>!/^(Steady|Not sure)/.test(x)).join(' ')};
 CK={state:'done',say:w.join(' '),d,res,worst:z,rec:c.rec,rep:{part:S.me,bpm:c.bpm,from:c.a,to:c.b,off:S.off,rate:ac.sampleRate,settings:c.ear.settings,offset:+c.ear.offset().toFixed(4),clicks:c.clicks,start:c.start,recStart:c.rec[0]?.t,roundTrip:c.heard,used:c.rt,processor:+(c.busy||0).toFixed(3),markMs:c.delays.length?Math.round(med(c.delays)*1000):null,lagMs:Math.round(c.ear.lag()*1000),result:d,notes:c.judge.all.map(q=>[q.m,q.q,q.st,+q.p.toFixed(3),q.off==null?null:Math.round(q.off*1000)]),extras:c.judge.extras.map(h=>[h.m,+(h.at-c.t0-c.rt).toFixed(3),+h.p.toFixed(3)])}};tab='test';if(res)showCard(res,z)}
async function shareCheck(){const{rec,rep}=CK,n=rec.reduce((s,r)=>s+r.b.length,0),d=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>[...t].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0))),R=Math.round(ac.sampleRate);s(0,'RIFF');d.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,R,true);d.setUint32(28,R*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,n*2,true);let o=44;for(const r of rec)for(const v of r.b){d.setInt16(o,clamp(v,-1,1)*32767,true);o+=2}
 const F=[new File([d.buffer],`check-${rep.part}-${mOf(rep.from)}-${rep.bpm}.wav`,{type:'audio/wav'}),new File([JSON.stringify(rep)],`check-${rep.part}-${mOf(rep.from)}-${rep.bpm}.txt`,{type:'text/plain'})];
 if(navigator.canShare?.({files:F})){try{await navigator.share({files:F})}catch(e){}}else for(const f of F){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}}
/* ---- the score card ---- */
const GRADE=p=>p==null?['','']:p>=100?['full','Perfect']:p>=90?['high','Strong']:p>=70?['mid','Getting there']:['low','Keep practicing'];
function closeCard(){const o=$('card');if(!o)return;o.remove();$('play').focus({preventScroll:true})}
function showCard(r,z){closeCard();const mk=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e},o=mk('div','over'),k=mk('div','score-card');o.id='card';k.setAttribute('role','dialog');k.setAttribute('aria-modal','true');k.setAttribute('aria-labelledby','cardt');
 const one=mOf(r.a)==mOf(r.b-1e-3)&&whole(r.a,r.b),h=mk('h2','',(one?'Measure ':'Measures ')+label(r.a,r.b)),hands=part(S.me).staves.filter(s=>!S.off.includes(s)),only=hands.length==1?(hands[0]==part(S.me).staves[0]?', right hand':', left hand'):'';h.id='cardt';
 const tile=(name,p,line)=>{const[c,w]=GRADE(p);return mk('div',c,mk('h3','',name),mk('b','',p==null?'–':''+p,p==null?'':mk('small','','%')),mk('strong','',w),mk('span','',line))};
 const say=[r.stray?r.stray==1?'1 extra key was played, which counts as a mistake.':`${r.stray} extra keys were played, which count as mistakes.`:'',r.say,r.unsure?`${r.unsure} ${r.unsure==1?'note was':'notes were'} too unclear to judge and ${r.unsure==1?'is':'are'} not counted.`:''].filter(Boolean).join(' ');
 const B=(t,c,f)=>{const b=mk('button','btn '+c,t);b.onclick=f;return b},acts=mk('div','acts',B('See my notes','first',closeCard));
 if(z&&!(S.loop&&S.a==z[0]&&S.b==z[1]))acts.append(B('Loop '+label(...z),'',()=>{closeCard();setLoop(...z,true)}));acts.append(B('Try again','last',()=>check()));
 k.append(h,mk('p','',part(S.me).name+only+' at '+r.bpm+' bpm'),mk('div','res',tile('Notes correct',r.notes,`${r.right} of ${r.of}`),tile('Timing correct',r.timing,r.timing==null?'No right notes to time':`${r.beat} of ${r.right} on the beat`)),mk('p','say',say),acts);
 o.append(k);o.onclick=e=>{if(e.target==o)closeCard()};document.body.append(o);acts.firstChild.focus({preventScroll:true});if(!calm.matches){o.animate([{opacity:0},{opacity:1}],{duration:200});k.animate([{transform:'translateY(18px) scale(.98)'},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.3,1)'})}}
/* ---- the Test Me panel: one row, so the score keeps its room ---- */
function drawCheck(){const r=$('chk');r.replaceChildren();const p=document.createElement('p'),st=CK?.state,B=(t,f,on)=>{const b=document.createElement('button');b.className='btn'+(on?' on':'');b.textContent=t;b.onclick=f;r.append(b);return b};
 p.textContent=CK?.say||(st=='opening'?'Opening the microphone…':`Play ${S.loop?'the loop':'from here'} alone. The app listens and marks your notes. The sound stays on this device.`);r.append(p);
 if(st=='done'){if(CK.worst){const[a,b]=CK.worst;if(!(S.loop&&S.a==a&&S.b==b))B('Loop '+label(a,b),()=>{setLoop(a,b,true)});}if(TRY())B('Share recording',shareCheck)}
 B(st=='done'?'Try again':'Start',()=>{check()},true).disabled=st=='opening'||!ready}
addEventListener('hashchange',()=>ui());
