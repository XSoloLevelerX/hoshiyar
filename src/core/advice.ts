import type { Language, RiskLevel, ScamCategory } from "./types";

type ScamKey = Exclude<ScamCategory, "safe" | "unsure">;

interface AdviceSet {
  /** Scam name as the user would say it, per category. */
  labels: Record<ScamCategory, string>;
  /** High risk: starts with "Ruko!" or its natural equivalent; always says what to do next. */
  high: Record<ScamKey | "unsure", string>;
  /** Medium risk: {label} is replaced with the category name. */
  medium: string;
  mediumUnsure: string;
  low: string;
}

const hi: AdviceSet = {
  labels: {
    digital_arrest: "डिजिटल अरेस्ट ठगी",
    kyc_otp: "KYC या OTP ठगी",
    relative_emergency: "रिश्तेदार इमरजेंसी ठगी",
    refund_or_lottery: "लॉटरी या रिफंड ठगी",
    job_or_investment: "नौकरी या निवेश ठगी",
    courier_customs: "कूरियर या कस्टम ठगी",
    utility_disconnection: "बिजली कटने की ठगी",
    safe: "सुरक्षित कॉल",
    unsure: "शक वाली कॉल",
  },
  high: {
    digital_arrest: "रुको! यह डिजिटल अरेस्ट ठगी है। पुलिस वीडियो कॉल पर गिरफ्तार नहीं करती। पैसे मत भेजो। फोन काटो और 1930 पर कॉल करो।",
    kyc_otp: "रुको! बैंक कभी फोन पर OTP या पिन नहीं मांगता। OTP मत बताओ। फोन काटो और 1930 पर कॉल करो।",
    relative_emergency: "रुको! यह ठगी हो सकती है। पहले अपने बेटे को खुद फोन करके पूछो। पैसे मत भेजो। फोन काटो, 1930 पर कॉल करो।",
    refund_or_lottery: "रुको! लॉटरी या इनाम के लिए कोई फीस नहीं लगती। पैसे या OTP मत दो। फोन काटो और 1930 पर कॉल करो।",
    job_or_investment: "रुको! घर बैठे आसान कमाई का वादा ठगी है। पैसे मत लगाओ। फोन काटो और 1930 पर कॉल करो।",
    courier_customs: "रुको! कूरियर या कस्टम के नाम पर पैसे मांगना ठगी है। पैसे मत भेजो। फोन काटो और 1930 पर कॉल करो।",
    utility_disconnection: "रुको! बिजली कटने की धमकी देकर पैसे मांगना ठगी है। लिंक मत खोलो, पैसे मत भेजो। फोन काटो, 1930 पर कॉल करो।",
    unsure: "रुको! यह कॉल ठगी जैसी लगती है। पैसे या OTP मत दो। फोन काटो और 1930 पर कॉल करो।",
  },
  medium: "सावधान! यह {label} हो सकती है। पैसे या OTP मत दो। फोन काटकर किसी अपने से पूछो, या 1930 पर कॉल करो।",
  mediumUnsure: "पक्का नहीं कह सकता, इसलिए सावधान रहो। पैसे या OTP मत दो। फोन काटकर किसी अपने से पूछो, या 1930 पर कॉल करो।",
  low: "यह कॉल सामान्य लगती है। फिर भी OTP या पिन कभी किसी को मत बताना।",
};

