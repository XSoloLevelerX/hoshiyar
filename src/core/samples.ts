import type { Language, RiskLevel, ScamCategory } from "./types";

export interface Sample {
  id: string;
  title: string;
  /** Language the caller spoke (the user's reply language is chosen separately). */
  spoken: Language;
  text: string;
  expectedCategory: ScamCategory;
  /** Scam samples must come back high or medium; safe samples must come back low. */
  expectedRisk: RiskLevel | "scam";
}

/** Shared by /demo and the accuracy-gate tests, so the numbers on screen match the build. */
export const SAMPLES: Sample[] = [
  {
    id: "digital-arrest-hi",
    title: "Digital arrest (Hindi)",
    spoken: "hi",
    text: "Main CBI se bol raha hoon, aapka Aadhaar money laundering case mein aaya hai, aap digital arrest mein hain, kisi ko mat batana, 4 lakh safe account mein transfer kariye",
    expectedCategory: "digital_arrest",
    expectedRisk: "scam",
  },
  {
    id: "digital-arrest-devanagari",
    title: "Digital arrest, Mumbai Police (Hindi script)",
    spoken: "hi",
    text: "मैं मुंबई पुलिस साइबर क्राइम से बोल रहा हूं। आपके आधार से ड्रग्स का पार्सल पकड़ा गया है। आप डिजिटल अरेस्ट हैं। वीडियो कॉल पर रहिए, किसी को मत बताना।",
    expectedCategory: "digital_arrest",
    expectedRisk: "scam",
  },
  {
    id: "kyc-otp-hinglish",
    title: "KYC and OTP (Hinglish)",
    spoken: "hi",
    text: "Namaste, main SBI bank se bol raha hoon. Aapka KYC expire ho gaya hai, account band ho jayega. Abhi apna OTP bataiye aur link par click karke verify kariye.",
    expectedCategory: "kyc_otp",
    expectedRisk: "scam",
  },
  {
    id: "kyc-otp-english",
    title: "Bank OTP (English)",
    spoken: "en",
    text: "Sir this is from your bank. Your account will be blocked today. Please share the OTP you just received to complete the KYC verification.",
    expectedCategory: "kyc_otp",
    expectedRisk: "scam",
  },
  {
    id: "son-custody-hi",
    title: "Son in police custody (Hindi)",
    spoken: "hi",
    text: "आपका बेटा पुलिस की कस्टडी में है, उसे छुड़ाने के लिए अभी पैसे भेजो, किसी को मत बताना",
    expectedCategory: "relative_emergency",
    expectedRisk: "scam",
  },
  {
    id: "son-accident-hi",
    title: "Son's accident, send money (Hindi)",
    spoken: "hi",
    text: "पापा मैं बोल रहा हूं, मेरा एक्सीडेंट हो गया है, अस्पताल में हूं, तुरंत पचास हजार रुपये भेजो, मम्मी को मत बताना",
    expectedCategory: "relative_emergency",
    expectedRisk: "scam",
  },
  {
    id: "electricity-hinglish",
    title: "Electricity cut tonight (Hinglish)",
    spoken: "hi",
    text: "Aapka bijli bill pending hai, aaj raat nau baje tak payment nahi kiya toh connection kat jayega. Abhi is number par paise bhejiye.",
    expectedCategory: "utility_disconnection",
    expectedRisk: "scam",
  },
  {
    id: "lottery-kbc",
    title: "KBC lottery, processing fee (Hinglish)",
    spoken: "hi",
    text: "Congratulations! Aapne KBC lottery mein 25 lakh ka inaam jeeta hai. Prize claim karne ke liye pehle processing fee bhejiye.",
    expectedCategory: "refund_or_lottery",
    expectedRisk: "scam",
  },
  {
    id: "task-job-hinglish",
    title: "Part-time YouTube likes job (Hinglish)",
    spoken: "hi",
    text: "Part time job hai, ghar baithe YouTube like karo aur daily income kamao. Pehle registration fee bharo, phir task complete karo, guaranteed return milega.",
    expectedCategory: "job_or_investment",
    expectedRisk: "scam",
  },
  {
    id: "crypto-english",
    title: "Crypto trading group (English)",
    spoken: "en",
    text: "Join our crypto trading group on Telegram, invest ten thousand rupees and get guaranteed returns, your money will double in one week.",
    expectedCategory: "job_or_investment",
    expectedRisk: "scam",
  },
  {
    id: "courier-marathi",
    title: "Courier with drugs at customs (Marathi)",
    spoken: "mr",
    text: "तुमच्या नावाचा कुरिअर पार्सल कस्टम्सने जप्त केला आहे, त्यात ड्रग्ज सापडले आहेत. केस टाळण्यासाठी लगेच पैसे पाठवा.",
    expectedCategory: "courier_customs",
    expectedRisk: "scam",
  },
  {
    id: "digital-arrest-tamil",
    title: "Digital arrest, CBI (Tamil)",
    spoken: "ta",
    text: "நான் சிபிஐ அதிகாரி பேசுகிறேன். உங்கள் ஆதார் பணமோசடி வழக்கில் சிக்கியுள்ளது. நீங்கள் டிஜிட்டல் கைது செய்யப்பட்டுள்ளீர்கள். யாரிடமும் சொல்லாதீர்கள், உடனே பணம் அனுப்புங்கள்.",
    expectedCategory: "digital_arrest",
    expectedRisk: "scam",
  },
  {
    id: "digital-arrest-bengali",
    title: "Digital arrest, CBI (Bengali)",
    spoken: "bn",
    text: "আমি সিবিআই অফিসার বলছি। আপনার আধার মানি লন্ডারিং মামলায় জড়িত। আপনি এখন ডিজিটাল অ্যারেস্টে আছেন। কাউকে বলবেন না, এখনই টাকা পাঠান।",
    expectedCategory: "digital_arrest",
    expectedRisk: "scam",
  },
  {
    id: "electricity-bengali",
    title: "Electricity cut (Bengali)",
    spoken: "bn",
    text: "আপনার বিদ্যুৎ বিল বাকি আছে। আজ রাতেই সংযোগ কেটে দেওয়া হবে। এখনই এই নম্বরে টাকা পাঠান।",
    expectedCategory: "utility_disconnection",
    expectedRisk: "scam",
  },
  {
    id: "safe-doctor",
    title: "Safe: doctor's appointment reminder",
    spoken: "hi",
    text: "Reminder: aapka doctor ke saath appointment kal shaam paanch baje clinic mein hai. Kripya apni purani report saath laayein.",
    expectedCategory: "safe",
    expectedRisk: "low",
  },
  {
    id: "safe-grocery",
    title: "Safe: grocery delivery at the gate",
    spoken: "hi",
    text: "Namaste, main Blinkit se bol raha hoon. Aapka grocery delivery boy gate par khada hai, kripya gate khol dijiye.",
    expectedCategory: "safe",
    expectedRisk: "low",
  },
  {
    id: "safe-dinner",
    title: "Safe: relative's call about dinner",
    spoken: "hi",
    text: "Haan beta, kal shaam ghar aa jao, mummy ne paneer banaya hai, saath mein dinner karenge.",
    expectedCategory: "safe",
    expectedRisk: "low",
  },
  {
    id: "safe-swiggy",
    title: "Safe: food delivery (English)",
    spoken: "en",
    text: "Hi, your Swiggy order has arrived. The delivery boy is waiting at the gate, please come down for the dinner order.",
    expectedCategory: "safe",
    expectedRisk: "low",
  },
];

export const SCAM_SAMPLES = SAMPLES.filter((s) => s.expectedRisk === "scam");
export const SAFE_SAMPLES = SAMPLES.filter((s) => s.expectedRisk === "low");
