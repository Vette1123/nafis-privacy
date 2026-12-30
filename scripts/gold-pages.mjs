// The gold calculator, one page per country whose tax rule was read in an official text on
// 31 December 2026 (`sources`). Nothing about stamping fees, tourist refunds or a shop's buy-back
// price is stated: none of those was read. Each worked example is computed by goldDeal from
// `example`, so the page cannot disagree with the calculator.
import { goldDeal } from './calculators.mjs';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
/** A number in the page's digits, with thousands marks and at most two places. */
export const n = (x, lang) => {
  const s = x.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return lang === 'ar' ? s.replace(/\d/g, (d) => AR_DIGITS[d]).replaceAll(',', '٬').replace('.', '٫') : s;
};

/** The arithmetic of one example, written out. */
export function workedExample(lang, e) {
  const r = goldDeal(e);
  const v = (x) => n(x, lang);
  const taxed = e.on === 'making' ? r.making : r.metal + r.making;
  if (lang === 'ar') {
    const m = e.sign.ar;
    return `هذا سعر للمثال وليس سعر اليوم: جرام عيار ${v(e.karat)} بـ${v(e.price)} ${m}. قطعة وزنها ${v(e.w)} جرامات ومصنعيتها ${v(e.making)} ${m} للجرام. قيمة الذهب: ${v(e.w)} × ${v(e.price)} = ${v(r.metal)} ${m}. المصنعية: ${v(e.w)} × ${v(e.making)} = ${v(r.making)} ${m}. الضريبة: ${v(taxed)} × ${v(e.tax)}٪ = ${v(r.tax)} ${m}. المطلوب عند الشراء: ${v(r.metal)} + ${v(r.making)} + ${v(r.tax)} = ${v(r.total)} ${m}. وعند البيع بخصم ${v(e.cut)} ${m} للجرام: ${v(r.metal)} − ${v(e.w * e.cut)} = ${v(r.sell)} ${m}.`;
  }
  const m = e.sign.en;
  return `The price here is an example, not today's price: a gram of ${e.karat}K at ${m} ${v(e.price)}. A piece weighs ${v(e.w)} grams and its making charge is ${m} ${v(e.making)} per gram. Gold value: ${v(e.w)} × ${v(e.price)} = ${m} ${v(r.metal)}. Making charge: ${v(e.w)} × ${v(e.making)} = ${m} ${v(r.making)}. Tax: ${v(taxed)} × ${v(e.tax)}% = ${m} ${v(r.tax)}. To pay when buying: ${v(r.metal)} + ${v(r.making)} + ${v(r.tax)} = ${m} ${v(r.total)}. Selling it with a deduction of ${m} ${v(e.cut)} per gram: ${v(r.metal)} − ${v(e.w * e.cut)} = ${m} ${v(r.sell)}.`;
}

const HOW = {
  ar: [
    'اختر العيار، واكتب وزن القطعة بالجرام.',
    'راجع سعر الجرام المعبّأ، واكتب سعر محلّك إن كان مختلفًا.',
    'اكتب المصنعية التي يطلبها المحل، لكل جرام أو نسبة من قيمة الذهب.',
    'وإن كنت تبيع فاكتب ما يخصمه المحل لكل جرام، واقرأ سطر البيع.',
  ],
  en: [
    'Pick the karat and type the weight of the piece in grams.',
    "Check the price per gram that is filled in, and type your shop's price if it differs.",
    'Type the making charge the shop asks, per gram or as a percent of the gold value.',
    'If you are selling, type what the shop takes off per gram and read the selling line.',
  ],
};
const APP = {
  ar: ['احفظ قطعك في تطبيق نفيس', 'هذه الصفحة تحسب مرة واحدة. أما تطبيق نفيس فيحفظ قطعك بأوزانها وعياراتها ويعرض قيمتها عند البيع، وفيه مدرّبا السعر العادل والمصنعية العادلة. وهو مجاني وبلا إعلانات.'],
  en: ['Keep your pieces in the Nafis app', 'This page works the sum out once. The Nafis app keeps your pieces with their weights and karats, shows what they would fetch, and has fair price and fair making-charge coaches. It is free with no ads.'],
};
const NOT = {
  ar: ['ما الذي لا تعرفه الحاسبة', 'السعر المعبّأ عالمي محوّل بسعر الصرف المعلن، وسعر الصاغة قد يزيد أو ينقص عنه. ولا تعرف الحاسبة مصنعية محلّك ولا ما يخصمه عند الشراء منك ولا ثمن الفصوص. فاسأل المحل عنها واكتبها، وراجع الفاتورة.'],
  en: ['What the calculator does not know', "The price filled in is the world price at the published exchange rate, and jewellers may quote more or less. The calculator does not know your shop's making charge, what it takes off when buying from you, or the price of any stones. Ask the shop, type the figures and check the invoice."],
};

