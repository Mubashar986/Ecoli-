export interface SpeechLanguage {
  code: string;        // IndicConformer / ISO 639 code (e.g. "ur", "hi", "sd", "en")
  bcp47: string;       // Browser Web Speech / TTS locale
  name: string;        // English label
  nativeName: string;  // Native script label
  edgeVoice: string;   // Instant zero-GPU Microsoft Edge Neural voice
  parlerSpeaker: string; // Recommended ai4bharat/indic-parler-tts named speaker
  rtl?: boolean;
  featured?: boolean;
  samplePrompt: string;
}

export const SPEECH_LANGUAGES: SpeechLanguage[] = [
  {
    code: "en",
    bcp47: "en-IN",
    name: "English",
    nativeName: "English",
    edgeVoice: "en-IN-NeerjaNeural",
    parlerSpeaker: "Mary",
    featured: true,
    samplePrompt: "Why does a pendulum's speed not depend on its weight?",
  },
  {
    code: "ur",
    bcp47: "ur-PK",
    name: "Urdu",
    nativeName: "اردو",
    edgeVoice: "ur-PK-UzmaNeural",
    parlerSpeaker: "Divya",
    rtl: true,
    featured: true,
    samplePrompt: "پینڈولم کی لمبائی دوگنی کریں تو وقت پر کیا اثر پڑے گا؟",
  },
  {
    code: "hi",
    bcp47: "hi-IN",
    name: "Hindi",
    nativeName: "हिन्दी",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Divya",
    featured: true,
    samplePrompt: "पानी का अणु मुड़ा हुआ क्यों होता है, सीधा क्यों नहीं?",
  },
  {
    code: "sd",
    bcp47: "sd-IN",
    name: "Sindhi",
    nativeName: "سنڌي",
    edgeVoice: "ur-PK-UzmaNeural",
    parlerSpeaker: "Divya",
    rtl: true,
    featured: true,
    samplePrompt: "نيوٽن جو ٻيو قانون سادي مثال سان سمجھايو",
  },
  {
    code: "pa",
    bcp47: "pa-IN",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Divjot",
    featured: true,
    samplePrompt: "ਗੁਰੂਤਾਕਰਸ਼ਣ ਧਰਤੀ ਦੇ ਦੁਆਲੇ ਉਪਗ੍ਰਹਿ ਨੂੰ ਕਿਵੇਂ ਰੱਖਦਾ ਹੈ?",
  },
  {
    code: "bn",
    bcp47: "bn-IN",
    name: "Bengali",
    nativeName: "বাংলা",
    edgeVoice: "bn-IN-TanishaaNeural",
    parlerSpeaker: "Aditi",
    featured: true,
    samplePrompt: "ডিএনএ থেকে প্রোটিন কীভাবে তৈরি হয়?",
  },
  {
    code: "ta",
    bcp47: "ta-IN",
    name: "Tamil",
    nativeName: "தமிழ்",
    edgeVoice: "ta-IN-PallaviNeural",
    parlerSpeaker: "Jaya",
    featured: true,
    samplePrompt: "ஓம் விதி மின்சுற்றில் எப்படி வேலை செய்கிறது?",
  },
  {
    code: "te",
    bcp47: "te-IN",
    name: "Telugu",
    nativeName: "తెలుగు",
    edgeVoice: "te-IN-ShrutiNeural",
    parlerSpeaker: "Lalitha",
    featured: true,
    samplePrompt: "కాంతి ఎందుకు వంగుతుంది?",
  },
  {
    code: "gu",
    bcp47: "gu-IN",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    edgeVoice: "gu-IN-DhwaniNeural",
    parlerSpeaker: "Neha",
    samplePrompt: "ન્યુટનનો બીજો નિયમ સમજાવો",
  },
  {
    code: "mr",
    bcp47: "mr-IN",
    name: "Marathi",
    nativeName: "मराठी",
    edgeVoice: "mr-IN-AarohiNeural",
    parlerSpeaker: "Sunita",
    samplePrompt: "प्रकाशसंश्लेषण कसे घडते?",
  },
  {
    code: "kn",
    bcp47: "kn-IN",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    edgeVoice: "kn-IN-SapnaNeural",
    parlerSpeaker: "Anu",
    samplePrompt: "ಗುರುತ್ವಾಕರ್ಷಣೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?",
  },
  {
    code: "ml",
    bcp47: "ml-IN",
    name: "Malayalam",
    nativeName: "മലയാളം",
    edgeVoice: "ml-IN-SobhanaNeural",
    parlerSpeaker: "Anjali",
    samplePrompt: "ഓം നിയമം ലളിതമായി വിശദീകരിക്കൂ",
  },
  {
    code: "as",
    bcp47: "as-IN",
    name: "Assamese",
    nativeName: "অসমীয়া",
    edgeVoice: "bn-IN-TanishaaNeural",
    parlerSpeaker: "Sita",
    samplePrompt: "নিউটনৰ দ্বিতীয় সূত্ৰটো বুজাই দিয়ক",
  },
  {
    code: "or",
    bcp47: "or-IN",
    name: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Debjani",
    samplePrompt: "ଆଲୋକ ସଂଶ୍ଳେଷଣ କିପରି ହୁଏ?",
  },
  {
    code: "ne",
    bcp47: "ne-NP",
    name: "Nepali",
    nativeName: "नेपाली",
    edgeVoice: "ne-NP-HemkalaNeural",
    parlerSpeaker: "Amrita",
    samplePrompt: "गुरुत्वाकर्षण बल कसरी काम गर्छ?",
  },
  {
    code: "ks",
    bcp47: "ks-IN",
    name: "Kashmiri",
    nativeName: "کٲشُر",
    edgeVoice: "ur-PK-UzmaNeural",
    parlerSpeaker: "Divya",
    rtl: true,
    samplePrompt: "Explain Ohm's law simply",
  },
  {
    code: "sa",
    bcp47: "sa-IN",
    name: "Sanskrit",
    nativeName: "संस्कृतम्",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Aryan",
    samplePrompt: "गुरुत्वाकर्षणम् किम् अस्ति?",
  },
  {
    code: "mai",
    bcp47: "hi-IN",
    name: "Maithili",
    nativeName: "मैथिली",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Divya",
    samplePrompt: "Explain photosynthesis simply",
  },
  {
    code: "kok",
    bcp47: "mr-IN",
    name: "Konkani",
    nativeName: "कोंकणी",
    edgeVoice: "mr-IN-AarohiNeural",
    parlerSpeaker: "Sunita",
    samplePrompt: "Explain Newton's laws",
  },
  {
    code: "doi",
    bcp47: "hi-IN",
    name: "Dogri",
    nativeName: "डोगरी",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Karan",
    samplePrompt: "Explain gravity simply",
  },
  {
    code: "brx",
    bcp47: "hi-IN",
    name: "Bodo",
    nativeName: "बड़ो",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Maya",
    samplePrompt: "Explain electricity simply",
  },
  {
    code: "mni",
    bcp47: "bn-IN",
    name: "Manipuri",
    nativeName: "মৈতৈলোন্",
    edgeVoice: "bn-IN-TanishaaNeural",
    parlerSpeaker: "Laishram",
    samplePrompt: "Explain DNA transcription",
  },
  {
    code: "sat",
    bcp47: "hi-IN",
    name: "Santali",
    nativeName: "ᱥᱟᱱᱛᱟᱲᱤ",
    edgeVoice: "hi-IN-SwaraNeural",
    parlerSpeaker: "Divya",
    samplePrompt: "Explain atoms and molecules",
  },
];

