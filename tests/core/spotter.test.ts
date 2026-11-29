import { describe, expect, it } from "vitest";
import { detectScam, type ScamCategory } from "@/core";

const cases: Array<[string, string, ScamCategory]> = [
  ["digital arrest, romanised", "CBI officer bol raha hoon, aap digital arrest mein hain, video call par rahiye", "digital_arrest"],
  ["digital arrest, Devanagari", "आप डिजिटल अरेस्ट में हैं, सीबीआई अधिकारी बोल रहा हूं, किसी को मत बताना", "digital_arrest"],
  ["digital arrest, Tamil", "உங்களை டிஜிட்டல் கைது செய்துள்ளோம், சிபிஐ அதிகாரி பேசுகிறேன்", "digital_arrest"],
  ["digital arrest, Bengali", "আপনি ডিজিটাল অ্যারেস্টে আছেন, সিবিআই অফিসার বলছি, কাউকে বলবেন না", "digital_arrest"],
  ["digital arrest, Marathi", "तुम्ही डिजिटल अटक आहात, सीबीआय अधिकारी बोलतोय, कोणाला सांगू नका", "digital_arrest"],
  ["OTP request, romanised", "bank se bol raha hoon, abhi OTP bataiye", "kyc_otp"],
  ["OTP request, Devanagari", "आपका केवाईसी अपडेट करना है, ओटीपी बताइए", "kyc_otp"],
  ["OTP request, Bengali", "আপনার কেওয়াইসি আপডেট করতে হবে, ওটিপি বলুন", "kyc_otp"],
  ["OTP request, Tamil", "உங்கள் கேஒய்சி புதுப்பிக்க வேண்டும், ஓடிபி சொல்லுங்கள்", "kyc_otp"],
  ["relative in custody, romanised", "aapka beta police custody mein hai, jamanat ke liye paise bhejo", "relative_emergency"],
  ["relative accident, Marathi", "तुमचा मुलगा अपघात झाला, रुग्णालयात आहे, पैसे पाठवा", "relative_emergency"],
  ["lottery, romanised", "aapne KBC lottery jeeti hai, prize ke liye processing fee do", "refund_or_lottery"],
  ["lottery, Tamil", "நீங்கள் லாட்டரி பரிசு வென்றீர்கள், செயலாக்கக் கட்டணம் செலுத்துங்கள்", "refund_or_lottery"],
  ["job, romanised", "part time job hai, youtube like karo, daily income milegi", "job_or_investment"],
  ["investment, Bengali", "ক্রিপ্টো ট্রেডিংয়ে বিনিয়োগ করুন, বেশি লাভ নিশ্চিত রিটার্ন", "job_or_investment"],
  ["courier, romanised", "aapka courier parcel customs ne seize kiya, drugs mila hai, fedex se bol raha hoon", "courier_customs"],
  ["courier, Marathi", "तुमचा कुरिअर पार्सल कस्टम्सने जप्त केला, ड्रग्ज सापडले", "courier_customs"],
  ["electricity, romanised", "bijli bill pending hai, connection kat jayega aaj raat", "utility_disconnection"],
  ["electricity, Marathi", "तुमचे वीज बिल थकबाकी आहे, वीज कनेक्शन कापले जाईल", "utility_disconnection"],
];

describe("detectScam: categories across scripts", () => {
  it.each(cases)("%s", (_name, text, category) => {
    const r = detectScam(text);
    expect(r.category).toBe(category);
    expect(["high", "medium"]).toContain(r.risk);
    expect(r.redFlags.length).toBeGreaterThan(0);
  });
});

describe("detectScam: fuzzy matching of misheard words", () => {
  it("still finds 'digital arrest' with a missing letter", () => {
    expect(detectScam("aap digital arest mein hain, cbi officer").category).toBe("digital_arrest");
  });

  it("matches suffixed words such as 'arrested'", () => {
    expect(detectScam("you will be arrested, a warrant is issued, police officer").category).toBe("digital_arrest");
  });

  it("recovers spelled-out letters like 'o t p'", () => {
    expect(detectScam("apna o t p bata do").risk).toBe("high");
  });

  it("does not match 4-letter words by fuzzy distance", () => {
    expect(detectScam("what a lovely sunny day today friend").risk).not.toBe("high");
  });
});

describe("detectScam: rule boosts", () => {
  it("is high for any OTP request", () => {
    expect(detectScam("please share your OTP now").risk).toBe("high");
  });

  it("is high for CVV and PIN requests", () => {
    expect(detectScam("card ka cvv aur pin batao").risk).toBe("high");
  });

  it("is high when money, urgency and secrecy appear together", () => {
    const r = detectScam("abhi paise bhejo, kisi ko mat batana");
    expect(r.risk).toBe("high");
  });

  it("is high for authority plus video call plus money", () => {
    expect(detectScam("police officer video call par paise transfer karo").risk).toBe("high");
  });

  it("is not high for a bare family word with no distress", () => {
    expect(detectScam("beta kal ghar aa jana, mummy ne khana banaya hai").risk).not.toBe("high");
  });
});

describe("detectScam: red flags", () => {
  it("returns phrases as they appear in the transcript", () => {
    const r = detectScam("Main CBI se bol raha hoon, aapka OTP chahiye");
    expect(r.redFlags).toContain("OTP");
    expect(r.redFlags.some((f) => f.toLowerCase() === "cbi")).toBe(true);
  });

  it("limits flags and removes duplicates", () => {
    const r = detectScam("otp otp otp cbi cbi police police arrest arrest warrant jail court");
    expect(r.redFlags.length).toBeLessThanOrEqual(6);
    expect(new Set(r.redFlags.map((f) => f.toLowerCase())).size).toBe(r.redFlags.length);
  });
});

describe("detectScam: unsure is never green", () => {
  it.each([
    "",
    "hello",
    "ok ji",
    "kuch samajh nahi aaya",
    "random words without any meaning here today",
  ])("returns amber, not green, for %j", (text) => {
    const r = detectScam(text);
    expect(r.risk).not.toBe("low");
    expect(r.category).toBe("unsure");
  });

  it("never returns low when the transcript is under 3 words", () => {
    expect(detectScam("doctor appointment").risk).not.toBe("low");
  });

  it("returns low only for a clearly ordinary call", () => {
    const r = detectScam("Reminder: doctor appointment tomorrow at the clinic, please bring your report");
    expect(r.risk).toBe("low");
    expect(r.category).toBe("safe");
    expect(r.redFlags).toEqual([]);
  });

  it("does not let safe words outweigh scam words", () => {
    const r = detectScam("doctor clinic appointment reminder, but first share your OTP");
    expect(r.risk).toBe("high");
  });

  it("never shows a stray one-letter word inside a suspicious phrase", () => {
    const r = detectScam("He said he is from CBI police, I am under digital arrest, stay on video call and transfer money");
    expect(r.risk).toBe("high");
    for (const flag of r.redFlags) expect(flag.split(/\s+/).every((w) => w.length > 1)).toBe(true);
  });
});
