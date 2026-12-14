const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {spawn}=require('node:child_process');
const {mkdir}=require('node:fs/promises');
const assert=require('node:assert/strict');
const out=process.env.EVIDENCE_DIR || '/tmp/hlc-evidence';
const port=process.env.HLC_PORT || '18766';
const server=spawn('python3',['-m','http.server',port,'--bind','127.0.0.1'],{stdio:'ignore'});
const url=`http://127.0.0.1:${port}/demo/?qa=1`;
async function main(){
 try {
  await mkdir(out,{recursive:true});
  for(let i=0;i<25;i++){try{if((await fetch(url)).ok)break;}catch{} await new Promise(r=>setTimeout(r,100));}
  const b=await chromium.launch({executablePath:process.env.CHROME_BIN || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const errs=[];
  const shot=async(p,name)=>{await p.screenshot({timeout:6000,path:`${out}/${name}.png`,animations:'allow'});};
  const run=async(w,h,qs)=>{
   const ctx=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',deviceScaleFactor:1});
   await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on('pageerror',e=>errs.push(String(e)));
   await p.goto(url+qs); await p.waitForFunction(()=>!!window.EL?.shadowRoot?.querySelector('.view'));
   return [p,ctx];
  };
  try {
   for(const [w,h,tag] of [[1440,960,'desktop'],[390,844,'mobile'],[390,650,'short'],[390,600,'shortest']]){
    const [p,c]=await run(w,h,'&lang=auto&locale=he-IL&pal=liquid&drop=0'); const card=p.locator('home-live-card');
    assert.equal(await card.getAttribute('dir'),'rtl'); assert.equal(await card.getAttribute('lang'),'he');
    assert.ok(await p.getByText('חדרים',{exact:true}).count());
    const d=await p.evaluate(()=>{const s=EL.shadowRoot,b=s.querySelector('.side'),m=s.querySelector('.main');return {overflow:document.documentElement.scrollWidth>innerWidth,positions:[b.getBoundingClientRect().x,m.getBoundingClientRect().x],error:!!s.querySelector('.empty')?.textContent.includes('שגיאה')};});
    assert.ok(!d.overflow&&!d.error,JSON.stringify(d)); if(w>900) assert.ok(d.positions[0]>d.positions[1],JSON.stringify(d));
    if(h>=800) await shot(p,`he-${tag}-overview`);
    assert.ok(await card.getByText('רוח',{exact:false}).first().count(),'weather wind label not translated');
    assert.ok(await p.evaluate(()=>EL.shadowRoot.querySelector('.hchip b').textContent && [...EL.shadowRoot.querySelectorAll('.hchip b')].some(b=>b.textContent.includes('\u2066')&&b.textContent.includes('%'))),'no isolated percent');
    if(w<900){
     const nav=card.locator('.nav .nitem');const a=await nav.first().boundingBox(),z=await nav.last().boundingBox();assert.ok(a.x>z.x,'mobile navigation did not mirror');
     await nav.filter({hasText:'חדרים'}).click();
     const tabs=card.locator('.tabs');assert.ok(await tabs.isVisible());
     await tabs.getByRole('button',{name:'מטבח'}).click();assert.equal(await tabs.getByRole('button',{name:'מטבח'}).getAttribute('class'),'on');
     await tabs.getByRole('button',{name:'סלון'}).click();
     if(h>=800) await shot(p,`he-${tag}-room`);
     await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
     const reachable=await p.evaluate(()=>{
      const root=EL.shadowRoot, r=root.querySelector('.view.room');
      const nav=root.querySelector('.nav').getBoundingClientRect();
      const rows=[...r.querySelectorAll('.chips button:not([disabled])')];
      const targets=rows.map(row=>{const b=row.getBoundingClientRect();const hit=root.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2);return {endBottom:b.bottom,navTop:nav.top,targetInside:hit===row||row.contains(hit),top:b.top};});
      return {targets,bubble:getComputedStyle(root.querySelector('.bub')).display};
     });
     assert.equal(reachable.bubble,'none');
     assert.ok(reachable.targets.length>=2 && reachable.targets.every(x=>x.top>=0 && x.endBottom<x.navTop && x.targetInside),JSON.stringify(reachable));
     for(const target of ['binary_sensor.patio_door','binary_sensor.living_window']){
      await p.evaluate(()=>{EL.addEventListener('hass-more-info',e=>window.lastMoreInfo=e.detail.entityId,{once:true});});
      await card.locator(`.view.room button[data-v="${target}"]`).click();
      assert.equal(await p.evaluate(()=>window.lastMoreInfo),target);
     }
     await card.locator('.view.room button:not([disabled])').last().click();
     if(h===600) await shot(p,'he-short-room-bottom');
     const power=card.locator('[data-a="lset"][data-v="light.living_floor_lamp|25"]').first();
     await power.click();
     assert.ok((await p.evaluate(()=>window.demoCalls||[])).some(a=>a.domain==='light'&&a.service==='turn_on'&&a.data.brightness_pct===25));
     const light=card.locator('[data-a="det"][data-v="light.living_floor_lamp"]').first();
     if(await light.count()){await light.click();await card.getByRole('button',{name:'חזרה',exact:true}).click(); assert.ok(await card.locator('.view.room').isVisible());}
    }
    if(w>900) await card.locator('.side').getByRole('button',{name:'אנרגיה',exact:true}).click();
    else await card.locator('.nav').getByRole('button',{name:'אנרגיה',exact:true}).click();
    assert.ok(await card.locator('.view.energy').isVisible());
    if(w>900) await shot(p,`he-${tag}-energy`);
    if(w>900) await card.locator('.side').getByRole('button',{name:'אבטחה',exact:true}).click();
    else await card.locator('.nav').getByRole('button',{name:'אבטחה',exact:true}).click();
    assert.ok(await card.locator('.view.sec').isVisible());
    if(h>=800) await shot(p,`he-${tag}-security`);
    await card.locator('button[data-a="pin"]').first().click();
    const keys=card.locator('.pkeys'); assert.equal(await keys.evaluate(x=>getComputedStyle(x).direction),'ltr');
    await keys.getByRole('button',{name:'1',exact:true}).click(); await keys.getByRole('button',{name:'מחיקה',exact:true}).click(); assert.ok(await keys.getByRole('button',{name:'אישור',exact:true}).isDisabled());
    if(h===844) await shot(p,'he-mobile-alarm');
    await card.getByRole('button',{name:'ביטול',exact:true}).click();
    assert.deepEqual(await p.evaluate(()=>(window.demoCalls||[]).filter(x=>x.domain==='alarm_control_panel')),[]);
    await c.close(); console.log(`PASS Hebrew ${w}x${h}: mirrored navigation, views, alarm canceled; short layouts also click room contacts and simulated lights`);
   }
   for(const [lang,locale,dir,label,exp] of [['en','he-IL','ltr','Rooms','en'],['auto','de-DE','ltr','Räume','de'],['auto','iw_IL','rtl','חדרים','he'],['auto','fr-FR','ltr','Rooms','en']]){
    const [p,c]=await run(390,844,`&lang=${lang}&locale=${locale}&pal=liquid&drop=0`);const card=p.locator('home-live-card');assert.equal(await card.getAttribute('dir'),dir);assert.equal(await card.getAttribute('lang'),exp);assert.ok(await card.locator('.nav').getByRole('button',{name:label,exact:true}).isVisible());
    if(locale==='he-IL') await shot(p,'en-mobile-overview');
    if(locale==='fr-FR'){
      await p.evaluate(()=>{EL.hass={...EL._hass,locale:{language:'he'}};});assert.equal(await card.getAttribute('dir'),'rtl');
      assert.ok(await card.locator('.nav').getByRole('button',{name:'חדרים',exact:true}).isVisible());
      await p.evaluate(()=>{const x=document.createElement('home-live-card');x.setConfig({...EL._c,language:'en'});document.body.append(x);x.hass=EL._hass;EL._render();});
      assert.equal(await card.first().getAttribute('lang'),'he');assert.equal(await card.last().getAttribute('lang'),'en');
    }
    await c.close();console.log(`PASS ${lang}/${locale}: ${exp} ${dir}, correct navigation`);
   }
   for(const [lang,wind,water,fan,swing,dimmer,error,picker] of [
    ['he','רוח','מצב אוטומטי','אוטומטי','אנכי','החליקו לשינוי הבהירות','יש להוסיף לפחות חדר אחד','לוח בית חכם'],
    ['en','Wind','Mode Auto','Auto','Vertical','Swipe to dim','Add at least one room','Full-screen home dashboard'],
    ['de','Wind','Modus Auto','Auto','Vertikal','Wischen zum Dimmen','Mindestens einen Raum','Vollbild-Übersicht']
   ]) {
    const [p,c]=await run(390,844,`&lang=${lang}&pal=liquid&drop=0`);const card=p.locator('home-live-card');
    const info=await p.evaluate(({lang})=>{
     document.documentElement.lang=lang;
     const desc=window.customCards.find(x=>x.type==='home-live-card').description;
     let missing='';try{document.createElement('home-live-card').setConfig({language:lang,rooms:[]});}catch(e){missing=e.message;}
     return {desc,missing};
    },{lang});assert.ok(info.desc.includes(picker),info.desc);assert.ok(info.missing.includes(error),info.missing);
    assert.ok((await card.locator('.wm').textContent()).includes(wind));
    await card.locator('.nav .nitem').nth(2).click();assert.ok((await card.locator('.view.energy .panel .ph').allTextContents()).some(x=>x.includes(water)),JSON.stringify(await card.locator('.view.energy .panel .ph').allTextContents()));
    if(lang==='he'){
      assert.ok((await card.locator('.view.energy .flow svg text').allTextContents()).some(t=>t.includes('\u2066910 W\u2069')));
      const box=card.locator('.view.energy .panel').filter({hasText:'מים חמים'}).first();
      await box.evaluate(el=>el.scrollIntoView({block:'center'}));await shot(p,'he-followup-water-mode');
     }
    await card.locator('.nav .nitem').last().click();
    assert.ok(await card.locator('.trul').filter({visible:true}).count());
    assert.ok(await card.locator(`.trul[aria-label="${dimmer}"]`).count());
    await p.evaluate(()=>{const states={...EL._hass.states};const prev=states['climate.living'];const attrs={...prev.attributes,hvac_modes:['heat','cool','off']};delete attrs.temperature;states['climate.living']={...prev,last_updated:'detail-ready',attributes:attrs};EL.hass={...EL._hass,states};});
    await card.locator('[data-a="det"][data-v="climate.living"]').first().click();
    const chips=card.locator('.view.det .chip');assert.ok(await chips.filter({hasText:fan}).count());assert.ok(await chips.filter({hasText:swing}).count());
    if(lang==='he'){
      await shot(p,'he-followup-climate-modes');
      await card.locator('[data-a="hvac"][data-v="cool"]').click();
      const calls=await p.evaluate(()=>window.demoCalls);assert.equal(calls.at(-1).data.hvac_mode,'cool');
      await p.evaluate(()=>{const states={...EL._hass.states};const prev=states['climate.living'];states['climate.living']={...prev,last_updated:'change',attributes:{...prev.attributes,fan_mode:'Vendor Custom'}};EL.hass={...EL._hass,states};});
      assert.ok(await chips.getByText('Vendor Custom',{exact:true}).count());
      await p.evaluate(()=>{const states={...EL._hass.states};const prev=states['climate.living'];states['climate.living']={...prev,last_updated:'change2',attributes:{...prev.attributes,fan_mode:'unavailable'}};EL.hass={...EL._hass,states};});
      assert.ok(await chips.getByText('לא זמין',{exact:true}).count());
    }
    await c.close();console.log(`PASS ${lang} residual labels: picker and validation, dimmer accessibility, water, fan and swing; Hebrew mocked raw API value and fallback`);
   }
   for (const palette of ['amber','graphite','neon','glass','liquid']) {
    const [p,c]=await run(390,600,`&lang=he&pal=${palette}&day=0&drop=0`);const card=p.locator('home-live-card');
    assert.ok(await card.locator('.view.ov').isVisible());
    await card.locator('.nav').getByRole('button',{name:'חדרים',exact:true}).click();
    assert.ok(await card.locator('.view.room').isVisible());
    assert.equal(await card.locator('.nav .bub').first().evaluate(e=>getComputedStyle(e).display),'none');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(palette==='amber') await shot(p,'he-amber-room');
    await c.close();console.log(`PASS Hebrew palette ${palette}`);
   }
   {
    const [p,c]=await run(390,600,'&lang=he&pal=liquid');
    const card=p.locator('home-live-card');
    await card.locator('.nav').getByRole('button',{name:'חדרים',exact:true}).click();
    await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
    for(const id of ['binary_sensor.patio_door','binary_sensor.living_window']) await card.locator(`.view.room button[data-v="${id}"]`).click();
    await c.close();console.log('PASS short Liquid view with default settings: obstructing decorative drops omitted; both contact buttons clicked');
   }
   {
    const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(4500);p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(`${url}&editor=1&lang=auto&locale=he`);const e=p.locator('home-live-card-editor');
    assert.equal(await e.getAttribute('dir'),'rtl');assert.ok(await e.getByText('כללי',{exact:true}).isVisible());
    assert.equal(await e.locator('body').count(),0); await p.screenshot({path:`${out}/he-mobile-editor.png`,animations:'allow'});
    await e.locator('[data-x="add"]').click();assert.ok(await e.getByText('סלון 5',{exact:false}).count()||await e.locator('input[data-k="name"]').count());
    await e.locator('[data-k="language"]').selectOption('en');await e.getByText('General',{exact:true}).waitFor();assert.equal(await e.getAttribute('dir'),'ltr');
    console.log('PASS Hebrew fallback editor: room creation, locale switch');
   }
   assert.deepEqual(errs,[]);
  } finally {await b.close();}
 } finally {server.kill();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