export function getSpeechLanguage(code: string | undefined): SpeechLanguage {
  if (!code) return SPEECH_LANGUAGES[0];
  return (
    SPEECH_LANGUAGES.find((l) => l.code === code.toLowerCase()) ||
    SPEECH_LANGUAGES[0]
  );
}

/**
 * Automatically detects the likely language code from Unicode script so TTS
 * speaks in the right neural voice with zero manual language selection.
 */
export function detectLanguageFromText(text: string): string {
  const s = String(text || "");
  if (!s.trim()) return "en";
  // Sindhi-specific Arabic-script letters (ٻ ڀ ٽ ٺ ڦ ڃ ڄ ڇ ڌ ڊ ڍ ڙ ڳ گ ڱ ڻ)
  if (/[\u067B\u0680\u067D\u067A\u06A6\u0683\u0684\u0687\u068C\u068A\u068D\u0699\u06B3\u06B1\u06BB]/.test(s)) {
    return "sd";
  }
  // Urdu / Arabic script
  if (/[\u0600-\u06FF]/.test(s)) return "ur";
  // Devanagari (Hindi / Marathi / Nepali / Sanskrit)
  if (/[\u0900-\u097F]/.test(s)) return "hi";
  // Bengali / Assamese
  if (/[\u0980-\u09FF]/.test(s)) return "bn";
  // Gurmukhi (Punjabi)
  if (/[\u0A00-\u0A7F]/.test(s)) return "pa";
  // Gujarati
  if (/[\u0A80-\u0AFF]/.test(s)) return "gu";
  // Odia
  if (/[\u0B00-\u0B7F]/.test(s)) return "or";
  // Tamil
  if (/[\u0B80-\u0BFF]/.test(s)) return "ta";
  // Telugu
  if (/[\u0C00-\u0C7F]/.test(s)) return "te";
  // Kannada
  if (/[\u0C80-\u0CFF]/.test(s)) return "kn";
  // Malayalam
  if (/[\u0D00-\u0D7F]/.test(s)) return "ml";
  return "en";
}
