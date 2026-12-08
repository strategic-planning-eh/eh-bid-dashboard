"""patch_roadmap_batch_b.py — Visualisation roadmap, batch B (8 Dec 2026). Youssef: "batch b go".

L8  Brief mode. A new hub button ("Brief") shows, on every page, only the page's summary panel and its headline
    numbers — the two-minute version of the hub. Everything else on the page is hidden, not removed; "Show full
    page" (or the same button) brings it back. The choice is remembered per device and follows every tab.
      How: eh-shared.js marks the summary blocks (the "Start here" panels, the headline strips, anything carrying
      data-brief) and the containers that lead to them; eh-shared.css hides every sibling along the way. No page
      content is rewritten. A page with no summary block is left whole and says so.
      Bid & Tender opens on the Executive Summary's three sentences; Clients & Revenue opens on its Executive view.
      The Saudi ports map does not load the shared layer, so it stays whole.
X5  Bid & Tender: every headline tile now opens the tenders behind it — "45% win rate · 13/29 awarded" lists those 29.
    The lists are written by the pipeline (bid_analytics2.py → kpi_rows) with the very expressions that produce the
    numbers, so a tile and its list cannot disagree. On data built before this patch the tiles simply are not links.
L9  Style guide page (pipeline/build_style_guide.py → hub/style_guide.html), linked from the What's New panel.

Run from the repo root or from pipeline/. Refuses to run twice.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, FAILURES, write_change_table

HUB = os.path.join(os.path.dirname(HERE), 'hub')
P = {'js': HUB + '/eh-shared.js', 'css': HUB + '/eh-shared.css', 'hub': HUB + '/EH_Hub.html',
     'app': HERE + '/app.js', 'gen': HERE + '/build_bid_dashboard.py', 'ba': HERE + '/bid_analytics2.py'}
for k, v in P.items(): load(v, k)
if 'ehBrief' in FILES['js']: sys.exit('Already applied.')

# =====================================================================================================================
# L8 — brief mode: shared layer
# =====================================================================================================================
rep('js', "/* eh-shared.js — EH Hub shared behaviour layer · v2.1.0 · 2026-11-09 (v2.0.0 2026-10-12; v1.1.0 2026-09-08)\n",
    "/* eh-shared.js — EH Hub shared behaviour layer · v2.2.0 · 2026-12-08 (v2.1.0 2026-11-09; v2.0.0 2026-10-12; v1.1.0 2026-09-08)\n"
    "   v2.2.0: brief mode — {ehhub:'brief',on:true|false} or window.ehBrief(true|false) shows only the page's summary panel and headline numbers.\n",
    'brief-mode', 'eh-shared.js header: v2.2.0')
rep('js', "    if(d.ehhub==='print'){ ehPrint(); }\n",
    "    if(d.ehhub==='print'){ ehPrint(); }\n"
    "    if(d.ehhub==='brief'){ ehBrief(!!d.on); }\n"
    "    if((d.ehhub==='lang'||d.ehhub==='theme')&&BRIEF.on){ setTimeout(briefMark,450); }\n",
    'brief-mode', 'Hub bridge: {ehhub:"brief"} switches brief mode; a language or theme change re-marks the page')

BRIEF_JS = r"""
  /* 2c. Brief mode (8 Dec 2026, roadmap L8): only the summary panel and the headline numbers.
     The summary blocks are found by selector (or data-brief); each one and every container leading to it is marked,
     and the stylesheet hides the unmarked siblings along the way. Nothing is removed or rewritten. */
  var BRIEF={on:false,obs:null,timer:null,undo:null,
    sel:'[data-brief],#start,#starthere,.fr-start,#kpis,.kpis,#kstrip,.kstrip,#kpism,#kpiBar,.kpi-bar,#arKpiBar,.ar-kpi-bar,#kpiGrid,.biz-kpis,#kband,#brief',
    /* what a page does on the way in, and how it is put back on the way out */
    enter:{
      bids:function(){ if(typeof go!=='function'||typeof curTab==='undefined')return null; var was=curTab; if(was!=='executive')go('executive'); return function(){ if(was!=='executive')go(was); }; },
      bub:function(){ if(typeof setView!=='function'||typeof viewMode==='undefined')return null; var was=viewMode; if(was!=='exec')setView('exec'); return function(){ if(was!=='exec')setView(was); }; }
    }};
  function briefAr(){ return /^ar/i.test(html.lang||'')||html.dir==='rtl'||document.body.classList.contains('ar')||document.body.classList.contains('rtl'); }
  function briefBar(found){
    var bar=document.getElementById('ehBriefBar');
    if(!bar){ bar=document.createElement('div'); bar.id='ehBriefBar'; bar.className='eh-brief-bar eh-brief-keep'; bar.setAttribute('role','status'); document.body.insertBefore(bar,document.body.firstChild); }
    var ar=briefAr(); bar.dir=ar?'rtl':'ltr';
    var msg=found?(ar?'العرض المختصر: الخلاصة والأرقام الرئيسية فقط.':'Brief mode: the summary and the headline numbers only.')
                 :(ar?'العرض المختصر: لا توجد خلاصة لهذه الصفحة بعد، لذا تظهر كاملة.':'Brief mode: this page has no short version yet, so it is shown in full.');
    bar.innerHTML='<span></span><button type="button"></button>';
    bar.firstChild.textContent=msg; bar.lastChild.textContent=ar?'عرض الصفحة كاملة':'Show full page';
    bar.lastChild.onclick=function(){ if(embedded){ try{ parent.postMessage({ehhub:'brief-off'},'*'); return; }catch(e){} } ehBrief(false); };
  }
  function briefClear(){ [].forEach.call(document.querySelectorAll('.eh-brief-path,.eh-brief-keep'),function(el){ if(el.id!=='ehBriefBar')el.classList.remove('eh-brief-path','eh-brief-keep'); }); document.body.classList.remove('eh-brief-path'); }
  function briefMark(){
    if(!BRIEF.on)return;
    if(BRIEF.obs)BRIEF.obs.disconnect();
    briefClear();
    var keep=[].filter.call(document.querySelectorAll(BRIEF.sel),function(el){
      if(el.id==='ehBriefBar'||!el.parentElement||el===document.body)return false;
      return !el.parentElement.closest(BRIEF.sel);                      /* a block inside a kept block is already kept */
    });
    keep.forEach(function(el){ el.classList.add('eh-brief-keep'); var p=el.parentElement; while(p&&p!==document.body){ p.classList.add('eh-brief-path'); p=p.parentElement; } });
    if(keep.length)document.body.classList.add('eh-brief-path');
    html.classList.toggle('eh-brief-none',!keep.length);
    briefBar(keep.length>0);
    if(BRIEF.obs)BRIEF.obs.observe(document.body,{childList:true,subtree:true});
  }
  function ehBrief(on){
    on=!!on; if(on===BRIEF.on){ if(on)briefMark(); return; }
    BRIEF.on=on; html.classList.toggle('eh-brief',on);
    if(on){
      try{ var f=BRIEF.enter[PAGE]; BRIEF.undo=f?f():null; }catch(e){ BRIEF.undo=null; }
      if(!BRIEF.obs&&window.MutationObserver)BRIEF.obs=new MutationObserver(function(){ clearTimeout(BRIEF.timer); BRIEF.timer=setTimeout(briefMark,180); });
      briefMark(); window.scrollTo(0,0);
    }else{
      if(BRIEF.obs)BRIEF.obs.disconnect(); clearTimeout(BRIEF.timer);
      briefClear(); html.classList.remove('eh-brief-none');
      var bar=document.getElementById('ehBriefBar'); if(bar)bar.parentNode.removeChild(bar);
      try{ if(BRIEF.undo)BRIEF.undo(); }catch(e){} BRIEF.undo=null;
    }
  }
  window.ehBrief=ehBrief;
  if(embedded){ try{ if(localStorage.getItem('ehhub.brief')==='1')ready(function(){ setTimeout(function(){ ehBrief(true); },500); }); }catch(e){} }
