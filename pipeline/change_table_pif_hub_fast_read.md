# Change table — PIF Intelligence Hub: Start here panel (2 Dec 2026)

Generated 2026-12-02 09:28 · 3 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | hub | exact | fast-read | Start here panel above the headline tiles | 1 | ✓ |
| 2 | hub | exact | fast-read | English and Arabic text for the panel added to the page dictionary | 1 | ✓ |
| 3 | hub | exact | fast-read | Styles | 1 | ✓ |

## Edit detail

### 1. hub — Start here panel above the headline tiles

**Old**
```
<div class="kpis" id="kpis"></div>
```
**New**
```
<section class="eh-panel" id="starthere"><h2 data-k="sh_h">Start here: five things the reports show</h2><p class="sub" data-k="sh_p">Short on time? Read section 8 first. It covers waste, recycling and water.</p><ol class="shl"><li data-k="sh_1">The fund size fell for the first time in 2025: SAR 3,434 billion to SAR 3,396 billion. <a href="#aum">Section 1 →</a></li><li data-k="sh_2">The average yea
```

### 2. hub — English and Arabic text for the panel added to the page dictionary

**Old**
```
"f5h": ["Our sector specifically"
```
**New**
```
"sh_h": ["Start here: five things the reports show", "ابدأ من هنا: خمسة أمور تُظهرها التقارير"], "sh_p": ["Short on time? Read section 8 first. It covers waste, recycling and water.", "وقتك ضيق؟ اقرأ القسم 8 أولاً. يتناول النفايات وإعادة التدوير والمياه."], "sh_1": ["The fund size fell for the first time in 2025: SAR 3,434 billion to SAR 3,396 billion. <a href=\"#aum\">Section 1 →</a>", "حجم الصند
```

### 3. hub — Styles

**Old**
```
.gl{display:block;font-size:13px;color:var(--eh-ink-2);background:var(--eh-tint);border:1px solid var(--eh-line);border-radius:12px;padding:11px 15px;line-height:1.6;margin-bottom:16px}
```
**New**
```
.gl{display:block;font-size:13px;color:var(--eh-ink-2);background:var(--eh-tint);border:1px solid var(--eh-line);border-radius:12px;padding:11px 15px;line-height:1.6;margin-bottom:16px}
.shl{margin:6px 0 0;padding-inline-start:22px}.shl li{padding:9px 0;border-bottom:1px solid var(--eh-line);font-size:15px;font-weight:600;line-height:1.5}.shl li:last-child{border-bottom:0}.shl a{font-weight:600;fo
```
