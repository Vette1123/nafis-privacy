// The zakat calculator, one page per country whose official body publishes its gold nisab. Every ruling
// below was read on that body's own site on 22 December 2026 (`sources`). Qatar, Oman, the UAE and Bahrain
// are currencies in the calculator and have no page: no official page could be read for them that day.
// Worn jewellery is where scholars differ, so each page gives its own country's answer and names it.

const lines = (lang, o) => (lang === 'ar'
  ? {
    points: [
      `النصاب: ${o.nisab}.`,
      `بالعيارات: ${o.weights}.`,
      'المستحق ٢٫٥٪، أي ربع العشر، بعد حول قمري كامل فوق النصاب.',
      `الحلي الملبوسة: ${o.jewel}.`,
      `الحاسبة تحوّل السعر العالمي إلى ${o.money}، وتقبل سعر محلّك بدلًا منه.`,
    ],
    how: [
      'اكتب وزن ذهبك أمام عياره. تجد العيار مختومًا على القطعة أو في الفاتورة.',
      'أضف الفضة الخالصة والنقود والمدّخرات إن وُجدت.',
      'راجع سعر الجرام، واكتب سعر محلّك إن كان مختلفًا.',
      'اقرأ المستحق. فإن كنت دون النصاب عرفت كم بقي لك.',
    ],
  }
  : {
    points: [
      `Nisab: ${o.nisab}.`,
      `By karat: ${o.weights}.`,
      'The amount due is 2.5%, a quarter of a tenth, once a full lunar year has passed above nisab.',
      `Jewellery you wear: ${o.jewel}.`,
      `The calculator converts the world price to ${o.money}, and takes your jeweller's price instead if you type it.`,
    ],
    how: [
      'Type the weight of your gold next to its karat. The karat is stamped on the piece or printed on the invoice.',
      'Add pure silver, cash and savings if you have them.',
      "Check the price per gram, and type your jeweller's price if it differs.",
      'Read the amount due. If you are below nisab, you see how far below.',
    ],
  });

const page = (lang, o) => ({ ...lines(lang, o), ...o });
const COMMON = {
  ar: {
    mix: ['كيف تحسب الذهب من عيارات مختلفة', 'لا تُجمع الجرامات كما هي، لأن جرام عيار ١٨ فيه ذهب أقل من جرام عيار ٢٤. تحوّل الحاسبة كل وزن إلى ما فيه من ذهب خالص: الوزن في العيار مقسومًا على ٢٤. فعشرون جرامًا من عيار ١٨ فيها ١٥ جرامًا من الذهب الخالص، وعشرون جرامًا من عيار ٢١ فيها ١٧٫٥ جرامًا. ثم تجمع قيمة الذهب والفضة والنقود وتقارن المجموع بالنصاب. وإن بلغه حسبت ٢٫٥٪ من المجموع كله، لا من الزائد على النصاب وحده.'],
    not: ['ما الذي لا تعرفه الحاسبة', 'لا تعرف متى بدأ حولك، ولا الديون التي لك أو عليك، ولا نيتك في كل قطعة. فاكتب ما تجب فيه الزكاة عندك فقط، واترك ما أُعفي منه في بلدك. والسعر المعبّأ عالمي استرشادي بلا مصنعية، وقد يختلف عن سعر الصاغة. وهي حاسبة للقاعدة المنشورة وليست فتوى، فاسأل الجهة الرسمية أو عالمًا تثق به في الحالات الخاصة.'],
    app: ['تابع الحول في تطبيق نفيس', 'هذه الصفحة تحسب مرة واحدة. أما تطبيق نفيس فيحفظ قطعك بأوزانها وعياراتها، ويعرض قيمتها كل يوم، ويعدّ السنة القمرية من يوم بلوغ النصاب. ويحسب التطبيق النصاب دائمًا على ٨٥ جرامًا من الذهب الخالص، فإن اختلفت القاعدة في هذه الصفحة فاعتمد ما فيها. وهو مجاني وبلا إعلانات، ومقتنياتك تبقى على هاتفك.'],
  },
  en: {
    mix: ['How mixed karats are added up', 'Grams of different karats cannot simply be added, because a gram of 18K holds less gold than a gram of 24K. The calculator turns each weight into the pure gold inside it: the weight times the karat, divided by 24. So 20 grams of 18K hold 15 grams of pure gold, and 20 grams of 21K hold 17.5 grams. It then adds the value of your gold, silver and cash and compares the total with nisab. If the total reaches it, 2.5% is due on the whole amount, not only on the part above nisab.'],
    not: ['What the calculator does not know', 'It does not know when your lunar year began, what you owe or are owed, or why you keep each piece. Enter only what is subject to zakat for you, and leave out what your country’s ruling exempts. The price filled in is an indicative world price with no making charge, and jewellers may quote another. It applies the published rule and is not a fatwa, so take a special case to the official body or a scholar you trust.'],
    app: ['Keep the lunar year in the Nafis app', 'This page works the sum out once. The Nafis app keeps your pieces with their weights and karats, shows what they are worth each day, and counts the lunar year from the day you reach nisab. The app always measures nisab as 85 grams of pure gold, so where the rule on this page differs, go by this page. It is free with no ads, and your holdings stay on your phone.'],
  },
};
const sections = (lang, own) => [...own, COMMON[lang].mix, COMMON[lang].not, COMMON[lang].app];

