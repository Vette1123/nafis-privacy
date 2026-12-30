// The calculators on the feature pages: zakat (every zakat-calculator* page), gold by weight
// (gold-price-today), and buying and selling (gold-tools and gold-calculator-*). build-features.mjs
// places them; country-pages.mjs holds the rulings, gold-pages.mjs the tax rules.
//
// Prices are the WORLD price converted at the published rate, fetched in the reader's browser and
// always editable: in Egypt a jeweller's price can differ, and the page says so. Nothing typed is sent.
// Functions marked "browser" are shipped as their own source: no outer names, no template strings.

/** `pure`: the nisab in grams of 24 karat. Egypt's Dar al-Ifta counts 85 g of 21 karat, the others 85 g of pure gold. */
export const COUNTRIES = {
  eg: { cur: 'EGP', pure: (85 * 21) / 24, ar: 'مصر', en: 'Egypt', sign: 'ج.م' },
  sa: { cur: 'SAR', pure: 85, ar: 'السعودية', en: 'Saudi Arabia', sign: 'ر.س' },
  ae: { cur: 'AED', pure: 85, ar: 'الإمارات', en: 'UAE', sign: 'د.إ' },
  kw: { cur: 'KWD', pure: 85, ar: 'الكويت', en: 'Kuwait', sign: 'د.ك' },
  qa: { cur: 'QAR', pure: 85, ar: 'قطر', en: 'Qatar', sign: 'ر.ق' },
  bh: { cur: 'BHD', pure: 85, ar: 'البحرين', en: 'Bahrain', sign: 'د.ب' },
  om: { cur: 'OMR', pure: 85, ar: 'عُمان', en: 'Oman', sign: 'ر.ع' },
  jo: { cur: 'JOD', pure: 85, ar: 'الأردن', en: 'Jordan', sign: 'د.أ' },
};
export const KARATS = [24, 22, 21, 18];
export const SILVER_NISAB = 595;

/** Browser. What is owned, the nisab and what is due; null while a price it needs is missing. */
export function zakat(own, price, pure, by) {
  let gold = 0;
  for (const k in own.gold) gold += (own.gold[k] * k) / 24;
  const need = by === 'silver' ? price.silver : price.gold;
  if (!need || (gold && !price.gold) || (own.silver && !price.silver)) return null;
  const worth = gold * price.gold + own.silver * price.silver + own.cash;
  const nisab = by === 'silver' ? 595 * price.silver : pure * price.gold;
  return { worth, nisab, due: worth >= nisab ? worth * 0.025 : 0 };
}

/** Browser. A typed number, Arabic or English digits: "1,234.5" and "12,5" both work. 0 when empty, NaN when it is not a number. */
export function readNumber(s) {
  s = s.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/٫/g, '.').replace(/\s/g, '').replace(/[٬،]/g, ',');
  if (/^(\d+,\d{1,2}|0+,\d+)$/.test(s)) s = s.replace(',', '.');
  else if (/^\d{1,3}(,\d{2,3})*,\d{3}(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
  return /^\d*\.?\d*$/.test(s) ? parseFloat(s) || 0 : NaN;
}

/** Browser. Marks each field whose text is not a number; true when there is one. */
export function markBad(form, read) {
  let bad = false;
  form.querySelectorAll('input[type=text]').forEach(function (i) {
    if (isNaN(read(i.value))) { i.setAttribute('aria-invalid', 'true'); bad = true; }
    else i.removeAttribute('aria-invalid');
  });
  return bad;
}

/** Browser. Money in the page's digits, with the currency beside it. */
function showNumber(n, lang, places) {
  return n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { minimumFractionDigits: places, maximumFractionDigits: places });
}

/** Browser. World gold and silver in dollars per gram, and dollar rates; calls back once with null on failure. */
function loadPrices(done) {
  const get = function (u) { return fetch(u, { signal: AbortSignal.timeout(12000) }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); };
  Promise.all([get('https://api.gold-api.com/price/XAU'), get('https://api.gold-api.com/price/XAG'), get('https://open.er-api.com/v6/latest/USD')])
    .then(function (a) { if (!(a[0].price > 0 && a[1].price > 0 && a[2].rates)) throw 0; return { gold: a[0].price / 31.1034768, silver: a[1].price / 31.1034768, rates: a[2].rates }; })
    .catch(function () { return null; }).then(done);
}

