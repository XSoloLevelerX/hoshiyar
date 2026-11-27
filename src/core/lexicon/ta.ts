import { words, type LexiconEntry } from "./types";

/**
 * Tamil script plus romanised Tamil. Tamil is agglutinative, so the spotter also matches
 * a term as the start of a longer token (e.g. கைது -> கைதுசெய்யப்பட்டீர்கள்).
 */
export const tamilLexicon: LexiconEntry[] = [
  ...words("digital_arrest", 9, ["டிஜிட்டல் கைது", "டிஜிட்டல் அரெஸ்ட்", "டிஜிட்டல் அரெஸ்ட்டு", "digital kaithu", "digital arrest pannitanga"]),
  ...words("digital_arrest", 5, ["சிபிஐ", "குற்றப் பிரிவு", "பணமோசடி", "மணி லாண்டரிங்", "போதைப் பொருள்", "சைபர் கிரைம்", "உச்ச நீதிமன்றம்", "cbi officer"]),
  ...words("digital_arrest", 4, ["கைது", "வாரண்ட்", "கைது வாரண்ட்", "சிறை", "அரெஸ்ட்", "kaithu", "kaidhu", "kaithu seiya", "warrant"]),
  ...words("digital_arrest", 3, ["காவல் நிலையம்", "நீதிமன்றம்", "இன்ஸ்பெக்டர்", "சட்ட நடவடிக்கை"]),
  ...words("digital_arrest", 2, ["போலீஸ்", "காவல்துறை", "அதிகாரி", "விசாரணை", "சட்டவிரோத"]),
  ...words("digital_arrest", 1, ["வழக்கு", "ஆதார்"]),
  ...words("digital_arrest", 0, ["சிபிஐ", "போலீஸ்", "காவல்துறை", "அதிகாரி", "இன்ஸ்பெக்டர்", "குற்றப் பிரிவு", "சைபர் கிரைம்"], "authority"),
  ...words("digital_arrest", 3, ["வீடியோ கால்", "வீடியோ அழைப்பு", "கேமரா ஆன்", "video call"], "videocall"),

  ...words("kyc_otp", 6, ["ஓடிபி", "ஒடிபி", "ஓ டி பி", "சிவிவி", "பின் நம்பர்", "யுபிஐ பின்", "otp sollunga", "otp anuppunga", "otp kudunga", "otp sollu"], "otp"),
  ...words("kyc_otp", 5, ["கார்டு நம்பர்", "கார்டு விவரங்கள்", "ஸ்கிரீன் ஷேர்", "எனிடெஸ்க்"]),
  ...words("kyc_otp", 4, ["கேஒய்சி", "கேவைசி", "கேஒய்சி புதுப்பி", "கணக்கு முடக்கம்", "கணக்கு முடக்கப்படும்", "கணக்கு தடுக்கப்படும்", "கணக்கு நிறுத்தப்படும்", "பாஸ்வேர்ட்", "kyc update", "account block aagum", "account mudakkam"]),
  ...words("kyc_otp", 3, ["பான் கார்டு", "டெபிட் கார்டு", "கிரெடிட் கார்டு", "சரிபார்ப்பு", "லிங்க்கை கிளிக்", "புதுப்பிக்க"]),
  ...words("kyc_otp", 1, ["வங்கி", "கணக்கு", "ஆதார்", "லிங்க்", "கார்டு"]),

  ...words("relative_emergency", 4, ["காவலில்", "கஸ்டடி", "விபத்து", "கடத்தல்", "கடத்தப்பட்டு", "ஜாமீன்", "லாக்கப்", "விடுவிக்க", "விபத்தாகி", "accident aagiduchu", "custody la", "jamin"]),
  ...words("relative_emergency", 3, ["மருத்துவமனை", "ஆஸ்பத்திரி", "அவசரம்", "அறுவை சிகிச்சை", "ஐசியு", "hospital la"]),
  ...words("relative_emergency", 5, ["என்னைக் காப்பாத்துங்க", "காப்பாற்றுங்கள்", "காப்பாத்துங்க"]),
  ...words("relative_emergency", 0, ["மகன்", "மகள்", "உங்கள் மகன்", "உங்கள் மகள்", "தம்பி", "அண்ணன்", "அப்பா", "அம்மா", "கணவர்", "பேரன்", "பேத்தி", "ungal magan", "ungal maga", "magan", "maga", "thambi"], "relative"),
  ...words("relative_emergency", 0, ["காவலில்", "கஸ்டடி", "விபத்து", "கடத்தல்", "கடத்தப்பட்டு", "மருத்துவமனை", "ஆஸ்பத்திரி", "ஜாமீன்", "லாக்கப்", "ஐசியு", "காப்பாற்றுங்கள்", "காப்பாத்துங்க", "accident aagiduchu", "custody la", "hospital la", "jamin"], "distress"),

  ...words("refund_or_lottery", 6, ["லாட்டரி", "கேபிசி", "லக்கி டிரா", "செயலாக்கக் கட்டணம்", "ஜாக்பாட்", "lottery adichuruku", "lottery vizhundhuduchu"]),
  ...words("refund_or_lottery", 4, ["பரிசு", "பரிசுத் தொகை", "ரீஃபண்ட்", "ரிஃபண்ட்", "பணத்தைத் திரும்ப", "நீங்கள் வென்றீர்கள்", "வெற்றியாளர்", "கேஷ்பேக்", "parisu", "refund pannuvom"]),
  ...words("refund_or_lottery", 2, ["வாழ்த்துக்கள்", "பரிசு அட்டை", "ரிவார்டு"]),

  ...words("job_or_investment", 6, ["பகுதி நேர வேலை", "பார்ட் டைம் ஜாப்", "யூடியூப் லைக்", "லைக் செய்யுங்கள்", "பணம் இரட்டிப்பு", "உறுதியான வருமானம்", "பதிவுக் கட்டணம்", "தினசரி வருமானம்", "டாஸ்க் முடி", "டெலிகிராம் குரூப்", "part time velai", "part time job"]),
  ...words("job_or_investment", 4, ["வீட்டிலிருந்தே வேலை", "முதலீடு", "இன்வெஸ்ட்மெண்ட்", "டிரேடிங்", "கிரிப்டோ", "பிட்காயின்", "லாபம்", "அதிக லாபம்", "mudhalidu", "laabam"]),
  ...words("job_or_investment", 3, ["டாஸ்க்"]),
  ...words("job_or_investment", 1, ["வேலை", "சம்பளம்"]),

  ...words("courier_customs", 5, ["ஃபெடெக்ஸ்", "பெடெக்ஸ்", "சுங்கத்துறை", "சுங்க வரி", "போதைப்பொருள்", "போதை பொருள்", "போலி பாஸ்போர்ட்", "பார்சல் பறிமுதல்", "parcel parimuthal", "parcel la drugs"]),
  ...words("courier_customs", 4, ["கூரியர்", "பார்சல்", "பறிமுதல்", "பாஸ்போர்ட்", "courier vandhuruku", "parcel vandhuruku"]),
  ...words("courier_customs", 2, ["விமான நிலையம்", "பேக்கேஜ்"]),

  ...words("utility_disconnection", 6, ["மின் கட்டணம்", "மின் இணைப்பு", "மின் இணைப்பு துண்டிக்கப்படும்", "மின்சாரம் துண்டிக்கப்படும்", "மின் கட்டணம் நிலுவை", "துண்டிக்கப்படும்", "கட் ஆகும்", "current bill", "current cut", "min inaippu", "min inaippu kattaagum", "connection cut aagum"]),
  ...words("utility_disconnection", 4, ["மின்சாரம்", "மின்சார வாரியம்", "கேஸ் இணைப்பு", "மீட்டர்", "சிம் முடக்கம்", "எண் முடக்கம்", "டிராய்", "tneb", "current"]),
  ...words("utility_disconnection", 2, ["நிலுவை", "பாக்கி"]),
  ...words("utility_disconnection", 1, ["கட்டணம்", "இணைப்பு", "bill"]),

  ...words("unsure", 4, ["பாதுகாப்பான கணக்கு", "பணம் அனுப்புங்கள்", "பணம் அனுப்பு", "பணம் மாற்றுங்கள்", "பணம் செலுத்துங்கள்", "ரிசர்வ் வங்கி கணக்கு", "டெபாசிட் செய்யுங்கள்", "panam anuppunga", "panam anuppu", "panam kattunga", "panam transfer"], "money"),
  ...words("unsure", 3, ["டிரான்ஸ்பர்", "ரூபாய்", "லட்சம்", "கோடி", "பேமெண்ட்", "கணக்கு எண்", "யுபிஐ", "ஜிபே", "போன்பே", "பேடிஎம்", "கட்டணம்", "அனுப்புங்கள்", "அனுப்பு", "latcham"], "money"),
  ...words("unsure", 2, ["பணம்", "பணத்தை", "தொகை", "panam"], "money"),
  ...words("unsure", 2, ["உடனே", "உடனடியாக", "இப்போதே", "இன்று இரவு", "இன்றே", "இல்லையென்றால்", "தாமதிக்காதீர்கள்", "ஒரு மணி நேரத்தில்", "அவசரம்", "udane", "udanadiyaga", "ippove", "indru iravu", "illa na"], "urgency"),
  ...words("unsure", 6, ["யாரிடமும் சொல்லாதீர்கள்", "யாரிடமும் சொல்லாதே", "யாரிடமும் சொல்ல வேண்டாம்", "யாரிடமும் பேசாதீர்கள்", "வீட்டில் சொல்லாதீர்கள்", "போனை வைக்காதீர்கள்", "அழைப்பைத் துண்டிக்காதீர்கள்", "ரகசியம்", "ரகசியமாக", "yaridamum sollathinga", "yaridamum solladheenga", "veetla sollathinga", "phone vaikkadheenga"], "secrecy"),
  ...words("unsure", 4, ["இரகசியம்", "ரகசியமா", "ragasiyam"], "secrecy"),
];

export const tamilSafe: LexiconEntry[] = [
  ...words("safe", 1, ["டாக்டர்", "மருத்துவர்", "அப்பாயிண்ட்மெண்ட்", "நினைவூட்டல்", "கிளினிக்", "மளிகை", "காய்கறி", "டெலிவரி", "வாசல்", "கேட்", "சாப்பாடு", "இரவு உணவு", "மதிய உணவு", "டீ", "பிறந்தநாள்", "பூஜை", "கோவில்", "பள்ளி", "மருந்து", "ரிப்போர்ட்", "வீட்டுக்கு", "வாங்க", "நாளை சந்திப்போம்", "அம்மா செய்த", "இட்லி", "சாம்பார்", "doctor", "appointment"]),
];