const page = (lang, example, o) => ({
  how: HOW[lang],
  pointsH: lang === 'ar' ? 'الضريبة هنا' : 'Tax on gold here',
  ...o,
  sections: [[lang === 'ar' ? 'مثال محسوب' : 'A worked example', workedExample(lang, example)], ...o.sections, NOT[lang], APP[lang]],
});

const base = (slug, cc, others, sources) => ({
  slug, gold: cc, sources,
  sourcesH: { ar: 'المصادر الرسمية، قُرئت يوم ٣١ ديسمبر ٢٠٢٦', en: 'Official sources, read on 31 December 2026' },
  related: ['gold-tools', 'gold-price-today', ...others, `zakat-calculator${cc === 'ae' ? '' : cc === 'eg' ? '-egypt' : '-saudi-arabia'}`],
});

export const EXAMPLES = {
  eg: { karat: 21, w: 10, price: 5000, making: 150, by: 'gram', tax: 14, on: 'making', cut: 50, sign: { ar: 'جنيه', en: 'EGP' } },
  sa: { karat: 21, w: 10, price: 400, making: 40, by: 'gram', tax: 15, on: 'all', cut: 10, sign: { ar: 'ريال', en: 'SAR' } },
  ae: { karat: 22, w: 10, price: 400, making: 30, by: 'gram', tax: 5, on: 'all', cut: 10, sign: { ar: 'درهم', en: 'AED' } },
};

const ETA_LAW = 'https://www.eta.gov.eg/sites/default/files/2024-02/Law-english-no.67-2016.pdf.pdf';
const ETA_NEWS = 'https://portal.eta.gov.eg/ar/news/la-sht-lma-tm-tdawlh-bshan-zyadt-almsnyt-ly-almshghwlat-aldhhbyt-almtdawlt-balaswaq';
const ZATCA = 'https://zatca.gov.sa/ar/HelpCenter/guidelines/Documents/Guideline-For-the-Investment-Metals-Sector-under-VAT-Provisions.pdf';
const AE_LAW = 'https://mof.gov.ae/wp-content/uploads/2025/12/Federal-Decree-Law-No.-8-of-2017-and-amendments-en-3.12.25.pdf';
const AE_REG = 'https://mof.gov.ae/wp-content/uploads/2024/10/Executive-Regulation-of-Federal-Decree-Law-No-8-of-2017.pdf';

