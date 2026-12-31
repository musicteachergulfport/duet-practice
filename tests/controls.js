const {open,ok,O}=require('./lib.js');(async()=>{const[b,p]=await open(null);
ok('no part preselected',await p.evaluate(()=>duet.S.me===null));await p.click('#pick [data-v=P]');
await p.click('#map button:nth-child(4)',{force:true});ok('section jumps to 27',await p.textContent('#mnum')=='27');
await p.click('#next');ok('next',await p.textContent('#mnum')=='28');
await p.click('.app [data-tab=practice]:visible');await p.click('[data-step=bm] button:last-child');ok('step to 33',await p.evaluate(()=>duet.S.b)==33*4);
await p.click('#save');ok('spot saved',(await p.locator('.spot').count())==2);
await p.locator('.spot .sq').nth(1).click();ok('spot removed',(await p.locator('.spot').count())==1);
for(let i=0;i<5;i++){await p.dispatchEvent('#tap','pointerdown');await p.waitForTimeout(600)}const t=await p.evaluate(()=>duet.S.bpm);ok('tap tempo ~100',Math.abs(t-100)<=5,t);
await p.click('.app [data-tab=sound]:visible');await p.click('[data-set=view] [data-v="3"]');ok('3 measures',await p.evaluate(()=>duet.G.n)==3);await p.click('[data-set=view] [data-v="0"]');
await p.click('.app [data-tab=sound]:visible');
await p.click('[data-set=hear]:visible [data-v=mine]');
// clef in margin at bars with changes
for(const m of [30,32,33,49,57,58,98,101]){await p.evaluate(m=>{const s=duet.S;s.loop=false},m);}
await p.click('#map button:nth-child(7)',{force:true});await p.screenshot({path:O+'m49.png'});
await p.click('#map button:nth-child(15)',{force:true});await p.click('#play');await p.waitForTimeout(4000);ok('playing',await p.evaluate(()=>duet.T.on)===true);
await p.click('#play');ok('paused',await p.evaluate(()=>duet.T.on)===false);await p.click('.seg.part [data-v=S]');
const m1=await p.textContent('#mnum');await p.waitForTimeout(300);ok('pause keeps place',m1==await p.textContent('#mnum'),m1);
await p.waitForTimeout(300);await p.reload();ok('settings remembered',await p.evaluate(()=>duet.S.hear)=='mine');ok('part asked again',await p.locator('#start').isVisible());await b.close()})()
