const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [n,q,w,h] of [['1-start','s=start',1180,820],['2-practice-screen','s=play',1180,820],['3-practice-settings','s=practice',1180,820],['4-sound-settings','s=sound&p=P',1180,820],['5-portrait','s=play',820,1180]]){
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});p.on('pageerror',e=>console.log(n,e.message));await p.goto('file://'+__dirname+'/mockup.html?'+q);await p.waitForTimeout(300);
console.log(n,await p.evaluate(()=>[...document.querySelectorAll('button,.box,.stage,.panel,.seg')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth||e.getBoundingClientRect().bottom>innerHeight).map(e=>e.className+':'+e.textContent.slice(0,20))));
await p.screenshot({path:__dirname+'/'+n+'.png'})}await b.close()})()
