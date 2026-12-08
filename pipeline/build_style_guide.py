"""build_style_guide.py — the hub's style guide page (visualisation roadmap L9, 8 Dec 2026).

Writes hub/style_guide.html: the colours, type, shared components, motion rules and wording rules every hub page
follows, in English and Arabic. Colour and type values are read from hub/eh-shared.css at build time, so the page
cannot drift from the stylesheet — re-run this script after changing a token and commit the HTML.

    python pipeline/build_style_guide.py            # writes hub/style_guide.html
"""
import html, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); HUB = os.path.join(os.path.dirname(HERE), 'hub')
css = open(os.path.join(HUB, 'eh-shared.css'), encoding='utf-8').read()
TOK = {}
for name, val in re.findall(r'(--eh-[a-z0-9-]+)\s*:\s*([^;}]+)', css):
    TOK.setdefault(name, val.strip())                                   # first definition = the light theme
VER = (re.search(r'design system · (v[0-9.]+)', css) or [None, ''])[1]


def b(en, ar, tag='span', cls=''):
    return '<%s%s data-en="%s" data-ar="%s">%s</%s>' % (tag, (' class="%s"' % cls) if cls else '', html.escape(en, True), html.escape(ar, True), html.escape(en), tag)


COLOURS = [  # token, EN name, AR name, EN use, AR use
    ('--eh-leaf', 'Leaf', 'أخضر الورقة', 'Land work: waste, industry. Accents and good news.', 'أعمال اليابسة: النفايات والصناعة. للتمييز والأخبار الجيدة.'),
    ('--eh-sea', 'Sea', 'أزرق البحر', 'The main action colour: links, selected tabs, buttons.', 'لون الفعل الرئيسي: الروابط والتبويب المحدد والأزرار.'),
    ('--eh-deep', 'Deep navy', 'الكحلي العميق', 'Mastheads and headings.', 'الترويسات والعناوين.'),
    ('--eh-abyss', 'Abyss', 'الأزرق القاتم', 'Dark-theme background.', 'خلفية الوضع الداكن.'),
    ('--eh-cyan', 'Cyan', 'السماوي', 'Marine detail; fourth chart colour.', 'تفاصيل بحرية؛ اللون الرابع في الرسوم.'),
    ('--eh-mist', 'Mist', 'الضباب', 'Page background.', 'خلفية الصفحة.'),
    ('--eh-paper', 'Paper', 'الورق', 'Cards and panels.', 'البطاقات واللوحات.'),
    ('--eh-line', 'Line', 'الخط', 'Borders and dividers.', 'الحدود والفواصل.'),
    ('--eh-ink', 'Ink', 'الحبر', 'Main text.', 'النص الرئيسي.'),
    ('--eh-ink-2', 'Ink 2', 'الحبر 2', 'Secondary text.', 'النص الثانوي.'),
    ('--eh-ink-3', 'Ink 3', 'الحبر 3', 'Notes and captions. Never lighter than this.', 'الملاحظات والتعليقات. لا لون أفتح من هذا.'),
]
STATUS = [('--eh-good', '--eh-good-bg', 'Won · on track', 'فوز · على المسار'), ('--eh-bad', '--eh-bad-bg', 'Lost · at risk', 'خسارة · في خطر'),
          ('--eh-warn', '--eh-warn-bg', 'Watch · not awarded', 'للمتابعة · لم تُرسَ'), ('--eh-info', '--eh-info-bg', 'Pending · submitted', 'قيد الانتظار · مُقدَّم'),
          ('--eh-muted', '--eh-muted-bg', 'Cancelled · no data', 'ملغاة · لا بيانات')]
TYPE = [('--eh-fs-h1', 'Page title', 'عنوان الصفحة', 'display'), ('--eh-fs-kpi', 'Headline number', 'الرقم الرئيسي', 'display'), ('--eh-fs-h2', 'Section heading', 'عنوان القسم', 'display'),
        ('--eh-fs-l', 'Lead sentence', 'الجملة الافتتاحية', 'font'), ('--eh-fs-m', 'Body text', 'نص المتن', 'font'), ('--eh-fs-s', 'Notes', 'الملاحظات', 'font'),
        ('--eh-fs-xs', 'Smallest text allowed', 'أصغر نص مسموح', 'font')]
