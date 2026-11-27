import { words, type LexiconEntry } from "./types";

/** Marathi (Devanagari) plus romanised Marathi. Hindi-script terms in hi.ts also match Marathi speech. */
export const marathiLexicon: LexiconEntry[] = [
  ...words("digital_arrest", 9, ["डिजिटल अटक", "डिजिटल अरेस्ट", "डिजिटल ऍरेस्ट", "digital atak"]),
  ...words("digital_arrest", 5, ["सीबीआय", "गुन्हे शाखा", "मनी लॉन्ड्रिंग", "अंमली पदार्थ", "सायबर क्राईम", "सायबर गुन्हा"]),
  ...words("digital_arrest", 4, ["अटक", "अटक वॉरंट", "वॉरंट", "तुरुंग", "पोलिसांनी", "पोलीस ठाणे", "पोलिस ठाणे"]),
  ...words("digital_arrest", 3, ["न्यायालय", "कायदेशीर कारवाई", "अधिकारी बोलतोय"]),
  ...words("digital_arrest", 2, ["पोलीस", "पोलिस", "चौकशी", "बेकायदेशीर"]),
  ...words("digital_arrest", 0, ["सीबीआय", "पोलीस", "पोलिस", "पोलिसांनी", "गुन्हे शाखा", "अधिकारी बोलतोय", "सायबर क्राईम"], "authority"),
  ...words("digital_arrest", 3, ["व्हिडिओ कॉल", "व्हिडीओ कॉल", "कॅमेरा चालू", "video call"], "videocall"),
  ...words("digital_arrest", 4, ["police ne", "police tumhala", "atak karnar", "atak hoil", "gunha dakhal", "vishesh pathak"]),

  ...words("kyc_otp", 6, ["ओटीपी", "ओटीपी सांगा", "ओटीपी द्या", "ओटीपी सांगू", "सीव्हीव्ही", "पिन सांगा", "otp sanga", "otp dya", "otp sang"], "otp"),
  ...words("kyc_otp", 5, ["कार्ड नंबर", "कार्ड तपशील", "स्क्रीन शेअर"]),
  ...words("kyc_otp", 4, ["केवायसी", "केवायसी अपडेट", "खाते बंद", "खाते ब्लॉक", "खाते बंद होईल", "बंद होईल", "ब्लॉक होईल", "पासवर्ड", "kyc update", "khate band", "khate block"]),
  ...words("kyc_otp", 3, ["पॅन कार्ड", "डेबिट कार्ड", "क्रेडिट कार्ड", "पडताळणी", "लिंकवर क्लिक", "अपडेट करा"]),
  ...words("kyc_otp", 1, ["खाते", "बँक", "आधार", "लिंक"]),

  ...words("relative_emergency", 4, ["कस्टडीत", "कोठडी", "कोठडीत", "अपघात", "अपहरण", "सोडवण्यासाठी", "जामीन", "लॉकअप", "अपघात झाला", "custody madhe", "apghat", "sodvaycha", "jamin"]),
  ...words("relative_emergency", 3, ["रुग्णालय", "हॉस्पिटल", "इमर्जन्सी", "शस्त्रक्रिया", "आयसीयू", "गंभीर", "dawakhana", "hospital madhe"]),
  ...words("relative_emergency", 5, ["मला वाचवा", "वाचवा", "mala vachva"]),
  ...words("relative_emergency", 2, ["ऑपरेशन", "रक्त"]),
  ...words("relative_emergency", 0, ["मुलगा", "मुलगी", "तुमचा मुलगा", "तुमची मुलगी", "भाऊ", "बहीण", "बाबा", "आई", "नवरा", "नातू", "नात", "बेटा", "tumcha mulga", "tumchi mulgi", "mulga", "mulgi", "tumcha bhau"], "relative"),
  ...words("relative_emergency", 0, ["कस्टडीत", "कोठडी", "कोठडीत", "अपघात", "अपहरण", "रुग्णालय", "हॉस्पिटल", "जामीन", "लॉकअप", "आयसीयू", "वाचवा", "ऑपरेशन", "इमर्जन्सी", "custody madhe", "apghat", "jamin", "hospital madhe"], "distress"),

  ...words("refund_or_lottery", 6, ["लॉटरी", "केबीसी", "कौन बनेगा करोडपती", "लकी ड्रॉ", "प्रोसेसिंग फी", "जॅकपॉट"]),
  ...words("refund_or_lottery", 4, ["बक्षीस", "इनाम", "परतावा", "रिफंड", "रिवॉर्ड पॉइंट", "तुम्ही जिंकला", "तुम्ही जिंकलात", "विजेते", "कॅशबॅक", "bakshis", "lottery lagli", "tumhi jinkla"]),
  ...words("refund_or_lottery", 2, ["अभिनंदन", "गिफ्ट", "रिवॉर्ड"]),

  ...words("job_or_investment", 6, ["पार्ट टाईम जॉब", "पार्ट टाइम जॉब", "पार्ट टाईम काम", "युट्यूब लाईक", "लाईक करा", "पैसे दुप्पट", "हमखास परतावा", "नोंदणी फी", "रोजचे उत्पन्न", "टास्क पूर्ण", "टेलिग्राम ग्रुप", "part time job", "paise duppat"]),
  ...words("job_or_investment", 4, ["घरबसल्या", "वर्क फ्रॉम होम", "गुंतवणूक", "इन्व्हेस्टमेंट", "ट्रेडिंग", "क्रिप्टो", "बिटकॉइन", "नफा", "जास्त नफा", "guntavnuk", "nafa"]),
  ...words("job_or_investment", 3, ["टास्क"]),
  ...words("job_or_investment", 1, ["नोकरी", "पगार"]),

  ...words("courier_customs", 5, ["फेडेक्स", "कस्टम", "कस्टम्स", "ड्रग्ज", "अंमली पदार्थ", "बनावट पासपोर्ट", "पार्सल जप्त", "पार्सल मध्ये ड्रग्ज", "parcel jappt", "parcel madhe drugs"]),
  ...words("courier_customs", 4, ["कुरिअर", "कुरियर", "पार्सल", "जप्त", "पासपोर्ट", "courier aala", "parcel aala"]),
  ...words("courier_customs", 2, ["विमानतळ", "पॅकेज"]),

  ...words("utility_disconnection", 6, ["वीज बिल", "वीज कनेक्शन", "वीज कापली", "वीज कापली जाईल", "कनेक्शन कापले", "कनेक्शन कापले जाईल", "कापले जाईल", "बिल थकबाकी", "बिल अपडेट", "बिल भरले नाही", "महावितरण", "vij bill", "vij kapli", "vij kapnar", "connection kapnar", "bill thakbaki"]),
  ...words("utility_disconnection", 4, ["वीज", "गॅस कनेक्शन", "पाणी बिल", "मीटर", "सिम बंद", "नंबर बंद", "ट्राय", "vij", "meter"]),
  ...words("utility_disconnection", 2, ["थकबाकी", "थकित"]),
  ...words("utility_disconnection", 1, ["बिल", "कनेक्शन"]),

  ...words("unsure", 4, ["सेफ अकाउंट", "पैसे पाठवा", "पैसे पाठव", "पैसे ट्रान्सफर", "पैसे जमा करा", "रुपये पाठवा", "पैसे द्या", "भरणा करा", "पेमेंट करा", "paise pathva", "paise pathav", "paise transfer kara", "paise bhara"], "money"),
  ...words("unsure", 3, ["ट्रान्सफर", "ट्रान्सफर करा", "रुपये", "लाख", "कोटी", "पेमेंट", "खाते क्रमांक", "यूपीआय", "जीपे", "फोनपे", "पेटीएम", "शुल्क", "फी", "पाठवा", "पाठव", "lakh", "pathva"], "money"),
  ...words("unsure", 2, ["पैसे", "पैसा", "रक्कम", "paise"], "money"),
  ...words("unsure", 2, ["लगेच", "ताबडतोब", "तात्काळ", "आत्ताच", "आज रात्री", "आजच", "अन्यथा", "उशीर करू नका", "एका तासात", "अर्जंट", "lagech", "tabdtob", "aaj ratri", "atta lagech", "nahitar"], "urgency"),
  ...words("unsure", 6, ["कोणाला सांगू नका", "कोणालाही सांगू नका", "कोणाला सांगायचं नाही", "कोणाशी बोलू नका", "घरच्यांना सांगू नका", "फोन कट करू नका", "कॉल कट करू नका", "लाईनवर राहा", "गोपनीय", "koni la sangu naka", "konala sangu naka", "koni la sangayche nahi", "ghari sangu naka", "phone kapu naka"], "secrecy"),
  ...words("unsure", 4, ["गुप्त", "सिक्रेट", "gupt"], "secrecy"),
];

export const marathiSafe: LexiconEntry[] = [
  ...words("safe", 1, ["डॉक्टर", "अपॉइंटमेंट", "रिमाइंडर", "क्लिनिक", "किराणा", "भाजी", "डिलिव्हरी", "गेट", "सोसायटी", "जेवण", "जेवायला", "डिनर", "चहा", "वाढदिवस", "पूजा", "मंदिर", "शाळा", "औषध", "रिपोर्ट", "घरी", "या", "उद्या भेटू", "आईने", "पुरणपोळी", "भाकरी", "doctor", "appointment"]),
];
