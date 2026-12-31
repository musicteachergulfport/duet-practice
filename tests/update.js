// A newer version on the server: the Update button appears, and one tap shows the new version.
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),path=require('path'),{ok,O}=require('./lib.js');
(async()=>{const dir=O+'site',src=path.join(__dirname,'../dist/index.html'),html=fs.readFileSync(src,'utf8');fs.mkdirSync(dir,{recursive:true});fs.copyFileSync(path.join(__dirname,'../player/sw.js'),dir+'/sw.js');
const wait=t=>new Promise(r=>setTimeout(r,t)),put=async n=>{await wait(1100);fs.writeFileSync(dir+'/index.html',html.replace('</body>',`<i id="ver" hidden>${n}</i></body>`))};await put(1);
const s=spawn('python3',['-m','http.server','8766','-d',dir],{stdio:'ignore'});await wait(800);const b=await chromium.launch();try{const p=await(await b.newContext({viewport:{width:820,height:1180}})).newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
const ready=()=>p.waitForFunction(()=>window.duet&&duet.complete),ver=()=>p.textContent('#ver'),up='#upd';
await p.goto('http://localhost:8766/');await ready();await p.evaluate(()=>navigator.serviceWorker.ready);await wait(1500);ok('first visit: no button',!await p.isVisible(up));
await p.reload();await ready();await wait(1500);ok('nothing new: no button',!await p.isVisible(up));
await put(2);await p.reload();await ready();const was=await ver();await p.waitForSelector(up,{timeout:15000});await p.screenshot({path:O+'update.png'});ok('new version: opens the old one, offers the update',was=='1',was);
await p.click(up);await wait(500);await ready();ok('one tap shows the new version',await ver()=='2');await wait(1500);ok('then the button is gone',!await p.isVisible(up));
// waking up later, already past the start page
await p.click('#pick [data-v=P]');await put(3);await p.evaluate(()=>{const n=Date.now;Date.now=()=>n()+1e6;document.dispatchEvent(new Event('visibilitychange'))});await p.waitForSelector('#info .upd',{timeout:15000});await p.screenshot({path:O+'update2.png'});
await p.click('#play');await wait(400);ok('hidden while playing',!await p.isVisible('#info .upd'));await p.click('#play');await p.click('#info .upd');await wait(500);await ready();ok('update above the score works',await ver()=='3');
}finally{await b.close();s.kill()}})().catch(e=>console.log('FAIL',e.message))