RULES = [
    ('Say what the reader will see, in plain words.', 'قل ما سيراه القارئ بكلمات بسيطة.',
     'No internal working codes, field names or developer notes on screen. The build checks this before every publish.',
     'لا رموز عمل داخلية ولا أسماء حقول ولا ملاحظات مطوّرين على الشاشة. يفحص البناء ذلك قبل كل نشر.'),
    ('Name an organisation in full once per page, then use the short form.', 'اكتب اسم الجهة كاملاً مرة واحدة في الصفحة ثم استخدم المختصر.',
     'First mention: National Center for Waste Management (MWAN). After that: MWAN.', 'أول ذكر: المركز الوطني لإدارة النفايات (موان). بعدها: موان.'),
    ('Never fill a gap with an estimate.', 'لا تملأ فجوة بتقدير.',
     'If a figure does not exist, the page says so: “Searched, none found” or “Not published”. An empty cell is not allowed.',
     'إذا لم يوجد الرقم فالصفحة تقول ذلك: «بُحث ولم يوجد» أو «غير منشور». الخلية الفارغة غير مسموحة.'),
    ('Every figure can be traced.', 'كل رقم يمكن تتبّعه.',
     'A figure carries its source and date, or opens the rows behind it. Where two sources disagree, show both and name the one that governs.',
     'كل رقم يحمل مصدره وتاريخه أو يفتح الصفوف التي وراءه. إذا اختلف مصدران فاعرض الاثنين وسمِّ المصدر الحاكم.'),
    ('UK spelling. Saudi riyals (SAR) first.', 'تهجئة بريطانية. الريال السعودي أولاً.',
     'Organisation, programme, tonnes. SAR 652.8M, not $174M.', 'Organisation وprogramme وtonnes. 652.8 مليون ريال لا 174 مليون دولار.'),
    ('Arabic is a full edition, not a translation layer.', 'العربية نسخة كاملة لا طبقة ترجمة.',
     'Same cards, same charts, right-to-left layout, numbers kept left-to-right. Arabic wording is EH’s own and is labelled so when it renders someone else’s text.',
     'البطاقات نفسها والرسوم نفسها وتخطيط من اليمين إلى اليسار مع بقاء الأرقام من اليسار إلى اليمين. الصياغة العربية من آفاق البيئة ويُذكر ذلك حين تنقل نص جهة أخرى.'),
    ('A chart has one sentence under it.', 'تحت كل رسم جملة واحدة.',
     'The sentence says what the shape shows, not the exact number, so it stays true when the data refreshes.', 'الجملة تصف ما يُظهره الشكل لا الرقم بعينه، فتبقى صحيحة عند تحديث البيانات.'),
]
MOTION = [
    ('Once, then still.', 'مرة واحدة ثم سكون.', 'Numbers count in once per visit; charts build in once and never replay on redraw.', 'تُعَدّ الأرقام مرة في الزيارة؛ تُبنى الرسوم مرة ولا تعيد الحركة عند إعادة الرسم.'),
    ('Short.', 'قصيرة.', 'Controls %s, panels %s, charts %s. Nothing longer.' % (TOK.get('--eh-dur-1'), TOK.get('--eh-dur-2'), TOK.get('--eh-dur-3')),
     'عناصر التحكم %s واللوحات %s والرسوم %s. لا أطول من ذلك.' % (TOK.get('--eh-dur-1'), TOK.get('--eh-dur-2'), TOK.get('--eh-dur-3'))),
    ('Off when the device asks.', 'تتوقف حين يطلب الجهاز.', 'With “reduce motion” set on the device, every page opens in its final state.', 'عند تفعيل «تقليل الحركة» في الجهاز تُفتح كل صفحة على حالتها النهائية.'),
    ('The same in Arabic.', 'نفسها بالعربية.', 'Motion mirrors with the layout: what slides from the left in English slides from the right in Arabic.', 'الحركة تنعكس مع التخطيط: ما ينزلق من اليسار بالإنجليزية ينزلق من اليمين بالعربية.'),
]
CHECK = [
    ('Load eh-shared.css and eh-shared.js; put page-only styling in one skin block.', 'حمّل eh-shared.css وeh-shared.js وضع تنسيق الصفحة الخاص في كتلة واحدة.'),
    ('Use the colour and type tokens on this page; add no new colours.', 'استخدم رموز الألوان والخطوط في هذه الصفحة ولا تُضف ألواناً جديدة.'),
    ('Open with a “Start here” panel and a headline-number strip. Brief mode shows exactly those two.', 'ابدأ بلوحة «ابدأ هنا» وشريط الأرقام الرئيسية. العرض المختصر يُظهر هذين فقط.'),
    ('Follow the hub’s language and theme buttons, and its Print button.', 'اتبع أزرار اللغة والمظهر في المنصة وزر الطباعة.'),
    ('Give every chart an Export button and a one-sentence caption.', 'أضف لكل رسم زر تصدير وجملة واحدة تحته.'),
    ('Write the change in the What’s New log in English and Arabic. A change that is not logged is not shipped.', 'اكتب التغيير في سجل «ما الجديد» بالإنجليزية والعربية. التغيير غير المسجَّل لا يُنشر.'),
]


