// Entry 259 (Hanh, S020): the painted avatars — one man, one woman; random outfit + headwear each visit.
// Checks: every avatar the page draws exists; couples match ~60% and otherwise use only Hanh's approved pairs;
// headwear rules (khăn đóng only on the neat side part, khăn vấn only on updos, nón lá only on long / braided women's
// styles); Ông Cố & Bà Cố keep the brown áo bà ba; the Relationship card shows the new avatars.
// Usage: node avatars_v3.js OUT [desktop|phone]
const {chromium}=require('playwright');
const OUT=process.argv[2]||'.',TAG=process.argv[3]||'desktop',BASE='http://localhost:8765/';
const VP=TAG==='phone'?{viewport:{width:412,height:891},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1440,height:900}};
const P=(first,g,alt)=>({first,g,dead:false,last:'',middle:'',alt:alt||''});
const people={'x-so-m':P('Ông Sơ','M'),'x-so-f':P('Bà Sơ','F'),'x-coA-f':P('Bà Cố','F'),'x-coA-m':P('Ông Cố','M'),'x-coB-f':P('Bà Cố','F'),'x-coB-m':P('Ông Cố','M'),
 'x-lai':P('Lài','F'),'x-binh':P('Bình','M'),'x-lam':P('Lâm','M'),'x-phuong':P('Phưởng','F'),'x-cu':P('Cư','M'),'x-cuw':P('??','F'),'x-thuong':P('Thương','M'),'x-phuc':P('Phúc','F'),
 'x-huy':P('Huy','M'),'x-anhdao':P('Anh Đào','F'),'x-khoa':P('Khoa','M','Kygo'),'x-bao':P('Bảo','M'),'x-tam':P('Tám','M'),'x-bay':P('Bảy','F'),'x-lone':P('Lẻ','F')};
const trees=[
 {link:'tg-grandma',name:'Test Grandma tree',published:true,old_links:[],version:1,created_at:'2026-11-01',
  doc:{k:['x-so-m','x-so-f'],c:[{k:['x-coA-f','x-coA-m'],c:[{k:['x-lai','x-binh'],c:[{k:['x-lam','x-phuong'],c:[]}]}]},
   {k:['x-coB-f','x-coB-m'],c:[{k:['x-cu','x-cuw'],c:[{k:['x-thuong','x-phuc'],c:[{k:['x-huy','x-anhdao'],c:[{k:['x-khoa'],c:[]}]},{k:['x-bao'],c:[]}]}]},
    {k:['hp:N260','hp:N262'],c:[{k:['hp:W236','hp:W238'],c:[{k:['hp:AF241','hp:AF243'],c:[]}]}]}]}]}},
 {link:'tg-son',name:'Test Sơn tree',published:true,old_links:[],version:1,created_at:'2026-11-02',
  doc:{k:['x-tam','x-bay'],c:[{k:['hp:W317','hp:W315'],c:[]},{k:['x-phuc','x-thuong'],c:[{k:['x-huy','x-anhdao'],c:[{k:['x-khoa'],c:[]}]},{k:['x-bao'],c:[]}]},{k:['x-phuong','x-lam'],c:[]}]}},
 {link:'tg-lone',name:'Test lone tree',published:true,old_links:[],version:1,created_at:'2026-11-03',doc:{k:['x-lone'],c:[]}}];
async function answer(route){const u=new URL(route.request().url()),path=u.pathname.replace('/rest/v1/','');let rows=[];
 if(path==='trees'){const o=u.searchParams.get('or');rows=o?trees.filter(t=>o.includes('link.eq.'+t.link+',')):trees}
 else if(path==='people'){const v=u.searchParams.get('id')||'';const ids=(/^in\.\((.*)\)$/.exec(v)||[,''])[1].split(',').map(decodeURIComponent);rows=ids.filter(i=>people[i]).map(id=>({id,data:people[id]}))}
 route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rows)})}