const en: AdviceSet = {
  labels: {
    digital_arrest: "digital arrest scam",
    kyc_otp: "KYC or OTP scam",
    relative_emergency: "fake family emergency scam",
    refund_or_lottery: "lottery or refund scam",
    job_or_investment: "job or investment scam",
    courier_customs: "courier or customs scam",
    utility_disconnection: "electricity disconnection scam",
    safe: "safe call",
    unsure: "suspicious call",
  },
  high: {
    digital_arrest: "Stop! This is a digital arrest scam. Police never arrest anyone over a video call. Don't send money. Hang up and call 1930.",
    kyc_otp: "Stop! Banks never ask for your OTP or PIN on a call. Don't share it. Hang up and call 1930.",
    relative_emergency: "Stop! This may be a scam. Call your family member yourself to check. Don't send money. Hang up and call 1930.",
    refund_or_lottery: "Stop! Real prizes and refunds never need a fee. Don't pay or share any OTP. Hang up and call 1930.",
    job_or_investment: "Stop! Easy money from home is a trap. Don't pay or invest anything. Hang up and call 1930.",
    courier_customs: "Stop! Asking for money for a courier or customs is a scam. Don't pay. Hang up and call 1930.",
    utility_disconnection: "Stop! Threatening to cut your electricity unless you pay now is a scam. Don't click links or pay. Hang up and call 1930.",
    unsure: "Stop! This sounds like a scam. Don't send money or share any OTP. Hang up and call 1930.",
  },
  medium: "Careful! This could be a {label}. Don't share any OTP or send money. Hang up and ask family, or call 1930.",
  mediumUnsure: "I can't be sure, so be careful. Don't share any OTP or send money. Hang up and ask family, or call 1930.",
  low: "This looks like a normal call. Still, never share your OTP or PIN with anyone.",
};

const mr: AdviceSet = {
  labels: {
    digital_arrest: "डिजिटल अटक फसवणूक",
    kyc_otp: "केवायसी किंवा ओटीपी फसवणूक",
    relative_emergency: "नातेवाईकाच्या अडचणीची फसवणूक",
    refund_or_lottery: "लॉटरी किंवा रिफंड फसवणूक",
    job_or_investment: "नोकरी किंवा गुंतवणूक फसवणूक",
    courier_customs: "कुरिअर किंवा कस्टम फसवणूक",
    utility_disconnection: "वीज कनेक्शन कापण्याची फसवणूक",
    safe: "सुरक्षित कॉल",
    unsure: "संशयास्पद कॉल",
  },
  high: {
    digital_arrest: "थांबा! ही डिजिटल अटक फसवणूक आहे. पोलीस व्हिडिओ कॉलवर अटक करत नाहीत. पैसे पाठवू नका. फोन कट करा आणि 1930 ला कॉल करा.",
    kyc_otp: "थांबा! बँक कधीही फोनवर ओटीपी किंवा पिन विचारत नाही. ओटीपी सांगू नका. फोन कट करा आणि 1930 ला कॉल करा.",
    relative_emergency: "थांबा! ही फसवणूक असू शकते. आधी तुमच्या मुलाला स्वतः फोन करून विचारा. पैसे पाठवू नका. फोन कट करा, 1930 ला कॉल करा.",
    refund_or_lottery: "थांबा! लॉटरी किंवा बक्षिसासाठी कोणतीही फी लागत नाही. पैसे किंवा ओटीपी देऊ नका. फोन कट करा आणि 1930 ला कॉल करा.",
    job_or_investment: "थांबा! घरबसल्या सोप्या कमाईचे आमिष म्हणजे फसवणूक. पैसे गुंतवू नका. फोन कट करा आणि 1930 ला कॉल करा.",
    courier_customs: "थांबा! कुरिअर किंवा कस्टमच्या नावाने पैसे मागणे फसवणूक आहे. पैसे पाठवू नका. फोन कट करा आणि 1930 ला कॉल करा.",
    utility_disconnection: "थांबा! वीज कापण्याची धमकी देऊन पैसे मागणे फसवणूक आहे. लिंक उघडू नका, पैसे पाठवू नका. फोन कट करा, 1930 ला कॉल करा.",
    unsure: "थांबा! हा कॉल फसवणुकीसारखा वाटतो. पैसे किंवा ओटीपी देऊ नका. फोन कट करा आणि 1930 ला कॉल करा.",
  },
  medium: "सावध राहा! हे {label} असू शकते. ओटीपी किंवा पैसे देऊ नका. फोन कट करून घरच्यांना विचारा किंवा 1930 ला कॉल करा.",
  mediumUnsure: "खात्री नाही, म्हणून सावध राहा. ओटीपी किंवा पैसे देऊ नका. फोन कट करून घरच्यांना विचारा किंवा 1930 ला कॉल करा.",
  low: "हा कॉल सामान्य वाटतो. तरीही ओटीपी किंवा पिन कोणालाही सांगू नका.",
};