const CSS = `
.calc{display:grid;gap:22px;padding:22px;border:1px solid var(--line);border-radius:24px;background:var(--panel)}
.calc fieldset{border:0;margin:0;padding:0;min-width:0}
.calc legend{padding:0;margin:0 0 10px;font-weight:700}
.calc .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:end}
.calc .f{display:block;color:var(--soft);font-size:.95rem}
.calc input:not([type=radio]),.calc select{display:block;width:100%;min-height:48px;margin-top:5px;padding:0 14px;border:1px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);font:inherit;font-size:1.1rem;font-weight:600;font-variant-numeric:tabular-nums}
.calc input:focus-visible,.calc select:focus-visible{outline:3px solid var(--gold);outline-offset:1px}
.calc input[aria-invalid]{border-color:#c8503c;box-shadow:inset 0 0 0 1px #c8503c}
.calc .opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.calc .opts label{display:grid;place-items:center;min-height:48px;padding:6px 10px;border:1px solid var(--line);border-radius:14px;text-align:center;cursor:pointer;line-height:1.35;transition:transform 140ms cubic-bezier(.23,1,.32,1)}
.calc .opts label:active{transform:scale(.97)}
.calc .opts input{position:absolute;opacity:0;pointer-events:none}
.calc .opts label:has(:checked){border-color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold);font-weight:700}
.calc .opts label:has(:focus-visible){outline:3px solid var(--gold);outline-offset:2px}
.calc .note{margin:10px 0 0;color:var(--soft);font-size:.92rem;line-height:1.7}
.calc .out{padding:22px 0 0;border-top:1px solid var(--line)}
.calc .out p{margin:0;color:var(--soft)}
.calc .out .note{margin-top:18px}
.calc .out .big{margin:2px 0 10px;color:var(--gold);font-size:clamp(2.1rem,8vw,3.2rem);font-weight:700;line-height:1.25;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.calc .out .big[data-empty]{color:var(--soft);font-size:1.5rem;font-weight:400}
.calc dl{display:grid;gap:8px;margin:14px 0 0}
.calc dl div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px}
.calc dt{color:var(--soft)}.calc dd{margin:0;margin-inline-start:auto;font-weight:700;font-variant-numeric:tabular-nums}
.calc .rows{list-style:none;margin:0;padding:0}
.calc .rows li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 16px;padding:13px 0;border-top:1px solid var(--line)}
.calc .rows strong{font-size:1.5rem;font-weight:700;font-variant-numeric:tabular-nums}
.calc .rows li:first-child strong{color:var(--gold)}
.calc .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (min-width:900px){.calc.two{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:22px 40px}.calc.two .in{display:grid;gap:22px}.calc.two .out{border-top:0;border-inline-start:1px solid var(--line);padding:0;padding-inline-start:40px}.calc.two .out>div{position:sticky;top:96px}}
@media (max-width:899px){.calc .in{display:grid;gap:22px}}
@media (max-width:479px){.calc .pick{grid-template-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.calc .opts label{transition:none}.calc .opts label:active{transform:none}}`;