"""
rep('js', "  /* when embedded, adopt the hub's current language and theme on load without waiting for a click */\n",
    "  /* when embedded, adopt the hub's current language and theme on load without waiting for a click */\n", 'brief-mode', 'anchor check (no change)')
rep('js', "  ready(syncStamp);\n  window.EH_SHARED={version:'2.1.0',print:ehPrint,",
    "  ready(syncStamp);\n" + BRIEF_JS + "  window.EH_SHARED={version:'2.2.0',brief:ehBrief,print:ehPrint,",
    'brief-mode', 'eh-shared.js: brief mode (mark the summary blocks, hide the rest, restore on exit); EH_SHARED.version 2.2.0')

BRIEF_CSS = """
/* ---- Brief mode (v2.2.0, roadmap L8): only the summary panel and headline numbers. eh-shared.js marks what stays. ---- */
html.eh-brief .eh-brief-path>*:not(.eh-brief-path):not(.eh-brief-keep):not(script):not(style):not(link){display:none !important}
html.eh-brief:not(.eh-brief-none),html.eh-brief:not(.eh-brief-none) body{height:auto !important;min-height:0 !important;overflow:visible !important;overflow-y:auto !important}
html.eh-brief:not(.eh-brief-none) .eh-brief-path{height:auto !important;min-height:0 !important;max-height:none !important;overflow:visible !important;position:static !important;transform:none !important}
html.eh-brief:not(.eh-brief-none) .eh-brief-keep:not(.eh-brief-bar){position:static !important;max-height:none !important}
.eh-brief-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0;padding:9px 16px;background:var(--eh-info-bg);color:var(--eh-ink);border-bottom:1px solid var(--eh-line);font:600 13px/1.5 var(--eh-font);position:relative;z-index:5}
.eh-brief-bar button{margin-inline-start:auto;border:1px solid var(--eh-sea);background:var(--eh-paper);color:var(--eh-sea-ink);border-radius:var(--eh-r-ctl);padding:5px 12px;font:700 12.5px var(--eh-font);cursor:pointer}
.eh-brief-bar button:hover{background:var(--eh-sea);color:#fff}
body.dark .eh-brief-bar,html.dark .eh-brief-bar,html[data-theme=dark] .eh-brief-bar{background:#14224A;color:#E6EDF7;border-color:#2A3A66}
body.dark .eh-brief-bar button,html.dark .eh-brief-bar button,html[data-theme=dark] .eh-brief-bar button{background:transparent;color:#9CCBEA;border-color:#4C8FC0}
@media print{.eh-brief-bar button{display:none}}
"""
css = FILES['css']
FILES['css'] = css.rstrip('\n') + '\n' + BRIEF_CSS
from patchlib import CHANGES
CHANGES.append({'file': 'css', 'kind': 'append', 'category': 'brief-mode', 'note': 'eh-shared.css: brief-mode rules appended (hide unmarked siblings, release fixed-height layouts, the notice bar)',
                'occurrences': 1, 'ok': True, 'old': '', 'new': BRIEF_CSS[:400]})
rep('css', "/* eh-shared.css — EH Hub design system · v2.1.0 · 2026-11-09 (print rules) · v2.0.0 · 2026-10-12",
    "/* eh-shared.css — EH Hub design system · v2.2.0 · 2026-12-08 (brief mode) · v2.1.0 · 2026-11-09 (print rules) · v2.0.0 · 2026-10-12",
    'brief-mode', 'eh-shared.css header: v2.2.0')

# =====================================================================================================================
# L8 — hub shell: the Brief button; L9 — link to the style guide
# =====================================================================================================================
BTN = ('  <button id="briefbtn" class="hbtn" onclick="hubBrief()" aria-pressed="false" title="Brief mode: summary and headline numbers only" '
       'data-tt-en="Brief mode: show only each page\'s summary and headline numbers" data-tt-ar="العرض المختصر: خلاصة كل صفحة وأرقامها الرئيسية فقط" '
       'data-al-en="Brief mode: summary and headline numbers only" data-al-ar="العرض المختصر: الخلاصة والأرقام الرئيسية فقط" '
       'style="font-size:12.5px;font-weight:700"><span class="tl" data-en="Brief" data-ar="مختصر">Brief</span></button>\n')
rep('hub', '  <button onclick="hubPrint()" title="Print or save this view as PDF"', BTN + '  <button onclick="hubPrint()" title="Print or save this view as PDF"',
    'brief-mode', 'Hub toolbar: Brief button before Print')
rep('hub', "// ---- print / save as PDF: the frame on screen, prepared for paper by eh-shared.js (9 Nov 2026) ----\n",
"""// ---- brief mode (8 Dec 2026): every page shows only its summary and headline numbers; eh-shared.js does the work ----
var hubB=false;
try{ hubB=localStorage.getItem('ehhub.brief')==='1'; }catch(e){}
function bcastBrief(){
  var b=document.getElementById('briefbtn'); if(b){ b.setAttribute('aria-pressed',hubB?'true':'false'); b.classList.toggle('on',hubB); }
  document.querySelectorAll('iframe').forEach(function(f){ try{ if(f.src) f.contentWindow.postMessage({ehhub:'brief',on:hubB},'*'); }catch(e){} });
}
function hubBrief(on){
  hubB=(typeof on==='boolean')?on:!hubB;
  try{ localStorage.setItem('ehhub.brief',hubB?'1':'0'); }catch(e){}
  bcastBrief();
}
window.addEventListener('message',function(e){ if(e.data&&e.data.ehhub==='brief-off') hubBrief(false); });
window.addEventListener('load',function(){ if(hubB) setTimeout(bcastBrief,900); });
// ---- print / save as PDF: the frame on screen, prepared for paper by eh-shared.js (9 Nov 2026) ----
""", 'brief-mode', 'Hub shell: hubBrief() — remembers the choice, tells every open page, listens for "Show full page"')
rep('hub', '  <div class="wnfresh" id="wnfresh"></div>\n',
    '  <div class="wnfresh" id="wnfresh"></div>\n'
    '  <a class="wnguide" href="style_guide.html" target="_blank" rel="noopener" style="display:block;margin:2px 18px 8px;font-size:12.5px;font-weight:600;color:var(--eh-sea-ink,#00609E);text-decoration:none">'
    '<span class="tl" data-en="Style guide: how the hub is meant to look and read →" data-ar="دليل الأسلوب: كيف يُفترض أن تبدو المنصة وتُقرأ ←">Style guide: how the hub is meant to look and read →</span></a>\n',
    'style-guide', 'What\'s New panel: link to the style guide page')
rep('hub', "</style>\n</head>", "#briefbtn.on{background:var(--eh-sea,#0072BB) !important;color:#fff !important;border-color:var(--eh-sea,#0072BB) !important}\n</style>\n</head>",
    'brief-mode', 'Hub shell: pressed state of the Brief button')

# =====================================================================================================================
# X5 — Bid & Tender: headline tiles open their tenders
# =====================================================================================================================
rep('ba', "    out['bidlist']=bidlist\n",
"""    out['bidlist']=bidlist

    # ---- the tenders behind each headline number (roadmap X5, 8 Dec 2026). Same expressions as the kpi block above,
    #      so a tile and the list it opens cannot disagree. Keys are '<year>-<sn>', as the All Tenders list uses. ----
    _k=lambda b:'%s-%s'%(b['year'],b['sn'])
    _open=[b for b in bids if not b.get('decided') and (b.get('status') or '')!='Cancelled']
    out['kpi_rows']=dict(
     total=[_k(b) for b in bids],
     with_value=[_k(b) for b in bids if b['value']],
     open=[_k(b) for b in _open],
     awarded=[_k(b) for b in awarded],
     committee=[_k(b) for b in bids if b['committee']],
     with_bidders=[_k(b) for b in bids if b['nbid']])
""", 'drill-down', 'bid_analytics2.py: kpi_rows — the tender keys behind each headline number, per year scope')

rep('app', """function kc(v,l,d,cls){return `<div class="kc"><div class="v ${cls||''}">${v}</div><div class="l">${l}</div>${d?`<div class="d">${d}</div>`:''}</div>`;}""",
"""/* 8 Dec 2026 (roadmap X5): a tile with a `drill` key opens the tenders behind its number. The lists come from the
   pipeline (BA.kpi_rows); where a build has none, the tile is a plain tile. */
function kpiRows(key){var r=(BA.kpi_rows||{})[key];return (r&&r.length)?r:null;}
function kpiDrill(key,label){var r=kpiRows(key);if(!r)return;TF.year='all';TF.outcome='all';TF.platform='all';TF.svc='all';TF.q='';TF.flag='all';TF.bigx=false;TF.only=new Set(r);TF.onlyWhy=label;renderTenders();go('tenders');}
function kc(v,l,d,cls,drill){var r=drill&&kpiRows(drill),lab=String(l).replace(/<[^>]+>/g,'').replace(/'/g,'’').replace(/"/g,'');
 return `<div class="kc${r?' kcd':''}"${r?` role="button" tabindex="0" onclick="kpiDrill('${drill}','${lab}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();kpiDrill('${drill}','${lab}')}" title="${t('Open the '+r.length+' tenders behind this number','افتح '+r.length+' منافسة وراء هذا الرقم')}"`:''}><div class="v ${cls||''}">${v}</div><div class="l">${l}</div>${d?`<div class="d">${d}</div>`:''}${r?`<div class="kcgo">${t('See the '+r.length+' tenders','عرض '+r.length+' منافسة')} <span aria-hidden="true">${t('→','←')}</span></div>`:''}</div>`;}""",
    'drill-down', 'kc(): optional drill key makes the tile a button that opens its tenders in All Tenders')

OLD = """ kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),(k.win_rate>=50?'g':'r')+' hero')+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'),'hero')+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'),'hero')+
 kc(k.total,t('Tenders tracked','المنافسات المتتبعة'),exScopeLabel())+