const ta: AdviceSet = {
  labels: {
    digital_arrest: "டிஜிட்டல் கைது மோசடி",
    kyc_otp: "கேஒய்சி அல்லது ஓடிபி மோசடி",
    relative_emergency: "உறவினர் ஆபத்து மோசடி",
    refund_or_lottery: "லாட்டரி அல்லது ரீஃபண்ட் மோசடி",
    job_or_investment: "வேலை அல்லது முதலீடு மோசடி",
    courier_customs: "கூரியர் அல்லது சுங்க மோசடி",
    utility_disconnection: "மின் இணைப்பு துண்டிப்பு மோசடி",
    safe: "பாதுகாப்பான அழைப்பு",
    unsure: "சந்தேகமான அழைப்பு",
  },
  high: {
    digital_arrest: "நிறுத்துங்கள்! இது டிஜிட்டல் கைது மோசடி. போலீஸ் வீடியோ காலில் கைது செய்யாது. பணம் அனுப்ப வேண்டாம். போனை வைத்துவிட்டு 1930-க்கு அழையுங்கள்.",
    kyc_otp: "நிறுத்துங்கள்! வங்கி போனில் ஓடிபி அல்லது பின் கேட்காது. ஓடிபி சொல்ல வேண்டாம். போனை வைத்துவிட்டு 1930-க்கு அழையுங்கள்.",
    relative_emergency: "நிறுத்துங்கள்! இது மோசடியாக இருக்கலாம். முதலில் உங்கள் மகனுக்கு நீங்களே போன் செய்து கேளுங்கள். பணம் அனுப்ப வேண்டாம். 1930-க்கு அழையுங்கள்.",
    refund_or_lottery: "நிறுத்துங்கள்! லாட்டரி அல்லது பரிசுக்கு கட்டணம் கேட்க மாட்டார்கள். பணம் அல்லது ஓடிபி தர வேண்டாம். போனை வைத்துவிட்டு 1930-க்கு அழையுங்கள்.",
    job_or_investment: "நிறுத்துங்கள்! வீட்டிலிருந்தே எளிதான வருமானம் என்பது மோசடி. பணம் போட வேண்டாம். போனை வைத்துவிட்டு 1930-க்கு அழையுங்கள்.",
    courier_customs: "நிறுத்துங்கள்! கூரியர் அல்லது சுங்கத்தின் பெயரில் பணம் கேட்பது மோசடி. பணம் அனுப்ப வேண்டாம். போனை வைத்துவிட்டு 1930-க்கு அழையுங்கள்.",
    utility_disconnection: "நிறுத்துங்கள்! மின் இணைப்பை துண்டிப்பதாக மிரட்டி பணம் கேட்பது மோசடி. லிங்க்கை திறக்க வேண்டாம். போனை வைத்துவிட்டு 1930-க்கு அழையுங்கள்.",
    unsure: "நிறுத்துங்கள்! இது மோசடி போல் தெரிகிறது. பணம் அல்லது ஓடிபி தர வேண்டாம். போனை வைத்துவிட்டு 1930-க்கு அழையுங்கள்.",
  },
  medium: "கவனம்! இது {label} போல் இருக்கலாம். ஓடிபி அல்லது பணம் தர வேண்டாம். போனை வைத்து வீட்டில் கேளுங்கள் அல்லது 1930-க்கு அழையுங்கள்.",
  mediumUnsure: "உறுதியாக தெரியவில்லை, எனவே கவனமாக இருங்கள். ஓடிபி அல்லது பணம் தர வேண்டாம். போனை வைத்து வீட்டில் கேளுங்கள் அல்லது 1930-க்கு அழையுங்கள்.",
  low: "இது சாதாரண அழைப்பு போல் தெரிகிறது. இருந்தாலும் ஓடிபி அல்லது பின்னை யாரிடமும் சொல்லாதீர்கள்.",
};