def swatch(tok, en, ar, uen, uar):
    return ('<div class="sw"><i style="background:var(%s)"></i><div><b>%s</b><code dir="ltr">%s · %s</code>%s</div></div>'
            % (tok, b(en, ar), html.escape(TOK.get(tok, '')), tok, b(uen, uar, 'p')))


parts = []
parts.append('<section><h2>%s</h2><p class="lead">%s</p><div class="sws">%s</div>' % (
    b('Colour', 'اللون'),
    b('Two logo colours, one deep navy, and quiet neutrals so the numbers lead. Land is leaf green; sea is EH blue.',
      'لونا الشعار وكحلي عميق واحد وألوان محايدة هادئة لتتقدّم الأرقام. اليابسة بالأخضر والبحر بأزرق آفاق البيئة.'),
    ''.join(swatch(*c) for c in COLOURS)))
parts.append('<h3>%s</h3><div class="chips">%s</div>' % (b('Status colours: always with a word, never colour alone', 'ألوان الحالة: دائماً مع كلمة لا اللون وحده'),
    ''.join('<span class="chip" style="color:var(%s);background:var(%s)">%s</span>' % (fg, bg, b(en, ar)) for fg, bg, en, ar in STATUS)))
parts.append('<h3>%s</h3><div class="chartc">%s</div><p class="note">%s</p></section>' % (b('Chart colours, in this order', 'ألوان الرسوم بهذا الترتيب'),
    ''.join('<span style="background:var(--eh-c%d)" title="%s"><b dir="ltr">%d</b></span>' % (i, html.escape(TOK.get('--eh-c%d' % i, '')), i) for i in range(1, 9)),
    b('Use them in order and stop when the series run out. More than six series means the chart needs splitting.', 'استخدمها بالترتيب وتوقف عند انتهاء السلاسل. أكثر من ست سلاسل يعني أن الرسم يحتاج تقسيماً.')))
parts.append('<section><h2>%s</h2><p class="lead">%s</p><div class="types">%s</div></section>' % (
    b('Type', 'الخط'),
    b('Montserrat for headings and Encode Sans for text; in Arabic, Alexandria and IBM Plex Sans Arabic. All four are bundled with the hub, so every device shows the same letters.',
      'مونتسيرات للعناوين وإنكود سانس للنص؛ وبالعربية الإسكندرية وآي بي إم بلكس العربية. الخطوط الأربعة مضمّنة في المنصة فتظهر الحروف نفسها على كل جهاز.'),
    ''.join('<div class="ty"><span style="font:600 %s/1.3 var(--eh-%s)">%s</span><code dir="ltr">%s</code></div>' % (TOK.get(t, ''), fam, b(en, ar), TOK.get(t, '')) for t, en, ar, fam in TYPE)))
parts.append('''<section><h2>%s</h2><p class="lead">%s</p>
<div class="demo"><div class="kstrip"><div class="kc"><div class="v">45%%</div><div class="l">%s</div><div class="d">%s</div></div>
<div class="kc"><div class="v">SAR 652.8M</div><div class="l">%s</div><div class="d">%s</div></div></div>
<div class="panel"><h4>%s</h4><ol><li>%s</li><li>%s</li></ol></div>
<div class="row"><button class="btn">%s</button><button class="btn ghost">%s</button><span class="none">%s</span></div></div></section>''' % (
    b('Building blocks', 'المكوّنات'),
    b('Every page is made of the same four things: a headline-number tile, a “Start here” panel, a button, and an honest empty state.',
      'كل صفحة مبنية من الأشياء الأربعة نفسها: بطاقة رقم رئيسي ولوحة «ابدأ هنا» وزر وحالة فراغ صادقة.'),
    b('Win rate', 'نسبة الفوز'), b('13 of 29 awarded', '13 من 29 مُرساة'), b('Total tendered value', 'إجمالي قيمة المنافسات'), b('67 priced', '67 مُسعّرة'),
    b('Start here: what to do now', 'ابدأ هنا: ما العمل الآن'), b('The action first, in one line.', 'الفعل أولاً في سطر واحد.'), b('Then the fact behind it, with its source.', 'ثم الحقيقة وراءه مع مصدرها.'),
    b('Main action', 'الفعل الرئيسي'), b('Second action', 'فعل ثانوي'), b('Searched, none found · 8 Dec 2026', 'بُحث ولم يوجد · 8 ديسمبر 2026')))