"""
if FILES['app'].count(OLD) != 1:
    OLD = OLD.replace('المتتبعة', 'المتتبَّعة')
NEW = OLD.replace("' hero')+", "' hero','awarded')+").replace("t(' priced',' مُسعّرة'),'hero')+", "t(' priced',' مُسعّرة'),'hero','with_value')+") \
         .replace("t(' pending',' قيد الانتظار'),'hero')+", "t(' pending',' قيد الانتظار'),'hero','open')+").replace("exScopeLabel())+", "exScopeLabel(),'','total')+")
rep('app', OLD, NEW, 'drill-down', 'rKPI(): win rate → the awarded tenders; tendered value → the priced tenders; open pipeline → the pending tenders; tenders tracked → all')
rep('app', " kc(k.avg_bidders,t('Avg participants / tender','متوسط المشاركين بالمنافسة'),t('max ','الأقصى ')+k.max_bidders)+",
    " kc(k.avg_bidders,t('Avg participants / tender','متوسط المشاركين بالمنافسة'),t('max ','الأقصى ')+k.max_bidders,'','with_bidders')+",
    'drill-down', 'rKPI(): average participants → the tenders with a recorded number of bidders')
rep('app', "k.committee_accept+'/'+k.committee_total+t(' accepted',' مقبولة'))+", "k.committee_accept+'/'+k.committee_total+t(' accepted',' مقبولة'),'','committee')+",
    'drill-down', 'rKPI(): bid selectivity → the tenders the committee ruled on')
rep('app', "t('Median tender','وسيط قيمة المنافسة'),t('typical size','الحجم النموذجي'));}", "t('Median tender','وسيط قيمة المنافسة'),t('typical size','الحجم النموذجي'),'','with_value');}",
    'drill-down', 'rKPI(): median tender → the priced tenders')
rep('app', "<b>${t('Showing the '+TF.only.size+' tender(s) flagged since '+(NTF.when||'your last visit'),'عرض '+TF.only.size+' منافسة/منافسات مُعلَّمة منذ '+(NTF.when||'آخر زيارة'))}</b>",
    "<b>${TF.onlyWhy?t('Showing the '+TF.only.size+' tenders behind “'+TF.onlyWhy+'”','عرض '+TF.only.size+' منافسة وراء «'+TF.onlyWhy+'»'):t('Showing the '+TF.only.size+' tender(s) flagged since '+(NTF.when||'your last visit'),'عرض '+TF.only.size+' منافسة/منافسات مُعلَّمة منذ '+(NTF.when||'آخر زيارة'))}</b>",
    'drill-down', 'All Tenders notice: names the headline number the list belongs to')
rep('app', "TF.q='';TF.only=new Set(keys);renderTenders();}", "TF.q='';TF.only=new Set(keys);TF.onlyWhy=null;renderTenders();}",
    'drill-down', 'jumpTo(): a jump from the What\'s New strip clears the headline-number label')
rep('app', """ return `<div class="excov" style="font-size:13.5px;line-height:1.7"><b>${t('In three sentences','في ثلاث جمل')}</b>""",
    """ return `<div class="excov" id="ex-opening" data-brief style="font-size:13.5px;line-height:1.7"><b>${t('In three sentences','في ثلاث جمل')}</b>""",
    'brief-mode', 'Executive Summary: the three opening sentences are marked as the page\'s brief')

rep('gen', "@media print{#nav .navgrp{display:none}#nav .navsub a:not(.on){display:none}}\n",
    "@media print{#nav .navgrp{display:none}#nav .navsub a:not(.on){display:none}}\n"
    "/* headline tiles that open their tenders (roadmap X5) */\n"
    ".kc.kcd{cursor:pointer;transition:transform var(--eh-dur-1) var(--eh-ease),box-shadow var(--eh-dur-1) var(--eh-ease),border-color var(--eh-dur-1) var(--eh-ease)}\n"
    ".kc.kcd:hover,.kc.kcd:focus-visible{transform:translateY(-2px);border-color:var(--eh-sea);box-shadow:0 8px 20px -12px rgba(0,114,187,.55);outline:none}\n"
    ".kc .kcgo{margin-top:8px;font:700 12px var(--eh-font);color:var(--eh-sea-ink)}\n"
    "body.dark .kc .kcgo{color:#7CC4F0}\n"
    "@media print{.kc .kcgo{display:none}}\n",
    'drill-down', 'Bid & Tender skin: clickable headline tiles (hover, focus, "See the N tenders" line)')

if FAILURES:
    print('FAILED EDITS — nothing written:'); [print('  ', f) for f in FAILURES]; sys.exit(1)
for k, v in P.items(): open(v, 'w', encoding='utf-8').write(FILES[k])
write_change_table(os.path.join(HERE, 'change_table_roadmap_batch_b'), 'Change table — roadmap batch B (brief mode, headline-number drill-down, style guide link)')
print('batch B patched: ' + ', '.join(os.path.basename(v) for v in P.values()))
