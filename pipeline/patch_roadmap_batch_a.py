"""patch_roadmap_batch_a.py — Visualisation roadmap, batch A (8 Dec 2026). Youssef: "A then B then C".

Bid & Tender (pipeline/app.js + the skin in pipeline/build_bid_dashboard.py):
  N5  The headline strip opens on win rate, total tendered value and open pipeline (larger "hero" tiles); "Tenders
      tracked" moves to fourth. The hero CSS has been in the generator since the first visual upgrade (Sep 2026) —
      only the order in app.js was never applied, so every hourly rebuild put "Tenders tracked" first again.
  N4  The 12 section tabs become 4 menus with the tabs of the open menu on a second row:
        Overview               Overview · Executive Summary · Win / Loss
        Pipeline & Pricing     Pipeline & Timeline · Pricing Intelligence · Bid Turnaround · Service & Platform
        Competitors & Clients  Competitors · Clients
        Tenders & Notes        All Tenders · Watchlist · Notes & Limits
      go('<tab id>') is unchanged, so every existing jump (What's New strip, hub search, in-page links) still lands on
      its tab and opens the right menu. "New" counts roll up to the menu that holds them.

The other two batch-A items are new files, not edits: pipeline/stamp_shared.py (X9) and pipeline/lint_plain.py (X8),
both called from .github/workflows/update-dashboard.yml.

Run from the repo root or from pipeline/. Refuses to run twice.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, FAILURES, write_change_table

APP, GEN = os.path.join(HERE, 'app.js'), os.path.join(HERE, 'build_bid_dashboard.py')
load(APP, 'app'); load(GEN, 'gen')
if 'TABGROUPS' in FILES['app']: sys.exit('Already applied.')

# ---- N5: hero tiles first
OLD_KPI = """ kc(k.total,t('Tenders tracked','المنافسات المتتبَّعة'),exScopeLabel())+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'))+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'))+
 kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),k.win_rate>=50?'g':'r')+
"""
NEW_KPI = """ kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),(k.win_rate>=50?'g':'r')+' hero')+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'),'hero')+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'),'hero')+
 kc(k.total,t('Tenders tracked','المنافسات المتتبَّعة'),exScopeLabel())+
"""
# the file keeps tatweel in «المتتبَّعة»-style strings; patchlib normalises inserted Arabic, so anchor on the raw text
s = FILES['app']
if s.count(OLD_KPI) != 1: sys.exit('ANCHOR MISMATCH: rKPI() in app.js is not what this patch expects.')
rep('app', OLD_KPI, NEW_KPI, 'hero-tiles', 'rKPI(): win rate, total tendered value, open pipeline first, marked hero')

# ---- N4: four menus
OLD_NAV = """function rNav(){$('nav').innerHTML=TABS.map(([id,en,ar])=>`<a id="t-${id}" class="${curTab==id?'on':''}" onclick="go('${id}')">${t(en,ar)}${ntfTab(id)?`<span class="ntf">${ntfTab(id)}</span>`:''}</a>`).join('');}"""
NEW_NAV = """/* 8 Dec 2026 (roadmap N4): 12 tabs in 4 menus. The top row is the menus; the second row is the tabs of the open menu.
   A tab id that is in no menu still shows, in the last menu, so a new tab can never go missing. */
const TABGROUPS=[
 ['g-overview','Overview','نظرة عامة',['overview','executive','winloss']],
 ['g-pipeline','Pipeline & Pricing','المنافسات والتسعير',['pipeline','pricing','funnel','service']],
 ['g-rivals','Competitors & Clients','المنافسون والعملاء',['competitors','clients']],
 ['g-tenders','Tenders & Notes','القائمة والملاحظات',['tenders','watchlist','limitations']]];