const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+TAG+' '+m);if(!c)fail++};
 const c=await b.newContext(VP);await c.addInitScript(()=>{try{sessionStorage.setItem('hft-splash-seen','1')}catch(e){}});await c.route('https://*.supabase.co/**',answer);
 const p=await c.newPage();const errs=[],bad=[],seen=new Set();p.on('pageerror',e=>errs.push(e.message));
 p.on('response',r=>{const u=r.url();if(/\/avatars\//.test(u)){seen.add(u.split('/').pop());if(r.status()!==200)bad.push(r.status()+' '+u)}});
 await p.goto(BASE+'?tree=hanh-paternal');await p.waitForTimeout(3000);
 const NAME=/^(m-(neat|swept)|w-(lowbun|long|updo|waves|chignon|braid))-(blue|black|white|gold|red|porcelain|jade|purple|lilac|brown|blackbaba)(-(khandong|nonla|khanvan|flblue|flred|flcream|fllotus))?\.webp$/;
 // the rules, on 40,000 picks straight from the page's own code
 const st=await p.evaluate(()=>{const A=window.AVL,r={n:0,same:0,badPair:0,rule:[]};const ok=new Set(A.PAIRS.map(x=>x.join('|')));
  for(let i=0;i<20000;i++){const m=A.pick(A.COL),w=A.partner(m);r.n++;if(m===w)r.same++;else if(!ok.has(m+'|'+w))r.badPair++;
   for(const g of ['M','F']){const f=A.look(g,g==='M'?m:w).split('/').pop();
    if(/khandong/.test(f)&&!/^m-neat-/.test(f))r.rule.push(f);if(/khanvan/.test(f)&&!/^w-(updo|lowbun|chignon)-/.test(f))r.rule.push(f);
    if(/^w-/.test(f)&&/nonla/.test(f)&&!/^w-(long|waves|braid)-/.test(f))r.rule.push(f);if(/^m-/.test(f)&&/(khanvan|fl)/.test(f))r.rule.push(f)}}
  r.pairs=A.PAIRS.length;r.fixed=A.FIXED;return r});
 ok(st.pairs===33,'33 approved mismatched pairs in the code');
 ok(Math.abs(st.same/st.n-0.6)<0.02,'couples match '+(100*st.same/st.n).toFixed(1)+'% of the time (target 60%)');
 ok(st.badPair===0,'every non-matching couple is one of the approved pairs');
 ok(st.rule.length===0,'headwear rules hold on 40,000 picks'+(st.rule.length?' — '+st.rule.slice(0,3):''));
 ok(/m-neat-brown\.webp$/.test(st.fixed.M)&&/w-lowbun-brown\.webp$/.test(st.fixed.F),'Ông Cố & Bà Cố: brown áo bà ba');
 // draw the views and collect every avatar
 await p.evaluate(()=>document.getElementById('pSide').click());await p.waitForTimeout(4500);
 const side=await p.evaluate(()=>[...document.querySelectorAll('image')].map(i=>i.getAttribute('href')||'').filter(h=>/avatars\//.test(h)));
 await p.evaluate(()=>document.getElementById('pSimple').click());await p.waitForTimeout(3000);
 await p.screenshot({path:path.join(OUT,'avatars-simple-'+TAG+'.png')});
 await p.evaluate(()=>document.getElementById('pSide').click());await p.waitForTimeout(2500);await p.screenshot({path:path.join(OUT,'avatars-side-'+TAG+'.png')});
 const names=[...new Set(side.map(h=>h.split('/').pop()))];
 ok(side.length>150,'side view draws '+side.length+' avatars ('+names.length+' different pictures)');
 ok(names.every(n=>NAME.test(n)),'every avatar uses the new names'+(names.filter(n=>!NAME.test(n)).slice(0,3).join(' ')));
 const missing=names.filter(n=>!fs.existsSync(path.join(__dirname,'../../v2/assets/avatars',n)));ok(!missing.length,'every avatar file exists'+(missing.length?' — '+missing.slice(0,3):''));
 await p.waitForTimeout(1000);ok(!bad.length,'no avatar failed to load ('+seen.size+' loaded)'+(bad.length?' — '+bad.slice(0,2):''));
 const cols=new Set(names.map(n=>n.split('-')[2].replace('.webp',''))),heads=new Set(names.map(n=>(n.split('-')[3]||'none').replace('.webp','')));
 ok(cols.size>=9,'colorways in use: '+[...cols].join(' '));ok(heads.size>=6,'headwear in use: '+[...heads].join(' '));
 ok(!errs.length,'no page errors'+(errs.length?' — '+errs.slice(0,2):''));
 // Relationship card avatars
 await p.evaluate(()=>{document.body.classList.remove('side','simple');document.getElementById('pRel')&&document.getElementById('pRel').click()});await p.waitForTimeout(1200);
 const pickName=async(f,typed,re)=>{await p.fill('#rel'+f,'');await p.type('#rel'+f,typed,{delay:20});await p.waitForTimeout(300);
  const items=await p.$$eval('#rel'+f+'L li',l=>l.map(x=>x.innerText.replace(/\s+/g,' ').trim()));const i=items.findIndex(x=>re.test(x));if(i>=0)await p.click(`#rel${f}L li >> nth=${i}`);return i};
 if(await p.$('#relA')){await pickName('A','Hanh',/^Hạnh, son of/);await pickName('B','Kygo',/^Khoa \(Kygo\)/);await p.waitForTimeout(500);
  const ra=await p.$$eval('#relOut img.ra',l=>l.map(i=>i.getAttribute('src').split('/').pop()));
  ok(ra.length>3&&ra.every(n=>NAME.test(n)||/^https?:/.test(n)),'Relationship card: '+ra.length+' new-style avatars');
  await p.screenshot({path:path.join(OUT,'avatars-relation-'+TAG+'.png')})}
 await b.close();console.log(fail?'SOME FAILED':'ALL PASS');process.exit(fail?1:0)})();
