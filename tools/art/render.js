// node tools/art/render.js : draws art.html and saves the start-page pictures in the score's folder
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log('ERROR',e.message);process.exitCode=1});
 await p.goto('file://'+path.join(__dirname,'art.html'));
 for(const[n,k]of[['crochet','P'],['cavern','S']]){const d=await p.evaluate(n=>document.getElementById(n).toDataURL('image/jpeg',.76),n);const f=path.join(__dirname,'../../scores/kozeluh-sonata-1/start-'+k+'.jpg');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log(n,fs.statSync(f).size)}
 await b.close()})();
