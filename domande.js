/* Bank: stable IDs, formative practice, optional Arabic support. */
(function(root){const questions=[
  {
    "id": "rotazione",
    "pattern": "CO-SCEGLI",
    "prompt": "Su 18 ettari con rotazione triennale, quanti sono coltivati ogni anno?",
    "options": [
      "9 ettari",
      "12 ettari",
      "18 ettari"
    ],
    "correct": 1,
    "feedback": "Due campi su tre sono coltivati: 18 × 2/3 = 12.",
    "hints": [
      "Pensa alla parte lasciata a riposo.",
      "Dividi 18 per tre, poi conta due parti."
    ],
    "ar": {
      "prompt": "في أرض مساحتها 18 هكتارًا، كم هكتارًا يُزرع سنويًا بنظام الدورة الثلاثية؟",
      "options": [
        "9 هكتارات",
        "12 هكتارًا",
        "18 هكتارًا"
      ],
      "feedback": "يُزرع ثلثا الأرض: 18 × 2/3 = 12.",
      "hints": [
        "فكّر في الجزء الذي يُترك دون زراعة.",
        "اقسم 18 على ثلاثة ثم احسب جزأين."
      ]
    }
  },
  {
    "id": "surplus",
    "pattern": "CO-SCEGLI",
    "prompt": "Nel villaggio del ponte, quanti sacchi restano disponibili per la vendita?",
    "options": [
      "15 sacchi",
      "25 sacchi",
      "40 sacchi"
    ],
    "correct": 0,
    "feedback": "90 − 50 − 10 − 10 − 5 = 15.",
    "hints": [
      "Considera tutte le destinazioni del raccolto.",
      "Sottrai 75 sacchi dal raccolto."
    ],
    "ar": {
      "prompt": "في قرية الجسر، كم كيسًا يبقى متاحًا للبيع؟",
      "options": [
        "15 كيسًا",
        "25 كيسًا",
        "40 كيسًا"
      ],
      "feedback": "90 − 50 − 10 − 10 − 5 = 15.",
      "hints": [
        "انتبه إلى جميع استخدامات المحصول.",
        "اطرح 75 كيسًا من المحصول."
      ]
    }
  },
  {
    "id": "demografia",
    "pattern": "FO-PERCHE",
    "prompt": "Come può un aumento del cibo contribuire alla crescita della popolazione?",
    "options": [
      "Riduce la mortalità per fame",
      "Riduce il bisogno di sementi",
      "Aumenta il numero dei tributi"
    ],
    "correct": 0,
    "feedback": "Una migliore alimentazione può favorire la sopravvivenza, senza garantire una crescita continua.",
    "hints": [
      "Distingui la popolazione dalle entrate del signore.",
      "Pensa alla sopravvivenza delle persone."
    ],
    "ar": {
      "prompt": "كيف يمكن أن تساعد زيادة الغذاء على نمو السكان؟",
      "options": [
        "تقلّل الوفيات بسبب الجوع",
        "تقلّل الحاجة إلى البذور",
        "تزيد عدد الإتاوات"
      ],
      "feedback": "قد يساعد تحسّن التغذية على البقاء، لكنه لا يضمن نموًا مستمرًا.",
      "hints": [
        "ميّز بين السكان وإيرادات السيد الإقطاعي.",
        "فكّر في بقاء الناس على قيد الحياة."
      ]
    }
  },
  {
    "id": "ponte",
    "pattern": "FO-PERCHE",
    "prompt": "Perché il mercato presso il ponte può attirare artigiani?",
    "options": [
      "Diminuisce il costo delle sementi",
      "Aumenta la disponibilità di clienti",
      "Aumenta la superficie dei terreni"
    ],
    "correct": 1,
    "feedback": "Il passaggio di persone favorisce le vendite e l'acquisto di beni.",
    "hints": [
      "Pensa alla relazione fra bottega e scambi.",
      "Una bottega ha bisogno di acquirenti."
    ],
    "ar": {
      "prompt": "لماذا قد يجذب السوق قرب الجسر الحرفيين؟",
      "options": [
        "تنخفض تكلفة شراء البذور",
        "يزداد عدد زبائن الورش التجارية",
        "تزداد مساحة الأراضي الزراعية"
      ],
      "feedback": "يساعد مرور الناس على بيع السلع وشرائها.",
      "hints": [
        "فكّر في العلاقة بين الورشة والتبادل التجاري.",
        "تحتاج الورشة إلى مشترين."
      ]
    }
  },
  {
    "id": "borghesia",
    "pattern": "CO-SCEGLI",
    "prompt": "Quale attività rappresenta meglio la ricchezza della borghesia urbana?",
    "options": [
      "Un nobile riceve un feudo",
      "Un abate riscuote un canone",
      "Un mercante vende tessuti"
    ],
    "correct": 2,
    "feedback": "Il reddito commerciale deriva dalle vendite, non dal possesso di un feudo o da un canone signorile.",
    "hints": [
      "Confronta le fonti della ricchezza.",
      "Cerca un reddito prodotto dallo scambio di merci."
    ],
    "ar": {
      "prompt": "أي نشاط يمثّل ثروة البرجوازية الحضرية بصورة أفضل؟",
      "options": [
        "نبيل يحصل على إقطاعية",
        "رئيس دير يتقاضى إيجارًا",
        "تاجر يبيع الأقمشة في السوق"
      ],
      "feedback": "ينتج الدخل التجاري من البيع لا من امتلاك إقطاعية أو تحصيل ريع إقطاعي.",
      "hints": [
        "قارن مصادر الثروة.",
        "ابحث عن دخل ناتج عن تبادل السلع."
      ]
    }
  },
  {
    "id": "crisi",
    "pattern": "FO-PREVEDI",
    "prompt": "Se il raccolto della stessa comunità scende a 70 sacchi, con gli stessi bisogni, quale sarà il bilancio?",
    "options": [
      "Eccedenza di 5 sacchi",
      "Deficit di 5 sacchi",
      "Eccedenza di 20 sacchi"
    ],
    "correct": 1,
    "feedback": "I bisogni ammontano a 75 sacchi. Ne mancano 5.",
    "hints": [
      "Somma consumo, semina, tributi e riserva.",
      "Confronta 70 con 75."
    ],
    "ar": {
      "prompt": "إذا انخفض محصول القرية نفسها إلى 70 كيسًا وبقيت الاحتياجات نفسها، فما النتيجة؟",
      "options": [
        "فائض قدره 5 أكياس",
        "عجز قدره 5 أكياس",
        "فائض قدره 20 كيسًا"
      ],
      "feedback": "مجموع الاحتياجات 75 كيسًا، لذا ينقص 5 أكياس.",
      "hints": [
        "اجمع الاستهلاك والبذور والإتاوات والاحتياطي.",
        "قارن 70 مع 75."
      ]
    }
  },
  {
    "id": "autonomia",
    "pattern": "FO-SCOPRI",
    "prompt": "In un borgo i mercanti negoziano regole con il signore. Che cosa dimostra il caso?",
    "options": [
      "Che il signore perde il suo potere",
      "Che il mercato sostituisce le leggi",
      "Che può crescere l’autonomia urbana"
    ],
    "correct": 2,
    "feedback": "La negoziazione può aumentare l'autonomia senza cancellare immediatamente il potere signorile.",
    "hints": [
      "Distingui trasformazione e scomparsa.",
      "Un accordo può cambiare i rapporti di potere."
    ],
    "ar": {
      "prompt": "في بلدة يتفاوض التجار مع السيد الإقطاعي بشأن القواعد. ماذا يوضح المثال؟",
      "options": [
        "أن السيد يفقد سلطته",
        "أن السوق يحل محل القوانين",
        "أن استقلال المدن قد يزداد"
      ],
      "feedback": "قد يزيد التفاوض استقلال المدينة دون أن يلغي سلطة السيد فورًا.",
      "hints": [
        "ميّز بين التغيّر والاختفاء.",
        "يمكن للاتفاق أن يغيّر علاقات السلطة."
      ]
    }
  },
  {
    "id": "mestiere",
    "pattern": "FO-PREVEDI",
    "prompt": "Due contadini aprono una bottega a tempo pieno. A parità di altre condizioni, cosa accade al lavoro agricolo?",
    "options": [
      "Diminuisce la manodopera disponibile",
      "Aumenta la manodopera disponibile",
      "Resta invariata la manodopera agricola"
    ],
    "correct": 0,
    "feedback": "Chi lavora a tempo pieno in bottega non è più disponibile allo stesso modo per coltivare.",
    "hints": [
      "Pensa a come si divide il tempo di lavoro.",
      "Due persone cambiano attività principale."
    ],
    "ar": {
      "prompt": "يفتح فلاحان ورشة بدوام كامل. مع ثبات بقية الظروف، ماذا يحدث للعمل الزراعي؟",
      "options": [
        "تقلّ اليد العاملة الزراعية",
        "تزداد اليد العاملة الزراعية",
        "تبقى اليد العاملة كما هي"
      ],
      "feedback": "من يعمل بدوام كامل في الورشة لا يبقى متاحًا للزراعة بالطريقة نفسها.",
      "hints": [
        "فكّر في توزيع وقت العمل.",
        "يغيّر شخصان نشاطهما الأساسي."
      ]
    }
  }
];if(typeof module==='object')module.exports=questions;else root.FeudoQuestions=questions;})(globalThis);