const T = {
  ar: {
    digits: 'اكتب أرقامًا فقط، مثل ١٢٫٥.', zakatH: 'احسب زكاتك الآن', country: 'البلد والعملة', gold: 'الذهب بالجرام', silver: 'الفضة الخالصة بالجرام', cash: 'النقود والمدّخرات',
    price: 'سعر الجرام', goldPrice: 'ذهب عيار ٢٤', silverPrice: 'فضة خالصة', by: 'النصاب محسوب على', byGold: 'الذهب', bySilver: 'الفضة',
    wait: 'نجلب السعر العالمي…', live: 'السعر العالمي الآن محوّلًا إلى عملتك. إن كان سعر محلّك مختلفًا فاكتبه بدلًا منه.', fail: 'تعذّر جلب السعر. اكتب سعر الجرام من محلّك وسنكمل الحساب.',
    due: 'الزكاة المستحقة', worth: 'قيمة ما تملك', nisab: 'النصاب', start: 'اكتب ما تملك لترى المستحق.', needPrice: 'اكتب سعر الجرام لنكمل الحساب.',
    below: 'لم تبلغ النصاب. بقي', above: 'بلغت النصاب. المستحق ٢٫٥٪ إن مرّ عليه حول قمري.',
    from: 'الأسعار من', and: 'و', privacy: 'ما تكتبه يبقى في متصفحك.',
    goldH: 'سعر الذهب العالمي بعملتك الآن', grams: 'الوزن بالجرام', goldNote: 'سعر عالمي استرشادي محوّل بسعر الصرف المعلن، بلا مصنعية ولا هامش محلّ. سعر الصاغة في بلدك قد يختلف، وتجده بيعًا وشراءً في التطبيق.', goldFail: 'تعذّر جلب السعر الآن. حدّث الصفحة بعد قليل.',
  },
  en: {
    digits: 'Use digits only, like 12.5.', zakatH: 'Work out your zakat now', country: 'Country and currency', gold: 'Gold in grams', silver: 'Pure silver in grams', cash: 'Cash and savings',
    price: 'Price per gram', goldPrice: '24K gold', silverPrice: 'Pure silver', by: 'Nisab measured in', byGold: 'Gold', bySilver: 'Silver',
    wait: 'Getting the world price…', live: 'The world price now, in your currency. If your jeweller quotes another price, type it here.', fail: 'The price could not be loaded. Type your jeweller’s price per gram to go on.',
    due: 'Zakat due', worth: 'What you own is worth', nisab: 'Nisab', start: 'Enter what you own to see what is due.', needPrice: 'Enter a price per gram to go on.',
    below: 'Below nisab. Short by', above: 'You have reached nisab. 2.5% is due once a lunar year has passed.',
    from: 'Prices from', and: 'and', privacy: 'What you type stays in your browser.',
    goldH: 'The world gold price in your currency now', grams: 'Weight in grams', goldNote: 'An indicative world price at the published exchange rate, with no making charge or shop margin. Jewellers in your country may quote another price; the app shows it, buy and sell.', goldFail: 'The price could not be loaded. Refresh the page in a moment.',
  },
};

const num = (n, lang) => (lang === 'ar' ? String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n));
const karat = (k, lang) => (lang === 'ar' ? `عيار ${num(k, lang)}` : `${k}K`);
const credit = (t) => `${t.from} <a href="https://gold-api.com" rel="nofollow noopener">gold-api.com</a> ${t.and}${t.and === 'و' ? '' : ' '}<a href="https://www.exchangerate-api.com" rel="nofollow noopener">Exchange&nbsp;Rate&nbsp;API</a>.`;
const picker = (lang, cc) => `<label class="f">${T[lang].country}<select name="cc">${Object.entries(COUNTRIES).map(([k, c]) => `<option value="${k}"${k === cc ? ' selected' : ''}>${c[lang]} (${lang === 'ar' ? c.sign : c.cur})</option>`).join('')}</select></label>`;
const field = (name, label, value = '') => `<label class="f">${label}<input name="${name}" type="text" inputmode="decimal" autocomplete="off" maxlength="14" value="${value}" /></label>`;
const shared = (lang) => `var form=document.currentScript.previousElementSibling,lang=${JSON.stringify(lang)},T=${JSON.stringify(T[lang])},C=${JSON.stringify(COUNTRIES)},live=null;
var read=${readNumber},mark=${markBad},show=${showNumber},load=${loadPrices};
function el(n){return form.elements[n]}
function money(n){var c=C[el("cc").value],three=/KWD|BHD|OMR|JOD/.test(c.cur),s=show(n,lang,three?3:2);return lang==="ar"?s+" "+c.sign:c.cur+" "+s}`;