parts.append('<section><h2>%s</h2><div class="rules">%s</div></section>' % (b('Wording', 'الصياغة'),
    ''.join('<div class="rule"><h4>%s</h4>%s</div>' % (b(a, c), b(d, e, 'p')) for a, c, d, e in RULES)))
parts.append('<section><h2>%s</h2><div class="rules four">%s</div></section>' % (b('Motion', 'الحركة'),
    ''.join('<div class="rule"><h4>%s</h4>%s</div>' % (b(a, c), b(d, e, 'p')) for a, c, d, e in MOTION)))
parts.append('<section><h2>%s</h2><ol class="check">%s</ol></section>' % (b('Adding a page: six checks', 'إضافة صفحة: ستة فحوص'),
    ''.join('<li>%s</li>' % b(en, ar) for en, ar in CHECK)))

PAGE = '''<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>EH Hub — Style guide</title>
<link rel="stylesheet" href="eh-shared.css">
<style id="eh-skin">
body{margin:0;background:var(--eh-mist);color:var(--eh-ink);font:var(--eh-fs-m)/var(--eh-lh) var(--eh-font)}
html[dir=rtl] body{line-height:var(--eh-lh-ar)}
header{background:var(--eh-deep);color:#fff;padding:26px 28px 22px;display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap}
header h1{font:600 var(--eh-fs-h1)/1.15 var(--eh-display);margin:0}header p{margin:6px 0 0;opacity:.85;max-width:70ch}
header .ctl{margin-inline-start:auto;display:flex;gap:8px}
header button{border:1px solid rgba(255,255,255,.45);background:transparent;color:#fff;border-radius:var(--eh-r-ctl);padding:7px 13px;font:700 12.5px var(--eh-font);cursor:pointer}
main{max-width:1120px;margin:0 auto;padding:8px 24px 60px}
section{margin-top:34px}h2{font:600 var(--eh-fs-h2)/1.25 var(--eh-display);margin:0 0 6px}h3{font:600 var(--eh-fs-h3) var(--eh-display);margin:22px 0 10px}
h4{font:700 14px/1.4 var(--eh-font);margin:0 0 5px}.lead{color:var(--eh-ink-2);max-width:78ch;margin:0 0 16px}.note{color:var(--eh-ink-3);font-size:var(--eh-fs-s)}
.sws{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.sw{display:flex;gap:12px;background:var(--eh-paper);border:1px solid var(--eh-line);border-radius:var(--eh-r-panel);padding:12px}
.sw i{flex:0 0 52px;height:52px;border-radius:10px;border:1px solid var(--eh-line)}.sw b{display:block}.sw p{margin:4px 0 0;color:var(--eh-ink-2);font-size:var(--eh-fs-s)}
code{display:block;font:12px ui-monospace,Menlo,Consolas,monospace;color:var(--eh-ink-3);unicode-bidi:plaintext}
.chips{display:flex;gap:8px;flex-wrap:wrap}.chip{border-radius:var(--eh-r-chip);padding:5px 13px;font:700 12.5px var(--eh-font)}
.chartc{display:flex;gap:6px;flex-wrap:wrap}.chartc span{width:56px;height:40px;border-radius:8px;display:flex;align-items:flex-end;justify-content:flex-end;padding:3px 6px;color:#fff;font-size:12px}
.types{background:var(--eh-paper);border:1px solid var(--eh-line);border-radius:var(--eh-r-panel);padding:6px 18px}
.ty{display:flex;align-items:baseline;gap:14px;padding:10px 0;border-bottom:1px solid var(--eh-line)}.ty:last-child{border:0}.ty>span{flex:1}
.demo{display:grid;gap:14px}.kstrip{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,260px));gap:12px}
.kc,.panel{background:var(--eh-paper);border:1px solid var(--eh-line);border-radius:var(--eh-r-panel);padding:16px 18px;box-shadow:var(--eh-shadow)}
.kc .v{font:600 var(--eh-fs-kpi)/1.1 var(--eh-display)}.kc .l{font-weight:700;margin-top:6px}.kc .d{color:var(--eh-ink-3);font-size:var(--eh-fs-s)}
.panel ol{margin:6px 0 0;padding-inline-start:20px}.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.btn{border:1px solid var(--eh-sea);background:var(--eh-sea);color:#fff;border-radius:var(--eh-r-ctl);padding:8px 15px;font:700 13px var(--eh-font);cursor:pointer}
.btn.ghost{background:var(--eh-paper);color:var(--eh-sea-ink)}.none{color:var(--eh-ink-3);background:var(--eh-muted-bg);border-radius:var(--eh-r-ctl);padding:7px 12px;font-size:var(--eh-fs-s)}
.rules{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px}.rules.four{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.rule{background:var(--eh-paper);border:1px solid var(--eh-line);border-inline-start:4px solid var(--eh-leaf);border-radius:var(--eh-r-panel);padding:14px 16px}
.rule p{margin:0;color:var(--eh-ink-2);font-size:var(--eh-fs-s)}.check{background:var(--eh-paper);border:1px solid var(--eh-line);border-radius:var(--eh-r-panel);padding:14px 18px 14px 40px;margin:0}
html[dir=rtl] .check{padding:14px 40px 14px 18px}.check li{padding:5px 0}
footer{max-width:1120px;margin:0 auto;padding:0 24px 40px;color:var(--eh-ink-3);font-size:var(--eh-fs-s)}
body.dark{background:var(--eh-abyss);color:#E6EDF7}body.dark .sw,body.dark .types,body.dark .kc,body.dark .panel,body.dark .rule,body.dark .check{background:#14224A;border-color:#2A3A66}
body.dark .lead,body.dark .sw p,body.dark .rule p{color:#B9C6DC}body.dark code,body.dark .note,body.dark .kc .d,body.dark footer{color:#93A3BF}
body.dark .ty{border-color:#2A3A66}body.dark .btn.ghost{background:transparent;color:#9CCBEA}body.dark .none{background:#1D2C57;color:#B9C6DC}
@media print{header button{display:none}section{break-inside:avoid}}
</style></head>
<body>
<header data-eh-contour="5"><div><h1>__H1__</h1><p>__SUB__</p></div>
<div class="ctl"><button id="sgLang" type="button" onclick="sgSet(document.documentElement.lang==='ar'?'en':'ar')">عربي</button><button id="sgTheme" type="button" onclick="sgTheme(!document.body.classList.contains('dark'))">__DARK__</button></div></header>
<main>__BODY__</main>
<footer>__FOOT__ <span dir="ltr">eh-shared.css __VER__</span></footer>
<script>
function sgSet(l){var ar=l==='ar';document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';document.body.classList.toggle('ar',ar);
  document.querySelectorAll('[data-en]').forEach(function(e){e.textContent=ar?e.dataset.ar:e.dataset.en;});
  document.getElementById('sgLang').textContent=ar?'EN':'عربي';document.title=ar?'منصة آفاق البيئة — دليل الأسلوب':'EH Hub — Style guide';}
function sgTheme(d){document.body.classList.toggle('dark',d);document.documentElement.classList.toggle('dark',d);}
window.addEventListener('message',function(e){var d=e.data||{};if(d.ehhub==='lang')sgSet(d.lang);if(d.ehhub==='theme')sgTheme(d.theme==='dark');});
try{sgSet(localStorage.getItem('ehhub.lang')||'en');sgTheme(localStorage.getItem('ehhub.theme')==='dark');}catch(e){}
</script>
<script src="eh-shared.js" defer></script>
</body></html>
'''
out = (PAGE.replace('__H1__', b('Style guide', 'دليل الأسلوب'))
       .replace('__SUB__', b('How every page of the Strategic Intelligence Hub is meant to look, move and read. Anyone adding a page starts here.',
                              'كيف يُفترض أن تبدو كل صفحة في منصة الاستخبارات الاستراتيجية وتتحرك وتُقرأ. من يضيف صفحة يبدأ من هنا.'))
       .replace('__DARK__', b('Light / dark', 'فاتح / داكن')).replace('__BODY__', '\n'.join(parts))
       .replace('__FOOT__', b('Colour and type values on this page are read from the hub’s shared stylesheet when the page is built. The codes shown are the light theme; the dark theme uses its own lighter set.',
                               'قيم الألوان والخطوط في هذه الصفحة تُقرأ من ملف التنسيق المشترك للمنصة عند بناء الصفحة. الرموز المعروضة للوضع الفاتح؛ وللوضع الداكن مجموعته الأفتح.')).replace('__VER__', VER))
open(os.path.join(HUB, 'style_guide.html'), 'w', encoding='utf-8').write(out)
print('style_guide.html written: %d KB, %d tokens read from eh-shared.css %s' % (len(out.encode()) // 1024, len(TOK), VER))