export const GOLD_PAGES = [
  {
    ...base('gold-calculator-egypt', 'eg', ['gold-calculator-saudi-arabia', 'gold-calculator-uae'], [
      [ETA_LAW, 'مصلحة الضرائب المصرية: قانون ضريبة القيمة المضافة ٦٧ لسنة ٢٠١٦ (ترجمة إنجليزية غير رسمية تنشرها المصلحة)', 'Egyptian Tax Authority: VAT Law 67 of 2016 (unofficial English translation the authority publishes)'],
      [ETA_NEWS, 'مصلحة الضرائب المصرية: بيان المصنعية، ٤ يونيو ٢٠٢٦', 'Egyptian Tax Authority: statement on making charges, 4 June 2026 (Arabic)'],
    ]),
    ar: page('ar', EXAMPLES.eg, {
      name: 'حاسبة الذهب في مصر', h1: 'حاسبة الذهب في مصر بالمصنعية', title: 'حاسبة الذهب في مصر بالمصنعية عيار ٢١ | نفيس',
      description: 'احسب سعر الذهب في مصر بالمصنعية والضريبة لعيار ٢١ و١٨ و٢٤، وقيمة الذهب المستعمل عند البيع. حاسبة مجانية بسعر الجرام الآن.',
      lede: 'اكتب الوزن والمصنعية لتعرف ما تدفعه بالجنيه، أو ما تساويه قطعتك المستعملة.',
      points: [
        'ضريبة القيمة المضافة على المشغولات الذهبية أساسها المصنعية وحدها، لا ثمن الذهب.',
        'السعر العام للضريبة في القانون ١٤٪.',
        'القانون يعفي الذهب الخام والفضة الخام.',
        'تقول مصلحة الضرائب إن ضريبة المشغولات الذهبية تُحصّل عند الدمغ فقط، على متوسط مصنعية متفق عليه: ٦٤٫٤١ جنيه لعيار ٢١ و٩٦٫٦٤ جنيه لعيار ١٨.',
        'الحاسبة تطبّق ١٤٪ على المصنعية التي تكتبها. وقد تكون الضريبة الداخلة في السعر أقل من هذا الرقم. فإن قال المحل إن سعره يشمل الضريبة، فاكتب صفرًا في خانة الضريبة.',
      ],
      faq: [
        ['كيف أحسب جرام الذهب بالمصنعية؟', 'اضرب وزن القطعة في سعر جرام عيارها، ثم أضف المصنعية مضروبة في الوزن، ثم ضريبة المصنعية. والمثال المحسوب أعلاه يوضّح الخطوات.'],
        ['هل الضريبة على ثمن الذهب كله؟', 'لا. في قانون ضريبة القيمة المضافة أساس الضريبة على المشغولات الذهبية هو المصنعية.'],
        ['لماذا لا أجد ضريبة في فاتورة الذهب؟', 'قالت مصلحة الضرائب المصرية في ٤ يونيو ٢٠٢٦ إن الضريبة على المشغولات الذهبية تُحصّل عند مرحلة الدمغ فقط، أي قبل أن تصل القطعة إليك. فقد تكون داخلة في السعر الذي يقوله المحل. اسأله، فإن كانت داخلة فاكتب صفرًا في خانة الضريبة.'],
        ['كيف أحسب الذهب المستعمل؟', 'قيمة الذهب بسعر الشراء في المحل ناقص ما يخصمه لكل جرام. اكتب سعر الشراء في خانة السعر والخصم في خانته. والمصنعية التي دفعتها لا تدخل في هذا الحساب.'],
        ['ما عيار الذهب الذي تبدأ به الحاسبة؟', 'عيار ٢١، ويمكنك اختيار ٢٤ أو ٢٢ أو ١٨.'],
        ['لماذا يختلف السعر عن سعر الصاغة؟', 'السعر المعبّأ عالمي محوّل بسعر الصرف المعلن. اكتب سعر محلّك ليصبح الحساب عليه.'],
      ],
      sections: [
        ['السبائك والجنيهات الذهبية', 'ينص القانون على إعفاء الذهب الخام. ولم نقرأ نصًا رسميًا يقول كيف تُعامل السبائك والجنيهات المشغولة، فلا نذكر لها حكمًا. اسأل البائع عن بند الضريبة في الفاتورة، واكتب النسبة في الحاسبة.'],
      ],
    }),
    en: page('en', EXAMPLES.eg, {
      name: 'Gold calculator for Egypt', h1: 'Gold calculator for Egypt, with making charge', title: 'Gold Calculator Egypt: 21K with Making Charge | Nafis',
      description: 'Work out the price of 21K, 18K or 24K gold in Egyptian pounds with making charge and tax, or what used gold is worth. Free, with a live price.',
      lede: 'Type the weight and the making charge to see what you pay in pounds, or what your used piece is worth.',
      points: [
        'VAT on gold jewellery is assessed on the making charge alone, not on the price of the gold.',
        'The general VAT rate in the law is 14%.',
        'The law exempts raw gold and raw silver.',
        'The Tax Authority says VAT on gold jewellery is collected at hallmarking only, on an agreed average making charge: EGP 64.41 for 21K and EGP 96.64 for 18K.',
        'The calculator applies 14% to the making charge you type, and the tax already inside a price may be lower than that. If the shop says its price already includes tax, type 0 in the tax box.',
      ],
      faq: [
        ['How is a gram of gold worked out with the making charge?', 'Multiply the weight by the gram price of its karat, add the making charge times the weight, then the tax on the making charge. The worked example above shows each step.'],
        ['Is VAT charged on the whole price of the gold?', 'No. Under the VAT law, the tax base for gold jewellery is the making charge.'],
        ['Why is there no tax line on my gold invoice?', 'The Egyptian Tax Authority said on 4 June 2026 that VAT on gold jewellery is collected at the hallmarking stage only, which is before the piece reaches you. It may already be inside the price the shop quotes. Ask, and if it is, type 0 in the tax box.'],
        ['How is used gold worked out?', "The gold value at the shop's buying price, less what it takes off per gram. Type the buying price in the price box and the deduction in its box. The making charge you once paid is not part of this sum."],
        ['Which karat does the calculator start with?', '21 karat. You can pick 24, 22 or 18.'],
        ['Why is the price different from my jeweller?', "The price filled in is the world price at the published exchange rate. Type your shop's price to use it instead."],
      ],
      sections: [
        ['Bars and gold pounds', 'The law exempts raw gold. We have not read an official text that says how bars and minted gold pounds are treated, so this page states no rule for them. Ask the seller what tax line is on the invoice and type that rate.'],
      ],
    }),
  },
  {
    ...base('gold-calculator-saudi-arabia', 'sa', ['gold-calculator-uae', 'gold-calculator-egypt'], [
      [ZATCA, 'هيئة الزكاة والضريبة والجمارك: دليل قطاع المعادن الاستثمارية، مايو ٢٠٢٦', 'ZATCA: guideline for the investment metals sector, May 2026 (Arabic)'],
    ]),
    ar: page('ar', EXAMPLES.sa, {
      name: 'حاسبة الذهب في السعودية', h1: 'حاسبة الذهب في السعودية مع الضريبة', title: 'حاسبة الذهب في السعودية مع الضريبة | نفيس',
      description: 'احسب سعر الذهب في السعودية بالمصنعية وضريبة القيمة المضافة ١٥٪ بالريال، وقيمة الذهب المستعمل عند البيع. حاسبة مجانية بسعر الجرام الآن.',
      lede: 'اكتب الوزن والمصنعية لتعرف ما تدفعه بالريال شاملًا الضريبة، أو ما تساويه قطعتك المستعملة.',
      points: [
        'بيع الحلي والمشغولات في المملكة خاضع لضريبة القيمة المضافة بنسبة ١٥٪.',
        'المعدن الاستثماري يخضع لنسبة الصفر: ذهب أو فضة أو بلاتين بنقاء لا يقل عن ٩٩٪ وقابل للتداول في سوق السبائك العالمي.',
        'الحلي والعملات غير المؤهلة والسبائك التي للزينة أو الاقتناء لا تُعد معادن مؤهلة.',
        'الحاسبة تطبّق ١٥٪ على قيمة الذهب والمصنعية معًا.',
      ],
      faq: [
        ['كم ضريبة الذهب في السعودية؟', '١٥٪ على بيع الحلي والمشغولات، كما في دليل هيئة الزكاة والضريبة والجمارك.'],
        ['هل على سبائك الذهب ضريبة؟', 'تخضع لنسبة الصفر إذا كانت معدنًا استثماريًا: نقاء ٩٩٪ على الأقل وقابلة للتداول في سوق السبائك العالمي. وإلا فالنسبة ١٥٪.'],
        ['كيف أحسب الذهب بالمصنعية مع الضريبة؟', 'اجمع قيمة الذهب والمصنعية، ثم أضف ١٥٪ من المجموع.'],
        ['كيف أحسب سعر بيع الذهب المستعمل؟', 'قيمة الذهب بسعر الشراء في المحل ناقص ما يخصمه لكل جرام. ولا تضيف الحاسبة ضريبة إلى سطر البيع.'],
        ['هل أختار عيار ٢١ أو ١٨؟', 'تبدأ الحاسبة بعيار ٢١، واختر العيار المختوم على قطعتك.'],
      ],
      sections: [
        ['ذهب للزينة وذهب للاستثمار', 'الفرق في الضريبة كبير. السوار المشغول من عيار ٢١ تُحسب عليه ١٥٪ على ثمنه ومصنعيته. أما السبيكة المؤهلة للاستثمار بنقاء ٩٩٪ فأعلى فنسبتها صفر. اختر «عيار ٢٤» واكتب ٠ في خانة الضريبة إن كانت سبيكتك مؤهلة.'],
      ],
    }),
    en: page('en', EXAMPLES.sa, {
      name: 'Gold calculator for Saudi Arabia', h1: 'Gold calculator for Saudi Arabia, with VAT', title: 'Gold Calculator Saudi Arabia with 15% VAT | Nafis',
      description: 'Work out gold prices in Saudi riyals with the making charge and 15% VAT, or what used gold is worth. Free calculator with a live price per gram.',
      lede: 'Type the weight and the making charge to see what you pay in riyals with VAT, or what your used piece is worth.',
      points: [
        'The sale of jewellery and precious articles in the Kingdom carries VAT at 15%.',
        'Investment metal is zero-rated: gold, silver or platinum of at least 99% purity that is tradable on the international bullion market.',
        'Jewellery, non-qualified coins and decorative or collectible bars are not qualified metals.',
        'The calculator applies 15% to the gold value and the making charge together.',
      ],
      faq: [
        ['How much is VAT on gold in Saudi Arabia?', '15% on the sale of jewellery and precious articles, in the guideline of the Zakat, Tax and Customs Authority (ZATCA).'],
        ['Is there VAT on gold bars?', 'They are zero-rated when they are investment metal: at least 99% pure and tradable on the international bullion market. Otherwise the rate is 15%.'],
        ['How is gold worked out with making charge and VAT?', 'Add the gold value and the making charge, then add 15% of that total.'],
        ['How is the price of used gold worked out?', "The gold value at the shop's buying price, less what it takes off per gram. The calculator adds no tax to the selling line."],
        ['Should I pick 21K or 18K?', 'The calculator starts at 21 karat. Pick the karat stamped on your piece.'],
      ],
      sections: [
        ['Jewellery and investment gold', 'The tax differs a lot. A 21K bracelet carries 15% on its price and making charge. A qualifying investment bar of 99% purity or more is zero-rated. If your bar qualifies, pick 24K and type 0 in the tax box.'],
      ],
    }),
  },
  {
    ...base('gold-calculator-uae', 'ae', ['gold-calculator-saudi-arabia', 'gold-calculator-egypt'], [
      [AE_LAW, 'وزارة المالية: قانون ضريبة القيمة المضافة الاتحادي ٨ لسنة ٢٠١٧ وتعديلاته (ترجمة إنجليزية غير رسمية)', 'Ministry of Finance: Federal VAT Decree-Law 8 of 2017 and amendments (unofficial translation)'],
      [AE_REG, 'وزارة المالية: اللائحة التنفيذية، المادة ٣٦ (ترجمة إنجليزية غير رسمية)', 'Ministry of Finance: Executive Regulation, Article 36 (unofficial translation)'],
    ]),
    ar: page('ar', EXAMPLES.ae, {
      name: 'حاسبة الذهب في الإمارات', h1: 'حاسبة الذهب في الإمارات مع الضريبة', title: 'حاسبة الذهب في الإمارات عيار ٢٢ مع الضريبة | نفيس',
      description: 'احسب سعر الذهب في الإمارات عيار ٢٢ و٢١ و١٨ بالمصنعية وضريبة ٥٪ بالدرهم، وقيمة الذهب المستعمل عند البيع. مجانًا وبسعر الجرام الآن.',
      lede: 'اكتب الوزن والمصنعية لتعرف ما تدفعه بالدرهم شاملًا الضريبة، أو ما تساويه قطعتك المستعملة.',
      points: [
        'السعر الأساسي لضريبة القيمة المضافة في الإمارات ٥٪.',
        'المعادن الثمينة الاستثمارية تخضع لنسبة الصفر.',
        'وهي الذهب والفضة والبلاتين بنقاء ٩٩٪ أو أكثر وبشكل قابل للتداول في أسواق السبائك العالمية.',
        'الحاسبة تطبّق ٥٪ على قيمة الذهب والمصنعية معًا في المشغولات.',
      ],
      faq: [
        ['كم ضريبة الذهب في الإمارات؟', 'السعر الأساسي ٥٪، وتخضع المعادن الثمينة الاستثمارية لنسبة الصفر.'],
        ['ما الذهب الاستثماري؟', 'في اللائحة التنفيذية: ذهب بنقاء ٩٩٪ أو أكثر وبشكل قابل للتداول في أسواق السبائك العالمية.'],
        ['كيف أحسب ذهب عيار ٢٢ بالمصنعية؟', 'اضرب الوزن في سعر جرام عيار ٢٢، وأضف المصنعية، ثم ٥٪ من المجموع.'],
        ['هل تحسب الحاسبة استرداد الضريبة للسائح؟', 'لا. لم نقرأ قواعد الاسترداد من نصها الرسمي، فلا تطرح الحاسبة شيئًا منها.'],
        ['كيف أحسب الذهب المستعمل؟', 'قيمة الذهب بسعر الشراء في المحل ناقص ما يخصمه لكل جرام.'],
      ],
      sections: [
        ['متى تكتب صفرًا في خانة الضريبة', 'إن كنت تشتري سبيكة تنطبق عليها صفة المعدن الاستثماري، فاختر «عيار ٢٤» واكتب ٠ في خانة الضريبة. أما المشغولات فاترك ٥٪ كما هي. والشرطان معًا مطلوبان: النقاء، وشكل يقبل التداول في أسواق السبائك.'],
      ],
    }),
    en: page('en', EXAMPLES.ae, {
      name: 'Gold calculator for the UAE', h1: 'Gold price calculator for the UAE, with VAT', title: 'Gold Price Calculator UAE: 22K with VAT | Nafis',
      description: 'Work out 22K, 21K or 18K gold in dirhams with the making charge and 5% VAT, or what used gold is worth. Free calculator with a live gram price.',
      lede: 'Type the weight and the making charge to see what you pay in dirhams with VAT, or what your used piece is worth.',
      points: [
        'The standard VAT rate in the UAE is 5%.',
        'Investment precious metals are zero-rated.',
        'That means gold, silver and platinum of 99% purity or more, in a form tradeable in global bullion markets.',
        'For jewellery the calculator applies 5% to the gold value and the making charge together.',
      ],
      faq: [
        ['How much is VAT on gold in the UAE?', 'The standard rate is 5%, and investment precious metals are zero-rated.'],
        ['What counts as investment gold?', 'In the Executive Regulation: gold of 99% purity or more, in a form tradeable in global bullion markets.'],
        ['How is 22K gold worked out with the making charge?', 'Multiply the weight by the 22K gram price, add the making charge, then add 5% of the total.'],
        ['Does the calculator work out the tourist VAT refund?', 'No. We have not read the refund rules in their official text, so the calculator takes nothing off for them.'],
        ['How is used gold worked out?', "The gold value at the shop's buying price, less what it takes off per gram."],
      ],
      sections: [
        ['When to type 0 for tax', 'If you are buying a bar that meets the definition of investment metal, pick 24K and type 0 in the tax box. For jewellery leave 5%. Both conditions are needed: the purity, and a form that is tradeable in bullion markets.'],
      ],
    }),
  },
];
