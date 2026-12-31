"""Frame times in Safari's engine (WebKitGTK): scrolling with and without a loop, dragging a loop, playing. 17 ms a frame is 60 per second.
Needs: apt-get install webkit2gtk-driver xvfb. Optional arguments: page address, port."""
import subprocess,time,json,sys,urllib.request,os,signal
port=int(sys.argv[2]) if len(sys.argv)>2 else 4455
page='file://'+os.path.join(os.path.dirname(os.path.abspath(__file__)),'../dist/index.html') if len(sys.argv)<2 else sys.argv[1]
env=dict(os.environ,GDK_BACKEND='x11',LIBGL_ALWAYS_SOFTWARE='1',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',NO_AT_BRIDGE='1')
JS=r'''const done=arguments[arguments.length-1];(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<300&&!(window.duet&&duet.S&&duet.playable());i++)await W(100);document.querySelector('#pick [data-v=P]').click();await W(1500);
const out=[innerWidth+'x'+innerHeight+' dpr '+devicePixelRatio],el=document.getElementById('stage');
const run=async(n,ms,fn)=>{const a=[],b=[];let l=0;const t0=performance.now();await new Promise(r=>{const f=t=>{const s=performance.now();if(l)a.push(t-l);l=t;fn&&fn(t);document.body.offsetWidth;b.push(performance.now()-s);performance.now()-t0<ms?requestAnimationFrame(f):r()};requestAnimationFrame(f)});const q=a.slice(3).sort((x,y)=>x-y),z=b.slice(3).sort((x,y)=>x-y),p=(q,k)=>q[Math.min(q.length-1,q.length*k|0)].toFixed(1);out.push(`${n}: frame median ${p(q,.5)} 95% ${p(q,.95)} worst ${p(q,1)} | own work median ${p(z,.5)} 95% ${p(z,.95)} worst ${p(z,1)}`)};
const wh=()=>el.dispatchEvent(new WheelEvent('wheel',{deltaX:14,bubbles:true,cancelable:true}));
duet.S.loop=false;duet.go(160);await W(900);await run('plain scroll',2500,wh);await W(1200);duet.setLoop(156,176,true);await W(900);await run('loop scroll',2500,wh);await W(1200);
duet.S.countIn=0;duet.setLoop(156,176,true);await W(900);
const pe=(t,x)=>el.dispatchEvent(new PointerEvent(t,{pointerId:1,pointerType:'mouse',isPrimary:true,clientX:x,clientY:Y,button:0,buttons:1,bubbles:true,cancelable:true}));el.setPointerCapture=()=>{};
const Y=duet.at(168,true)[1]+20,X=duet.at(176,true)[0];let k=0;pe('pointerdown',X);await run('dragging a loop end',2500,()=>{pe('pointermove',X-150-150*Math.cos(++k/20))});pe('pointerup',X-100);out.push('loop '+duet.S.a+'-'+duet.S.b);await W(900);
duet.setLoop(156,164,true);await W(900);document.getElementById('play').click();await run('loop playing',6000);document.getElementById('play').click();await W(400);
done(out.join('\n'))})().catch(e=>done('ERR '+e.stack));
'''
d=':%d'%(port-4400)
x=subprocess.Popen(['Xvfb',d,'-screen','0','2500x1800x24'],stderr=subprocess.DEVNULL);env['DISPLAY']=d;env['GDK_SCALE']=os.environ.get('SC','1');time.sleep(1)
w=subprocess.Popen(['WebKitWebDriver','--port=%d'%port],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def rq(m,p,b=None):
    r=urllib.request.Request('http://127.0.0.1:%d%s'%(port,p),method=m,data=json.dumps(b).encode() if b is not None else None,headers={'Content-Type':'application/json'})
    try:return json.load(op.open(r,timeout=100))['value']
    except urllib.error.HTTPError as e:return {'ERR':e.read().decode()[:600]}
try:
    s=rq('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']}}}})
    if 'sessionId' not in s: print(s);sys.exit()
    S='/session/'+s['sessionId'];print(s['capabilities'].get('browserVersion'))
    rq('POST',S+'/timeouts',{'script':90000,'pageLoad':90000});rq('POST',S+'/window/rect',{'width':1180,'height':820})
    print('nav',rq('POST',S+'/url',{'url':page}))
    js=JS
    r=rq('POST',S+'/execute/async',{'script':js,'args':[]});print(r if isinstance(r,str) else json.dumps(r,indent=0))
finally:
    w.terminate();x.terminate()