const bn: AdviceSet = {
  labels: {
    digital_arrest: "ডিজিটাল অ্যারেস্ট প্রতারণা",
    kyc_otp: "কেওয়াইসি বা ওটিপি প্রতারণা",
    relative_emergency: "আত্মীয়ের বিপদের প্রতারণা",
    refund_or_lottery: "লটারি বা রিফান্ড প্রতারণা",
    job_or_investment: "চাকরি বা বিনিয়োগ প্রতারণা",
    courier_customs: "কুরিয়ার বা কাস্টমস প্রতারণা",
    utility_disconnection: "বিদ্যুৎ সংযোগ কাটার প্রতারণা",
    safe: "নিরাপদ কল",
    unsure: "সন্দেহজনক কল",
  },
  high: {
    digital_arrest: "থামুন! এটা ডিজিটাল অ্যারেস্ট প্রতারণা। পুলিশ ভিডিও কলে গ্রেফতার করে না। টাকা পাঠাবেন না। ফোন কেটে 1930-এ কল করুন।",
    kyc_otp: "থামুন! ব্যাংক কখনও ফোনে ওটিপি বা পিন চায় না। ওটিপি বলবেন না। ফোন কেটে 1930-এ কল করুন।",
    relative_emergency: "থামুন! এটা প্রতারণা হতে পারে। আগে আপনার ছেলেকে নিজে ফোন করে জিজ্ঞাসা করুন। টাকা পাঠাবেন না। ফোন কেটে 1930-এ কল করুন।",
    refund_or_lottery: "থামুন! লটারি বা পুরস্কারের জন্য কোনো ফি লাগে না। টাকা বা ওটিপি দেবেন না। ফোন কেটে 1930-এ কল করুন।",
    job_or_investment: "থামুন! ঘরে বসে সহজ আয়ের লোভ দেখানো প্রতারণা। টাকা বিনিয়োগ করবেন না। ফোন কেটে 1930-এ কল করুন।",
    courier_customs: "থামুন! কুরিয়ার বা কাস্টমসের নামে টাকা চাওয়া প্রতারণা। টাকা পাঠাবেন না। ফোন কেটে 1930-এ কল করুন।",
    utility_disconnection: "থামুন! বিদ্যুৎ কাটার ভয় দেখিয়ে টাকা চাওয়া প্রতারণা। লিংকে ক্লিক করবেন না। ফোন কেটে 1930-এ কল করুন।",
    unsure: "থামুন! এই কলটা প্রতারণার মতো লাগছে। টাকা বা ওটিপি দেবেন না। ফোন কেটে 1930-এ কল করুন।",
  },
  medium: "সাবধান! এটা {label} হতে পারে। ওটিপি বা টাকা দেবেন না। ফোন কেটে বাড়ির লোককে জিজ্ঞাসা করুন বা 1930-এ কল করুন।",
  mediumUnsure: "নিশ্চিত নই, তাই সাবধান থাকুন। ওটিপি বা টাকা দেবেন না। ফোন কেটে বাড়ির লোককে জিজ্ঞাসা করুন বা 1930-এ কল করুন।",
  low: "এটা সাধারণ কল মনে হচ্ছে। তবুও ওটিপি বা পিন কাউকে বলবেন না।",
};

export const ADVICE: Record<Language, AdviceSet> = { hi, en, mr, ta, bn };

/** Scam name in the user's language, e.g. "digital arrest scam". */
export function getCategoryLabel(category: ScamCategory, language: Language): string {
  return ADVICE[language].labels[category];
}

/**
 * Spoken advice for a verdict, in the user's chosen language (never the detected one).
 * Always under 25 words and always says what to do next.
 */
export function getAdvice(category: ScamCategory, risk: RiskLevel, language: Language): string {
  const set = ADVICE[language];
  if (risk === "low") return set.low;
  if (risk === "high") {
    return category === "safe" || category === "unsure" ? set.high.unsure : set.high[category];
  }
  if (category === "safe" || category === "unsure") return set.mediumUnsure;
  return set.medium.replace("{label}", set.labels[category]);
}
