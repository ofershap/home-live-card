const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {spawn}=require('node:child_process');
const {mkdir}=require('node:fs/promises');
const port=18778, dir=process.env.EVIDENCE_DIR||'/tmp/hlc-nav', phase=process.env.PHASE||'after';
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'});
const root=`http://127.0.0.1:${port}/`;
const lum=rgb=>rgb.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
(async()=>{
try{
 await mkdir(dir,{recursive:true});
 for(let i=0;i<30;i++){try{if((await fetch(root)).ok)break;}catch{}await new Promise(r=>setTimeout(r,75));}
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
 const variants=phase==='before'?[['glass',1],['liquid',1]]:[['amber',1],['amber',0],['graphite',0],['neon',0],['glass',1],['glass',0],['liquid',1],['liquid',0]];
 for(const [palette,day] of variants){
  const context=await browser.newContext({viewport:{width:390,height:600},reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  const p=await context.newPage();p.setDefaultTimeout(4500);
  await p.goto(`${root}demo/?qa=1&lang=he&pal=${palette}&day=${day}&drop=0`);
  await p.waitForFunction(()=>EL.shadowRoot.querySelector('.nav'));
  // Reproduce a bright host or wallpaper without changing the navigation implementation.
  await p.evaluate(()=>{const s=document.createElement('style');s.textContent='.app { background:#fff!important }';EL.shadowRoot.append(s);});
  const menu=p.locator('home-live-card .nav');
  const raw=await menu.evaluate(el=>{
   const c=x=>(x.match(/[\d.]+/g)||[]).map(Number);
   const a=getComputedStyle(el), normal=el.querySelector('.nitem:not(.on)'), active=el.querySelector('.nitem.on');
   return {back:a.backgroundColor, normal:c(getComputedStyle(normal).color), active:c(getComputedStyle(active).color), activeBack:c(getComputedStyle(active).backgroundColor), gradient:a.backgroundImage, focus:c(getComputedStyle(normal).outlineColor)};
  });
  if(phase==='after'){
   const back=raw.back.match(/[\d.]+/g).map(Number);assert.equal(back.length,3,JSON.stringify(raw));assert.equal(raw.gradient,'none');
   const normal=ratio(raw.normal,back),active=ratio(raw.active,raw.activeBack), activeMarker=ratio(raw.activeBack,back);
   assert.ok(normal>=4.5&&active>=4.5&&activeMarker>=3,JSON.stringify({palette,day,normal,active,activeMarker}));
   await menu.getByRole('button',{name:'חדרים',exact:true}).click();
   assert.equal(await menu.getByRole('button',{name:'חדרים',exact:true}).getAttribute('aria-current'),'page');
   const energy=menu.getByRole('button',{name:'אנרגיה',exact:true});await energy.focus();
   await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');
   const focus=await energy.evaluate(el=>{const s=getComputedStyle(el);return {style:s.outlineStyle,color:s.outlineColor.match(/[\d.]+/g).map(Number)};});
   assert.equal(focus.style,'solid');assert.ok(ratio(focus.color,back)>=3,JSON.stringify(focus));
   await p.keyboard.press('Enter');assert.equal(await energy.getAttribute('aria-current'),'page');assert.ok(await p.locator('home-live-card .view.energy').isVisible());
   await menu.getByRole('button',{name:'סקירה',exact:true}).click();
   console.log(`${palette} ${day?'day':'night'}: labels=${normal.toFixed(2)}, active label=${active.toFixed(2)}, active marker=${activeMarker.toFixed(2)}, focus=${ratio(focus.color,back).toFixed(2)}; click and keyboard verified`);
  } else { console.log(JSON.stringify({palette,day,...raw})); }
  if(day&&['glass','liquid'].includes(palette)) await p.screenshot({path:`${dir}/${phase}-${palette}.png`});
  await context.close();
 }
 }finally{await browser.close();}
}finally{server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
