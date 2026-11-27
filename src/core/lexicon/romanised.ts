import { words, type LexiconEntry } from "./types";

/** Romanised Hindi / Hinglish and English: how most callers' words are typed or transcribed. */
export const romanisedLexicon: LexiconEntry[] = [
  // ---- digital arrest ----
  ...words("digital_arrest", 9, ["digital arrest", "digital giraftari", "digital girftari", "virtual arrest", "online arrest"]),
  ...words("digital_arrest", 5, [
    "cbi", "crime branch", "money laundering", "narcotics", "ncb", "enforcement directorate",
    "cyber crime", "cyber cell", "supreme court", "arrest warrant", "non bailable", "ed officer",
    "cbi officer", "police officer", "customs officer", "trai officer", "aapko arrest", "aap arrest",
    "arrest ho", "money laundring",
  ]),
  ...words("digital_arrest", 4, ["warrant", "giraftar", "girftar", "giraftari", "jail", "mumbai police", "delhi police", "cyber police", "sim card misuse", "aadhaar misuse", "aadhaar linked"]),
  ...words("digital_arrest", 3, ["arrest", "arrested", "police station", "inspector", "court", "fir darj", "legal action", "case darj", "naam aaya"]),
  ...words("digital_arrest", 2, ["police", "officer", "investigation", "jaanch", "illegal"]),
  ...words("digital_arrest", 1, ["case", "crime", "aadhaar"]),
  ...words("digital_arrest", 0, ["cbi", "police", "mumbai police", "delhi police", "crime branch", "inspector", "officer", "ed officer", "customs officer", "narcotics", "ncb", "cyber crime", "cyber cell", "enforcement directorate"], "authority"),
  ...words("digital_arrest", 3, ["video call", "whatsapp video", "skype", "video par", "camera on", "camera chalu"], "videocall"),

  // ---- KYC / OTP / bank ----
  ...words("kyc_otp", 6, ["otp", "cvv", "upi pin", "atm pin", "card pin", "otp batao", "otp bhejo", "otp share", "otp dijiye", "otp dena"], "otp"),
  ...words("kyc_otp", 5, ["anydesk", "teamviewer", "quicksupport", "screen share", "remote access", "card number", "card details", "expiry date"]),
  ...words("kyc_otp", 4, [
    "kyc", "kyc update", "kyc expire", "kyc expired", "kyc pending", "account band", "account block",
    "account blocked", "account suspend", "account suspended", "khata band", "account freeze", "block ho jayega",
    "band ho jayega", "band ho jaega", "password", "net banking", "internet banking", "download apk", "apk file",
  ]),
  ...words("kyc_otp", 3, ["pan card", "debit card", "credit card", "atm card", "verification", "link par click", "click the link", "link pe click", "update karo", "sms link"]),
  ...words("kyc_otp", 2, ["verify", "sbi", "hdfc", "icici"]),
  ...words("kyc_otp", 1, ["account", "khata", "card", "bank account", "bank", "banking", "pan", "aadhaar", "link", "click"]),

  // ---- relative in trouble ----
  ...words("relative_emergency", 4, ["custody", "accident", "kidnap", "kidnapped", "apharan", "chhudane", "chudane", "chhudana", "bail", "jamanat", "police custody", "lockup", "rape case", "drugs case"]),
  ...words("relative_emergency", 3, ["hospital", "aspatal", "emergency", "surgery", "icu", "gambhir"]),
  ...words("relative_emergency", 5, ["mujhe bachao", "papa mujhe bachao", "bachao"]),
  ...words("relative_emergency", 2, ["operation", "serious", "blood", "help me"]),
  ...words("relative_emergency", 0, ["beta", "bete", "beti", "son", "daughter", "bhai", "behen", "papa", "mummy", "mama", "pati", "husband", "wife", "nephew", "grandson", "pota", "naati", "mera beta", "aapka beta", "tumhara beta", "your son", "your daughter", "your brother"], "relative"),
  ...words("relative_emergency", 0, ["custody", "accident", "kidnap", "kidnapped", "apharan", "hospital", "aspatal", "bail", "lockup", "icu", "emergency", "bachao", "operation", "police custody"], "distress"),

  // ---- refund / lottery ----
  ...words("refund_or_lottery", 6, ["lottery", "kbc", "kaun banega crorepati", "lucky draw", "prize money", "whatsapp lottery", "processing fee", "lakhon ki lottery", "jackpot"]),
  ...words("refund_or_lottery", 4, ["inaam", "prize", "refund", "reward points", "aap jeet gaye", "aapne jeeta", "winner", "jeet gaye", "cashback", "claim your", "claim karo"]),
  ...words("refund_or_lottery", 2, ["congratulations", "badhai ho", "badhai", "gift card", "reward", "claim"]),
  ...words("refund_or_lottery", 1, ["gift", "tax", "gst", "voucher", "coupon", "free"]),

  // ---- job / investment ----
  ...words("job_or_investment", 6, ["part time job", "parttime job", "youtube like", "youtube likes", "like karo", "like karna", "double paise", "guaranteed return", "guaranteed returns", "registration fee", "joining fee", "daily income", "task complete", "task pura", "prepaid task", "telegram group"]),
  ...words("job_or_investment", 4, ["work from home", "invest", "investment", "trading", "crypto", "bitcoin", "stock tips", "forex", "high profit", "munafa", "share market tips", "data entry job"]),
  ...words("job_or_investment", 3, ["task"]),
  ...words("job_or_investment", 2, ["profit", "returns", "commission"]),
  ...words("job_or_investment", 1, ["ipo", "demat", "naukri", "job", "salary", "recharge", "withdraw", "wallet", "per day"]),

  // ---- courier / customs ----
  ...words("courier_customs", 5, ["fedex", "dhl", "customs", "customs duty", "drugs", "illegal items", "fake passport", "fake passports", "parcel seized", "parcel jabt", "blue dart", "bluedart"]),
  ...words("courier_customs", 4, ["courier", "parcel", "jabt", "seized", "clearance", "passport", "consignment"]),
  ...words("courier_customs", 2, ["airport", "package"]),
  ...words("courier_customs", 1, ["delivery", "tracking", "india post"]),

  // ---- electricity / utility ----
  ...words("utility_disconnection", 6, ["bijli bill", "electricity bill", "connection kat", "connection kaat", "connection kat jayega", "connection kaat denge", "light kat jayegi", "bijli kat", "bijli kaat", "kat jayega", "kat jayegi", "disconnected", "disconnect", "disconnection", "bill pending", "bill update", "bill nahi bhara", "bill unpaid", "electricity board", "power cut"]),
  ...words("utility_disconnection", 4, ["bijli", "electricity", "gas connection", "water bill", "bses", "tata power", "adani electricity", "mseb", "msedcl", "meter", "sim band", "sim block", "mobile number band", "number band ho", "trai", "dth", "gas bill", "light bill"]),
  ...words("utility_disconnection", 2, ["pending", "unpaid", "last date"]),
  ...words("utility_disconnection", 1, ["bill", "connection"]),

  // ---- generic signals ----
  ...words("unsure", 4, ["safe account", "rbi account", "paise bhejo", "paisa bhejo", "paise transfer", "paise bhej do", "send money", "money transfer", "amount transfer", "paise jama", "rupay bhejo", "rupaye bhejo", "pay now", "payment karo", "payment kijiye", "deposit karo", "amount bhejo", "paise pay", "send me money", "paise do"], "money"),
  ...words("unsure", 3, ["transfer", "transfer kariye", "transfer karo", "rupees", "rupaye", "rupay", "lakh", "crore", "payment", "account number", "upi", "gpay", "google pay", "phonepe", "paytm", "deposit", "charges", "fee", "fees", "bhejo", "bhej do", "pay"], "money"),
  ...words("unsure", 2, ["paise", "paisa", "amount"], "money"),

  ...words("unsure", 2, ["turant", "abhi", "abhi ke abhi", "jaldi", "immediately", "urgent", "urgently", "right now", "aaj hi", "tonight", "aaj raat", "last chance", "deadline", "fatafat", "der mat karo", "warna", "otherwise", "ek ghante", "within an hour", "30 minute", "foran", "ASAP", "now itself", "abhi ke abhi"], "urgency"),

  ...words("unsure", 6, [
    "kisi ko mat batana", "kisi ko mat bata", "kisi ko nahi batana", "kisi ko nahin batana", "kisi se baat mat", "kisi se mat kehna",
    "dont tell anyone", "do not tell anyone", "do not tell", "dont tell", "dont share with anyone", "ghar walon ko mat", "family ko mat",
    "phone mat kaato", "call mat kaato", "line pe bane rahiye", "stay on the line", "gopniya", "keep it secret", "secret rakhna", "kisi ko batana nahi", "kisi ko bataya toh",
  ], "secrecy"),
  ...words("unsure", 4, ["secret", "confidential", "classified", "kisi ko nahi"], "secrecy"),
];