/** The zakat calculator, with one country picked. */
export function zakatWidget(lang, cc = 'eg') {
  const t = T[lang];
  return `
      <section class="sec">
        <style>${CSS}</style>
        <h2>${t.zakatH}</h2>
        <form class="calc two">
          <div class="in">
            ${picker(lang, cc)}
            <fieldset><legend>${t.gold}</legend><div class="grid">${KARATS.map((k) => field(`g${k}`, karat(k, lang))).join('')}</div></fieldset>
            <div class="grid">${field('silver', t.silver)}${field('cash', t.cash)}</div>
            <fieldset><legend>${t.price}</legend><div class="grid">${field('pg', t.goldPrice)}${field('ps', t.silverPrice)}</div><p class="note state">${t.wait}</p></fieldset>
            <fieldset><legend>${t.by}</legend><div class="opts"><label><input type="radio" name="by" value="gold" checked />${t.byGold}</label><label><input type="radio" name="by" value="silver" />${t.bySilver}</label></div></fieldset>
          </div>
          <div class="out"><div><p>${t.due}</p><p class="big" data-empty>—</p><p class="say">${t.start}</p>
            <dl><div><dt>${t.worth}</dt><dd>—</dd></div><div><dt>${t.nisab}</dt><dd>—</dd></div></dl>
            <p class="note">${t.privacy} ${credit(t)}</p><p class="sr" role="status"></p></div></div>
        </form>
        <script>
          (function () {
            ${shared(lang)}
            var calc=${zakat},typed={},wait;
            function put(s,v){form.querySelector(s).textContent=v}
            function fill(){
              if(!live)return;
              var c=C[el("cc").value],rate=live.rates[c.cur],p=/KWD|BHD|OMR|JOD/.test(c.cur)?3:2;
              if(!rate)return;
              if(!typed.pg)el("pg").value=show(live.gold*rate,lang,p);
              if(!typed.ps)el("ps").value=show(live.silver*rate,lang,p);
            }
            function draw(){
              var own={gold:{},silver:read(el("silver").value),cash:read(el("cash").value)};
              [24,22,21,18].forEach(function(k){own.gold[k]=read(el("g"+k).value)});
              var bad=mark(form,read),r=bad?null:calc(own,{gold:read(el("pg").value),silver:read(el("ps").value)},C[el("cc").value].pure,el("by").value),d=form.querySelectorAll("dd");
              d[0].textContent=r&&r.worth?money(r.worth):"—";d[1].textContent=r?money(r.nisab):"—";
              var b=form.querySelector(".big"),has=!!(r&&r.worth);b.textContent=has?money(r.due):"—";b.toggleAttribute("data-empty",!has);
              put(".say",bad?T.digits:!r?T.needPrice:!r.worth?T.start:r.due?T.above:T.below+" "+money(r.nisab-r.worth));
              clearTimeout(wait);wait=setTimeout(function(){put(".sr",bad?T.digits:has?T.due+": "+form.querySelector(".big").textContent+". "+form.querySelector(".say").textContent:"")},800);
            }
            form.addEventListener("input",function(e){
              var n=e.target.name;
              if(n==="pg"||n==="ps")typed[n]=e.target.value!=="";
              if(n==="cc"){typed={};fill()}
              draw();
            });
            form.addEventListener("submit",function(e){e.preventDefault()});
            load(function(x){live=x;put(".state",x?T.live:T.fail);fill();draw()});
          })();
        </script>
      </section>`;
}

/**
 * Browser. Buying: metal, making charge and tax. Selling used gold: the metal less a deduction per gram.
 * `by`: making is per gram ('gram') or a percent of the metal ('pct'). `on`: tax falls on the making
 * charge alone ('making') or on everything ('all'). Null until there is a weight and a price.
 */
export function goldDeal(d) {
  if (!d.w || !d.price) return null;
  const metal = d.w * d.price;
  const making = d.by === 'pct' ? (metal * d.making) / 100 : d.making * d.w;
  const tax = ((d.on === 'making' ? making : metal + making) * d.tax) / 100;
  return { metal, making, tax, total: metal + making + tax, sell: Math.max(0, metal - d.cut * d.w) };
}

