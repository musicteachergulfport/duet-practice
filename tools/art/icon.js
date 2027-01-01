// node tools/art/icon.js : draws icon.html and saves the Home Screen icons in player/
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();for(const s of[180,512]){const p=await b.newPage({viewport:{width:s,height:s}});await p.goto('file://'+path.join(__dirname,'icon.html'));await p.screenshot({path:path.join(__dirname,'../../player/icon-'+s+'.png')})}await b.close()})();
