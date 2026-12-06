import React, { useState, useEffect, useRef } from 'react';
import {
  Home, Bot, Mic, MicOff, BookOpen, BarChart3, Sun, Moon,
  Sparkles, Download, Upload, CheckCircle2, Flame,
  ShieldCheck, Send, Volume2, RotateCcw, MessageSquare, AudioWaveform,
  Award, GraduationCap, Layers, Headphones, ArrowRight, XCircle, RefreshCw
} from 'lucide-react';

interface UserProfile {
  name: string;
  level: string;
  goal: string;
  dailyMinutes: number;
}

interface PronunciationFeedback {
  score: number;
  strictnessLabel: string;
  summary: string;
  flaggedWords: { word: string; tip: string }[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  english: string;
  turkish: string;
  correction?: string;
  tip?: string;
  pronunciation?: PronunciationFeedback;
}

interface ExamQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

const LEVELS_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const LEVEL_EXAMS: Record<string, { title: string; nextLevel: string; summary: string; questions: ExamQuestion[] }> = {
  A1: {
    title: 'A1 → A2 Geçiş Ara Sınavı',
    nextLevel: 'A2',
    summary: 'Temel tanışma, "to be" fiili, geniş zaman (Simple Present) ve günlük temel kelimeler.',
    questions: [
      { q: 'She ___ a doctor at the city hospital.', options: ['am', 'is', 'are', 'be'], answer: 1, explanation: 'He/She/It özneleriyle "is" kullanılır.' },
      { q: 'Where ___ you live?', options: ['does', 'is', 'do', 'are'], answer: 2, explanation: '"You" öznesi ile geniş zamanda soru sorarken "do" kullanılır.' },
      { q: 'They ___ to school every morning.', options: ['go', 'goes', 'going', 'is go'], answer: 0, explanation: 'Çoğul öznelerde (They) fiil yalın halde kullanılır.' },
      { q: 'What is the opposite of "expensive"?', options: ['Big', 'Cheap', 'Fast', 'Heavy'], answer: 1, explanation: '"Expensive" (pahalı) kelimesinin zıttı "Cheap" (ucuz) kelimesidir.' },
      { q: 'I usually have breakfast ___ 8 o’clock.', options: ['in', 'on', 'at', 'to'], answer: 2, explanation: 'Tam saatlerden önce "at" edatı kullanılır.' },
    ],
  },
  A2: {
    title: 'A2 → B1 Geçiş Ara Sınavı',
    nextLevel: 'B1',
    summary: 'Geçmiş zaman (Simple Past), karşılaştırmalar (Comparatives) ve gelecek planları.',
    questions: [
      { q: 'We ___ a great movie yesterday evening.', options: ['watch', 'watched', 'watching', 'watches'], answer: 1, explanation: '"Yesterday" geçmiş zaman belirtir; düzenli fiile "-ed" eklenir.' },
      { q: 'Istanbul is ___ than Ankara.', options: ['crowded', 'more crowded', 'most crowded', 'crowder'], answer: 1, explanation: 'Uzun sıfatlarda karşılaştırma yaparken başına "more" gelir.' },
      { q: 'She didn’t ___ to the party last night.', options: ['went', 'going', 'go', 'goes'], answer: 2, explanation: '"Didn’t" yardımcı fiilinden sonra ana fiil yalın (1. hal) kullanılır.' },
      { q: 'How ___ water do you drink a day?', options: ['many', 'much', 'few', 'any'], answer: 1, explanation: '"Water" sayılamayan bir isim olduğu için "How much" kullanılır.' },
      { q: 'Look at those dark clouds! It ___ rain.', options: ['is going to', 'will be', 'was', 'has'], answer: 0, explanation: 'Görünen bir kanıta dayalı yakın gelecek tahminlerinde "be going to" kullanılır.' },
    ],
  },
  B1: {
    title: 'B1 → B2 Geçiş Ara Sınavı',
    nextLevel: 'B2',
    summary: 'Present Perfect, koşul cümleleri (Conditionals) ve edilgen çatı temelleri.',
    questions: [
      { q: 'I ___ in this company since 2022.', options: ['work', 'worked', 'have worked', 'am working'], answer: 2, explanation: '"Since" ile geçmişte başlayıp hala devam eden eylemlerde Present Perfect kullanılır.' },
      { q: 'If it rains tomorrow, we ___ at home.', options: ['stay', 'will stay', 'stayed', 'would stay'], answer: 1, explanation: 'Type 1 (gerçekleşebilir koşul) cümlelerinde ana cümle "will + V1" olur.' },
      { q: 'This book ___ by a famous Turkish author.', options: ['wrote', 'was written', 'is writing', 'has wrote'], answer: 1, explanation: 'Kitap kendi kendini yazamayacağı için edilgen yapı (was written) gerekir.' },
      { q: 'You ___ wear a seatbelt while driving; it is the law.', options: ['might', 'must', 'could', 'would'], answer: 1, explanation: 'Yasal zorunluluklarda "must" kullanılır.' },
      { q: 'The man ___ lives next door is an engineer.', options: ['which', 'where', 'who', 'whose'], answer: 2, explanation: 'İnsanları tanımlayan ilgi zamiri "who"dur.' },
    ],
  },
  B2: {
    title: 'B2 → C1 Geçiş Ara Sınavı',
    nextLevel: 'C1',
    summary: 'İleri zaman kipleri, hayali koşullar (Type 2-3), deyimsel fiiller (Phrasal Verbs).',
    questions: [
      { q: 'If I ___ harder last year, I would have passed the exam.', options: ['studied', 'had studied', 'study', 'would study'], answer: 1, explanation: 'Geçmişteki pişmanlıkları anlatan Type 3 koşul cümlesinde "If + had + V3" kullanılır.' },
      { q: 'The meeting was ___ until next Monday due to the storm.', options: ['put off', 'taken off', 'looked after', 'given up'], answer: 0, explanation: '"Put off" ertelemek anlamına gelen deyimsel fiildir.' },
      { q: 'By this time next year, she ___ her university degree.', options: ['will complete', 'will have completed', 'completes', 'completed'], answer: 1, explanation: '"By this time next year" gelecekte tamamlanmış olacak eylemi (Future Perfect) gösterir.' },
      { q: 'Despite ___ tired, he continued working on the project.', options: ['he was', 'of being', 'being', 'to be'], answer: 2, explanation: '"Despite" edatından sonra doğrudan isim veya fiil-ing (gerund) gelir.' },
      { q: 'I wish I ___ speak three languages fluently.', options: ['can', 'could', 'will', 'am able'], answer: 1, explanation: 'Şimdiki zamana dair gerçekleşmesi zor dileklerde "wish + past form (could)" kullanılır.' },
    ],
  },
  C1: {
    title: 'C1 → C2 Geçiş Ara Sınavı',
    nextLevel: 'C2',
    summary: 'Devrik yapılar (Inversion), akademik kelime bilgisi ve ince anlam nüansları.',
    questions: [
      { q: 'Not only ___ the presentation, but he also answered every question.', options: ['he delivered', 'did he deliver', 'delivered he', 'he did deliver'], answer: 1, explanation: '"Not only" cümle başında kullanıldığında soru düzeninde devrik yapı (did he deliver) gerekir.' },
      { q: 'Her explanation was so ___ that nobody had any further doubts.', options: ['ambiguous', 'lucid', 'tedious', 'erratic'], answer: 1, explanation: '"Lucid" son derece açık, anlaşılır ve berrak anlamına gelir.' },
      { q: 'Had I known about the traffic, I ___ an earlier train.', options: ['would take', 'will have taken', 'would have taken', 'took'], answer: 2, explanation: '"Had I known" (If I had known) devrik Type 3 yapısıdır; devamı "would have + V3" olur.' },
      { q: 'The new policy is likely to ___ significant debate among economists.', options: ['spark', 'mitigate', 'subside', 'recede'], answer: 0, explanation: '"Spark debate" tartışma başlatmak/tetiklemek anlamında kullanılan akademik kalıptır.' },
      { q: 'Scarcely had she arrived ___ the phone started ringing.', options: ['than', 'when', 'after', 'while'], answer: 1, explanation: '"Scarcely / Hardly ... when" kalıbı "tam ... olmuştu ki" anlamı verir.' },
    ],
  },
  C2: {
    title: 'C2 Ustalık (Mastery) Bitirme Sınavı',
    nextLevel: 'C2 Master',
    summary: 'Ana dil düzeyinde deyimler, ileri sözdizimi ve edebi/akademik hakimiyet.',
    questions: [
      { q: 'The CEO’s remarks were a thinly ___ criticism of the government’s tax plan.', options: ['veiled', 'shrouded', 'cloaked', 'masked'], answer: 0, explanation: '"Thinly veiled criticism" üstü kapalı ama kolayca anlaşılan eleştiri anlamındaki kalıptır.' },
      { q: 'Be that as it ___, we cannot afford to overlook these financial risks.', options: ['is', 'may', 'might', 'were'], answer: 1, explanation: '"Be that as it may" (Öyle olsa bile / Her ne kadar öyleyse de) kalıplaşmış bir C2 bağlacıdır.' },
      { q: 'His argument, though seemingly plausible, rests on a ___ premise.', options: ['fallacious', 'sagacious', 'tenacious', 'auspicious'], answer: 0, explanation: '"Fallacious" yanıltıcı, mantık hatasına dayanan demektir.' },
      { q: 'Little ___ that their discovery would revolutionize modern medicine.', options: ['they knew', 'did they know', 'knew they', 'had they known'], answer: 1, explanation: 'Olumsuz zarf "Little" cümle başında devrik yapı (did they know) gerektirir.' },
      { q: 'The negotiations reached an ___ after neither side agreed to compromise.', options: ['impasse', 'epiphany', 'ebullience', 'accolade'], answer: 0, explanation: '"Impasse" çıkmaz, çözümsüzlük noktası anlamına gelir.' },
    ],
  },
};

const FLASHCARDS = [
  { word: 'Accomplish', phonetic: '/əˈkɑːmplɪʃ/', meaning: 'Başarmak, tamamlamak', example: 'You can accomplish anything with daily practice.', level: 'B1' },
  { word: 'Thoughtful', phonetic: '/ˈθɔːtfl/', meaning: 'Düşünceli, ince fikirli', example: 'Thank you for your thoughtful advice.', level: 'A2' },
  { word: 'Reliable', phonetic: '/rɪˈlaɪəbl/', meaning: 'Güvenilir, sağlam', example: 'LINGORA is a reliable offline study companion.', level: 'B1' },
  { word: 'Schedule', phonetic: '/ˈskedʒuːl/', meaning: 'Program, takvim', example: 'Let’s check our schedule for tomorrow morning.', level: 'A2' },
  { word: 'Fluency', phonetic: '/ˈfluːənsi/', meaning: 'Akıcılık (dil konuşmada)', example: 'Speaking every day builds natural fluency.', level: 'B2' },
  { word: 'Thorough', phonetic: '/ˈθɜːroʊ/', meaning: 'Kapsamlı, titiz, eksiksiz', example: 'She did a thorough review before the exam.', level: 'B2' },
];

const DICTATION_SENTENCES = [
  { en: 'Where is the nearest train station?', tr: 'En yakın tren istasyonu nerede?' },
  { en: 'I would like a cup of coffee please.', tr: 'Bir fincan kahve rica ediyorum lütfen.' },
  { en: 'Practice makes progress every single day.', tr: 'Pratik her geçen gün ilerleme sağlar.' },
  { en: 'Could you speak a little more slowly?', tr: 'Biraz daha yavaş konuşabilir misiniz?' },
];

const VOICE_ACCENTS = [
  { id: 'us', label: 'Amerikan Aksanı (Doğal)' },
  { id: 'uk', label: 'İngiliz Aksanı (Doğal)' },
];

const STRICTNESS_LEVELS = [
  { id: 'easy', label: 'Telaffuz: Kolay' },
  { id: 'medium', label: 'Telaffuz: Orta' },
  { id: 'strict', label: 'Telaffuz: Sert (Ana Dil)' },
];

const SCENARIOS = [
  { id: 'free', levelTag: 'Tüm Seviyeler', title: 'Serbest Sohbet', starterEn: 'Hello! How are you doing today? What would you like to talk about?', starterTr: 'Merhaba! Bugün nasılsın? Ne hakkında konuşmak istersin?' },
  { id: 'intro', levelTag: 'A1', title: 'Kendini Tanıtma', starterEn: 'Hi there! My name is LINGOBOT. What is your name and where are you from?', starterTr: 'Selam! Benim adım LINGOBOT. Senin adın ne ve nerelisin?' },
  { id: 'cafe', levelTag: 'A1-A2', title: 'Kafede Sipariş', starterEn: 'Welcome to Lingora Coffee! What can I get for you today?', starterTr: 'Lingora Kahve’ye hoş geldiniz! Bugün sizin için ne hazırlayabilirim?' },
  { id: 'travel', levelTag: 'A2-B1', title: 'Havaalanı & Seyahat', starterEn: 'Good morning! May I see your passport and boarding pass, please?', starterTr: 'Günaydın! Pasaportunuzu ve biniş kartınızı görebilir miyim lütfen?' },
  { id: 'hotel', levelTag: 'A2-B1', title: 'Otel Rezervasyonu', starterEn: 'Good evening and welcome to Grand Lingora Hotel! Do you have a reservation?', starterTr: 'İyi akşamlar ve Grand Lingora Otel’e hoş geldiniz! Rezervasyonunuz var mı?' },
  { id: 'doctor', levelTag: 'B1', title: 'Doktorda Muayene', starterEn: 'Hello, please have a seat. What seems to be the problem today?', starterTr: 'Merhaba, lütfen oturun. Bugün şikayetiniz nedir?' },
  { id: 'interview', levelTag: 'B1-B2', title: 'İş Mülakatı', starterEn: 'Thank you for coming in today. Could you tell me a bit about your background and strengths?', starterTr: 'Bugün geldiğiniz için teşekkürler. Geçmişinizden ve güçlü yönlerinizden biraz bahseder misiniz?' },
  { id: 'debate', levelTag: 'C1-C2', title: 'Teknoloji & Gelecek Tartışması', starterEn: 'How do you think artificial intelligence will reshape education and human creativity over the next decade?', starterTr: 'Önümüzdeki on yılda yapay zekanın eğitimi ve insan yaratıcılığını nasıl yeniden şekillendireceğini düşünüyorsunuz?' },
];

const PHONETIC_RULES: { pattern: RegExp; tip: string; level: 'easy' | 'medium' | 'strict' }[] = [
  { level: 'easy', pattern: /^th|th$/i, tip: '"th" sesini "t" veya "s" gibi değil, dil ucunu ön dişlerinin arasına hafifçe değdirerek çıkar.' },
  { level: 'easy', pattern: /^w/i, tip: '"w" harfini dudaklarını "u" yapacak gibi yuvarlayarak söyle ("v" gibi dişini dudağına değdirme).' },
  { level: 'medium', pattern: /ough|augh/i, tip: 'Bu kelimedeki sessiz harfler okunmaz; sesli harfi uzatarak söyle.' },
  { level: 'medium', pattern: /tion$/i, tip: 'Sonundaki "-tion" eki "tiyon" değil, kısa ve net "-şın" olarak okunur.' },
  { level: 'strict', pattern: /^r|r$/i, tip: 'İngilizce "r" sesinde dil ucunu damağa değdirme, hafifçe geriye kıvır.' },
  { level: 'strict', pattern: /ed$/i, tip: 'Kelime sonundaki "-ed" takısını yutmadan (t/d/id sesiyle) net bitir.' },
  { level: 'strict', pattern: /^v/i, tip: '"v" sesinde üst dişlerini alt dudağına hafifçe değdirerek titreşim ver.' },
];

export function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState('home');

