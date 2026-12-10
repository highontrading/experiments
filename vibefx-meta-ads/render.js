// node render.js <timeline.json> <out.mp4|stills:t1,t2,...> 
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const tl=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3];
 const b=await chromium.launch({args:['--allow-file-access-from-files','--disable-web-security']});const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('console',m=>console.log('[pg]',m.text()));p.on('pageerror',e=>console.log('[err]',e.message));
 await p.addInitScript(`window.TL=${JSON.stringify(tl)}`);await p.goto('file:///tmp/ad/src/engine.html');await p.evaluate(()=>document.fonts.ready);
 if(out.startsWith('stills:')){const ts=out.slice(7).split(',').map(Number);for(const t of ts){await p.evaluate(t=>render(t),t);await p.screenshot({path:`/tmp/ad/stills/${tl.ad}_${t.toFixed(2)}.jpg`,type:'jpeg',quality:85})}await b.close();return}
 const N=Math.round(tl.total*30);const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-r','30',out],{stdio:['pipe','inherit','inherit']});
 const t0=Date.now();for(let f=0;f<N;f++){await p.evaluate(t=>render(t),f/30);const buf=await p.screenshot({type:'jpeg',quality:93});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%150==0)console.log(tl.ad,f,'/',N,((Date.now()-t0)/1000).toFixed(0)+'s')}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',out)})();
