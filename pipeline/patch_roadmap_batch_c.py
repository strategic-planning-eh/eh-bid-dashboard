"""patch_roadmap_batch_c.py — Visualisation roadmap, batch C (8 Dec 2026). Youssef: "batch C go".

X4  Slope chart, Bid & Tender → Overview: "Where our bidding moved, 2025 → 2026" — each service line's share of the
    year's tenders, one line per service line. Shares, not counts, because 2026 is a part year. (The other two slope
    views the roadmap named already exist: the PIF Strategy page's "promised vs delivered" chart and the Clients
    page's Sector Mix Shift.)
L6  Comparison mode, Bid & Tender → Competitors: "Compare two competitors" — pick any two rivals, see their record
    against EH side by side (shared tenders, wins against EH, priced head-to-heads, priced below EH, average price,
    disqualifications). Two years side by side is the existing year switch plus the trajectory card.
L5  Guided mode. A new hub button ("Guide") walks the page on screen one block at a time: the block is outlined and
    scrolled into view, and a small card says what it is, in the page's own words (its caption or note). Next / Back /
    Close, arrow keys and Esc. Opt-in only; nothing moves until the reader asks. In eh-shared.js, so every page that
    loads the shared layer has it.
X2  Clients & Revenue → Executive: the seven charts are grouped under three questions — "Who pays us most?",
    "Who is growing?", "Where is the gap?". NOTHING IS REMOVED: the roadmap's version drops charts and needs
    Youssef's agreement first, which has not been given; this is the grouping only.

Run from the repo root or from pipeline/. Refuses to run twice.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, FAILURES, CHANGES, write_change_table

HUB = os.path.join(os.path.dirname(HERE), 'hub')
P = {'js': HUB + '/eh-shared.js', 'css': HUB + '/eh-shared.css', 'hub': HUB + '/EH_Hub.html', 'bub': HUB + '/EH_Client_Bubble_Map_CURRENT.html',
     'app': HERE + '/app.js', 'gen': HERE + '/build_bid_dashboard.py'}
for k, v in P.items(): load(v, k)
if 'ehGuide' in FILES['js']: sys.exit('Already applied.')
if 'ehBrief' not in FILES['js']: sys.exit('Batch B (patch_roadmap_batch_b.py) must be applied first.')

# =====================================================================================================================
# X4 + L6 — Bid & Tender
# =====================================================================================================================
APP_NEW = r"""
// ===================== roadmap X4: slope chart — service-line share of tenders, 2025 → 2026 =====================
function slopeSvc(){
 const a=(BAD.y2025&&BAD.y2025.service_mix)||[], b=(BAD.y2026&&BAD.y2026.service_mix)||[];
 const ta=a.reduce((s,x)=>s+x.count,0), tb=b.reduce((s,x)=>s+x.count,0);
 if(!ta||!tb) return '';
 const names=Array.from(new Set(a.map(x=>x.name).concat(b.map(x=>x.name))));
 const rows=names.map(n=>{const x=a.find(r=>r.name===n),y=b.find(r=>r.name===n);return {n:n,c0:x?x.count:0,c1:y?y.count:0,p0:x?100*x.count/ta:0,p1:y?100*y.count/tb:0};});
 const rtl=L==='ar', W=760, top=46, bot=26, H=Math.max(300,top+bot+rows.length*30), x0=rtl?W-270:270, x1=rtl?270:W-270;
 const mx=Math.max.apply(null,rows.map(r=>Math.max(r.p0,r.p1)))||1, y=p=>top+(H-top-bot)*(1-p/mx);
 /* labels: keep at least 17px between neighbours on each side */
 function spread(key){const o=rows.map(r=>({r:r,y:y(r[key])})).sort((u,v)=>u.y-v.y);for(let i=1;i<o.length;i++)if(o[i].y-o[i-1].y<17)o[i].y=o[i-1].y+17;
  const over=o.length?o[o.length-1].y-(H-8):0;if(over>0)o.forEach(z=>{z.y-=over;});const m=new Map();o.forEach(z=>m.set(z.r,z.y));return m;}
 const l0=spread('p0'), l1=spread('p1'), r1=v=>Math.round(v);
 const col=r=>{const d=r.p1-r.p0;return Math.abs(d)<1.5?C.gray||'#7C8A99':(d>0?C.green:C.red);};
 let out=`<text x="${x0}" y="22" text-anchor="middle" style="font-weight:700;font-size:14px;fill:currentColor">2025</text><text x="${x1}" y="22" text-anchor="middle" style="font-weight:700;font-size:14px;fill:currentColor">2026</text>
  <line x1="${x0}" y1="${top-8}" x2="${x0}" y2="${H-bot+8}" stroke="currentColor" stroke-opacity=".18"/><line x1="${x1}" y1="${top-8}" x2="${x1}" y2="${H-bot+8}" stroke="currentColor" stroke-opacity=".18"/>`;
 rows.forEach(r=>{const c=col(r),nm=esc(dv(DSVC,r.n));
  out+=`<line x1="${x0}" y1="${y(r.p0)}" x2="${x1}" y2="${y(r.p1)}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><title>${nm}: ${r1(r.p0)}% (${r.c0}) → ${r1(r.p1)}% (${r.c1})</title></line>
   <circle cx="${x0}" cy="${y(r.p0)}" r="4" fill="${c}"/><circle cx="${x1}" cy="${y(r.p1)}" r="4" fill="${c}"/>
   <text x="${rtl?x0+12:x0-12}" y="${l0.get(r)+4}" text-anchor="${rtl?'start':'end'}" style="font-size:12px;fill:currentColor">${nm} · <tspan style="font-weight:700">${r1(r.p0)}%</tspan></text>
   <text x="${rtl?x1-12:x1+12}" y="${l1.get(r)+4}" text-anchor="${rtl?'end':'start'}" style="font-size:12px;fill:currentColor"><tspan style="font-weight:700">${r1(r.p1)}%</tspan> · ${nm}</text>`;});
 const named=rows.filter(r=>r.n!=='Unclassified'&&r.n!=='(unset)'), by=named.slice().sort((u,v)=>(v.p1-v.p0)-(u.p1-u.p0));
 const up=by[0], dn=by[by.length-1]; let cap='';
 if(up&&up.p1-up.p0>=1.5) cap+=t(`Biggest rise: ${dv(DSVC,up.n)}, from ${r1(up.p0)}% to ${r1(up.p1)}% of the year's tenders. `,`أكبر ارتفاع: ${dv(DSVC,up.n)}، من ${r1(up.p0)}% إلى ${r1(up.p1)}% من منافسات السنة. `);
 if(dn&&dn!==up&&dn.p0-dn.p1>=1.5) cap+=t(`Biggest fall: ${dv(DSVC,dn.n)}, from ${r1(dn.p0)}% to ${r1(dn.p1)}%. `,`أكبر انخفاض: ${dv(DSVC,dn.n)}، من ${r1(dn.p0)}% إلى ${r1(dn.p1)}%. `);
 if(!cap) cap=t('No service line moved by more than a point or two. ','لم يتحرك أي خط خدمة بأكثر من نقطة أو نقطتين. ');
 const un=rows.find(r=>r.n==='Unclassified');
 if(un&&Math.abs(un.p1-un.p0)>=5) cap+=t(`Read with care: tenders with no service line went from ${r1(un.p0)}% to ${r1(un.p1)}%, so part of any change is better tagging, not more bidding.`,`اقرأ بحذر: المنافسات بلا خط خدمة انتقلت من ${r1(un.p0)}% إلى ${r1(un.p1)}%، فجزء من أي تغيّر سببه تصنيف أفضل لا منافسات أكثر.`);
 return `<div class="card" data-guide="${esc(cap.trim())}"><h3>${t('Where our bidding moved, 2025 → 2026','أين تحرّكت منافساتنا، 2025 → 2026')} ${exBtn('svgSlopeSvc','service-lines-2025-2026')}</h3>
  <div class="note">${t(`Each line is a service line. Its height is that line's share of the tenders tracked in the year: ${ta} tenders in 2025, ${tb} so far in 2026. Shares are used, not counts, because 2026 is a part year. Green rose, red fell, grey barely moved.`,`كل خط يمثّل خط خدمة، وارتفاعه هو حصته من منافسات السنة: ${ta} منافسة في 2025 و${tb} حتى الآن في 2026. نستخدم الحصص لا الأعداد لأن 2026 سنة جزئية. الأخضر ارتفع والأحمر انخفض والرمادي شبه ثابت.`)}</div>
  <div style="overflow-x:auto"><svg id="svgSlopeSvc" viewBox="0 0 ${W} ${H}" style="width:100%;min-width:560px;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="${t('Slope chart: share of tenders by service line, 2025 and 2026','رسم انحدار: حصة المنافسات حسب خط الخدمة، 2025 و2026')}">${out}</svg></div>
  <div class="excov">${esc(cap.trim())}</div></div>`;
}

// ===================== roadmap L6: compare two competitors =====================
const CMP={a:null,b:null};
function cmpList(){return BA.competitors.slice().sort((x,y)=>y.encounters-x.encounters||String(x.name).localeCompare(String(y.name)));}
function cmpPick(w,i){const l=cmpList();if(l[+i]){CMP[w]=l[+i].name;renderCompetitors();}}
function cmpCard(){
 const l=cmpList(); if(l.length<2) return '';
 if(!l.some(c=>c.name===CMP.a)) CMP.a=l[0].name;
 if(!l.some(c=>c.name===CMP.b)||CMP.b===CMP.a) CMP.b=l.find(c=>c.name!==CMP.a).name;
 const A=l.find(c=>c.name===CMP.a), B=l.find(c=>c.name===CMP.b);
 const opts=sel=>l.map((c,i)=>`<option value="${i}" ${c.name===sel?'selected':''}>${esc(c.name)} · ${c.encounters}</option>`).join('');
 const none=t('none recorded','لا يوجد مسجَّل');
 const rowsDef=[
  [t('Tenders shared with EH','منافسات مشتركة مع EH'),c=>c.encounters,v=>v],
  [t('Tenders won against EH','منافسات فاز بها على EH'),c=>c.wins,v=>v],
  [t('Tenders where both were priced','منافسات سُعّر فيها الطرفان'),c=>c.priced_vs,v=>v],
  [t('Priced below EH','سعّر دون EH'),c=>c.priced_vs?c.undercut:null,(v,c)=>v+' / '+c.priced_vs+' ('+c.undercut_pct+'%)'],
  [t('Average price (SAR)','متوسط السعر (ريال)'),c=>c.avg_price||null,v=>fmtM(v)],
  [t('Times disqualified','مرات الاستبعاد'),c=>c.dq,v=>v]];
 const bar=(v,mx,c)=>`<div style="height:9px;border-radius:5px;background:${c};width:${v&&mx?Math.max(3,Math.round(100*v/mx)):0}%"></div>`;
 const body=rowsDef.map(([lab,get,f])=>{const va=get(A),vb=get(B),mx=Math.max(va||0,vb||0);
  const cell=(v,c,colr,side)=>`<td style="width:36%;text-align:${side};padding:9px 0 10px;vertical-align:middle"><div style="font-weight:700;margin-bottom:4px">${v==null?`<span style="font-weight:400;opacity:.7">${none}</span>`:f(v,c)}</div><div style="display:flex;justify-content:flex-${side}">${bar(v,mx,colr)}</div></td>`;
  return `<tr style="border-top:1px solid rgba(128,140,160,.28)">${cell(va,A,C.blue,'end')}<th scope="row" style="width:28%;text-align:center;font-weight:600;font-size:12.5px;padding:9px 10px;vertical-align:middle">${lab}</th>${cell(vb,B,C.green,'start')}</tr>`;}).join('');
 let cap;
 if(A.wins!==B.wins){const w=A.wins>B.wins?A:B,o=w===A?B:A;cap=t(`${w.name} has taken more tenders from EH: ${w.wins} against ${o.wins}.`,`${w.name} أخذ من EH منافسات أكثر: ${w.wins} مقابل ${o.wins}.`);}
 else if(A.priced_vs&&B.priced_vs&&A.undercut_pct!==B.undercut_pct){const w=A.undercut_pct>B.undercut_pct?A:B,o=w===A?B:A;cap=t(`Neither has won more against EH. ${w.name} prices below EH more often: ${w.undercut_pct}% of priced head-to-heads against ${o.undercut_pct}%.`,`لم يفز أحدهما على EH أكثر من الآخر. ${w.name} يسعّر دون EH أكثر: ${w.undercut_pct}% من المواجهات المسعّرة مقابل ${o.undercut_pct}%.`);}
 else cap=t('On the recorded tenders the two have the same record against EH.','في المنافسات المسجّلة للاثنين السجل نفسه أمام EH.');
 const selCss='max-width:100%;width:100%;padding:8px 10px;border:1px solid #D5DEE2;border-radius:8px;font:600 12.5px inherit;background:inherit;color:inherit';
 return `<div class="card" id="cmpcard" data-guide="${esc(cap)}"><h3>${t('Compare two competitors','قارن بين منافسَين')}</h3>
  <div class="note">${t('Pick any two companies that have bid against EH. The number after each name is how many tenders it shared with EH. Figures follow the year switch at the top.','اختر أي شركتين تقدّمتا ضد EH. الرقم بعد كل اسم هو عدد المنافسات المشتركة مع EH. الأرقام تتبع مبدّل السنة في الأعلى.')}</div>
  <table style="width:100%;border-collapse:collapse;table-layout:fixed"><thead><tr>
   <td style="width:36%"><select aria-label="${t('First competitor','المنافس الأول')}" onchange="cmpPick('a',this.value)" style="${selCss};border-top:3px solid ${C.blue}">${opts(CMP.a)}</select></td><td style="width:28%"></td>
   <td style="width:36%"><select aria-label="${t('Second competitor','المنافس الثاني')}" onchange="cmpPick('b',this.value)" style="${selCss};border-top:3px solid ${C.green}">${opts(CMP.b)}</select></td></tr></thead>
  <tbody>${body}</tbody></table>
  <div class="excov">${esc(cap)}</div></div>`;
}
"""
rep('app', "function cardRow(items){", APP_NEW.strip('\n') + "\nfunction cardRow(items){", 'slope-compare',
    'app.js: slopeSvc() — service-line share slope chart; cmpCard() — compare two competitors')
OLD = """t2[2025].avg_bidders+' → '+t2[2026].avg_bidders,'']])}</div>
 </div>`;
}"""
rep('app', OLD, """t2[2025].avg_bidders+' → '+t2[2026].avg_bidders,'']])}</div>
 </div>
 ${slopeSvc()}`;
}""", 'slope-compare', 'Overview: the slope chart sits under the outcome and trajectory cards')
rep('app', """ <div class="card"><h3>${t('Most frequent competitors (shared tenders with EH)'""",
    """ ${cmpCard()}
 <div class="card"><h3>${t('Most frequent competitors (shared tenders with EH)'""", 'slope-compare', 'Competitors: "Compare two competitors" card opens the tab')

# =====================================================================================================================
# L5 — guided mode: shared layer + hub button
# =====================================================================================================================
GUIDE_JS = r"""
  /* 2d. Guided "read this page" mode (8 Dec 2026, roadmap L5): opt-in. One block at a time is outlined and scrolled
     into view; a small card says what it is in the page's own words (data-guide, else its caption or note). */
  var GUIDE={on:false,i:0,steps:[],card:null,
    sel:'[data-guide],#start,#starthere,.fr-start,#kstrip,.kstrip,#kpis,.kpis,#kpiBar,.kpi-bar,#kband,.card,.ecard,.chart-card,.panel,.exc,figure',
    cap:'.eh-caption,.excov,.cap,.chart-cap,.esub,.note,.secsub,figcaption,.sub,.desc,p',
    head:'h1,h2,h3,h4,.eh2,.sech,.ttl,.title'};
  function guideSteps(){
    var all=[].filter.call(document.querySelectorAll(GUIDE.sel),function(el){
      if(el.closest('#ehGuideCard,#ehBriefBar'))return false; var r=el.getBoundingClientRect();
      return r.width>=140&&r.height>=44&&getComputedStyle(el).visibility!=='hidden'; });
    all=all.filter(function(el){ return !all.some(function(o){ return o!==el&&o.contains(el); }); });   /* outermost block only */
    return all.slice(0,16);
  }
  function guideText(el){
    var ar=briefAr(), clean=function(s){ return (s||'').replace(/\s+/g,' ').replace(/Export PNG|تصدير PNG/g,'').trim(); };
    var h=el.querySelector(GUIDE.head), title=clean(h&&h.textContent);
    if(!title){ title=el.matches('#start,#starthere,.fr-start')?(ar?'ابدأ هنا':'Start here'):/kpi|kstrip|kband/i.test(el.id+' '+el.className)?(ar?'الأرقام الرئيسية':'Headline numbers'):(ar?'هذا القسم':'This block'); }
    var body=clean(el.getAttribute('data-guide'));
    if(!body){ var c=[].filter.call(el.querySelectorAll(GUIDE.cap),function(x){ return x!==h&&clean(x.textContent).length>24; })[0]; body=clean(c&&c.textContent); }
    if(!body&&/kpi|kstrip|kband/i.test(el.id+' '+el.className)) body=ar?'الأرقام التي تلخّص هذه الصفحة. اقرأها أولاً.':'The numbers that sum up this page. Read these first.';
    if(body.length>280) body=body.slice(0,277).replace(/\s+\S*$/,'')+'…';
    return {title:title.slice(0,90),body:body};
  }
  function guideShow(i){
    var n=GUIDE.steps.length; if(!n)return; GUIDE.i=i=Math.max(0,Math.min(n-1,i));
    GUIDE.steps.forEach(function(el,j){ el.classList.toggle('eh-guide-on',j===i); });
    var el=GUIDE.steps[i], tx=guideText(el), ar=briefAr(), c=GUIDE.card; c.dir=ar?'rtl':'ltr';
    c.innerHTML='<div class="g-n"></div><div class="g-t"></div><div class="g-b"></div><div class="g-ctl"><button type="button" data-g="back"></button><button type="button" data-g="next" class="pri"></button><button type="button" data-g="close"></button></div>';
    c.children[0].textContent=(i+1)+' / '+n; c.children[1].textContent=tx.title; c.children[2].textContent=tx.body;
    var b=c.querySelectorAll('button'); b[0].textContent=ar?'السابق':'Back'; b[0].disabled=i===0; b[1].textContent=i===n-1?(ar?'إنهاء':'Finish'):(ar?'التالي':'Next'); b[2].textContent=ar?'إغلاق':'Close';
    try{ el.scrollIntoView({behavior:motion?'smooth':'auto',block:'center'}); }catch(e){ el.scrollIntoView(); }
    try{ b[1].focus({preventScroll:true}); }catch(e){}
  }
  function guideKey(e){ if(!GUIDE.on)return; if(e.key==='Escape'){ ehGuide(false); } else if(e.key==='ArrowRight'||e.key==='ArrowDown'){ e.preventDefault(); guideShow(GUIDE.i+1); } else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){ e.preventDefault(); guideShow(GUIDE.i-1); } }
  function ehGuide(on){
    on=(on===undefined)?!GUIDE.on:!!on;
    if(!on){ GUIDE.on=false; GUIDE.steps.forEach(function(el){ el.classList.remove('eh-guide-on'); }); GUIDE.steps=[]; if(GUIDE.card){ GUIDE.card.parentNode.removeChild(GUIDE.card); GUIDE.card=null; } document.removeEventListener('keydown',guideKey,true); return; }
    if(GUIDE.on){ guideShow(0); return; }
    GUIDE.steps=guideSteps();
    var c=document.createElement('div'); c.id='ehGuideCard'; c.className='eh-guide-card eh-brief-keep'; c.setAttribute('role','dialog'); c.setAttribute('aria-live','polite'); document.body.appendChild(c); GUIDE.card=c; GUIDE.on=true;
    c.addEventListener('click',function(e){ var g=e.target&&e.target.getAttribute&&e.target.getAttribute('data-g'); if(g==='close')ehGuide(false); else if(g==='back')guideShow(GUIDE.i-1); else if(g==='next'){ if(GUIDE.i>=GUIDE.steps.length-1)ehGuide(false); else guideShow(GUIDE.i+1); } });
    document.addEventListener('keydown',guideKey,true);
    if(!GUIDE.steps.length){ var ar=briefAr(); c.dir=ar?'rtl':'ltr'; c.innerHTML='<div class="g-b"></div><div class="g-ctl"><button type="button" data-g="close"></button></div>'; c.firstChild.textContent=ar?'لا يوجد في هذا العرض ما يُشرح خطوة بخطوة.':'There is nothing on this view to walk through.'; c.querySelector('button').textContent=ar?'إغلاق':'Close'; return; }
    guideShow(0);
  }
  window.ehGuide=ehGuide;
"""
rep('js', "    if(d.ehhub==='brief'){ ehBrief(!!d.on); }\n",
    "    if(d.ehhub==='brief'){ ehBrief(!!d.on); }\n    if(d.ehhub==='guide'){ ehGuide(d.on); }\n    if(d.ehhub==='lang'&&GUIDE.on){ setTimeout(function(){ var i=GUIDE.i; ehGuide(false); ehGuide(true); guideShow(i); },600); }\n",
    'guided-mode', 'Hub bridge: {ehhub:"guide"} starts or stops the walk-through; a language change restarts it at the same step')
rep('js', "  window.ehBrief=ehBrief;\n", "  window.ehBrief=ehBrief;\n" + GUIDE_JS, 'guided-mode', 'eh-shared.js: guided mode (find the blocks, outline one at a time, explain it in the page\'s own words)')
rep('js', "window.EH_SHARED={version:'2.2.0',brief:ehBrief,", "window.EH_SHARED={version:'2.3.0',brief:ehBrief,guide:ehGuide,", 'guided-mode', 'EH_SHARED.version 2.3.0')
rep('js', "/* eh-shared.js — EH Hub shared behaviour layer · v2.2.0 · 2026-12-08 (", "/* eh-shared.js — EH Hub shared behaviour layer · v2.3.0 · 2026-12-08 (v2.3.0 adds guided mode: {ehhub:'guide'} or window.ehGuide(); ",
    'guided-mode', 'eh-shared.js header: v2.3.0')

GUIDE_CSS = """
/* ---- Guided mode (v2.3.0, roadmap L5): one block outlined at a time; the card sits at the bottom of the screen. ---- */
.eh-guide-on{outline:3px solid var(--eh-sea) !important;outline-offset:5px;border-radius:var(--eh-r-panel);scroll-margin:90px}
@media (prefers-reduced-motion:no-preference){.eh-guide-on{animation:ehGuidePulse var(--eh-dur-3) var(--eh-ease) 1}}
@keyframes ehGuidePulse{0%{outline-color:transparent;outline-offset:14px}100%{outline-color:var(--eh-sea);outline-offset:5px}}
.eh-guide-card{position:fixed;z-index:2147483000;inset-inline:0;bottom:14px;margin:0 auto;width:min(560px,calc(100vw - 24px));background:var(--eh-deep);color:#fff;border-radius:var(--eh-r-panel);padding:13px 16px 12px;box-shadow:0 14px 40px -10px rgba(13,23,54,.6);font:400 13.5px/1.55 var(--eh-font)}
.eh-guide-card .g-n{font:700 11.5px var(--eh-font);opacity:.7;letter-spacing:.04em}
.eh-guide-card .g-t{font:600 16px/1.3 var(--eh-display);margin:2px 0 4px}
.eh-guide-card .g-b{opacity:.92}
.eh-guide-card .g-ctl{display:flex;gap:8px;margin-top:10px}
.eh-guide-card button{border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:var(--eh-r-ctl);padding:6px 13px;font:700 12.5px var(--eh-font);cursor:pointer}
.eh-guide-card button.pri{background:#fff;color:var(--eh-deep);border-color:#fff}
.eh-guide-card button:disabled{opacity:.35;cursor:default}
.eh-guide-card button[data-g=close]{margin-inline-start:auto}
@media print{.eh-guide-card{display:none !important}.eh-guide-on{outline:0 !important}}
"""
FILES['css'] = FILES['css'].rstrip('\n') + '\n' + GUIDE_CSS
CHANGES.append({'file': 'css', 'kind': 'append', 'category': 'guided-mode', 'note': 'eh-shared.css: guided-mode rules appended (outline, the card, print)', 'occurrences': 1, 'ok': True, 'old': '', 'new': GUIDE_CSS[:400]})
rep('css', "/* eh-shared.css — EH Hub design system · v2.2.0 · 2026-12-08 (brief mode)", "/* eh-shared.css — EH Hub design system · v2.3.0 · 2026-12-08 (brief mode, guided mode)", 'guided-mode', 'eh-shared.css header: v2.3.0')

BTN = ('  <button id="guidebtn" class="hbtn" onclick="hubGuide()" title="Guide: walk through this page one block at a time" '
       'data-tt-en="Guide: walk through the page on screen, one block at a time" data-tt-ar="الدليل: جولة في الصفحة الظاهرة، قسماً قسماً" '
       'data-al-en="Guide: walk through this page one block at a time" data-al-ar="الدليل: جولة في هذه الصفحة قسماً قسماً" '
       'style="font-size:12.5px;font-weight:700"><span class="tl" data-en="Guide" data-ar="الدليل">Guide</span></button>\n')
rep('hub', '  <button onclick="hubPrint()" title="Print or save this view as PDF"', BTN + '  <button onclick="hubPrint()" title="Print or save this view as PDF"',
    'guided-mode', 'Hub toolbar: Guide button after Brief')
rep('hub', "window.addEventListener('message',function(e){ if(e.data&&e.data.ehhub==='brief-off') hubBrief(false); });\n",
    "window.addEventListener('message',function(e){ if(e.data&&e.data.ehhub==='brief-off') hubBrief(false); });\n"
    "// ---- guided mode (8 Dec 2026): walks the page on screen; eh-shared.js does the work, and only when asked ----\n"
    "function hubGuide(){ var f=hubCurFrame(); if(!f||!f.src) return; try{ f.contentWindow.postMessage({ehhub:'guide'},'*'); }catch(e){} }\n",
    'guided-mode', 'Hub shell: hubGuide() — tells the page on screen to start (or stop) its walk-through')

# =====================================================================================================================
# X2 — Clients & Revenue, Executive view: seven charts under three questions (nothing removed)
# =====================================================================================================================
Q = lambda order, en, ar, sen, sar: ('    <div class="eq" style="order:%d"><span lang="en">%s</span><span lang="ar">%s</span><small><span lang="en">%s</span><span lang="ar">%s</span></small></div>\n' % (order, en, ar, sen, sar))
# The headings go LAST in the grid's markup and are placed by `order`: the page's Arabic layer finds its static text
# by position (nth-child), so nothing may be inserted before or between the existing cards.
rep('bub', '      <div id="wsList"></div>\n    </div>\n  </div>\n', '      <div id="wsList"></div>\n    </div>\n'
    + Q(10, 'Who pays us most?', 'من يدفع لنا أكثر؟', 'How much of the revenue sits with a few clients, and how big the jobs are.', 'كم من الإيراد يتركّز لدى عملاء قليلين، وما حجم الأعمال.')
    + Q(20, 'Who is growing?', 'من ينمو؟', 'What moved revenue between the two years: new, lost and returning clients, and which sectors.', 'ما الذي حرّك الإيراد بين السنتين: عملاء جدد ومفقودون وعائدون، وأي القطاعات.')
    + Q(30, 'Where is the gap?', 'أين الفجوة؟', 'Clients with room to buy more, and services they do not yet buy from EH.', 'عملاء لديهم مجال لشراء المزيد، وخدمات لا يشترونها بعد من آفاق البيئة.')
    + '  </div>\n',
    'three-questions', 'Executive view: three question headings added to the chart grid (after the cards in the markup, placed by order)')
for title, order in [('Revenue Bridge · 2025 → 2026 ', 21), ('Client Concentration ', 11), ('Client Retention · 2025 → 2026 ', 22), ('Sector Mix Shift · share of revenue ', 23),
                     ('Client Depth vs Value ', 31), ('Deal-Size Distribution ', 12)]:
    rep('bub', '<div class="ecard eh-panel">\n      <div class="eh2">' + title, '<div class="ecard eh-panel" style="order:%d">\n      <div class="eh2">' % order + title,
        'three-questions', 'Executive view: "%s" placed under its question (order %d)' % (title.strip(), order))
rep('bub', '<div class="ecard eh-panel" style="grid-column:1/-1">\n      <div class="eh2">Whitespace Shortlist', '<div class="ecard eh-panel" style="grid-column:1/-1;order:32">\n      <div class="eh2">Whitespace Shortlist',
    'three-questions', 'Executive view: "Whitespace Shortlist" placed under "Where is the gap?" (order 32)')
rep('bub', '</style>\n</head>', '.eq{font:600 20px/1.3 var(--eh-display,inherit);margin:18px 0 -4px}.eq small{display:block;font:400 13px/1.5 var(--eh-font,inherit);opacity:.75;margin-top:2px}'
    'html[lang=ar] .eq [lang=en],html:not([lang=ar]) .eq [lang=ar]{display:none}\n</style>\n</head>', 'three-questions', 'Executive view: styles for the question headings')

if FAILURES:
    print('FAILED EDITS — nothing written:'); [print('  ', f) for f in FAILURES]; sys.exit(1)
for k, v in P.items(): open(v, 'w', encoding='utf-8').write(FILES[k])
write_change_table(os.path.join(HERE, 'change_table_roadmap_batch_c'), 'Change table — roadmap batch C (slope chart, compare two competitors, guided mode, Clients three questions)')
print('batch C patched: ' + ', '.join(os.path.basename(v) for v in P.values()))