/** What a country's official text says, picked at the start. A country without one presets nothing. */
export const TAX = { eg: { tax: 14, on: 'making' }, sa: { tax: 15, on: 'all' }, ae: { tax: 5, on: 'all' } };
const START_KARAT = { eg: 21, sa: 21, ae: 22 };

const B = {
  ar: {
    h: 'حاسبة سعر الذهب شراءً وبيعًا', karat: 'العيار', weight: 'الوزن بالجرام', price: 'سعر جرام العيار المختار', making: 'المصنعية', by: 'طريقة حساب المصنعية', perGram: 'مبلغ لكل جرام', pct: 'نسبة من قيمة الذهب',
    tax: 'الضريبة ٪', on: 'الضريبة تُحسب على', onMaking: 'المصنعية فقط', onAll: 'الذهب والمصنعية', cut: 'خصم المحل لكل جرام عند البيع',
    total: 'المطلوب عند الشراء', metal: 'قيمة الذهب', fee: 'المصنعية', taxed: 'الضريبة', sell: 'عند بيع ذهب مستعمل', start: 'اكتب الوزن لترى الحساب.', needPrice: 'اكتب سعر الجرام لنكمل الحساب.', sum: 'قيمة الذهب ثم المصنعية ثم الضريبة.',
    ruled: 'نسبة الضريبة المكتوبة من النص الرسمي لهذا البلد. عدّلها إن كانت فاتورتك مختلفة.', open: 'لم نضع نسبة لهذا البلد لأننا لم نقرأ نصها الرسمي. اكتب النسبة المكتوبة في فاتورة محلّك.',
  },
  en: {
    h: 'Gold calculator: buying and selling', karat: 'Karat', weight: 'Weight in grams', price: 'Price per gram of this karat', making: 'Making charge', by: 'Making charge is', perGram: 'An amount per gram', pct: 'A percent of the gold value',
    tax: 'Tax %', on: 'Tax is charged on', onMaking: 'The making charge only', onAll: 'Gold and making charge', cut: 'Shop deduction per gram when selling',
    total: 'Total to pay when buying', metal: 'Gold value', fee: 'Making charge', taxed: 'Tax', sell: 'Selling used gold', start: 'Enter a weight to see the sum.', needPrice: 'Enter a price per gram to go on.', sum: 'Gold value, then making charge, then tax.',
    ruled: 'The tax rate filled in comes from this country’s official text. Change it if your invoice differs.', open: 'No rate is filled in for this country because we have not read its official text. Type the rate printed on your shop’s invoice.',
  },
};

