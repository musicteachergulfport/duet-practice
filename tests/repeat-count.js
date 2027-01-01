// The large beat number: in every count-in, at the start and before each repeat, and never over the music.
const {open,ok,O}=require('./lib.js');(async()=>{await Promise.all([['whole',1180,820,'P',[16,20],true],['mid',820,1180,'S',[18,22],true],['switch off',1180,820,'P',[16,20],false],['no loop',1180,820,'P',null,true]].map(async([n,w,h,me,lp,cnt])=>{const[b,p]=await open(me,w,h);
await p.evaluate(([lp,cnt])=>{duet.S.bpm=150;duet.S.loopCount=cnt;if(lp)duet.setLoop(...lp,true);window.seen=[];const e=document.getElementById('big');let l;(function f(){const v=(e.hidden?'':e.textContent)+'|'+(document.getElementById('mlab').textContent[0]=='C'?'count':'music');if(v!=l)seen.push(l=v);requestAnimationFrame(f)})()},[lp,cnt]);
await p.click('#play');const show=lp&&cnt;let shot=false;
if(show){await p.waitForFunction(()=>duet.T.q[0]?.rep>1&&document.getElementById('big').textContent=='2',null,{timeout:15000});await p.screenshot({path:O+'count-'+n+'.png'});await p.waitForFunction(()=>duet.T.rs>1,null,{timeout:9000});await p.waitForTimeout(300)}else await p.waitForTimeout(6500);
const s=await p.evaluate(()=>seen),nums=s.filter(x=>x[0]!='|').map(x=>x[0]).join('');
const one=n=='mid'?'123412':'1234';ok(n+': counts '+(show?'at the start and before the repeat':'at the start only'),nums==(show?one+one:one)&&s.every(x=>x[0]=='|'||x.endsWith('count')),nums+' '+s.join(' '));
if(show){await p.waitForFunction(()=>!document.getElementById('big').hidden,null,{timeout:15000});await p.click('#play');ok(n+': Pause clears it',await p.evaluate(()=>document.getElementById('big').hidden))}
await b.close()}))})().catch(e=>console.log('FAIL',e.message))
