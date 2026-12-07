(function () {
  'use strict';
  const { $, f4, esc, redraws, links, initThemes, card, ctxOf, axes, curve, dot, text, autoRange, css } = AK;
  const sg = v => (v < 0 ? ' − ' + f4(-v) : ' + ' + f4(v));
  links('calculus');
  function run() {
    const el = $('cards'); let ast;
    try { ast = MC.parse($('f').value); } catch (e) { el.innerHTML = '<p class="err">' + esc(e.message) + '</p>'; return; }
    const d = MC.derive(ast), d2 = MC.derive(d), x0 = +$('x0').value, lo = +$('lo').value, hi = +$('hi').value;
    const f = x => MC.evalAst(ast, x), df = x => MC.evalAst(d, x);
    const cp = MC.critical(ast, lo, hi);
    // graph
    const { c, x } = ctxOf('cv'), W = c.width, H = c.height; let [ymin, ymax] = autoRange(f, lo, hi);
    const X = v => (v - lo) / (hi - lo) * W, Y = v => H - (v - ymin) / (ymax - ymin) * H;
    axes(x, W, H, X, Y, lo, hi, ymin, ymax); curve(x, f, X, Y, lo, hi, W, ymin, ymax, css('--c1'), 3.5);
    const y0 = f(x0), m = df(x0);
    if (isFinite(y0) && isFinite(m)) { curve(x, t => y0 + m * (t - x0), X, Y, lo, hi, W, ymin, ymax, css('--c2'), 2); dot(x, X(x0), Y(y0), css('--c2'), 7); }
    cp.forEach(p => { if (p.y >= ymin && p.y <= ymax) { dot(x, X(p.x), Y(p.y), css('--c3'), 6); text(x, (p.kind === 'max' ? 'عظمى ' : p.kind === 'min' ? 'صغرى ' : 'حرجة ') + f4(p.x), X(p.x) + 8, Y(p.y) - 8, css('--c3'), 13); } });
    const kind = k => k === 'max' ? 'عظمى محلية' : k === 'min' ? 'صغرى محلية' : 'حرجة';
    let h = '';
    h += card('١) الاشتقاق', 'الدالة قابلة للاشتقاق عند النقطة (لا كسر مقامه صفر ولا جذر سالب)', 'حدد القاعدة: مجموع، حاصل ضرب، قسمة، تركيب',
      '<p dir="ltr">f′(x) = <b>' + esc(MC.toStr(d)) + '</b></p><p dir="ltr">f″(x) = ' + esc(MC.toStr(d2)) + '</p>', [['f معرفة عند x₀', isFinite(y0)], ['f′ معرفة عند x₀', isFinite(m)]]);
    h += card('٢) المماس والعمودي', 'المماس: f′(x₀) موجودة. العمودي: f′(x₀) ≠ 0', 'الميل = f′(x₀) ثم y − y₀ = m(x − x₀)',
      isFinite(m) ? '<p dir="ltr">y = <b>' + f4(m) + 'x' + sg(y0 - m * x0) + '</b> (المماس)</p>' + (Math.abs(m) > 1e-9 ? '<p dir="ltr">y = ' + f4(-1 / m) + 'x' + sg(y0 + x0 / m) + ' (العمودي)</p>' : '<p>المماس أفقي، العمودي x = ' + x0 + '</p>') : '<p>غير معرف.</p>',
      [['f′(x₀) = ' + f4(m), isFinite(m)]]);
    // monotonic
    const pts = [lo].concat(cp.map(p => p.x).filter(v => v > lo + 1e-6 && v < hi - 1e-6), [hi]); let seg = [];
    for (let j = 0; j < pts.length - 1; j++) { const mid = (pts[j] + pts[j + 1]) / 2, s = df(mid); seg.push('<p dir="ltr">[' + f4(pts[j]) + ', ' + f4(pts[j + 1]) + '] : <b>' + (s > 0 ? 'متزايدة ↗' : s < 0 ? 'متناقصة ↘' : 'ثابتة') + '</b></p>'); }
    h += card('٣) التزايد والتناقص', 'f′ > 0 تزايد، f′ < 0 تناقص (على فترة داخل مجال الدالة)', 'حل f′ = 0، ثم اختبر إشارة f′ في كل فترة',
      seg.join(''), [['عدد النقط الحرجة في الفترة: ' + cp.length, true]]);
    h += card('٤) القيم العظمى والصغرى', 'f′(c) = 0 ثم تغير إشارة f′ (أو f″ ≠ 0). وعلى فترة مغلقة قارن بالطرفين', 'ابحث عن c ثم قارن f(c) بالطرفين',
      (cp.length ? cp.map(p => '<p dir="ltr">x = ' + f4(p.x) + ' ⟹ f = <b>' + f4(p.y) + '</b> (' + kind(p.kind) + ')</p>').join('') : '<p>لا توجد نقط حرجة.</p>') +
      '<p dir="ltr">الطرفان: f(' + f4(lo) + ') = ' + f4(f(lo)) + ' ، f(' + f4(hi) + ') = ' + f4(f(hi)) + '</p>', [['الفترة صحيحة (من < إلى)', lo < hi]]);
    el.innerHTML = h;
    $('link-note').innerHTML = '<b>الربط:</b> المماس (٢) ميله هو معدل التغير اللحظي، وهو نفسه اللي بيستخدم في المعدلات المرتبطة. والنقط الحرجة (٤) هي اللي بتحل مسائل التحسين. بعد كده ادخل على <a href="https://amer-karim-space-geometry-project.vercel.app">مشروع الفراغية</a> أو ارجع لـ <a href="https://amer-karim-algebra-project.vercel.app">مشروع الجبر</a> (الحد العام بيطلع من نفس فكرة المشتقة المتكررة).';
  }
  // preset scenarios feed the same function
  const pre = $('presets');
  pre.innerHTML = 'مسائل جاهزة تبعت دالة للمشروع: <button data-f="x*(30-2x)^2" data-r="0,15">أكبر علبة من ورقة 30 سم</button> <button data-f="6.2831853*x^2+2000/x" data-r="2,12">أقل خامة لعلبة 1000 سم³ (بدون π)</button> <button data-f="x^3-3x+2" data-r="-3,3">أرباح مصنع</button> <button data-f="x*sin(x)" data-r="0,10">اهتزاز</button>';
  pre.querySelectorAll('button').forEach(b => b.onclick = () => { $('f').value = b.dataset.f; const r = b.dataset.r.split(','); $('lo').value = r[0]; $('hi').value = r[1]; $('x0').value = (+r[0] + +r[1]) / 4; run(); });
  // related rates block (static form)
  const rr = document.createElement('div'); rr.className = 'qcard';
  rr.innerHTML = '<h3>٥) المعدلات المرتبطة بالزمن</h3><p class="cond"><b>الشرط:</b> كل الكميات بتتغير مع t، والمعطى لحظي</p><p class="meth"><b>الطريقة:</b> اكتب العلاقة، اشتق بالنسبة لـ t، ثم عوّض اللحظة</p>' +
    '<select id="rs"><option value="ladder">سلم ينزلق</option><option value="cars">سيارتان متعامدتان</option><option value="circle">بقعة زيت</option><option value="sphere">بالون</option></select> <span id="rf"></span><div class="res" id="ro"></div>';
  $('cards').after(rr); rr.style.margin = '14px 0';
  const F = { ladder: [['L', 5], ['x', 3], ['dx', 0.5]], cars: [['x', 3], ['y', 4], ['dx', 60], ['dy', 80]], circle: [['r', 5], ['dr', 2]], sphere: [['r', 10], ['dr', 0.1]] };
  function rf() { const k = $('rs').value; $('rf').innerHTML = F[k].map(e => e[0] + ' <input class="mini" type="number" step="any" data-k="' + e[0] + '" value="' + e[1] + '">').join(' '); $('rf').querySelectorAll('input').forEach(i => i.oninput = ro); ro(); }
  function ro() { const k = $('rs').value, p = {}; $('rf').querySelectorAll('input').forEach(i => p[i.dataset.k] = +i.value); try { const r = MC.relatedRates(k, p); $('ro').innerHTML = '<p>المعدل = <b dir="ltr">' + r.value + '</b> ' + esc(r.unit) + '</p>'; } catch (e) { $('ro').innerHTML = '<p class="err">قيم غير صالحة (مثلاً x أكبر من طول السلم)</p>'; } }
  $('rs').onchange = rf; rf();
  ['f', 'x0', 'lo', 'hi'].forEach(id => $(id).oninput = run);
  redraws.calc = run; initThemes(); run();
})();
