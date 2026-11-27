import { words, type LexiconEntry } from "./types";

/** Bengali script plus romanised Bengali. Prefix matching covers case suffixes (-কে, -র, -ে). */
export const bengaliLexicon: LexiconEntry[] = [
  ...words("digital_arrest", 9, ["ডিজিটাল অ্যারেস্ট", "ডিজিটাল অ্যারেস্ট", "ডিজিটাল গ্রেফতার", "ডিজিটাল গ্রেপ্তার", "digital arrest", "digital grepftar"]),
  ...words("digital_arrest", 5, ["সিবিআই", "ক্রাইম ব্রাঞ্চ", "মানি লন্ডারিং", "মাদক পাচার", "সাইবার ক্রাইম", "সুপ্রিম কোর্ট", "এনসিবি"]),
  ...words("digital_arrest", 4, ["গ্রেফতার", "গ্রেপ্তার", "ওয়ারেন্ট", "অ্যারেস্ট", "জেল", "grepftar", "greftar", "warrant"]),
  ...words("digital_arrest", 3, ["থানা", "আদালত", "ইনস্পেক্টর", "আইনি ব্যবস্থা"]),
  ...words("digital_arrest", 2, ["পুলিশ", "অফিসার", "তদন্ত", "বেআইনি"]),
  ...words("digital_arrest", 1, ["মামলা", "কেস", "আধার"]),
  ...words("digital_arrest", 0, ["সিবিআই", "পুলিশ", "অফিসার", "ইনস্পেক্টর", "ক্রাইম ব্রাঞ্চ", "সাইবার ক্রাইম", "এনসিবি"], "authority"),
  ...words("digital_arrest", 3, ["ভিডিও কল", "ভিডিও কলে", "ক্যামেরা চালু", "video call"], "videocall"),

  ...words("kyc_otp", 6, ["ওটিপি", "ও টি পি", "সিভিভি", "পিন নম্বর", "ইউপিআই পিন", "otp bolun", "otp din", "otp pathan", "otp bolo"], "otp"),
  ...words("kyc_otp", 5, ["কার্ড নম্বর", "কার্ডের তথ্য", "স্ক্রিন শেয়ার", "এনিডেস্ক"]),
  ...words("kyc_otp", 4, ["কেওয়াইসি", "কেওয়াইসি আপডেট", "অ্যাকাউন্ট বন্ধ", "অ্যাকাউন্ট ব্লক", "একাউন্ট বন্ধ", "অ্যাকাউন্ট বন্ধ হয়ে যাবে", "ব্লক হয়ে যাবে", "বন্ধ হয়ে যাবে", "পাসওয়ার্ড", "kyc update", "account bondho", "account block hoye jabe"]),
  ...words("kyc_otp", 3, ["প্যান কার্ড", "ডেবিট কার্ড", "ক্রেডিট কার্ড", "যাচাই", "লিংকে ক্লিক", "আপডেট করুন"]),
  ...words("kyc_otp", 1, ["অ্যাকাউন্ট", "ব্যাংক", "ব্যাঙ্ক", "আধার", "লিংক"]),

  ...words("relative_emergency", 4, ["হেফাজতে", "কাস্টডি", "দুর্ঘটনা", "অপহরণ", "জামিন", "লকআপ", "ছাড়াতে", "durghotona", "custody te", "hefajote", "jamin"]),
  ...words("relative_emergency", 3, ["হাসপাতাল", "জরুরি", "অস্ত্রোপচার", "আইসিইউ", "hospital e", "haspatal"]),
  ...words("relative_emergency", 5, ["আমাকে বাঁচাও", "বাঁচান", "bachao"]),
  ...words("relative_emergency", 2, ["অপারেশন"]),
  ...words("relative_emergency", 0, ["ছেলে", "মেয়ে", "আপনার ছেলে", "আপনার মেয়ে", "ভাই", "বোন", "বাবা", "মা", "স্বামী", "নাতি", "নাতনি", "apnar chhele", "apnar meye", "chhele", "meye", "bhai"], "relative"),
  ...words("relative_emergency", 0, ["হেফাজতে", "কাস্টডি", "দুর্ঘটনা", "অপহরণ", "হাসপাতাল", "জামিন", "লকআপ", "আইসিইউ", "বাঁচাও", "জরুরি", "durghotona", "custody te", "hospital e", "haspatal", "hefajote", "jamin"], "distress"),

  ...words("refund_or_lottery", 6, ["লটারি", "কেবিসি", "লাকি ড্র", "প্রসেসিং ফি", "জ্যাকপট", "lottery jitechen", "lottery peyechen"]),
  ...words("refund_or_lottery", 4, ["পুরস্কার", "পুরষ্কার", "রিফান্ড", "রিওয়ার্ড পয়েন্ট", "আপনি জিতেছেন", "বিজয়ী", "ক্যাশব্যাক", "purushkar", "refund pabe"]),
  ...words("refund_or_lottery", 2, ["অভিনন্দন", "গিফট", "রিওয়ার্ড"]),

  ...words("job_or_investment", 6, ["পার্ট টাইম চাকরি", "পার্ট টাইম জব", "ইউটিউব লাইক", "লাইক করুন", "টাকা দ্বিগুণ", "নিশ্চিত রিটার্ন", "রেজিস্ট্রেশন ফি", "দৈনিক আয়", "টাস্ক সম্পূর্ণ", "টেলিগ্রাম গ্রুপ", "part time job", "taka dwigun"]),
  ...words("job_or_investment", 4, ["ঘরে বসে", "বিনিয়োগ", "ইনভেস্টমেন্ট", "ট্রেডিং", "ক্রিপ্টো", "বিটকয়েন", "মুনাফা", "বেশি লাভ", "biniyog", "munafa"]),
  ...words("job_or_investment", 3, ["টাস্ক"]),
  ...words("job_or_investment", 1, ["চাকরি", "বেতন", "লাভ"]),

  ...words("courier_customs", 5, ["ফেডেক্স", "কাস্টমস", "কাস্টম", "মাদকদ্রব্য", "ড্রাগস", "জাল পাসপোর্ট", "পার্সেল আটক", "parcel atok", "parcel e drugs"]),
  ...words("courier_customs", 4, ["কুরিয়ার", "পার্সেল", "আটক", "পাসপোর্ট", "courier esechhe", "parcel esechhe"]),
  ...words("courier_customs", 2, ["বিমানবন্দর", "প্যাকেজ"]),

  ...words("utility_disconnection", 6, ["বিদ্যুৎ বিল", "বিদ্যুতের বিল", "বিদ্যুৎ সংযোগ", "সংযোগ কেটে", "সংযোগ কেটে দেওয়া হবে", "লাইন কেটে", "কেটে দেওয়া হবে", "কেটে দেবে", "বিল বাকি", "বিল আপডেট", "বিল দেননি", "bidyut bill", "connection kete debe", "line kete debe", "current bill", "bill baki"]),
  ...words("utility_disconnection", 4, ["বিদ্যুৎ", "গ্যাস সংযোগ", "জলের বিল", "মিটার", "সিম বন্ধ", "নম্বর বন্ধ", "ট্রাই", "সিইএসসি", "bidyut", "meter"]),
  ...words("utility_disconnection", 2, ["বাকি", "বকেয়া"]),
  ...words("utility_disconnection", 1, ["বিল", "সংযোগ"]),

  ...words("unsure", 4, ["সেফ অ্যাকাউন্ট", "টাকা পাঠান", "টাকা পাঠাও", "টাকা ট্রান্সফার", "টাকা জমা", "পেমেন্ট করুন", "ডিপোজিট করুন", "taka pathan", "taka pathao", "taka transfer korun", "taka jama din"], "money"),
  ...words("unsure", 3, ["ট্রান্সফার", "রুপি", "লাখ", "কোটি", "পেমেন্ট", "অ্যাকাউন্ট নম্বর", "ইউপিআই", "জিপে", "ফোনপে", "পেটিএম", "ফি", "চার্জ", "পাঠান", "পাঠাও", "lakh", "pathan"], "money"),
  ...words("unsure", 2, ["টাকা", "টাকার", "পয়সা", "taka"], "money"),
  ...words("unsure", 2, ["এখনই", "এক্ষুনি", "তাড়াতাড়ি", "জরুরি", "আজ রাতে", "আজই", "না হলে", "দেরি করবেন না", "এক ঘণ্টার মধ্যে", "ekhuni", "ekhoni", "taratari", "aj rate", "na hole"], "urgency"),
  ...words("unsure", 6, ["কাউকে বলবেন না", "কাউকে বলো না", "কাউকে বলা যাবে না", "কারো সাথে কথা বলবেন না", "বাড়িতে বলবেন না", "ফোন কাটবেন না", "লাইনে থাকুন", "গোপনীয়", "kauke bolben na", "kauke bolo na", "barite bolben na", "phone katben na", "line e thakun"], "secrecy"),
  ...words("unsure", 4, ["গোপন", "সিক্রেট", "gopon"], "secrecy"),
];

export const bengaliSafe: LexiconEntry[] = [
  ...words("safe", 1, ["ডাক্তার", "অ্যাপয়েন্টমেন্ট", "রিমাইন্ডার", "ক্লিনিক", "মুদি", "সবজি", "ডেলিভারি", "গেট", "সোসাইটি", "খাবার", "রাতের খাবার", "দুপুরের খাবার", "চা", "জন্মদিন", "পুজো", "মন্দির", "স্কুল", "ওষুধ", "রিপোর্ট", "বাড়িতে", "চলে এসো", "কাল দেখা হবে", "মা রান্না", "মাছ", "ভাত", "doctor", "appointment"]),
];