/** The buying and selling calculator, with one country picked. */
export function buyWidget(lang, cc = 'eg') {
  const t = T[lang];
  const b = B[lang];
  const rule = TAX[cc] ?? { tax: '', on: 'all' };
  const karat0 = START_KARAT[cc] ?? 21;
  const radios = (name, list, on) => list.map(([v, label]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''} />${label}</label>`).join('');
  return `
      <section class="sec">
        <style>${CSS}</style>
        <h2>${b.h}</h2>
        <form class="calc two">
          <div class="in">
            ${picker(lang, cc)}
            <fieldset><legend>${b.karat}</legend><div class="opts">${radios('k', KARATS.map((k) => [k, karat(k, lang)]), karat0)}</div></fieldset>
            <div class="grid">${field('w', b.weight, num(10, lang))}${field('pg', b.price)}</div>
            <p class="note state">${t.wait}</p>
            <fieldset><legend>${b.by}</legend><div class="opts">${radios('by', [['gram', b.perGram], ['pct', b.pct]], 'gram')}</div></fieldset>
            <div class="grid">${field('making', b.making)}${field('tax', b.tax, num(rule.tax, lang))}</div>
            <fieldset><legend>${b.on}</legend><div class="opts">${radios('on', [['making', b.onMaking], ['all', b.onAll]], rule.on)}</div><p class="note rule">${TAX[cc] ? b.ruled : b.open}</p></fieldset>
            ${field('cut', b.cut)}
          </div>
          <div class="out"><div><p>${b.total}</p><p class="big" data-empty>—</p><p class="say">${b.start}</p>
            <dl><div><dt>${b.metal}</dt><dd>—</dd></div><div><dt>${b.fee}</dt><dd>—</dd></div><div><dt>${b.taxed}</dt><dd>—</dd></div><div><dt>${b.sell}</dt><dd>—</dd></div></dl>
            <p class="note">${t.privacy} ${credit(t)}</p><p class="sr" role="status"></p></div></div>
        </form>
        <script>
          (function () {
            ${shared(lang)}
            var deal=${goldDeal},B=${JSON.stringify(b)},R=${JSON.stringify(TAX)},typed=false,wait;
            function put(s,v){form.querySelector(s).textContent=v}
            function fill(){
              if(!live||typed)return;
              var rate=live.rates[C[el("cc").value].cur],p=/KWD|BHD|OMR|JOD/.test(C[el("cc").value].cur)?3:2;
              el("pg").value=rate?show(live.gold*rate*el("k").value/24,lang,p):"";
            }
            function draw(){
              var bad=mark(form,read),r=bad?null:deal({w:read(el("w").value),price:read(el("pg").value),making:read(el("making").value),by:el("by").value,tax:read(el("tax").value),on:el("on").value,cut:read(el("cut").value)});
              var d=form.querySelectorAll("dd");
              ["metal","making","tax","sell"].forEach(function(n,i){d[i].textContent=r?money(r[n]):"—"});
              var big=form.querySelector(".big");big.textContent=r?money(r.total):"—";big.toggleAttribute("data-empty",!r);
              put(".say",bad?T.digits:r?B.sum:!read(el("w").value)?B.start:B.needPrice);
              clearTimeout(wait);wait=setTimeout(function(){put(".sr",bad?T.digits:r?B.total+": "+big.textContent:"")},800);
            }
            form.addEventListener("input",function(e){
              var n=e.target.name;
              if(n==="pg")typed=e.target.value!=="";
              if(n==="cc"){
                var x=R[e.target.value];
                el("tax").value=x?show(x.tax,lang,0):"";
                el("on").value=x?x.on:"all";
                el("cut").value="";if(el("by").value==="gram")el("making").value="";
                put(".rule",x?B.ruled:B.open);
              }
              if(n==="cc"||n==="k"){typed=false;el("pg").value="";fill()}
              draw();
            });
            form.addEventListener("submit",function(e){e.preventDefault()});
            load(function(x){live=x;put(".state",x?T.live:T.fail);fill();draw()});
            draw();
          })();
        </script>
      </section>`;
}

/** World gold per karat for a weight, in the picked currency. */
export function goldWidget(lang) {
  const t = T[lang];
  return `
      <section class="sec">
        <style>${CSS}</style>
        <h2>${t.goldH}</h2>
        <form class="calc">
          <div class="grid pick">${picker(lang, 'eg')}${field('w', t.grams, num(1, lang))}</div>
          <ul class="rows" aria-live="polite">${KARATS.map((k) => `<li><span>${karat(k, lang)}</span><strong>—</strong></li>`).join('')}</ul>
          <p class="note state">${t.wait}</p>
          <p class="note">${credit(t)}</p>
        </form>
        <script>
          (function () {
            ${shared(lang)}
            function draw(){
              var bad=mark(form,read);
              if(!live)return;
              form.querySelector(".state").textContent=bad?T.digits:T.goldNote;
              var rate=live.rates[C[el("cc").value].cur],w=bad?0:read(el("w").value),s=form.querySelectorAll("strong");
              [24,22,21,18].forEach(function(k,i){s[i].textContent=w&&rate?money(live.gold*rate*w*k/24):"—"});
            }
            form.addEventListener("input",draw);
            form.addEventListener("submit",function(e){e.preventDefault()});
            load(function(x){live=x;if(!x)form.querySelector(".state").textContent=T.goldFail;draw()});
          })();
        </script>
      </section>`;
}
