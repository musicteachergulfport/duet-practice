const {chromium}=require('playwright');const {open,O}=require('./lib.js');
(async()=>{
 const [b,p]=await open('S',1180,820);await p.evaluate(()=>duet.setLoop(18,26,true));await p.waitForTimeout(500);await p.screenshot({path:O+'k1.png'});
 await p.click('[data-tab=rhythm]:visible');await p.click('#rgrid [data-id=bossa]');await p.waitForTimeout(400);await p.screenshot({path:O+'k2.png'});await b.close();
 const [c,q]=await open('P',820,1180);await q.evaluate(()=>duet.setLoop(32,64,true));await q.waitForTimeout(500);await q.screenshot({path:O+'k3.png'});await c.close();
 const d=await chromium.launch(),s=await d.newPage({viewport:{width:1180,height:820}});await s.goto('file://'+require('path').join(__dirname,'../dist/index.html'));await s.waitForTimeout(1500);await s.screenshot({path:O+'k4.png'});await d.close()
})()