const EGYPT = 'https://www.dar-alifta.org/ar/fatwa/details/';
export const COUNTRY_PAGES = [
  {
    slug: 'zakat-calculator-egypt', cc: 'eg', related: ['zakat-calculator', 'gold-price-today', 'zakat-calculator-saudi-arabia', 'street-dollar'],
    sources: [[`${EGYPT}21692/`, 'دار الإفتاء المصرية: لماذا عيار ٢١', "Dar al-Ifta: why 21 karat"], [`${EGYPT}20631/`, 'دار الإفتاء المصرية: زكاة الحلي', "Dar al-Ifta: zakat on jewellery"], [`${EGYPT}19862/`, 'دار الإفتاء المصرية: الحساب بالعام الميلادي', 'Dar al-Ifta: counting by the solar year']],
    ar: page('ar', {
      name: 'حاسبة الزكاة في مصر', h1: 'حاسبة زكاة الذهب والمال في مصر', title: 'حاسبة زكاة الذهب والمال في مصر بالجنيه | نفيس',
      description: 'احسب زكاة الذهب والفضة والمال بالجنيه المصري. النصاب ٨٥ جرامًا من عيار ٢١ كما تفتي دار الإفتاء المصرية، وبسعر الذهب الآن. مجانًا.',
      lede: 'اكتب ما تملك، واعرف هل بلغت النصاب وكم المستحق بالجنيه. النصاب هنا على عيار ٢١، كما تفتي دار الإفتاء المصرية.',
      nisab: '٨٥ جرامًا من الذهب عيار ٢١، والفتوى لدار الإفتاء المصرية', weights: '٧٤٫٤ جرامًا من عيار ٢٤، أو ٨٥ من عيار ٢١، أو ٩٩٫٢ من عيار ١٨', jewel: 'لا زكاة فيها عند دار الإفتاء ولو بلغت النصاب', money: 'الجنيه المصري',
      faq: [
        ['كم نصاب زكاة المال في مصر؟', 'قيمة ٨٥ جرامًا من الذهب عيار ٢١، عند دار الإفتاء المصرية. والحاسبة تعرض القيمة بالجنيه بسعر اليوم.'],
        ['هل على ذهب الزوجة زكاة؟', 'ما تتخذه المرأة للبس والزينة لا زكاة فيه عند دار الإفتاء ولو بلغ النصاب. وما قُصد به الادخار أو التجارة ففيه الزكاة إذا بلغ النصاب ومرّ عليه عام هجري.'],
        ['هل أحسب بالسنة الميلادية؟', 'الأصل السنة الهجرية. وتجيز دار الإفتاء الحساب بالميلادية لمن شقّ عليه ذلك، على أن تصبح النسبة ٢٫٥٧٧٪ بدلًا من ٢٫٥٪.'],
        ['لماذا يختلف السعر عن سعر الصاغة؟', 'السعر المعبّأ عالمي محوّل بسعر الصرف المعلن، وسعر الصاغة قد يزيد أو ينقص عنه. اكتب سعر محلّك في خانة السعر ليصبح الحساب عليه.'],
      ],
      sections: sections('ar', [
        ['لماذا عيار ٢١ في مصر؟', 'تقول دار الإفتاء إن الاعتبار دائمًا لوزن النصاب ذهبًا ٨٥ جرامًا من عيار ٢١. ومن أسبابها أن الدينار الإسلامي القديم وُجد مصنوعًا من هذا العيار، وأنه وسط بين مصلحة الفقير ومصلحة صاحب المال. وأثر ذلك في الحساب واضح: النصاب هنا أقل من بلد يحسب على عيار ٢٤، لأن ٨٥ جرامًا من عيار ٢١ فيها نحو ٧٤٫٤ جرامًا فقط من الذهب الخالص.'],
        ['مثال بالجرامات', 'سيدة عندها ١٠٠ جرام من سبائك وجنيهات عيار ٢١ للادخار، مرّ عليها عام هجري. الوزن فوق ٨٥ جرامًا، فالمستحق ٢٫٥٪، أي قيمة جرامين ونصف من عيار ٢١. ولو كان عندها ٦٠ جرامًا فقط ومعها مدّخرات نقدية، جُمعت القيمتان: فإن بلغ مجموعهما قيمة ٨٥ جرامًا وجبت الزكاة في المجموع.'],
      ]),
    }),
    en: page('en', {
      name: 'Zakat calculator for Egypt', h1: 'Zakat calculator for Egypt', title: 'Zakat Calculator Egypt: Gold and Cash in EGP | Nafis',
      description: "Work out zakat on gold, silver and cash in Egyptian pounds. Nisab is 85 g of 21K gold, as Egypt's Dar al-Ifta rules, at today's price. Free.",
      lede: "Enter what you own to see if you have reached nisab and what is due in pounds. Nisab here is on 21 karat, as Egypt's Dar al-Ifta rules.",
      nisab: "85 grams of 21 karat gold, as Egypt's Dar al-Ifta rules", weights: '74.4 grams of 24K, 85 of 21K or 99.2 of 18K', jewel: 'no zakat, according to Dar al-Ifta, even when it reaches nisab', money: 'Egyptian pounds',
      faq: [
        ['What is the nisab for zakat in Egypt?', "The value of 85 grams of 21 karat gold, according to Egypt's Dar al-Ifta. The calculator shows it in pounds at today's price."],
        ["Is zakat due on a wife's gold?", 'Jewellery a woman keeps to wear carries no zakat according to Dar al-Ifta, even when it reaches nisab. Gold kept as savings or for trade does, once it reaches nisab and a Hijri year has passed.'],
        ['Can I count by the solar year?', 'The rule is the Hijri year. Dar al-Ifta allows the solar year for someone who finds the Hijri count hard, with the rate raised from 2.5% to 2.577%.'],
        ['Why is the price different from my jeweller?', "The price filled in is the world price at the published exchange rate, and Egyptian jewellers may quote more or less. Type your jeweller's price to use it instead."],
      ],
      sections: sections('en', [
        ['Why 21 karat in Egypt?', "Dar al-Ifta says the nisab is always 85 grams of 21 karat gold. Among its reasons: early Islamic dinars were found to be made of about that karat, and it balances the interest of the poor against that of the owner. The effect on the sum is real. Nisab is lower here than in a country that counts on 24 karat, because 85 grams of 21 karat hold only about 74.4 grams of pure gold. Someone just under nisab in Kuwait could be over it in Egypt with the same drawer of gold."],
        ['An example in grams', 'A woman holds 100 grams of 21K bars and coins as savings, and a Hijri year has passed. That is above 85 grams, so 2.5% is due: the value of two and a half grams of 21K. If she held only 60 grams together with savings in cash, the two values would be added. Once they reach the value of 85 grams, zakat is due on the total. The bracelets she wears stay out of the sum under this ruling.'],
      ]),
    }),
  },
  {
    slug: 'zakat-calculator-saudi-arabia', cc: 'sa', related: ['zakat-calculator', 'gold-price-today', 'zakat-calculator-kuwait', 'gold-portfolio'],
    sources: [['https://zatca.gov.sa/ar/HelpCenter/guidelines/Documents/Zakat_Individual.pdf', 'هيئة الزكاة والضريبة والجمارك: دليل زكاة الأفراد', 'ZATCA: guide to zakat for individuals (Arabic PDF)']],
    ar: page('ar', {
      name: 'حاسبة الزكاة في السعودية', h1: 'حاسبة زكاة الذهب والمال في السعودية', title: 'حاسبة زكاة الذهب والمال بالريال السعودي | نفيس',
      description: 'احسب زكاة الذهب والفضة والمال بالريال السعودي. النصاب ٨٥ جرامًا من الذهب الخالص كما في دليل هيئة الزكاة، وبسعر الذهب الآن. مجانًا.',
      lede: 'اكتب ما تملك، واعرف هل بلغت النصاب وكم المستحق بالريال، وفق دليل زكاة الأفراد من هيئة الزكاة والضريبة والجمارك.',
      nisab: '٨٥ جرامًا من الذهب الخالص، أو ٥٩٥ جرامًا من الفضة الخالصة، في دليل هيئة الزكاة', weights: '٨٥ جرامًا من عيار ٢٤، أو ٩٧٫١ من عيار ٢١، أو ١١٣٫٣ من عيار ١٨', jewel: 'لا زكاة فيها في دليل الهيئة إن أُعدّت للاستعمال أو الإعارة', money: 'الريال السعودي',
      faq: [
        ['كم نصاب زكاة الذهب في السعودية؟', '٨٥ جرامًا من الذهب الخالص، ونصاب الفضة ٥٩٥ جرامًا من الفضة الخالصة، في دليل هيئة الزكاة والضريبة والجمارك.'],
        ['كيف أحسب نصاب النقود؟', 'يأخذ الدليل بالأقل من قيمة نصاب الذهب وقيمة نصاب الفضة. ولأن الفضة أرخص بكثير اليوم، فاختر «الفضة» في الحاسبة إن كنت تحسب نقودًا.'],
        ['هل في الذهب الملبوس زكاة؟', 'لا تجب في الحلي المعد للاستعمال أو الإعارة في دليل الهيئة. وفي المسألة خلاف، وممن أفتى بوجوبها الشيخ ابن باز، فاسأل من تثق بعلمه إن أردت الاحتياط.'],
        ['هل أحسب بالسنة الميلادية؟', 'السنة المعتبرة في الزكاة هي السنة الهجرية، كما ينص الدليل.'],
      ],
      sections: sections('ar', [
        ['النقود على نصاب الفضة', 'هذه أهم نقطة في الدليل السعودي لمن عنده مدّخرات. نصاب النقود هو الأقل من القيمتين: قيمة ٨٥ جرامًا من الذهب، وقيمة ٥٩٥ جرامًا من الفضة. وبأسعار اليوم تساوي الثانية جزءًا صغيرًا من الأولى، فقد تجب الزكاة في مبلغ تظنه أقل بكثير من النصاب. بدّل بين الذهب والفضة في الحاسبة لترى الفرق بالريال.'],
        ['مثال بالجرامات', 'رجل عنده سبيكتان مجموعهما ١٠٠ جرام من عيار ٢٤ ومرّ عليهما حول. الوزن فوق ٨٥ جرامًا، فالمستحق قيمة جرامين ونصف من الذهب الخالص. ولو كانت ١٠٠ جرام من عيار ١٨ معدّة للتجارة، ففيها ٧٥ جرامًا خالصًا فقط، أي دون نصاب الذهب إن لم يملك غيرها.'],
      ]),
    }),
    en: page('en', {
      name: 'Zakat calculator for Saudi Arabia', h1: 'Zakat calculator for Saudi Arabia', title: 'Zakat Calculator Saudi Arabia: Gold and Cash in SAR | Nafis',
      description: "Work out zakat on gold, silver and cash in Saudi riyals. Nisab is 85 g of pure gold, as in the zakat authority's guide, at today's price. Free.",
      lede: 'Enter what you own to see if you have reached nisab and what is due in riyals, by the individual zakat guide of the Zakat, Tax and Customs Authority.',
      nisab: "85 grams of pure gold or 595 grams of pure silver, in the zakat authority's guide", weights: '85 grams of 24K, 97.1 of 21K or 113.3 of 18K', jewel: "no zakat in the authority's guide when it is kept to wear or to lend", money: 'Saudi riyals',
      faq: [
        ['What is the gold nisab in Saudi Arabia?', '85 grams of pure gold, and 595 grams of pure silver for silver, in the guide of the Zakat, Tax and Customs Authority (ZATCA).'],
        ['How is nisab worked out for cash?', 'The guide takes the lower of the gold value and the silver value. Silver is far cheaper today, so choose “Silver” in the calculator when you are working out cash.'],
        ['Is zakat due on gold I wear?', 'Not on jewellery kept to wear or lend, in the ZATCA guide. Scholars differ on this, and Sheikh Ibn Baz ruled that it is due, so ask someone whose knowledge you trust if you want to be careful.'],
        ['Can I count by the solar year?', 'The guide says the year that counts for zakat is the Hijri year.'],
      ],
      sections: sections('en', [
        ['Cash is measured against silver', 'This is the point that matters most in the Saudi guide for anyone with savings. The nisab for cash is the lower of two values: 85 grams of gold and 595 grams of silver. At today’s prices the second is a small fraction of the first, so zakat can be due on a sum you thought was far below nisab. Switch between gold and silver in the calculator to see the difference in riyals. The guide is published for guidance, and the authority says it is not binding.'],
        ['An example in grams', 'A man holds two bars that weigh 100 grams of 24K together, and a year has passed. That is above 85 grams, so the value of two and a half grams of pure gold is due. If it were 100 grams of 18K held for trade, it would contain only 75 grams of pure gold. That is below the gold nisab if he owns nothing else.'],
      ]),
    }),
  },
  {
    slug: 'zakat-calculator-kuwait', cc: 'kw', related: ['zakat-calculator', 'gold-price-today', 'zakat-calculator-jordan', 'silver-platinum-crypto'],
    sources: [['https://www.zakathouse.org.kw/calculate', 'بيت الزكاة: حاسبة الزكاة', 'Zakat House: zakat calculator (Arabic)'], ['https://www.zakathouse.org.kw/zakathouse_Detail.aspx?id=35', 'بيت الزكاة: زكاة النقود والحلي', 'Zakat House: zakat on cash and jewellery (Arabic)']],
    ar: page('ar', {
      name: 'حاسبة الزكاة في الكويت', h1: 'حاسبة زكاة الذهب والمال في الكويت', title: 'حاسبة زكاة الذهب والمال بالدينار الكويتي | نفيس',
      description: 'احسب زكاة الذهب والفضة والمال بالدينار الكويتي. النصاب ٨٥ جرامًا من عيار ٢٤ كما في حاسبة بيت الزكاة، وبسعر الذهب الآن. مجانًا.',
      lede: 'اكتب ما تملك، واعرف هل بلغت النصاب وكم المستحق بالدينار. النصاب كما يعلنه بيت الزكاة.',
      nisab: '٨٥ جرامًا من الذهب عيار ٢٤، أو ٥٩٥ جرامًا من الفضة النقية، عند بيت الزكاة', weights: '٨٥ جرامًا من عيار ٢٤، أو ٩٢٫٧ من عيار ٢٢، أو ٩٧٫١ من عيار ٢١', jewel: 'لا زكاة فيها عند بيت الزكاة بشروط، منها أن تكون للزينة وغير مكتنزة وبلا إسراف', money: 'الدينار الكويتي',
      faq: [
        ['كم نصاب الذهب في الكويت؟', '٨٥ جرامًا من عيار ٢٤، كما في حاسبة بيت الزكاة. ونصاب الفضة ٥٩٥ جرامًا من الفضة النقية.'],
        ['هل في ذهب الزينة زكاة؟', 'لا زكاة في حلي المرأة المعد للاستعمال الشخصي عند بيت الزكاة، بشروط: أن يكون الاستعمال مباحًا، وأن يُقصد به التزيّن، وألا يكون مكتنزًا، وألا يبلغ حد الإسراف.'],
        ['كم النسبة؟', '٢٫٥٪، أي المبلغ مقسومًا على ٤٠.'],
        ['لماذا يختلف الرقم قليلًا عن حاسبة بيت الزكاة؟', 'النصاب واحد، والفرق من السعر: كل موقع يأخذ سعر الجرام من مصدره وفي وقته. اكتب السعر الذي تريده في خانة السعر ليتطابق الحساب.'],
      ],
      sections: sections('ar', [
        ['أربعة شروط لإعفاء الحلي', 'لا يعفي بيت الزكاة كل ذهب عند المرأة. فالقطعة التي تُلبس في المناسبات زينة، أما التي اشتُريت لتُحفظ في الخزنة إلى وقت الحاجة فهي مكتنزة وفيها الزكاة. وكذلك ما زاد على المعتاد حتى صار إسرافًا. فقبل أن تكتب الأوزان في الحاسبة، افرز القطع: ما تلبسينه في جهة، وما تحفظينه في جهة، واكتبي الثانية فقط.'],
        ['مثال بالجرامات', 'عيار ٢٢ شائع في الكويت، ونصابه ٩٢٫٧ جرامًا، لا ٨٥. فمن عندها ٩٠ جرامًا من عيار ٢٢ للادخار ولا تملك غيرها فهي دون النصاب بقليل. وإن كان عندها معها مدّخرات بالدينار أُضيفت القيمتان، وقد يبلغ المجموع النصاب.'],
      ]),
    }),
    en: page('en', {
      name: 'Zakat calculator for Kuwait', h1: 'Zakat calculator for Kuwait', title: 'Zakat Calculator Kuwait: Gold and Cash in KWD | Nafis',
      description: "Work out zakat on gold, silver and cash in Kuwaiti dinars. Nisab is 85 g of 24K gold, as Kuwait's Zakat House sets it, at today's price. Free.",
      lede: "Enter what you own to see if you have reached nisab and what is due in dinars, with the nisab Kuwait's Zakat House publishes.",
      nisab: "85 grams of 24 karat gold or 595 grams of pure silver, from Kuwait's Zakat House", weights: '85 grams of 24K, 92.7 of 22K or 97.1 of 21K', jewel: 'no zakat, says Zakat House, on conditions that include wearing it, not hoarding it and not being excessive', money: 'Kuwaiti dinars',
      faq: [
        ['What is the gold nisab in Kuwait?', "85 grams of 24 karat gold, in Zakat House's own calculator. For silver it is 595 grams of pure silver."],
        ['Is zakat due on jewellery?', 'Not on a woman’s jewellery for personal use, says Zakat House, on four conditions: the use is permitted, it is meant for adornment, it is not stored away, and it is not excessive.'],
        ['What is the rate?', '2.5%, which is the amount divided by 40.'],
        ["Why does this differ slightly from Zakat House's calculator?", 'The nisab is the same. The difference is the price: each site takes the gram price from its own source at its own time. Type the price you want to use and the sums match.'],
      ],
      sections: sections('en', [
        ['Four conditions for exempt jewellery', 'Zakat House does not exempt every piece a woman owns. A set worn at weddings is adornment. A piece bought to sit in the safe until it is needed is stored wealth, and zakat is due on it. The same goes for an amount so far beyond the usual that it is excessive. So before you type any weights, sort the pieces: what is worn on one side, what is kept on the other. Enter only the second group.'],
        ['An example in grams', '22 karat is common in Kuwait, and its nisab weight is 92.7 grams, not 85. Someone with 90 grams of 22K kept as savings and nothing else is just below nisab. If they also have savings in dinars, the two values are added, and the total may reach it.'],
      ]),
    }),
  },
  {
    slug: 'zakat-calculator-jordan', cc: 'jo', related: ['zakat-calculator', 'gold-price-today', 'zakat-calculator-egypt', 'gold-tools'],
    sources: [['https://www.aliftaa.jo/fatwa/4327/', 'دائرة الإفتاء العام: النصاب بأي عيار', 'General Iftaa Department: nisab in any karat (Arabic)'], ['https://www.aliftaa.jo/Question.aspx?QuestionId=525', 'دائرة الإفتاء العام: زكاة الحلي', 'General Iftaa Department: zakat on jewellery (Arabic)']],
    ar: page('ar', {
      name: 'حاسبة الزكاة في الأردن', h1: 'حاسبة زكاة الذهب والمال في الأردن', title: 'حاسبة زكاة الذهب والمال بالدينار الأردني | نفيس',
      description: 'احسب زكاة الذهب والفضة والمال بالدينار الأردني. النصاب ٨٥ جرامًا من عيار ٢٤ كما تفتي دائرة الإفتاء العام، وبسعر الذهب الآن. مجانًا.',
      lede: 'اكتب ما تملك، واعرف هل بلغت النصاب وكم المستحق بالدينار، كما تفتي دائرة الإفتاء العام في الأردن.',
      nisab: '٨٥ جرامًا من الذهب عيار ٢٤ عند دائرة الإفتاء العام', weights: '٨٥ جرامًا من عيار ٢٤، أو ٩٧ من عيار ٢١، أو ١١٣ من عيار ١٨، كما في الفتوى', jewel: 'لا زكاة فيها عند دائرة الإفتاء وإن بلغت النصاب، إلا إذا قُصد كنزها', money: 'الدينار الأردني',
      faq: [
        ['كم نصاب الزكاة في الأردن؟', '٨٥ جرامًا من الذهب عيار ٢٤، ويساويها ٩٧ جرامًا من عيار ٢١ و١١٣ جرامًا من عيار ١٨، عند دائرة الإفتاء العام.'],
        ['بأي سعر أحسب: البيع أم الشراء؟', 'بسعر الشراء، أي ما يدفعه التاجر لمالك الذهب، في يوم وجوب الزكاة. فاسأل محلّك عنه واكتبه في خانة السعر.'],
        ['هل في حلي المرأة زكاة؟', 'لا تجب في الحلي المباح المعد للاستعمال وإن بلغ النصاب. أما إن كانت لا تريد لبسه بل كنزه فتجب فيه الزكاة.'],
        ['هل أجمع الذهب والنقود؟', 'نعم. تجب الزكاة في النقود والذهب المعد للادخار أو التجارة إذا بلغ المجموع النصاب وحال عليه حول قمري.'],
      ],
      sections: sections('ar', [
        ['احسب بسعر الشراء من محلّك', 'تحدد فتوى الأردن السعر بوضوح: ما يدفعه التاجر لك لو بعته ذهبك يوم وجوب الزكاة، لا ما تدفعه أنت عند الشراء منه. وهو أقل من سعر البيع في العادة. والسعر الذي تعبّئه الحاسبة عالمي استرشادي وليس سعر محلّ بعينه. فإن أردت الدقة فاسأل محلّك عن سعر شرائه لجرام عيار ٢٤، واكتبه بدلًا منه.'],
        ['مثال بالجرامات', 'عيار ٢١ شائع في الأردن. فمن عنده ١٠٠ جرام منه للادخار فهو فوق ٩٧ جرامًا، والمستحق قيمة جرامين ونصف من عيار ٢١. ومن عنده ٨٥ جرامًا من عيار ٢١ فقط لم يبلغ النصاب، لأن الـ٨٥ على عيار ٢٤. وهذا أكثر ما يقع فيه الخطأ.'],
      ]),
    }),
    en: page('en', {
      name: 'Zakat calculator for Jordan', h1: 'Zakat calculator for Jordan', title: 'Zakat Calculator Jordan: Gold and Cash in JOD | Nafis',
      description: "Work out zakat on gold, silver and cash in Jordanian dinars. Nisab is 85 g of 24K gold, as Jordan's Iftaa Department rules, at today's price.",
      lede: "Enter what you own to see if you have reached nisab and what is due in dinars, as Jordan's General Iftaa Department rules.",
      nisab: "85 grams of 24 karat gold, as Jordan's General Iftaa Department rules", weights: '85 grams of 24K, 97 of 21K or 113 of 18K, the figures in the fatwa', jewel: 'no zakat, says the department, even at nisab, unless it is kept as stored wealth', money: 'Jordanian dinars',
      faq: [
        ['What is the nisab in Jordan?', '85 grams of 24 karat gold, which the General Iftaa Department also gives as 97 grams of 21K and 113 grams of 18K.'],
        ['Which price do I use, buying or selling?', "The jeweller's buying price: what a dealer pays the owner of the gold, on the day zakat falls due. Ask your jeweller for it and type it in the price box."],
        ['Is zakat due on a woman’s jewellery?', 'Not on permitted jewellery kept to wear, even when it reaches nisab. If she does not mean to wear it but to store it as wealth, zakat is due.'],
        ['Do I add gold and cash together?', 'Yes. Zakat is due on cash and on gold kept for saving or trade when the total reaches nisab and a lunar year has passed.'],
      ],
      sections: sections('en', [
        ['Use the price your jeweller pays', 'The Jordanian fatwa is clear about the price: what a dealer would pay you for your gold on the day zakat falls due, not what you would pay to buy it from them. That is normally the lower of the two. The price the calculator fills in is an indicative world price, not the price of any one shop. To be exact, ask your jeweller what they pay for a gram of 24K and type that in its place.'],
        ['An example in grams', '21 karat is common in Jordan. Someone with 100 grams of it kept as savings is above 97 grams, so the value of two and a half grams of 21K is due. Someone with only 85 grams of 21K has not reached nisab, because the 85 is counted on 24 karat. That is the easiest mistake to make, and it is why the calculator asks for the karat of every piece.'],
      ]),
    }),
  },
];