  const [nameInput, setNameInput] = useState('');
  const [levelInput, setLevelInput] = useState('A1');
  const [goalInput, setGoalInput] = useState('Günlük Konuşma');

  const [selectedAccent, setSelectedAccent] = useState<string>('us');
  const [strictness, setStrictness] = useState<'easy' | 'medium' | 'strict'>('medium');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [micStatus, setMicStatus] = useState<string>('');
  const recognitionRef = useRef<any>(null);

  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [practicedMinutes, setPracticedMinutes] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [examLevel, setExamLevel] = useState<string | null>(null);
  const [examStep, setExamStep] = useState(0);
  const [examAnswers, setExamAnswers] = useState<number[]>([]);
  const [examFinished, setExamFinished] = useState(false);
  const [passedExams, setPassedExams] = useState<string[]>([]);

  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [learnedWords, setLearnedWords] = useState<string[]>([]);
  const [cardPronResult, setCardPronResult] = useState<string>('');
  const [dictIndex, setDictIndex] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictFeedback, setDictFeedback] = useState<string>('');

  useEffect(() => {
    const saved = localStorage.getItem('lingora_profile');
    if (saved) setProfile(JSON.parse(saved));
    const savedExams = localStorage.getItem('lingora_passed_exams');
    if (savedExams) setPassedExams(JSON.parse(savedExams));
    const savedWords = localStorage.getItem('lingora_learned_words');
    if (savedWords) setLearnedWords(JSON.parse(savedWords));

    const todayKey = new Date().toISOString().slice(0, 10);
    const savedDaily = localStorage.getItem('lingora_daily_practice');
    if (savedDaily) {
      try {
        const parsed = JSON.parse(savedDaily);
        if (parsed.date === todayKey) setPracticedMinutes(parsed.minutes || 0);
      } catch {}
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  useEffect(() => {
    if (profile && messages.length === 0) {
      startScenario(SCENARIOS[0], profile.name);
    }
  }, [profile]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveProfile = (updated: UserProfile) => {
    localStorage.setItem('lingora_profile', JSON.stringify(updated));
    setProfile(updated);
  };

  const addPracticeMinute = (amount = 1) => {
    setPracticedMinutes((prev) => {
      const next = prev + amount;
      const todayKey = new Date().toISOString().slice(0, 10);
      localStorage.setItem('lingora_daily_practice', JSON.stringify({ date: todayKey, minutes: next }));
      return next;
    });
  };

  const fallbackSpeak = (text: string, slow = false) => {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    window.speechSynthesis.resume();
    const utterance = new SpeechSynthesisUtterance(text);
    const allVoices = window.speechSynthesis.getVoices();
    const targetLang = selectedAccent === 'uk' ? 'en-GB' : 'en-US';
    const bestVoice =
      allVoices.find((v) => v.lang === targetLang && (v.name.includes('Natural') || v.name.includes('Aria') || v.name.includes('Jenny') || v.name.includes('Sonia'))) ||
      allVoices.find((v) => v.lang === targetLang) ||
      allVoices.find((v) => v.lang.startsWith('en'));
    if (bestVoice) utterance.voice = bestVoice;
    utterance.lang = targetLang;
    utterance.rate = slow ? 0.7 : 0.98;
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const speakEnglish = (text: string, slow = false) => {
    if (!text.trim()) return;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const params = new URLSearchParams({
      text,
      accent: selectedAccent,
    });
    const audio = new Audio(`http://127.0.0.1:5174/tts?${params.toString()}`);
    audio.playbackRate = slow ? 0.72 : 1.0;
    audioRef.current = audio;

    audio.play().catch(() => {
      fallbackSpeak(text, slow);
    });
  };

  const evaluatePronunciation = (transcript: string, confidence: number): PronunciationFeedback => {
    const baseConf = confidence || 0.84;
    const words = transcript.replace(/[.,!?]/g, '').split(' ').filter(Boolean);
    const flaggedWords: { word: string; tip: string }[] = [];

    const allowedLevels = strictness === 'easy'
      ? ['easy']
      : strictness === 'medium'
      ? ['easy', 'medium']
      : ['easy', 'medium', 'strict'];

    const maxFlags = strictness === 'strict' ? 3 : 2;

    words.forEach((w) => {
      for (const rule of PHONETIC_RULES) {
        if (allowedLevels.includes(rule.level) && rule.pattern.test(w) && flaggedWords.length < maxFlags) {
          flaggedWords.push({ word: w, tip: rule.tip });
          break;
        }
      }
    });

    let calculatedScore = Math.round(baseConf * 100);
    if (strictness === 'easy') {
      calculatedScore = Math.min(100, calculatedScore + 6 - flaggedWords.length * 2);
    } else if (strictness === 'medium') {
      calculatedScore = Math.max(40, calculatedScore - 4 - flaggedWords.length * 5);
    } else {
      calculatedScore = Math.max(30, Math.round(baseConf * 92) - flaggedWords.length * 9 - (words.length < 3 ? 6 : 0));
    }

    const strictnessLabel = strictness === 'easy' ? 'Kolay Mod' : strictness === 'medium' ? 'Orta Mod' : 'Sert Mod';

    let summary = '';
    if (calculatedScore >= 90 && flaggedWords.length === 0) {
      summary = strictness === 'strict'
        ? 'Mükemmel! Ana dil konuşuru netliğinde ve kusursuz bir vurguyla söyledin.'
        : 'Harika telaffuz! Kelimeler çok net ve doğal anlaşılıyor.';
    } else if (calculatedScore >= 75) {
      summary = strictness === 'strict'
        ? 'Anlaşılır ama vurgu ve harf çıkışlarında küçük pürüzler var. Şu kelimeleri düzeltelim:'
        : 'Gayet iyi anlaşılıyor, ancak birkaç kelimenin vurgusunu daha doğal hale getirebiliriz:';
    } else {
      summary = 'Bazı kelimeler tam net anlaşılmadı. Telaffuzunu biraz yavaşlatıp şu kelimelere dikkat et:';
    }

    return { score: calculatedScore, strictnessLabel, summary, flaggedWords };
  };

  const toggleMicrophone = async (onCustomWord?: (spoken: string, conf: number) => void) => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setMicStatus('');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Bu sistemde ses tanıma motoru desteklenmiyor.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch {
      alert('Mikrofon izni reddedildi. Lütfen Windows gizlilik ayarlarından LINGORA için mikrofona izin ver.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedAccent === 'uk' ? 'en-GB' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setMicStatus(`Dinliyorum (${strictness === 'easy' ? 'Kolay' : strictness === 'medium' ? 'Orta' : 'Sert'} Telaffuz Kontrolü)... Şimdi İngilizce konuş`);
    };

    recognition.onresult = (event: any) => {
      const result = event.results[0][0];
      const spokenText = result.transcript;
      const confidence = result.confidence;
      if (onCustomWord) {
        onCustomWord(spokenText, confidence);
      } else {
        const pronFeedback = evaluatePronunciation(spokenText, confidence);
        processUserMessage(spokenText, pronFeedback);
      }
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      setMicStatus(event.error === 'no-speech' ? 'Ses algılanamadı, tekrar deneyebilirsin.' : 'Ses bağlantısı kesildi, tekrar mikrofona bas.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const startScenario = (scenario: typeof SCENARIOS[0], userName = profile?.name || '') => {
    setSelectedScenario(scenario);
    const greetingEn = scenario.id === 'free'
      ? `Hello ${userName}! How are you doing today? What would you like to talk about?`
      : scenario.starterEn;
    const greetingTr = scenario.id === 'free'
      ? `Merhaba ${userName}! Bugün nasılsın? Ne hakkında konuşmak istersin?`
      : scenario.starterTr;

    setMessages([
      {
        id: Date.now().toString(),
        sender: 'bot',
        english: greetingEn,
        turkish: greetingTr,
      },
    ]);
  };

  const generateBotReply = (userText: string, pronunciation?: PronunciationFeedback): ChatMessage => {
    const clean = userText.trim();
    const lower = clean.toLowerCase();
    let correction: string | undefined;
    let tip: string | undefined;

    if (lower.includes('i am go ')) {
      correction = clean.replace(/i am go/i, 'I am going');
      tip = '"am/is/are" yardımcı fiilinden sonra fiile "-ing" eklenir.';
    } else if (lower.includes('he go ') || lower.includes('she go ')) {
      correction = clean.replace(/(he|she) go/i, '$1 goes');
      tip = 'Geniş zamanda he/she/it öznelerinde fiil "-s/-es" takısı alır.';
    } else if (lower.includes('years') && lower.includes('i have')) {
      tip = 'İngilizcede yaş söylenirken "I have ... years" yerine "I am ... years old" kullanılır.';
    }

    let english = "That sounds very interesting! Could you elaborate a little more on that?";
    let turkish = "Kulağa çok ilginç geliyor! Bu konuyu biraz daha açabilir misin?";

    if (lower.includes('hello') || lower.includes('hi')) {
      english = `Nice to hear your voice, ${profile?.name}! How is your day going so far?`;
      turkish = `Sesini duymak güzel, ${profile?.name}! Günün şu ana kadar nasıl gidiyor?`;
    } else if (lower.includes('good') || lower.includes('fine') || lower.includes('great')) {
      english = "I'm glad to hear that! Are you learning English for travel, school, or career growth?";
      turkish = "Bunu duyduğuma sevindim! İngilizceyi seyahat, okul yoksa kariyer gelişimi için mi öğreniyorsun?";
    } else if (lower.includes('coffee') || lower.includes('tea') || lower.includes('water') || lower.includes('latte')) {
      english = "Of course! Would you like that hot or iced, and what size would you prefer?";
      turkish = "Elbette! Sıcak mı yoksa buzlu mu istersiniz ve hangi boyutu tercih edersiniz?";
    } else if (lower.includes('name is') || lower.includes('i am ')) {
      english = "Pleasure to meet you! What do you enjoy doing in your free time?";
      turkish = "Tanıştığımıza memnun oldum! Boş zamanlarında neler yapmaktan hoşlanırsın?";
    } else if (lower.includes('passport') || lower.includes('ticket') || lower.includes('flight')) {
      english = "Thank you! Everything looks good. Your gate is B12. Have a safe flight!";
      turkish = "Teşekkür ederim! Her şey yolunda görünüyor. Kapınız B12. İyi uçuşlar!";
    } else if (lower.includes('room') || lower.includes('reservation') || lower.includes('night') || lower.includes('hotel')) {
      english = "Wonderful! We have a deluxe room with a sea view available. How many nights will you be staying?";
      turkish = "Harika! Deniz manzaralı deluxe bir odamız mevcut. Kaç gece konaklayacaksınız?";
    } else if (lower.includes('headache') || lower.includes('fever') || lower.includes('pain') || lower.includes('sick') || lower.includes('doctor')) {
      english = "I understand. How long have you been experiencing these symptoms, and are you taking any medication?";
      turkish = "Anlıyorum. Bu belirtileri ne zamandır yaşıyorsunuz ve herhangi bir ilaç kullanıyor musunuz?";
    } else if (lower.includes('experience') || lower.includes('team') || lower.includes('work') || lower.includes('company') || lower.includes('project')) {
      english = "That is impressive! How do you usually handle tight deadlines or challenging teamwork situations?";
      turkish = "Bu oldukça etkileyici! Sıkışık teslim tarihlerini veya zorlu ekip çalışması durumlarını genellikle nasıl yönetirsiniz?";
    } else if (lower.includes('artificial') || lower.includes('technology') || lower.includes('future') || lower.includes('education') || lower.includes('ai')) {
      english = "A compelling perspective! Do you think technological automation enhances human potential or creates new ethical dilemmas?";
      turkish = "İkna edici bir bakış açısı! Teknolojik otomasyonun insan potansiyelini artırdığını mı yoksa yeni etik ikilemler yarattığını mı düşünüyorsunuz?";
    }

    return {
      id: (Date.now() + 1).toString(),
      sender: 'bot',
      english,
      turkish,
      correction,
      tip,
      pronunciation,
    };
  };

  const processUserMessage = (text: string, pronunciation?: PronunciationFeedback) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      english: text.trim(),
      turkish: pronunciation ? `Sesli Konuşma (${pronunciation.strictnessLabel} • Skor: %${pronunciation.score})` : '',
    };

    const botReply = generateBotReply(text, pronunciation);
    setMessages((prev) => [...prev, userMsg, botReply]);
    setChatInput('');
    setMicStatus('');
    addPracticeMinute(1);
    speakEnglish(botReply.english);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    processUserMessage(chatInput);
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    const newProfile: UserProfile = {
      name: nameInput.trim(),
      level: levelInput,
      goal: goalInput,
      dailyMinutes: 15,
    };
    saveProfile(newProfile);
  };

  const handleExportBackup = () => {
    if (!profile) return;
    const data = JSON.stringify({
      version: '1.3',
      exportedAt: new Date().toISOString(),
      profile,
      practicedMinutes,
      passedExams,
      learnedWords,
    }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lingora-yedek-${profile.name.toLowerCase()}.lingora`;
    a.click();
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.profile) {
          saveProfile(parsed.profile);
          if (parsed.practicedMinutes) {
            setPracticedMinutes(parsed.practicedMinutes);
            const todayKey = new Date().toISOString().slice(0, 10);
            localStorage.setItem('lingora_daily_practice', JSON.stringify({ date: todayKey, minutes: parsed.practicedMinutes }));
          }
          if (parsed.passedExams) {
            setPassedExams(parsed.passedExams);
            localStorage.setItem('lingora_passed_exams', JSON.stringify(parsed.passedExams));
          }
          if (parsed.learnedWords) {
            setLearnedWords(parsed.learnedWords);
            localStorage.setItem('lingora_learned_words', JSON.stringify(parsed.learnedWords));
          }
          alert('Kayıt başarıyla yüklendi!');
        }
      } catch {
        alert('Geçersiz .lingora yedek dosyası.');
      }
    };
    reader.readAsText(file);
  };

  const startLevelExam = (lvl: string) => {
    setExamLevel(lvl);
    setExamStep(0);
    setExamAnswers([]);
    setExamFinished(false);
  };

  const handleAnswerExam = (optionIndex: number) => {
    if (!examLevel) return;
    const updated = [...examAnswers, optionIndex];
    setExamAnswers(updated);
    const totalQ = LEVEL_EXAMS[examLevel].questions.length;

    if (examStep + 1 < totalQ) {
      setExamStep(examStep + 1);
    } else {
      setExamFinished(true);
      addPracticeMinute(3);
      const correctCount = updated.filter((ans, idx) => ans === LEVEL_EXAMS[examLevel].questions[idx].answer).length;
      const scorePercent = Math.round((correctCount / totalQ) * 100);

      if (scorePercent >= 80 && profile) {
        const newPassed = Array.from(new Set([...passedExams, examLevel]));
        setPassedExams(newPassed);
        localStorage.setItem('lingora_passed_exams', JSON.stringify(newPassed));

        const currentIdx = LEVELS_ORDER.indexOf(examLevel);
        if (currentIdx >= 0 && currentIdx < LEVELS_ORDER.length - 1) {
          const promotedLevel = LEVELS_ORDER[currentIdx + 1];
          saveProfile({ ...profile, level: promotedLevel });
        }
      }
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-[#F1F5F9] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#131C31] border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-[#D4AF37]/20 to-[#38BDF8]/20 border border-[#D4AF37]/40 mb-3">
              <Sparkles className="w-8 h-8 text-[#D4AF37]" />
            </div>
            <h1 className="text-2xl font-bold tracking-wide text-white">LINGORA</h1>
            <p className="text-xs text-[#D4AF37] tracking-widest uppercase mt-1">Learn Smarter. Grow Further.</p>
            <p className="text-sm text-[#94A3B8] mt-3">Hesap veya e-posta gerekmez. Verilerin yalnızca bu cihazda saklanır.</p>
          </div>

          <form onSubmit={handleStart} className="space-y-4">
            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">LINGOBOT sana nasıl hitap etsin?</label>
              <input
                type="text"
                required
                placeholder="Örn: Muhsin"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-white/10 text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">Başlangıç Seviyen (CEFR)</label>
              <select
                value={levelInput}
                onChange={(e) => setLevelInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-white/10 text-white focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="A1">A1 — Başlangıç (Sıfırdan)</option>
                <option value="A2">A2 — Temel</option>
                <option value="B1">B1 — Orta</option>
                <option value="B2">B2 — Orta Üstü</option>
                <option value="C1">C1 — İleri</option>
                <option value="C2">C2 — Ustalık</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">Öğrenme Hedefin</label>
              <select
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1120] border border-white/10 text-white focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="Günlük Konuşma">Günlük Konuşma & Telaffuz</option>
                <option value="Okul / Sınav">Okul & Sınav Hazırlığı</option>
                <option value="İş İngilizcesi">İş İngilizcesi</option>
                <option value="Seyahat">Seyahat İngilizcesi</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#38BDF8] hover:bg-[#0284C7] text-[#0B1120] font-semibold transition cursor-pointer"
            >
              Öğrenmeye Başla
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center">
            <label className="inline-flex items-center gap-2 text-xs text-[#D4AF37] hover:underline cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Başka cihazdan .lingora Kayıt Yükle</span>
              <input type="file" accept=".lingora,.json" onChange={handleImportBackup} className="hidden" />
            </label>
          </div>
        </div>
      </div>
    );
  }

  const currentCard = FLASHCARDS[cardIndex];
  const currentDict = DICTATION_SENTENCES[dictIndex];
  const dailyGoalReached = practicedMinutes >= profile.dailyMinutes;

  const navItems = [
    { id: 'home', label: 'Ana Sayfa', icon: Home },
    { id: 'lingobot', label: 'LINGOBOT AI', icon: Bot },
    { id: 'studios', label: 'Çalışma Stüdyoları', icon: Mic },
    { id: 'center', label: 'Eğitim Merkezi & Sınav', icon: BookOpen },
    { id: 'stats', label: 'Gelişim & Veri', icon: BarChart3 },
  ];

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${darkMode ? 'bg-[#0B1120] text-[#F1F5F9]' : 'bg-[#F8FAFC] text-[#0F172A]'}`}>
      <aside className={`w-64 border-r p-5 flex-col justify-between hidden md:flex ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] flex items-center justify-center font-bold text-[#D4AF37]">L</div>
            <div>
              <div className="font-bold tracking-wider">LINGORA</div>
              <div className="text-[10px] text-[#D4AF37]">TEZELOĞLU TECH</div>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-white/10">
          <button
            onClick={handleExportBackup}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37]/10 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Kayıt Al (.lingora)
          </button>
          <div className="flex items-center justify-center gap-1.5 text-[11px] opacity-60">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>%100 Yerel & Ücretsiz</span>
          </div>
        </div>
      </aside>

      <div className={`flex md:hidden items-center gap-1.5 p-2.5 border-b overflow-x-auto ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
                active ? 'bg-[#38BDF8] text-[#0B1120] font-semibold' : 'opacity-75'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto flex flex-col">
        <header className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              {activeTab === 'lingobot'
                ? 'LINGOBOT Sesli Öğretmen'
                : activeTab === 'studios'
                ? 'Çalışma Stüdyoları'
                : activeTab === 'center'
                ? 'Eğitim Merkezi & Seviye Sınavları'
                : activeTab === 'stats'
                ? 'Gelişim Analizi & Yedekleme'
                : `Hoş geldin, ${profile.name}`}
            </h1>
            <p className="text-sm opacity-70">Hedef: {profile.goal} • Aktif CEFR Seviyesi: {profile.level}</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40">
              {passedExams.includes('C2') ? 'C2 Master' : `Seviye ${profile.level}`}
            </span>
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              dailyGoalReached
                ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40'
                : 'bg-emerald-500/15 text-emerald-400'
            }`}>
              <Flame className="w-3.5 h-3.5" />
              <span>{practicedMinutes}/{profile.dailyMinutes} dk</span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-xl border cursor-pointer ${darkMode ? 'border-white/10 bg-[#131C31]' : 'border-slate-200 bg-white'}`}
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#D4AF37]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {dailyGoalReached && (
          <div className="mb-5 px-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-[#D4AF37]/15 to-[#38BDF8]/15 border border-[#D4AF37]/40 flex items-center gap-3">
            <Award className="w-6 h-6 text-[#D4AF37] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#D4AF37]">
                Tebrikler, günlük hedefini tamamladın! ({practicedMinutes}/{profile.dailyMinutes} dk)
              </p>
              <p className="text-xs opacity-85">
                İstersen çalışmaya devam edebilirsin — ekstra pratiğin sayacına eklenmeye devam eder.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <>
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
                <span className="text-xs uppercase tracking-wider text-[#38BDF8] font-semibold">Seviye İlerlemesi ({profile.level})</span>
                <h2 className="text-xl font-bold mt-1">{LEVEL_EXAMS[profile.level]?.title || 'Seviye Sınavı'}</h2>
                <p className="text-sm opacity-70 mt-1">{LEVEL_EXAMS[profile.level]?.summary}</p>
                <div className="w-full h-2 bg-slate-700/40 rounded-full mt-4 overflow-hidden">
                  <div
                    className="h-full bg-[#38BDF8] rounded-full transition-all"
                    style={{ width: `${Math.min(100, ((LEVELS_ORDER.indexOf(profile.level) + 1) / LEVELS_ORDER.length) * 100)}%` }}
                  />
                </div>
                <button
                  onClick={() => {
                    startLevelExam(profile.level);
                    setActiveTab('center');
                  }}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#38BDF8] text-[#0B1120] font-semibold text-sm hover:opacity-90 transition cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  Seviye Atlama Sınavına Gir
                </button>
              </div>

              <div className={`p-6 rounded-2xl border relative overflow-hidden ${darkMode ? 'bg-[#131C31] border-[#D4AF37]/30' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold uppercase tracking-wider">
                  <Bot className="w-4 h-4" />
                  <span>LINGOBOT Öğretmen</span>
                </div>
                <h2 className="text-xl font-bold mt-1">Merhaba {profile.name}! Sesli Pratik Yapalım mı?</h2>
                <p className="text-sm opacity-75 mt-1">
                  A1'den C2'ye kadar 8 farklı gerçek hayat senaryosunda mikrofona konuş; telaffuz puanını ölçeyim.
                </p>
                <button
                  onClick={() => setActiveTab('lingobot')}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1120] font-semibold text-sm hover:opacity-90 transition cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Sesli Sohbete Başla
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div
                onClick={() => setActiveTab('studios')}
                className={`p-5 rounded-2xl border cursor-pointer hover:border-[#D4AF37]/50 transition ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}
              >
                <h3 className="font-semibold text-sm text-[#D4AF37]">Kelime Kartları (Flashcards)</h3>
                <p className="text-2xl font-bold mt-2">{learnedWords.length} / {FLASHCARDS.length} Öğrenildi</p>
                <p className="text-xs opacity-65 mt-1">Sesli dinleme ve telaffuz kartlarına git →</p>
              </div>

              <div
                onClick={() => setActiveTab('center')}
                className={`p-5 rounded-2xl border cursor-pointer hover:border-[#38BDF8]/50 transition ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}
              >
                <h3 className="font-semibold text-sm text-[#38BDF8]">Tamamlanan Sınavlar</h3>
                <p className="text-2xl font-bold mt-2">{passedExams.length} / 6 Seviye</p>
                <p className="text-xs opacity-65 mt-1">A1'den C2'ye ara sınavları görüntüle →</p>
              </div>

              <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
                <h3 className="font-semibold text-sm text-emerald-400">Sistem Durumu</h3>
                <div className="flex items-center gap-2 mt-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="font-bold">Tüm Modüller Aktif</span>
                </div>
                <p className="text-xs opacity-65 mt-1">Yerel depolama ve sinirsel ses motoru hazır.</p>
              </div>
            </div>
          </>
        )}

        {activeTab === 'lingobot' && (
          <div className={`flex-1 flex flex-col rounded-2xl border overflow-hidden ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
            <div className={`p-3 border-b flex items-center justify-between gap-2 flex-wrap ${darkMode ? 'border-white/10 bg-[#0B1120]/50' : 'border-slate-200 bg-slate-50'}`}>
              <div className="flex items-center gap-1.5 flex-wrap">
                {SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => startScenario(sc)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer inline-flex items-center gap-1.5 ${
                      selectedScenario.id === sc.id
                        ? 'bg-[#D4AF37] text-[#0B1120] font-semibold'
                        : darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-200/70 hover:bg-slate-200'
                    }`}
                  >
                    <span>{sc.title}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded ${selectedScenario.id === sc.id ? 'bg-black/20 text-[#0B1120]' : 'bg-white/10 opacity-75'}`}>
                      {sc.levelTag}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={strictness}
                  onChange={(e) => setStrictness(e.target.value as 'easy' | 'medium' | 'strict')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    strictness === 'strict'
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                      : strictness === 'medium'
                      ? 'bg-[#38BDF8]/20 border-[#38BDF8]/40 text-[#38BDF8]'
                      : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  }`}
                >
                  {STRICTNESS_LEVELS.map((st) => (
                    <option key={st.id} value={st.id} className="bg-[#0B1120] text-white">
                      {st.label}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedAccent}
                  onChange={(e) => setSelectedAccent(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                    darkMode ? 'bg-[#0B1120] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                >
                  {VOICE_ACCENTS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => startScenario(selectedScenario)}
                  className="inline-flex items-center gap-1 text-xs opacity-70 hover:opacity-100 px-2 py-1 cursor-pointer"
                  title="Sohbeti Sıfırla"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[500px]">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-xl rounded-2xl px-4 py-3 ${
                      msg.sender === 'user'
                        ? 'bg-[#38BDF8] text-[#0B1120] font-medium'
                        : darkMode ? 'bg-[#0B1120] border border-white/10' : 'bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm leading-relaxed">{msg.english}</p>
                      {msg.sender === 'bot' && (
                        <button
                          onClick={() => speakEnglish(msg.english)}
                          className="p-1.5 rounded-lg bg-[#D4AF37]/15 text-[#D4AF37] hover:bg-[#D4AF37]/25 shrink-0 cursor-pointer"
                          title="Doğal Sesle Dinle"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {msg.turkish && (
                      <p className="text-xs opacity-70 mt-1.5 pt-1.5 border-t border-white/10">
                        {msg.turkish}
                      </p>
                    )}
                  </div>

                  {msg.pronunciation && (
                    <div className="max-w-xl mt-2 px-4 py-3 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-xs space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#38BDF8] flex items-center gap-1.5">
                          <AudioWaveform className="w-4 h-4" />
                          Telaffuz Analizi: %{msg.pronunciation.score}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[11px] opacity-85">
                          {msg.pronunciation.strictnessLabel}
                        </span>
                      </div>
                      <p className="opacity-90">{msg.pronunciation.summary}</p>
                      {msg.pronunciation.flaggedWords.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {msg.pronunciation.flaggedWords.map((fw, i) => (
                            <div key={i} className="p-2 rounded-lg bg-black/20 flex items-start justify-between gap-2">
                              <div>
                                <span className="font-bold text-[#D4AF37] underline">"{fw.word}"</span>: <span>{fw.tip}</span>
                              </div>
                              <button
                                onClick={() => speakEnglish(fw.word, true)}
                                className="px-2 py-1 rounded bg-[#D4AF37]/20 text-[#D4AF37] hover:bg-[#D4AF37]/30 shrink-0 cursor-pointer"
                              >
                                Yavaş Dinle
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {(msg.correction || msg.tip) && (
                    <div className="max-w-xl mt-2 px-4 py-2.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-xs space-y-1">
                      {msg.correction && (
                        <p className="text-[#D4AF37] font-semibold">
                          Gramer Düzeltmesi: <span className="underline">{msg.correction}</span>
                        </p>
                      )}
                      {msg.tip && <p className="opacity-85">{msg.tip}</p>}
                    </div>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {micStatus && (
              <div className="px-4 py-2 bg-rose-500/15 border-t border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span>{micStatus}</span>
              </div>
            )}

            <form onSubmit={handleSendMessage} className={`p-4 border-t flex gap-2.5 ${darkMode ? 'border-white/10 bg-[#0B1120]/40' : 'border-slate-200 bg-slate-50'}`}>
              <button
                type="button"
                onClick={() => toggleMicrophone()}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 transition cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40 hover:bg-[#38BDF8]/30'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isListening ? 'Durdur' : 'Konuş'}
              </button>

              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="İngilizce yaz veya 'Konuş' butonuna basıp mikrofona konuş..."
                className={`flex-1 px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-[#38BDF8] ${
                  darkMode ? 'bg-[#0B1120] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1120] font-semibold text-sm inline-flex items-center gap-2 hover:opacity-90 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Gönder
              </button>
            </form>
          </div>
        )}

        {activeTab === 'studios' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className={`p-6 rounded-2xl border flex flex-col justify-between ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                    <Layers className="w-4 h-4" />
                    Kelime Kartları ({cardIndex + 1}/{FLASHCARDS.length})
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#38BDF8]/15 text-[#38BDF8]">
                    Seviye {currentCard.level}
                  </span>
                </div>

                <div
                  onClick={() => setCardFlipped(!cardFlipped)}
                  className={`p-6 rounded-2xl border min-h-[190px] flex flex-col items-center justify-center text-center cursor-pointer transition ${
                    darkMode ? 'bg-[#0B1120] border-white/10 hover:border-[#D4AF37]/40' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {!cardFlipped ? (
                    <>
                      <h3 className="text-3xl font-bold text-[#D4AF37]">{currentCard.word}</h3>
                      <p className="text-sm opacity-60 mt-1">{currentCard.phonetic}</p>
                      <p className="text-xs opacity-50 mt-4">(Anlamını görmek için karta tıkla)</p>
                    </>
                  ) : (
                    <>
                      <h3 className="text-xl font-bold text-[#38BDF8]">{currentCard.meaning}</h3>
                      <p className="text-sm italic opacity-85 mt-3">"{currentCard.example}"</p>
                    </>
                  )}
                </div>

                {cardPronResult && (
                  <div className="mt-3 p-2.5 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-xs text-center">
                    {cardPronResult}
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2.5">
                <div className="flex gap-2">
                  <button
                    onClick={() => speakEnglish(currentCard.word)}
                    className="flex-1 py-2.5 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] font-semibold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-[#D4AF37]/30 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    Kelimeyi Dinle
                  </button>
                  <button
                    onClick={() =>
                      toggleMicrophone((spoken, conf) => {
                        const match = spoken.toLowerCase().includes(currentCard.word.toLowerCase());
                        const pct = Math.round((conf || 0.85) * 100);
                        setCardPronResult(
                          match
                            ? `Harika! "${currentCard.word}" kelimesini %${pct} netlikle doğru söyledin.`
                            : `Algılanan: "${spoken}" — Tekrar dinleyip "${currentCard.word}" kelimesini dene.`
                        );
                      })
                    }
                    className="flex-1 py-2.5 rounded-xl bg-[#38BDF8]/20 text-[#38BDF8] font-semibold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-[#38BDF8]/30 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    Telaffuz Et
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const updated = Array.from(new Set([...learnedWords, currentCard.word]));
                      setLearnedWords(updated);
                      localStorage.setItem('lingora_learned_words', JSON.stringify(updated));
                      addPracticeMinute(1);
                      setCardFlipped(false);
                      setCardPronResult('');
                      setCardIndex((prev) => (prev + 1) % FLASHCARDS.length);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-[#0B1120] font-semibold text-xs cursor-pointer"
                  >
                    Öğrendim & Sonraki
                  </button>
                  <button
                    onClick={() => {
                      setCardFlipped(false);
                      setCardPronResult('');
                      setCardIndex((prev) => (prev + 1) % FLASHCARDS.length);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white/10 text-xs cursor-pointer"
                  >
                    Geç
                  </button>
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-2xl border flex flex-col justify-between ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                    <Headphones className="w-4 h-4" />
                    Dinleme & Yazma Stüdyosu ({dictIndex + 1}/{DICTATION_SENTENCES.length})
                  </span>
                </div>

                <p className="text-sm opacity-75 mb-4">
                  Aşağıdaki dinleme butonuna bas, duyduğun İngilizce cümleyi aşağıdaki kutuya eksiksiz yaz.
                </p>

                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => speakEnglish(currentDict.en, false)}
                    className="flex-1 py-3 rounded-xl bg-[#38BDF8] text-[#0B1120] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    Normal Dinle
                  </button>
                  <button
                    onClick={() => speakEnglish(currentDict.en, true)}
                    className="px-4 py-3 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Yavaş Dinle
                  </button>
                </div>

                <input
                  type="text"
                  value={dictInput}
                  onChange={(e) => setDictInput(e.target.value)}
                  placeholder="Duyduğun İngilizce cümleyi buraya yaz..."
                  className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#38BDF8] ${
                    darkMode ? 'bg-[#0B1120] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />

                {dictFeedback && (
                  <div className="mt-3 p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1">
                    <p className="font-semibold text-[#D4AF37]">{dictFeedback}</p>
                    <p className="opacity-70">Türkçesi: {currentDict.tr}</p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => {
                    const cleanUser = dictInput.trim().toLowerCase().replace(/[.,!?]/g, '');
                    const cleanTarget = currentDict.en.toLowerCase().replace(/[.,!?]/g, '');
                    if (cleanUser === cleanTarget) {
                      setDictFeedback(`Mükemmel! Tamamen doğru yazdın: "${currentDict.en}"`);
                      addPracticeMinute(1);
                    } else {
                      setDictFeedback(`Doğrusu: "${currentDict.en}"`);
                    }
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1120] font-semibold text-xs cursor-pointer"
                >
                  Kontrol Et
                </button>
                <button
                  onClick={() => {
                    setDictInput('');
                    setDictFeedback('');
                    setDictIndex((prev) => (prev + 1) % DICTATION_SENTENCES.length);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-xs cursor-pointer"
                >
                  Sonraki Cümle
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'center' && (
          <div>
            {!examLevel ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {LEVELS_ORDER.map((lvl) => {
                  const exam = LEVEL_EXAMS[lvl];
                  const isPassed = passedExams.includes(lvl);
                  const isCurrent = profile.level === lvl;
                  return (
                    <div
                      key={lvl}
                      className={`p-5 rounded-2xl border flex flex-col justify-between ${
                        isCurrent
                          ? darkMode ? 'bg-[#131C31] border-[#38BDF8]' : 'bg-white border-[#38BDF8]'
                          : darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#D4AF37]/20 text-[#D4AF37]">
                            CEFR {lvl}
                          </span>
                          {isPassed ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-4 h-4" /> Geçildi
                            </span>
                          ) : isCurrent ? (
                            <span className="text-xs text-[#38BDF8] font-semibold">Mevcut Seviyen</span>
                          ) : null}
                        </div>

                        <h3 className="text-lg font-bold mt-2">{exam.title}</h3>
                        <p className="text-xs opacity-75 mt-1.5 leading-relaxed">{exam.summary}</p>
                      </div>

                      <button
                        onClick={() => startLevelExam(lvl)}
                        className={`mt-5 w-full py-2.5 rounded-xl font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer ${
                          isPassed
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-[#38BDF8] text-[#0B1120]'
                        }`}
                      >
                        <GraduationCap className="w-4 h-4" />
                        {isPassed ? 'Sınavı Tekrar Çöz' : 'Ara Sınava Başla (5 Soru)'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={`max-w-2xl mx-auto p-6 rounded-2xl border ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <h2 className="text-lg font-bold text-[#D4AF37]">{LEVEL_EXAMS[examLevel].title}</h2>
                    <p className="text-xs opacity-70">Geçme Notu: %80 (En az 4 doğru cevap)</p>
                  </div>
                  <button
                    onClick={() => setExamLevel(null)}
                    className="px-3 py-1.5 rounded-lg text-xs bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    Listeye Dön
                  </button>
                </div>

                {!examFinished ? (
                  <div className="mt-6">
                    <div className="text-xs text-[#38BDF8] font-semibold mb-2">
                      Soru {examStep + 1} / {LEVEL_EXAMS[examLevel].questions.length}
                    </div>
                    <h3 className="text-lg font-bold mb-5">{LEVEL_EXAMS[examLevel].questions[examStep].q}</h3>
                    <div className="space-y-2.5">
                      {LEVEL_EXAMS[examLevel].questions[examStep].options.map((opt, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleAnswerExam(idx)}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-center justify-between cursor-pointer ${
                            darkMode
                              ? 'bg-[#0B1120] border-white/10 hover:border-[#38BDF8]'
                              : 'bg-slate-50 border-slate-200 hover:border-[#38BDF8]'
                          }`}
                        >
                          <span>{opt}</span>
                          <ArrowRight className="w-4 h-4 opacity-50" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 space-y-5">
                    {(() => {
                      const questions = LEVEL_EXAMS[examLevel].questions;
                      const correctCount = examAnswers.filter((a, i) => a === questions[i].answer).length;
                      const score = Math.round((correctCount / questions.length) * 100);
                      const passed = score >= 80;

                      return (
                        <>
                          <div className={`p-5 rounded-2xl border text-center ${passed ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-rose-500/15 border-rose-500/40'}`}>
                            {passed ? (
                              <Award className="w-12 h-12 text-[#D4AF37] mx-auto mb-2" />
                            ) : (
                              <XCircle className="w-12 h-12 text-rose-400 mx-auto mb-2" />
                            )}
                            <h3 className="text-xl font-bold">
                              {passed
                                ? `Tebrikler! ${LEVEL_EXAMS[examLevel].nextLevel} Seviyesine Geçtin!`
                                : 'Sınav Geçilemedi — Tekrar Deneyebilirsin'}
                            </h3>
                            <p className="text-sm mt-1">
                              Skorun: <strong>%{score}</strong> ({correctCount} / {questions.length} Doğru)
                            </p>
                          </div>

                          <div className="space-y-3">
                            {questions.map((q, i) => {
                              const isRight = examAnswers[i] === q.answer;
                              return (
                                <div key={i} className="p-3.5 rounded-xl bg-black/20 border border-white/10 text-xs space-y-1">
                                  <p className="font-semibold">
                                    {i + 1}. {q.q} {isRight ? '✅' : '❌'}
                                  </p>
                                  <p className="text-emerald-400">Doğru Cevap: {q.options[q.answer]}</p>
                                  <p className="opacity-75">{q.explanation}</p>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex gap-3">
                            <button
                              onClick={() => startLevelExam(examLevel)}
                              className="flex-1 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1120] font-semibold text-xs cursor-pointer"
                            >
                              Sınavı Tekrar Çöz
                            </button>
                            <button
                              onClick={() => setExamLevel(null)}
                              className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs cursor-pointer"
                            >
                              Tüm Seviyelere Dön
                            </button>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
                <p className="text-xs opacity-65">Mevcut Seviye</p>
                <p className="text-2xl font-bold text-[#D4AF37] mt-1">{profile.level}</p>
              </div>
              <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
                <p className="text-xs opacity-65">Geçilen Ara Sınavlar</p>
                <p className="text-2xl font-bold text-[#38BDF8] mt-1">{passedExams.length} / 6</p>
              </div>
              <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
                <p className="text-xs opacity-65">Öğrenilen Kelime</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">{learnedWords.length}</p>
              </div>
              <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
                <p className="text-xs opacity-65">Bugünkü Pratik</p>
                <p className="text-2xl font-bold mt-1">{practicedMinutes} dk</p>
              </div>
            </div>

            <div className={`p-6 rounded-2xl border space-y-4 ${darkMode ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
              <h2 className="text-lg font-bold">Yerel Veri & .lingora Yedekleme Merkezi</h2>
              <p className="text-sm opacity-75">
                Tüm ilerlemen, geçtiğin seviye sınavları ve öğrendiğin kelimeler yalnızca bilgisayarında saklanır. Dilediğin zaman tek tıkla <code>.lingora</code> dosyası olarak yedekleyebilir veya başka bir bilgisayara aktarabilirsin.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={handleExportBackup}
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1120] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  İlerlemeyi İndir (.lingora)
                </button>

                <label className="px-5 py-2.5 rounded-xl bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Yedek Dosyası Yükle</span>
                  <input type="file" accept=".lingora,.json" onChange={handleImportBackup} className="hidden" />
                </label>

                <button
                  onClick={() => {
                    if (confirm('Tüm profil ve sınav verilerin sıfırlansın mı?')) {
                      localStorage.clear();
                      setProfile(null);
                      setPassedExams([]);
                      setLearnedWords([]);
                      setPracticedMinutes(0);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  Profili Sıfırla
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;