(function(){var seen={};TABGROUPS.forEach(function(g){g[3].forEach(function(id){seen[id]=1;});});TABS.forEach(function(x){if(!seen[x[0]])TABGROUPS[TABGROUPS.length-1][3].push(x[0]);});})();
function tabGroup(id){for(var i=0;i<TABGROUPS.length;i++)if(TABGROUPS[i][3].indexOf(id)>-1)return TABGROUPS[i];return TABGROUPS[0];}
function goGroup(gid){var g=TABGROUPS.filter(function(x){return x[0]===gid;})[0];if(!g||tabGroup(curTab)===g)return;go(g[3][0]);}
function rNav(){
 var cur=tabGroup(curTab),byId={};TABS.forEach(function(x){byId[x[0]]=x;});
 var top=TABGROUPS.map(function(g){var n=0;g[3].forEach(function(id){n+=(ntfTab(id)||0);});
  return `<a id="${g[0]}" role="tab" aria-selected="${g===cur}" class="grp ${g===cur?'on':''}" onclick="goGroup('${g[0]}')">${t(g[1],g[2])}${n?`<span class="ntf">${n}</span>`:''}</a>`;}).join('');
 var sub=cur[3].filter(function(id){return byId[id];}).map(function(id){var x=byId[id];
  return `<a id="t-${id}" class="${curTab==id?'on':''}" onclick="go('${id}')">${t(x[1],x[2])}${ntfTab(id)?`<span class="ntf">${ntfTab(id)}</span>`:''}</a>`;}).join('');
 $('nav').innerHTML=`<div class="navgrp" role="tablist">${top}</div><div class="navsub">${sub}</div>`;}"""
rep('app', OLD_NAV, NEW_NAV, 'four-menus', 'rNav(): four menus on the top row, the open menu\'s tabs on the second row')

OLD_GO = """function go(id){if(ntfTab(id)){NTF.seen.add(id);setTimeout(rNav,50);}curTab=id;TABS.forEach(([tt])=>{$('t-'+tt).classList.toggle('on',tt==id);$('s-'+tt).classList.toggle('on',tt==id);});window.scrollTo(0,0);}"""
NEW_GO = """function go(id){if(ntfTab(id)){NTF.seen.add(id);setTimeout(rNav,50);}curTab=id;rNav();TABS.forEach(([tt])=>{$('s-'+tt).classList.toggle('on',tt==id);});window.scrollTo(0,0);}"""
rep('app', OLD_GO, NEW_GO, 'four-menus', 'go(): redraws the two-row nav (only the open menu\'s tabs exist in the page), sections toggle as before')

# ---- skin for the two rows (generator)
OLD_CSS = """.ntf,.nsub .newb{background:var(--eh-leaf-ink)}
"""
NEW_CSS = """.ntf,.nsub .newb{background:var(--eh-leaf-ink)}
/* four menus (roadmap N4): menus on the first row, the open menu's tabs on the second */
#nav.navin{display:block;padding:0 10px}
#nav .navgrp,#nav .navsub{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#nav .navgrp::-webkit-scrollbar,#nav .navsub::-webkit-scrollbar{display:none}
#nav .navgrp a,#nav .navsub a{white-space:nowrap;cursor:pointer;flex:0 0 auto}
#nav .navgrp a.grp{font:700 14px var(--eh-font);padding:12px 16px 11px}
#nav .navsub{border-top:1px solid var(--eh-line);background:var(--eh-paper);margin:0 -10px;padding:0 10px}
#nav .navsub a,body.dark #nav .navsub a{font:600 12.5px var(--eh-font);padding:9px 13px;box-shadow:none;border-radius:999px;margin:6px 0}
#nav .navsub a.on,body.dark #nav .navsub a.on{background:var(--eh-sea);color:#fff;box-shadow:none}
#nav .navsub a.on .ntf{background:#fff;color:var(--eh-sea)}
@media print{#nav .navgrp{display:none}#nav .navsub a:not(.on){display:none}}
"""
rep('gen', OLD_CSS, NEW_CSS, 'four-menus', 'Bid & Tender skin: styles for the menu row and the tab row (light, dark, phone scroll, print)')

if FAILURES:
    print('FAILED EDITS — nothing written:'); [print('  ', f) for f in FAILURES]; sys.exit(1)
open(APP, 'w', encoding='utf-8').write(FILES['app']); open(GEN, 'w', encoding='utf-8').write(FILES['gen'])
write_change_table(os.path.join(HERE, 'change_table_roadmap_batch_a'), 'Change table — roadmap batch A (hero tiles, four menus)')
print('app.js and build_bid_dashboard.py patched')
