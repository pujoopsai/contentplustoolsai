/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Lock, 
  Unlock, 
  CheckCircle2, 
  AlertCircle, 
  Send, 
  Copy, 
  Download, 
  Instagram, 
  Calendar,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Flame,
  Zap,
  RefreshCw,
  MoreHorizontal,
  Info,
  X,
  Moon,
  Sun,
  Languages,
  History,
  ClipboardCheck,
  Clock,
  Heart,
  Star,
  User,
  Briefcase,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';
import { format, addDays, parseISO } from 'date-fns';
import { id, enUS } from 'date-fns/locale';
import { CalendarView } from './components/CalendarView';
import { AdminDashboard } from './components/AdminDashboard';
import { db, rtdb } from './lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, limit, Timestamp, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { ref, onValue, set, runTransaction } from 'firebase/database';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const Logo = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
    <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// --- Constants ---
const TRANSLATIONS = {
  id: {
    title: "Content +",
    by: "By Pujoops",
    proAccess: "Akses Pro",
    trialMode: "Mode Trial",
    headline: "Hasilkan Lebih Banyak Content",
    subheadline: "Lebih efisien untuk waktu berhargamu",
    uac: "Unlimited Access Code (UAC)",
    uacInfo: "Isi Unlimited Access Code untuk generate unlimited, jika kamu belum memiliki, dapatkan kode dengan klik tombol \"get code\" di bagian bawah aplikasi ini.",
    uacActive: "Aktif",
    uacUnlimited: "Generate Unlimited - Aktif",
    uacTrial: "Kesempatan generate",
    uacEmpty: "Kesempatan generate: 0x. Dapatkan UAC untuk terus membuat konten.",
    coreTopic: "Topik Utama",
    topicPlaceholder: "Apa yang kita bangun hari ini? (misal: AI untuk Real Estate, Personal Branding untuk Introvert)",
    startDate: "Tanggal Mulai",
    skipDays: "Lewati Hari (Tanpa Konten)",
    formats: "Format Konten",
    funnelVolume: "Volume Funnel",
    characterVoice: "Suara Karakter",
    hookDistribution: "Distribusi Hook",
    generationMode: "Mode Generasi",
    basicMode: "Dasar",
    basicDesc: "Logika AI Penuh",
    humanisMode: "Humanis",
    humanisDesc: "Alami & Percakapan",
    humanisNote: "Catatan: Mode Humanis membutuhkan waktu pemrosesan lebih lama untuk penyempurnaan alami.",
    generateBtn: "Generate Strategi",
    generating: "Membangun...",
    creatorNote: "Catatan Kreator",
    creatorDesc: "Mesin ini dibuat untuk kreator yang ingin membuat content dengan lebih akurat dan efisien, karna waktumu berharga, dan pekerjaan adalah komitmen.",
    outputTitle: "Hasil Strategi",
    copyMd: "Salin Markdown",
    no: "No",
    schedule: "Jadwal",
    type: "Tipe",
    hook: "Hook",
    headlineCol: "Headline",
    purposeCol: "Tujuan",
    formatCol: "Format",
    actions: "Aksi",
    fullBreakdown: "Rincian Lengkap",
    narrative: "Narasi Lengkap / Skrip",
    caption: "Caption",
    visual: "Visual",
    reference: "Referensi",
    rawData: "Data Mentah (CSV)",
    downloadCsv: "Unduh Strategi (.csv)",
    readyTitle: "Siap Membangun?",
    readyDesc: "Masukkan topik Anda dan konfigurasikan distribusi hook untuk menghasilkan strategi konten berdampak tinggi.",
    getCode: "Dapatkan Kode",
    privacy: "Privasi",
    terms: "Ketentuan",
    theme: "Tema",
    language: "Bahasa",
    dark: "Gelap",
    light: "Terang",
    id: "IDN",
    en: "ENG",
    accessVerification: "Content+ By Pujoops",
    enterCodeDesc: "Masukkan kode akses Anda untuk mulai membuat content.",
    accessCodePlaceholder: "Kode Akses...",
    verifyBtn: "Verifikasi & Masuk",
    trialModeBtn: "Lanjutkan dalam Mode Trial (1 Baris)",
    initializing: "Memulai...",
    loadingEngine: "Memuat Mesin...",
    calibrating: "Kalibrasi...",
    ready: "Siap",
    invalidCode: "Kode Akses Tidak Valid. Coba lagi atau gunakan Mode Trial.",
    dailyLimit: "Batas harian tercapai (3 brief per hari). Masukkan Unlimited Access Code (UAC) yang valid untuk generasi tak terbatas.",
    downloadLimitNote: "Mode Gratis: Hanya bisa download 1x. Percobaan ke-2 & ke-3 hanya bisa copy data.",
    reelsDuration: "Durasi Reels",
    seconds: "Detik",
    minutes: "Menit",
    history: "Riwayat",
    historyTitle: "Riwayat Strategi",
    noHistory: "Belum ada riwayat strategi.",
    historyDate: "Tanggal",
    historyTopic: "Topik",
    viewDetails: "Lihat Detail",
    clearHistory: "Hapus Riwayat",
    assessment: "Asesmen",
    assessmentTitle: "Hasil Asesmen Data",
    assessmentReady: "Siap",
    assessmentMissing: "Data Belum Lengkap",
    revisionTitle: "Revisi Spesifik",
    revisionPlaceholder: "Contoh: content tgl 13, ubah hooknya jadi lebih pedas",
    revisionBtn: "Revisi Sekarang",
    revising: "Merevisi...",
    assessmentQuestion: "Pertanyaan Penguat",
    assessmentAnswerPlaceholder: "Tulis jawaban Anda di sini...",
    genFailed: "Generasi gagal. Mesin terlalu panas.",
    targetAudience: "Target Audiens",
    male: "Pria",
    female: "Wanita",
    ageRange: "Rentang Umur",
    ageRangePlaceholder: "Contoh: 20 - 50",
    topicAdviceTitle: "Saran Penulisan Topik",
    topicAdvice: [
      "1. Topik Utama: (Sebutkan produk/jasa lu secara spesifik. Contoh: Jasa Cuci Sepatu Premium).",
      "2. Target Audiens: (Siapa yang mau lu sasar? Contoh: Sneakerhead yang males nyuci sendiri).",
      "3. Keunggulan/Promo: (Apa nilai plus lu atau promo yang lagi jalan? Contoh: Garansi bersih 100% & Promo Beli 2 Gratis 1).",
      "4. CTA (Call to Action): (Kemana user harus pergi? Contoh: Klik link di bio / Hubungi WA 0812xxx)."
    ],
    purposes: [
      'Informatif', 
      'Q&A', 
      'Tutorial', 
      'Myth vs Fact', 
      'Comparison', 
      'Testimonial', 
      'Behind the Scene', 
      'Hard Sell'
    ],
    voices: [
      'Si Satir (The Sarcastic Critic)',
      'Si Brutally Honest (The Reality Check)',
      'Si To-The-Point (The Efficiency Expert)',
      'Si Provokator (The Devil’s Advocate)',
      'Si Cynical Mentor (The Grumpy Pro)',
      'Si Gatekeeper Breaker (The Insider)',
      'Si No-Nonsense Coach (The Drill Sergeant)',
      'Si Skeptic Expert (The Bullshit Detector)'
    ],
    funnel: {
      TOFU: {
        title: "Top of Funnel (Awareness)",
        desc: "Konten yang dirancang untuk menarik audiens luas. Fokus pada hook viral, masalah yang relevan, dan edukasi luas untuk membawa orang baru ke ekosistem Anda."
      },
      MOFU: {
        title: "Middle of Funnel (Consideration)",
        desc: "Konten yang membangun kepercayaan dan otoritas. Fokus pada studi kasus, tutorial mendalam, dan panduan 'cara' yang membantu prospek mengevaluasi solusi Anda."
      },
      BOFU: {
        title: "Bottom of Funnel (Conversion)",
        desc: "Konten yang berfokus pada penutupan penjualan. Bukti sosial yang kuat, penawaran terbatas, dan ajakan bertindak langsung untuk mengubah pengikut menjadi pelanggan."
      }
    },
    hooks: {
      'The Call-Out': {
        title: "The Call-Out",
        desc: "Secara langsung menyapa audiens atau masalah tertentu untuk menarik perhatian segera.",
        example: "Memanggil semua founder introvert yang benci networking..."
      },
      'Negativity Bias': {
        title: "Negativity Bias",
        desc: "Memanfaatkan kecenderungan alami kita untuk lebih memperhatikan ancaman atau kesalahan.",
        example: "Berhenti melakukan 3 kesalahan ini jika Anda ingin berkembang..."
      },
      'Curiosity Gap': {
        title: "Curiosity Gap",
        desc: "Menciptakan kesenjangan antara apa yang diketahui audiens dan apa yang ingin mereka ketahui.",
        example: "Rahasia di balik pertumbuhan 10x kami yang tidak ada yang membicarakannya..."
      },
      'Hot Take': {
        title: "Hot Take",
        desc: "Berbagi opini kontroversial atau berlawanan dengan arus untuk memicu diskusi.",
        example: "Mengapa niche itu sebenarnya mematikan bisnis Anda..."
      },
      'Social Proof': {
        title: "Social Proof",
        desc: "Menggunakan kesuksesan orang lain untuk memvalidasi klaim atau metode Anda.",
        example: "Bagaimana klien kami menghasilkan $10k dalam 30 hari menggunakan sistem ini..."
      },
      'Imagine This': {
        title: "Imagine This",
        desc: "Melukiskan gambaran masa depan yang diinginkan untuk membangkitkan emosi.",
        example: "Bayangkan bangun tidur dengan kotak masuk penuh dengan prospek berkualitas..."
      },
      'Authority': {
        title: "Authority",
        desc: "Menunjukkan keahlian atau hasil untuk membangun kredibilitas instan.",
        example: "Setelah menganalisis 1.000 iklan, inilah yang sebenarnya berhasil..."
      },
      'Urgency': {
        title: "Urgency",
        desc: "Menciptakan rasa takut ketinggalan (FOMO) untuk mendorong tindakan cepat.",
        example: "Hanya tersisa 2 slot untuk bulan ini. Jangan lewatkan kesempatan ini..."
      }
    }
  },
  en: {
    title: "Content +",
    by: "By Pujoops",
    proAccess: "Pro Access",
    trialMode: "Trial Mode",
    headline: "Generate More Content",
    subheadline: "More efficient for your valuable time",
    uac: "Unlimited Access Code (UAC)",
    uacInfo: "Enter Unlimited Access Code for unlimited generations. If you don't have one, get a code by clicking the \"get code\" button at the bottom of this app.",
    uacActive: "Active",
    uacUnlimited: "Generate Unlimited - Active",
    uacTrial: "Generation chance",
    uacEmpty: "Generation attempts: 0x. Get UAC to continue creating content.",
    coreTopic: "Core Topic",
    topicPlaceholder: "What are we building today? (e.g. AI for Real Estate, Personal Branding for Introverts)",
    startDate: "Start Date",
    skipDays: "Skip Days (No Content)",
    formats: "Content Formats",
    funnelVolume: "Funnel Volume",
    characterVoice: "Character Voice",
    hookDistribution: "Hook Distribution",
    generationMode: "Generation Mode",
    basicMode: "Basic",
    basicDesc: "Full AI Logic",
    humanisMode: "Humanis",
    humanisDesc: "Natural & Conversational",
    humanisNote: "Note: Humanis mode requires more processing time for natural refinement.",
    generateBtn: "Generate Strategy",
    generating: "Architecting...",
    creatorNote: "Creator Note",
    creatorDesc: "This engine is built for creators who want to cut through the noise. No fluff, no \"nice\" feedback. Just data-driven hooks and savage outlines.",
    outputTitle: "Strategy Output",
    copyMd: "Copy Markdown",
    no: "No",
    schedule: "Schedule",
    type: "Type",
    hook: "Hook",
    headlineCol: "Headline",
    purposeCol: "Purpose",
    formatCol: "Format",
    actions: "Actions",
    fullBreakdown: "Full Breakdown",
    narrative: "Full Narrative / Script",
    caption: "Caption",
    visual: "Visual",
    reference: "Reference",
    rawData: "Raw Data (CSV)",
    downloadCsv: "Download Strategy (.csv)",
    readyTitle: "Ready to Architect?",
    readyDesc: "Input your topic and configure your hook distribution to generate a high-impact content strategy.",
    getCode: "Get Code",
    privacy: "Privacy",
    terms: "Terms",
    theme: "Theme",
    language: "Language",
    dark: "Dark",
    light: "Light",
    id: "IDN",
    en: "ENG",
    accessVerification: "Content+ By Pujoops",
    enterCodeDesc: "Enter your access code to start creating content.",
    accessCodePlaceholder: "Access Code...",
    verifyBtn: "Verify & Enter",
    trialModeBtn: "Continue in Trial Mode (1 Row)",
    initializing: "Initializing...",
    loadingEngine: "Loading Engine...",
    calibrating: "Calibrating...",
    ready: "Ready",
    invalidCode: "Invalid Access Code. Try again or use Trial Mode.",
    dailyLimit: "Daily limit reached (3 briefs per day). Enter a valid Unlimited Access Code (UAC) for unlimited generations.",
    downloadLimitNote: "Free Mode: Only 1 download allowed. 2nd & 3rd attempts only allow data copy.",
    reelsDuration: "Reels Duration",
    seconds: "Seconds",
    minutes: "Minutes",
    history: "History",
    historyTitle: "Strategy History",
    noHistory: "No strategy history yet.",
    historyDate: "Date",
    historyTopic: "Topic",
    viewDetails: "View Details",
    clearHistory: "Clear History",
    assessment: "Assessment",
    assessmentTitle: "Data Assessment Result",
    assessmentReady: "Ready",
    assessmentMissing: "Incomplete Data",
    revisionTitle: "Specific Revision",
    revisionPlaceholder: "Example: content for the 13th, make the hook spicier",
    revisionBtn: "Revise Now",
    revising: "Revising...",
    assessmentQuestion: "Strengthening Questions",
    assessmentAnswerPlaceholder: "Write your answer here...",
    genFailed: "Generation failed. The engine is overheating.",
    targetAudience: "Target Audience",
    male: "Male",
    female: "Female",
    ageRange: "Age Range",
    ageRangePlaceholder: "Example: 20 - 50",
    topicAdviceTitle: "Topic Writing Advice",
    topicAdvice: [
      "1. Main Topic: (Specify your product/service. Example: Premium Shoe Cleaning Service).",
      "2. Target Audience: (Who are you targeting? Example: Sneakerheads who are too lazy to wash themselves).",
      "3. Advantages/Promo: (What's your plus value or current promo? Example: 100% clean guarantee & Buy 2 Get 1 Free).",
      "4. CTA (Call to Action): (Where should users go? Example: Click link in bio / Contact WA 0812xxx)."
    ],
    purposes: [
      'Informative', 
      'Q&A', 
      'Tutorial', 
      'Myth vs Fact', 
      'Comparison', 
      'Testimonial', 
      'Behind the Scene', 
      'Hard Sell'
    ],
    voices: [
      'The Sarcastic Critic',
      'The Brutally Honest',
      'The Efficiency Expert',
      'The Devil’s Advocate',
      'The Grumpy Pro',
      'The Insider',
      'The Drill Sergeant',
      'The Bullshit Detector'
    ],
    funnel: {
      TOFU: {
        title: "Top of Funnel (Awareness)",
        desc: "Content designed to attract a wide audience. Focus on viral hooks, relatable problems, and broad education to bring new people into your ecosystem."
      },
      MOFU: {
        title: "Middle of Funnel (Consideration)",
        desc: "Content that builds trust and authority. Focus on case studies, detailed tutorials, and 'how-to' guides that help prospects evaluate your solution."
      },
      BOFU: {
        title: "Bottom of Funnel (Conversion)",
        desc: "Content focused on closing the deal. Hard-hitting social proof, limited-time offers, and direct calls to action to turn followers into customers."
      }
    },
    hooks: {
      'The Call-Out': {
        title: "The Call-Out",
        desc: "Directly addresses a specific audience or problem to grab immediate attention.",
        example: "Calling all introverted founders who hate networking..."
      },
      'Negativity Bias': {
        title: "Negativity Bias",
        desc: "Leverages our natural tendency to pay more attention to threats or mistakes.",
        example: "Stop making these 3 mistakes if you want to grow..."
      },
      'Curiosity Gap': {
        title: "Curiosity Gap",
        desc: "Creates a gap between what the audience knows and what they want to know.",
        example: "The secret behind our 10x growth that no one is talking about..."
      },
      'Hot Take': {
        title: "Hot Take",
        desc: "Shares a controversial or counter-intuitive opinion to spark discussion.",
        example: "Why niching down is actually killing your business..."
      },
      'Social Proof': {
        title: "Social Proof",
        desc: "Uses others' success to validate your claims or methods.",
        example: "How our client made $10k in 30 days using this system..."
      },
      'Imagine This': {
        title: "Imagine This",
        desc: "Paints a picture of a desired future to evoke emotion.",
        example: "Imagine waking up to an inbox full of high-quality leads..."
      },
      'Authority': {
        title: "Authority",
        desc: "Demonstrates expertise or results to build instant credibility.",
        example: "After analyzing 1,000 ads, here is what actually works..."
      },
      'Urgency': {
        title: "Urgency",
        desc: "Creates a sense of missing out (FOMO) to drive quick action.",
        example: "Only 2 slots left for this month. Don't miss this chance..."
      }
    }
  }
};

const HOOK_TYPES = [
  'The Call-Out', 
  'Negativity Bias', 
  'Curiosity Gap', 
  'Hot Take', 
  'Social Proof', 
  'Imagine This', 
  'Authority', 
  'Urgency'
];

const FORMATS = ['Single Feed', 'Carousel', 'Reels'];

// --- Types ---
interface ContentRow {
  no: number;
  tanggal: string;
  hari: string;
  jenis: string; // T/M/B
  tujuan: string;
  hookType: string;
  headline: string;
  fullNarrative: string;
  caption: string;
  format: string;
  refLink: string;
  visualNotes: string;
}

// --- Components ---

const MinimalNumberInput = ({ 
  value, 
  onChange, 
  disabled = false, 
  className = "",
  min = 0,
  max = 100,
  theme = 'dark'
}: { 
  value: number; 
  onChange: (val: number) => void; 
  disabled?: boolean;
  className?: string;
  min?: number;
  max?: number;
  theme?: string;
}) => {
  return (
    <div className={cn(
      "flex items-center rounded-xl px-1.5 py-1.5 sm:px-1 sm:py-1 gap-1.5 sm:gap-1 transition-colors",
      theme === 'dark' 
        ? "bg-zinc-900/40 border border-zinc-800/50" 
        : "bg-zinc-100 border border-zinc-200",
      className
    )}>
      <button 
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          "p-2 sm:p-1 hover:opacity-100 opacity-40 transition-all disabled:opacity-5",
          theme === 'dark' ? "text-white" : "text-black"
        )}
      >
        <ChevronDown className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
      </button>
      <span className={cn(
        "flex-1 text-center text-sm sm:text-xs font-mono min-w-[3ch] sm:min-w-[2ch]",
        theme === 'dark' ? "text-white" : "text-black"
      )}>
        {value}
      </span>
      <button 
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cn(
          "p-2 sm:p-1 hover:opacity-100 opacity-40 transition-all disabled:opacity-5",
          theme === 'dark' ? "text-white" : "text-black"
        )}
      >
        <ChevronUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
      </button>
    </div>
  );
};

const LoadingBar = ({ progress, label, theme }: { progress: number; label: string; theme: 'dark' | 'light' }) => (
  <div className="w-full space-y-2">
    <div className={cn(
      "flex justify-between text-[10px] uppercase tracking-widest font-medium transition-colors",
      theme === 'dark' ? "text-zinc-400" : "text-zinc-500"
    )}>
      <span>{label}</span>
      <span>{progress}%</span>
    </div>
    <div className={cn(
      "h-[2px] w-full overflow-hidden transition-colors",
      theme === 'dark' ? "bg-zinc-800" : "bg-zinc-200"
    )}>
      <motion.div 
        className={cn("h-full transition-colors", theme === 'dark' ? "bg-white" : "bg-black")}
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.5, ease: "circOut" }}
      />
    </div>
  </div>
);

export default function App() {
  // State
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [language, setLanguage] = useState<'id' | 'en'>(() => (localStorage.getItem('language') as 'id' | 'en') || 'id');
  const t = TRANSLATIONS[language];

  const [step, setStep] = useState<'auth' | 'app'>(() => {
    const savedStep = localStorage.getItem('appStep');
    const lastActivity = parseInt(localStorage.getItem('lastActivity') || '0');
    const now = Date.now();
    
    // 1 Hour Inactivity check on initial load
    if (lastActivity > 0 && now - lastActivity > 3600000) {
      return 'auth';
    }
    return (savedStep === 'app' ? 'app' : 'auth');
  });
  const [activeInfo, setActiveInfo] = useState<string | null>(null);
  const [activeHookInfo, setActiveHookInfo] = useState<string | null>(null);
  const [accessCode, setAccessCode] = useState(() => localStorage.getItem('accessCode') || '');
  const [uacCode, setUacCode] = useState(() => localStorage.getItem('uacCode') || '');
  const [showUacInfo, setShowUacInfo] = useState(false);
  const [isVerified, setIsVerified] = useState(() => localStorage.getItem('isVerified') === 'true');
  const [showProPopup, setShowProPopup] = useState(false);
  const [error, setError] = useState('');
  const [revisionPrompt, setRevisionPrompt] = useState('');
  const [isRevising, setIsRevising] = useState(false);
  
  // Daily Limit State
  const [dailyGenerations, setDailyGenerations] = useState(0);
  const [lastGenerationDate, setLastGenerationDate] = useState('');
  
  // Form State
  const [topic, setTopic] = useState(() => localStorage.getItem('topic') || '');
  const [selectedFormats, setSelectedFormats] = useState<string[]>(() => {
    const saved = localStorage.getItem('selectedFormats');
    return saved ? JSON.parse(saved) : ['Single Feed', 'Carousel', 'Reels'];
  });
  const [startDate, setStartDate] = useState(() => localStorage.getItem('startDate') || format(new Date(), 'yyyy-MM-dd'));
  const [skippedDays, setSkippedDays] = useState<number[]>(() => {
    const saved = localStorage.getItem('skippedDays');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedGenders, setSelectedGenders] = useState<string[]>(() => {
    const saved = localStorage.getItem('selectedGenders');
    return saved ? JSON.parse(saved) : ['Pria', 'Wanita'];
  });
  const [ageRange, setAgeRange] = useState(() => localStorage.getItem('ageRange') || '20 - 50');
  const [generationMode, setGenerationMode] = useState<'basic' | 'humanis'>(() => (localStorage.getItem('generationMode') as any) || 'basic');
  const [tofuCount, setTofuCount] = useState(() => parseInt(localStorage.getItem('tofuCount') || '5'));
  const [mofuCount, setMofuCount] = useState(() => parseInt(localStorage.getItem('mofuCount') || '3'));
  const [bofuCount, setBofuCount] = useState(() => parseInt(localStorage.getItem('bofuCount') || '2'));
  const [characterVoice, setCharacterVoice] = useState(() => localStorage.getItem('characterVoice') || '');
  const [reelsDuration, setReelsDuration] = useState(() => localStorage.getItem('reelsDuration') || '60');
  const [reelsDurationUnit, setReelsDurationUnit] = useState<'seconds' | 'minutes'>(() => (localStorage.getItem('reelsDurationUnit') as any) || 'seconds');
  const [history, setHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('strategyHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [isSyncing, setIsSyncing] = useState(false);

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [assessmentQuestions, setAssessmentQuestions] = useState<string[]>([]);
  const [assessmentAnswers, setAssessmentAnswers] = useState<string[]>([]);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [isAssessing, setIsAssessing] = useState(false);
  
  // Initialize character voice once t is available
  useEffect(() => {
    if (t.voices.length > 0 && !characterVoice) {
      setCharacterVoice(t.voices[1]);
    }
  }, [language]);

  const [hookSlots, setHookSlots] = useState(() => {
    const saved = localStorage.getItem('hookSlots');
    return saved ? JSON.parse(saved) : [
      { type: 'The Call-Out', percentage: 50 },
      { type: 'Curiosity Gap', percentage: 30 },
      { type: 'Hot Take', percentage: 20 },
    ];
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<ContentRow[]>(() => {
    const saved = localStorage.getItem('generatedContent');
    return saved ? JSON.parse(saved) : [];
  });
  const [rawMarkdown, setRawMarkdown] = useState(() => localStorage.getItem('rawMarkdown') || '');
  const [isStrategyMinimized, setIsStrategyMinimized] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('calendar');
  const [isBreakdownMinimized, setIsBreakdownMinimized] = useState(true);
  const [showTopicInfo, setShowTopicInfo] = useState(false);
  const [downloadCount, setDownloadCount] = useState(() => parseInt(localStorage.getItem('downloadCount') || '0'));
  const [bonusGenUsed, setBonusGenUsed] = useState(() => parseInt(localStorage.getItem('bonusGenUsed') || '0'));
  const [bonusDownloadUsed, setBonusDownloadUsed] = useState(() => parseInt(localStorage.getItem('bonusDownloadUsed') || '0'));

  // Admin State
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem('isAdmin') === 'true');
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ username: '', password: '' });
  const [dynamicHeadline, setDynamicHeadline] = useState('');
  const [dynamicSubheadline, setDynamicSubheadline] = useState('');
  const [promoText, setPromoText] = useState('');
  const [isUacValid, setIsUacValid] = useState(false);
  const [promoLimits, setPromoLimits] = useState({ gen: 9999, download: 9999 });

  // Multi-user Queue State
  const [activeUsers, setActiveUsers] = useState(0);
  const [maxUsers, setMaxUsers] = useState(10);
  const [isQueueFull, setIsQueueFull] = useState(false);
  const [waitCountdown, setWaitCountdown] = useState(0);

  // Testimonials State
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [hasSubmittedTestimonial, setHasSubmittedTestimonial] = useState(() => localStorage.getItem('hasSubmittedTestimonial') === 'true');
  const [testimonialForm, setTestimonialForm] = useState({
    name: '',
    job: '',
    text: '',
    rating: 5
  });

  // Firebase Real-time Listeners
  useEffect(() => {
    // 1. Listen to Global Settings
    const settingsRef = doc(db, 'settings', 'global');
    const unsubscribeSettings = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setDynamicHeadline(data.headline || '');
        setDynamicSubheadline(data.subheadline || '');
        setPromoText(data.promoText || '');
        // If there are codes in settings, we might want to sync them too, 
        // but for now let's keep it simple.
      }
    });

    // 2. Listen to Testimonials
    const testimonialsRef = collection(db, 'testimonials');
    const qTestimonials = query(testimonialsRef, orderBy('date', 'desc'), limit(50));
    const unsubscribeTestimonials = onSnapshot(qTestimonials, (querySnapshot) => {
      const list = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTestimonials(list);
    });

    // 3. Listen to Queue (Realtime Database)
    const queueRef = ref(rtdb, 'queue/activeGenerations');
    const unsubscribeQueue = onValue(queueRef, (snapshot) => {
      const count = snapshot.val() || 0;
      setActiveUsers(count);
    });

    return () => {
      unsubscribeSettings();
      unsubscribeTestimonials();
      unsubscribeQueue();
    };
  }, []);

  useEffect(() => {
    if (waitCountdown > 0) {
      const timer = setInterval(() => {
        setWaitCountdown(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [waitCountdown]);

  // Persistence Effects
  useEffect(() => { localStorage.setItem('language', language); }, [language]);
  useEffect(() => { localStorage.setItem('appStep', step); }, [step]);
  useEffect(() => { localStorage.setItem('accessCode', accessCode); }, [accessCode]);
  useEffect(() => { localStorage.setItem('uacCode', uacCode); }, [uacCode]);
  useEffect(() => { localStorage.setItem('isVerified', isVerified.toString()); }, [isVerified]);
  useEffect(() => { localStorage.setItem('topic', topic); }, [topic]);
  useEffect(() => { localStorage.setItem('selectedFormats', JSON.stringify(selectedFormats)); }, [selectedFormats]);
  useEffect(() => { localStorage.setItem('startDate', startDate); }, [startDate]);
  useEffect(() => { localStorage.setItem('skippedDays', JSON.stringify(skippedDays)); }, [skippedDays]);
  useEffect(() => { localStorage.setItem('selectedGenders', JSON.stringify(selectedGenders)); }, [selectedGenders]);
  useEffect(() => { localStorage.setItem('ageRange', ageRange); }, [ageRange]);
  useEffect(() => { localStorage.setItem('generationMode', generationMode); }, [generationMode]);
  useEffect(() => { localStorage.setItem('tofuCount', tofuCount.toString()); }, [tofuCount]);
  useEffect(() => { localStorage.setItem('mofuCount', mofuCount.toString()); }, [mofuCount]);
  useEffect(() => { localStorage.setItem('bofuCount', bofuCount.toString()); }, [bofuCount]);
  useEffect(() => { localStorage.setItem('characterVoice', characterVoice); }, [characterVoice]);
  useEffect(() => { localStorage.setItem('reelsDuration', reelsDuration); }, [reelsDuration]);
  useEffect(() => { localStorage.setItem('reelsDurationUnit', reelsDurationUnit); }, [reelsDurationUnit]);
  useEffect(() => { localStorage.setItem('strategyHistory', JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem('hookSlots', JSON.stringify(hookSlots)); }, [hookSlots]);
  useEffect(() => { localStorage.setItem('generatedContent', JSON.stringify(generatedContent)); }, [generatedContent]);
  useEffect(() => { localStorage.setItem('rawMarkdown', rawMarkdown); }, [rawMarkdown]);
  useEffect(() => { localStorage.setItem('downloadCount', downloadCount.toString()); }, [downloadCount]);
  useEffect(() => { localStorage.setItem('bonusGenUsed', bonusGenUsed.toString()); }, [bonusGenUsed]);
  useEffect(() => { localStorage.setItem('bonusDownloadUsed', bonusDownloadUsed.toString()); }, [bonusDownloadUsed]);
  useEffect(() => { localStorage.setItem('hasSubmittedTestimonial', hasSubmittedTestimonial.toString()); }, [hasSubmittedTestimonial]);

  // Sync User Data to Firestore
  const syncUserDataToCloud = async () => {
    const identifier = uacCode || accessCode;
    if (!identifier) return;

    try {
      const userRef = doc(db, 'users', identifier);
      await setDoc(userRef, {
        topic,
        selectedFormats,
        startDate,
        skippedDays,
        selectedGenders,
        ageRange,
        generationMode,
        tofuCount,
        mofuCount,
        bofuCount,
        characterVoice,
        reelsDuration,
        reelsDurationUnit,
        hookSlots,
        lastUpdated: Timestamp.now(),
        isVerified,
        hasSubmittedTestimonial,
        bonusGenUsed,
        bonusDownloadUsed
      }, { merge: true });
    } catch (error) {
      console.error("Error syncing user data to cloud:", error);
    }
  };

  const loadUserDataFromCloud = async (identifier: string) => {
    if (!identifier) return;
    setIsSyncing(true);
    try {
      const userRef = doc(db, 'users', identifier);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        if (data.topic) setTopic(data.topic);
        if (data.selectedFormats) setSelectedFormats(data.selectedFormats);
        if (data.startDate) setStartDate(data.startDate);
        if (data.skippedDays) setSkippedDays(data.skippedDays);
        if (data.selectedGenders) setSelectedGenders(data.selectedGenders);
        if (data.ageRange) setAgeRange(data.ageRange);
        if (data.generationMode) setGenerationMode(data.generationMode);
        if (data.tofuCount) setTofuCount(data.tofuCount);
        if (data.mofuCount) setMofuCount(data.mofuCount);
        if (data.bofuCount) setBofuCount(data.bofuCount);
        if (data.characterVoice) setCharacterVoice(data.characterVoice);
        if (data.reelsDuration) setReelsDuration(data.reelsDuration);
        if (data.reelsDurationUnit) setReelsDurationUnit(data.reelsDurationUnit);
        if (data.hookSlots) setHookSlots(data.hookSlots);
        if (data.hasSubmittedTestimonial !== undefined) setHasSubmittedTestimonial(data.hasSubmittedTestimonial);
        if (data.bonusGenUsed !== undefined) setBonusGenUsed(data.bonusGenUsed);
        if (data.bonusDownloadUsed !== undefined) setBonusDownloadUsed(data.bonusDownloadUsed);
      }
    } catch (error) {
      console.error("Error loading user data from cloud:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  // Sync with Firestore
  const syncHistoryToCloud = async (item: any) => {
    try {
      await addDoc(collection(db, 'strategyHistory'), {
        ...item,
        createdAt: Timestamp.now(),
      });
    } catch (error) {
      console.error("Error syncing to cloud:", error);
    }
  };

  const loadHistoryFromCloud = async () => {
    setIsSyncing(true);
    try {
      const q = query(collection(db, 'strategyHistory'), orderBy('createdAt', 'desc'), limit(20));
      const querySnapshot = await getDocs(q);
      const cloudHistory = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      if (cloudHistory.length > 0) {
        setHistory(cloudHistory);
      }
    } catch (error) {
      console.error("Error loading from cloud:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    loadHistoryFromCloud();
    const identifier = uacCode || accessCode;
    if (identifier) {
      loadUserDataFromCloud(identifier);
    }
  }, []);

  // Auto-sync user data on changes (debounced would be better, but let's do it on key actions)
  useEffect(() => {
    if (isVerified) {
      const timer = setTimeout(() => {
        syncUserDataToCloud();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [topic, tofuCount, mofuCount, bofuCount, characterVoice, reelsDuration, reelsDurationUnit, generationMode, selectedFormats, selectedGenders, ageRange, hookSlots, isVerified]);

  // Activity Tracking
  useEffect(() => {
    const updateActivity = () => {
      localStorage.setItem('lastActivity', Date.now().toString());
    };

    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);
    updateActivity(); // Initial activity

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
    };
  }, []);

  // System Reset & Inactivity Logic
  useEffect(() => {
    const checkSystem = () => {
      const now = Date.now();
      const lastActivity = parseInt(localStorage.getItem('lastActivity') || '0');
      const lastInputReset = parseInt(localStorage.getItem('lastInputReset') || '0');
      const lastUacReset = parseInt(localStorage.getItem('lastUacReset') || '0');

      // 1. 1 Hour Inactivity (3600000 ms) -> Back to Access Code
      if (lastActivity > 0 && now - lastActivity > 3600000) {
        if (step === 'app') {
          setStep('auth');
        }
      }

      // 2. 1 Day Reset (86400000 ms) -> Clear Inputs
      if (lastInputReset === 0) {
        localStorage.setItem('lastInputReset', now.toString());
      } else if (now - lastInputReset > 86400000) {
        setTopic('');
        setSelectedFormats(['Single Feed', 'Carousel', 'Reels']);
        setStartDate(format(new Date(), 'yyyy-MM-dd'));
        setSkippedDays([]);
        setTofuCount(5);
        setMofuCount(3);
        setBofuCount(2);
        setReelsDuration('60');
        setReelsDurationUnit('seconds');
        setGeneratedContent([]);
        setRawMarkdown('');
        setDownloadCount(0);
        localStorage.setItem('lastInputReset', now.toString());
      }

      // 3. 1 Week Reset (604800000 ms) -> Clear UAC
      if (lastUacReset === 0) {
        localStorage.setItem('lastUacReset', now.toString());
      } else if (now - lastUacReset > 604800000) {
        setUacCode('');
        localStorage.setItem('lastUacReset', now.toString());
      }
    };

    checkSystem();
    const interval = setInterval(checkSystem, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [step]);

  const [showTutorialModal, setShowTutorialModal] = useState(false);
  const [showTipsNotification, setShowTipsNotification] = useState(false);

  // Load Daily Limits
  useEffect(() => {
    const savedDate = localStorage.getItem('lastGenDate');
    const savedCount = localStorage.getItem('dailyGenCount');
    const today = format(new Date(), 'yyyy-MM-dd');

    if (savedDate === today) {
      setDailyGenerations(parseInt(savedCount || '0'));
      setLastGenerationDate(savedDate);
    } else {
      setDailyGenerations(0);
      setLastGenerationDate(today);
      localStorage.setItem('lastGenDate', today);
      localStorage.setItem('dailyGenCount', '0');
    }
  }, []);

  useEffect(() => {
    const checkUac = async () => {
      if (!uacCode) {
        setIsUacValid(false);
        setPromoLimits({ gen: 9999, download: 9999 });
        return;
      }
      try {
        const settingsRef = doc(db, 'settings', 'global');
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
          const settingsData = settingsSnap.data();
          const codes = settingsData.codes || [];
          const found = codes.find((c: any) => c.code === uacCode && (c.type === "uac" || c.type === "promo"));
          if (found) {
            setIsUacValid(true);
            loadUserDataFromCloud(uacCode);
            setPromoLimits({ 
              gen: found.genLimit || 9999, 
              download: found.downloadLimit || 9999 
            });
          } else {
            setIsUacValid(false);
          }
        }
      } catch (e) {
        setIsUacValid(false);
      }
    };
    checkUac();
  }, [uacCode]);

  const isUnlimited = useMemo(() => {
    return isUacValid;
  }, [isUacValid]);

  const downloadLimit = useMemo(() => {
    if (isUnlimited) return promoLimits.download;
    const regularLimit = 1;
    const bonusRemaining = hasSubmittedTestimonial ? Math.max(0, 10 - bonusDownloadUsed) : 0;
    return regularLimit + bonusRemaining;
  }, [isUnlimited, promoLimits.download, hasSubmittedTestimonial, bonusDownloadUsed]);

  const generationLimit = useMemo(() => {
    if (isUnlimited) return promoLimits.gen;
    const regularLimit = 3;
    const bonusRemaining = hasSubmittedTestimonial ? Math.max(0, 10 - bonusGenUsed) : 0;
    return regularLimit + bonusRemaining;
  }, [isUnlimited, promoLimits.gen, hasSubmittedTestimonial, bonusGenUsed]);

  const handleVerify = async () => {
    if (accessCode === '') {
      setIsVerified(false);
      setStep('app');
      setError('');
      return;
    }

    try {
      const settingsRef = doc(db, 'settings', 'global');
      const settingsSnap = await getDoc(settingsRef);
      if (settingsSnap.exists()) {
        const settingsData = settingsSnap.data();
        const codes = settingsData.codes || [];
        const found = codes.find((c: any) => c.code.toLowerCase() === accessCode.toLowerCase() && (c.type === "access" || c.type === "uac" || c.type === "promo"));
        if (found) {
          setIsVerified(true);
          setStep('app');
          setError('');
          setShowProPopup(true);
          loadUserDataFromCloud(accessCode);
          setTimeout(() => setShowProPopup(false), 1000);
        } else {
          setError(t.invalidCode);
        }
      }
    } catch (e) {
      setError("Verification error. Please try again.");
    }
  };

  const handleAdminLogin = async () => {
    try {
      const settingsRef = doc(db, 'settings', 'global');
      const settingsSnap = await getDoc(settingsRef);
      if (settingsSnap.exists()) {
        const settingsData = settingsSnap.data();
        const admins = settingsData.admins || [];
        const admin = admins.find((a: any) => a.username === adminCredentials.username && a.password === adminCredentials.password);
        if (admin) {
          setIsAdmin(true);
          localStorage.setItem('isAdmin', 'true');
          setShowAdminLogin(false);
          setShowAdminDashboard(true);
        } else {
          alert('Invalid admin credentials');
        }
      }
    } catch (e) {
      alert('Login error');
    }
  };

  const runAssessment = async () => {
    const missing: string[] = [];
    if (!topic) missing.push(t.coreTopic);
    if (selectedFormats.length === 0) missing.push(t.formats);
    if (!ageRange) missing.push(t.ageRange);
    if (hookSlots.reduce((a, b) => a + b.percentage, 0) !== 100) missing.push(t.hookDistribution);
    if (selectedFormats.includes('Reels') && !reelsDuration) missing.push(t.reelsDuration);
    
    setMissingFields(missing);
    setIsAssessing(true);
    setShowAssessmentModal(true);
    setAssessmentQuestions([]);
    setAssessmentAnswers([]);

    if (topic) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `
            Role: Content Strategist.
            Context: User is building a content strategy for the topic: "${topic}".
            Current Settings:
            - Target Audience: ${selectedGenders.join(' & ')}
            - Age Range: ${ageRange}
            - Formats: ${selectedFormats.join(', ')}
            - Voice: ${characterVoice}
            - Funnel Distribution: TOFU(${tofuCount}), MOFU(${mofuCount}), BOFU(${bofuCount})
            
            Task: Generate 2 short, powerful questions to help the user strengthen their content brief. 
            The questions should be specific to the topic and help uncover deeper value or target audience pain points.
            Respond ONLY with a JSON array of 2 strings.
          `,
          config: {
            responseMimeType: "application/json",
          }
        });
        
        const questions = JSON.parse(response.text);
        setAssessmentQuestions(questions);
        setAssessmentAnswers(new Array(questions.length).fill(''));
      } catch (error) {
        console.error("Assessment AI error:", error);
        setAssessmentQuestions([
          "Apa pesan utama yang ingin Anda sampaikan?",
          "Siapa target audiens spesifik Anda?"
        ]);
        setAssessmentAnswers(['', '']);
      }
    }
    setIsAssessing(false);
  };

  const generateContent = async () => {
    if (!topic) return;

    // Daily Limit Check
    if (!isUnlimited) {
      const today = format(new Date(), 'yyyy-MM-dd');
      if (lastGenerationDate === today && dailyGenerations >= generationLimit) {
        const limitMsg = (hasSubmittedTestimonial && bonusGenUsed >= 10)
          ? `Bonus 10x sudah habis. ${t.dailyLimit}`
          : t.dailyLimit;
        alert(limitMsg);
        return;
      }
    }

    // Request a slot using Firebase Transaction
    const queueRef = ref(rtdb, 'queue/activeGenerations');
    try {
      const result = await runTransaction(queueRef, (currentCount) => {
        const count = currentCount || 0;
        if (count < maxUsers) {
          return count + 1;
        }
        return; // Abort transaction if full
      });

      if (result.committed) {
        performGeneration();
      } else {
        setIsQueueFull(true);
        setWaitCountdown(30); // Default wait time
      }
    } catch (error) {
      console.error("Queue transaction error:", error);
      // Fallback: just try to generate if queue fails
      performGeneration();
    }
  };

  const performGeneration = async () => {
    setIsGenerating(true);
    setGeneratedContent([]);
    
    try {
      const actualTofu = isVerified ? tofuCount : 1;
      const actualMofu = isVerified ? mofuCount : 0;
      const actualBofu = isVerified ? bofuCount : 0;
      const actualCount = actualTofu + actualMofu + actualBofu;

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      // Calculate hook distribution across the TOTAL count
      const distribution = hookSlots.map(slot => ({
        type: slot.type,
        count: Math.round((slot.percentage / 100) * actualCount)
      }));
      
      // Adjust for rounding errors
      let totalAssigned = distribution.reduce((acc, curr) => acc + curr.count, 0);
      if (totalAssigned < actualCount) distribution[0].count += (actualCount - totalAssigned);
      if (totalAssigned > actualCount) distribution[0].count -= (totalAssigned - actualCount);

      const hookList = distribution.flatMap(d => Array(d.count).fill(d.type));

      // Create a list of content types (TOFU, MOFU, BOFU)
      const typeList = [
        ...Array(actualTofu).fill('TOFU'),
        ...Array(actualMofu).fill('MOFU'),
        ...Array(actualBofu).fill('BOFU')
      ];

      // Generate schedule
      const schedule: { date: string; day: string }[] = [];
      let currentDate = new Date(startDate);
      while (schedule.length < actualCount) {
        const dayIndex = currentDate.getDay();
        if (!skippedDays.includes(dayIndex)) {
          schedule.push({
            date: format(currentDate, 'yyyy-MM-dd'),
            day: format(currentDate, 'EEEE', { locale: language === 'id' ? id : enUS })
          });
        }
        currentDate = addDays(currentDate, 1);
      }

      const humanisInstruction = generationMode === 'humanis' 
        ? "HUMANIS MODE ENABLED: The content must feel 100% human, natural, and conversational. Avoid 'AI-isms', repetitive structures, or stiff corporate language. Use authentic storytelling, relatable analogies, and a tone that sounds like a real person talking to a friend. If the persona is sarcastic, make it feel like a real sarcastic human, not a robot trying to be funny." 
        : "BASIC MODE: Use standard AI-driven content logic, focusing on clear structure and direct value delivery.";

      const reelsDurationInfo = selectedFormats.includes('Reels') 
        ? `\n      Reels Duration Requirement: All Reels content must be designed for a duration of approximately ${reelsDuration} ${reelsDurationUnit === 'seconds' ? 'seconds' : 'minutes'}. Ensure the script/narrative fits this timing.`
        : "";

      const assessmentInfo = assessmentQuestions.length > 0 
        ? `\n      Additional Context from Assessment:
        ${assessmentQuestions.map((q, i) => `Question: ${q}\nAnswer: ${assessmentAnswers[i]}`).join('\n')}`
        : "";

      const prompt = `
        Role: Senior Content Architect & Growth Strategist.
        Voice Persona: ${characterVoice}. 
        Tone: Minimalist UI Style (Apple).
        Output Style: Savage, direct, high-impact, and strictly following the persona of "${characterVoice}".
        Topic: ${topic}
        Target Audience: ${selectedGenders.join(' & ')}
        Age Range: ${ageRange}
        ${assessmentInfo}
        Total Content: ${actualCount}
        ${reelsDurationInfo}
        
        Generation Mode: ${humanisInstruction}
        
        Instructions:
        1. Generate ${actualCount} content ideas.
        2. For each idea, use one of these hook types in order: ${hookList.join(', ')}.
        3. For each idea, assign the following content types in order: ${typeList.join(', ')}.
        4. Use the following purposes randomly: ${t.purposes.join(', ')}.
        5. Use the following formats randomly: ${selectedFormats.join(', ')}.
        6. The output MUST be a JSON array of objects with these keys: 
           no, tanggal, hari, jenis, tujuan, hookType, headline, fullNarrative, caption, format, refLink, visualNotes.
        7. "fullNarrative" MUST be a detailed, step-by-step script or narrative. If it's a Reel, provide the scene-by-scene script. If it's a Carousel, provide the text for every slide. If it's a Single Feed, provide the full story/logic. BE EXTREMELY DETAILED.
        8. "jenis" MUST be exactly one of: TOFU (Awareness), MOFU (Consideration), BOFU (Conversion) as assigned in step 3.
        9. "tanggal" and "hari" MUST follow this exact schedule in order: ${schedule.map(s => `${s.date} (${s.day})`).join(', ')}.
        10. "caption" should include relevant hashtags.
        12. "visualNotes" should describe the visual style (minimalist/Apple style).
        13. "refLink" should be a relevant search or social link.
        
        IMPORTANT: No fluff. No "Hey guys". Just raw, high-impact strategy. The voice must be distinctively "${characterVoice}".
        The entire content (headline, narrative, caption, visualNotes, etc.) MUST be written in ${language === 'id' ? 'Indonesian' : 'English'}.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.INTEGER },
                tanggal: { type: Type.STRING },
                hari: { type: Type.STRING },
                jenis: { type: Type.STRING },
                tujuan: { type: Type.STRING },
                hookType: { type: Type.STRING },
                headline: { type: Type.STRING },
                fullNarrative: { type: Type.STRING },
                caption: { type: Type.STRING },
                format: { type: Type.STRING },
                refLink: { type: Type.STRING },
                visualNotes: { type: Type.STRING },
              },
              required: ["no", "tanggal", "hari", "jenis", "tujuan", "hookType", "headline", "fullNarrative", "caption", "format", "refLink", "visualNotes"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]") as ContentRow[];
      setGeneratedContent(data);
      localStorage.setItem('generatedContent', JSON.stringify(data));
      
      // Create Visual Review (List Format) - Optimized for Mobile
      let md = `### Visual Review\n\n`;
      data.forEach(row => {
        const dateParts = row.tanggal.split('-');
        const formattedDate = `${dateParts[2]}-${dateParts[1]}`;
        md += `---\n`;
        md += `${row.no} | ${formattedDate} | ${row.hookType}\n`;
        md += `**Headline:** ${row.headline}\n`;
        md += `**Format:** ${row.format || 'Reels/Carousel'}\n`;
        md += `---\n\n`;
      });
      
      // Step 2: Button/Link text
      md += `**[Lihat Detail di CSV]**\n\n`;

      // Step 3: Append CSV Code Block as per strict template
      const emptyLine = ';;;;;;;;;;;;';
      const csvHeaders = ';No;Tanggal;Hari;Jenis;Tujuan;Hook;Headline (Sangat Pedas);Isi/Body;Caption+Hashtag;Refrensi (Link);Format;Keterangan';
      let csvRows = '';
      data.forEach(row => {
        const dateParts = row.tanggal.split('-');
        const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
        const q = (val: any) => `"${String(val).replace(/[\r\n]+/g, ' ').replace(/"/g, '""')}"`;
        // Strict format: ;[No];[DD-MM-YYYY];[Hari];[Jenis];[Tujuan];[Hook];"[Headline]";"[Isi/Body]";"[Caption+Hashtag]";"[Link]";[Format];"[Keterangan]"
        const cols = [
          '', 
          row.no, 
          formattedDate, 
          row.hari, 
          row.jenis, 
          row.tujuan, 
          row.hookType, 
          q(row.headline), 
          q(row.fullNarrative), 
          q(row.caption), 
          q(row.refLink), 
          row.format || 'Reels/Carousel', 
          q(row.visualNotes)
        ];
        csvRows += cols.join(';') + '\n';
      });
      
      md += `### Siap Download (Format CSV)\n\`\`\`csv\n${emptyLine}\n${emptyLine}\n${csvHeaders}\n${csvRows}\`\`\``;
      setRawMarkdown(md);
      localStorage.setItem('rawMarkdown', md);

      // Save to history
      const historyItem = {
        id: Date.now(),
        date: new Date().toISOString(),
        topic: topic,
        content: data,
        markdown: md
      };
      setHistory(prev => [historyItem, ...prev].slice(0, 20));
      syncHistoryToCloud(historyItem);

      // Update Daily Limits
      if (!isUnlimited) {
        if (dailyGenerations < 3) {
          const newCount = dailyGenerations + 1;
          setDailyGenerations(newCount);
          localStorage.setItem('dailyGenCount', newCount.toString());
        } else if (hasSubmittedTestimonial && bonusGenUsed < 10) {
          const newBonusCount = bonusGenUsed + 1;
          setBonusGenUsed(newBonusCount);
          localStorage.setItem('bonusGenUsed', newBonusCount.toString());
        }
      }

    } catch (err) {
      console.error(err);
      setError(t.genFailed);
    } finally {
      setIsGenerating(false);
      // Decrement active generations in Realtime Database
      const queueRef = ref(rtdb, 'queue/activeGenerations');
      runTransaction(queueRef, (currentCount) => {
        const count = currentCount || 0;
        return Math.max(0, count - 1);
      }).catch(err => console.error("Error decrementing queue:", err));
    }
  };

  const handleRevision = async () => {
    if (!revisionPrompt || isRevising || generatedContent.length === 0) return;
    
    setIsRevising(true);
    setError('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `
        Role: Senior Content Architect & Growth Strategist.
        Context: You previously generated a content strategy. Now the user wants a specific revision.
        Current Strategy Data: ${JSON.stringify(generatedContent)}
        
        Revision Request: "${revisionPrompt}"
        
        Instructions:
        1. Apply the revision request to the current strategy data.
        2. If the request is specific to a date or row, only modify that part while keeping others intact.
        3. If the request is general, apply it to all relevant parts.
        4. Maintain the same JSON structure as the original data.
        5. The output MUST be a JSON array of objects with these keys: 
           no, tanggal, hari, jenis, tujuan, hookType, headline, fullNarrative, caption, format, refLink, visualNotes.
        6. Return the ENTIRE updated array.
        
        IMPORTANT: No fluff. Just the updated JSON array.
        The content MUST be written in ${language === 'id' ? 'Indonesian' : 'English'}.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                no: { type: Type.INTEGER },
                tanggal: { type: Type.STRING },
                hari: { type: Type.STRING },
                jenis: { type: Type.STRING },
                tujuan: { type: Type.STRING },
                hookType: { type: Type.STRING },
                headline: { type: Type.STRING },
                fullNarrative: { type: Type.STRING },
                caption: { type: Type.STRING },
                format: { type: Type.STRING },
                refLink: { type: Type.STRING },
                visualNotes: { type: Type.STRING },
              },
              required: ["no", "tanggal", "hari", "jenis", "tujuan", "hookType", "headline", "fullNarrative", "caption", "format", "refLink", "visualNotes"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]") as ContentRow[];
      setGeneratedContent(data);
      localStorage.setItem('generatedContent', JSON.stringify(data));
      
      // Update Markdown
      let md = `### Visual Review (Revised)\n\n`;
      data.forEach(row => {
        const dateParts = row.tanggal.split('-');
        const formattedDate = `${dateParts[2]}-${dateParts[1]}`;
        md += `---\n`;
        md += `${row.no} | ${formattedDate} | ${row.hookType}\n`;
        md += `**Headline:** ${row.headline}\n`;
        md += `**Format:** ${row.format || 'Reels/Carousel'}\n`;
        md += `---\n\n`;
      });
      md += `**[Lihat Detail di CSV]**\n\n`;
      const emptyLine = ';;;;;;;;;;;;';
      const csvHeaders = ';No;Tanggal;Hari;Jenis;Tujuan;Hook;Headline (Sangat Pedas);Isi/Body;Caption+Hashtag;Refrensi (Link);Format;Keterangan';
      let csvRows = '';
      data.forEach(row => {
        const dateParts = row.tanggal.split('-');
        const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
        const q = (val: any) => `"${String(val).replace(/[\r\n]+/g, ' ').replace(/"/g, '""')}"`;
        const cols = ['', row.no, formattedDate, row.hari, row.jenis, row.tujuan, row.hookType, q(row.headline), q(row.fullNarrative), q(row.caption), q(row.refLink), row.format || 'Reels/Carousel', q(row.visualNotes)];
        csvRows += cols.join(';') + '\n';
      });
      md += `### Siap Download (Format CSV)\n\`\`\`csv\n${emptyLine}\n${emptyLine}\n${csvHeaders}\n${csvRows}\`\`\``;
      setRawMarkdown(md);
      localStorage.setItem('rawMarkdown', md);
      
      setRevisionPrompt('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Revision failed');
    } finally {
      setIsRevising(false);
    }
  };

  const csvData = useMemo(() => {
    if (generatedContent.length === 0) return '';
    
    // Baris 1-2: ;;;;;;;;;;;; (12 semicolons for 13 columns)
    const emptyLine = ';;;;;;;;;;;;';
    
    // Baris 3: ;No;Tanggal;Hari;Jenis;Tujuan;Hook;Headline (Sangat Pedas);Isi/Body;Caption+Hashtag;Refrensi (Link);Format;Keterangan
    const headers = ';No;Tanggal;Hari;Jenis;Tujuan;Hook;Headline (Sangat Pedas);Isi/Body;Caption+Hashtag;Refrensi (Link);Format;Keterangan';
    
    const rows = generatedContent.map(row => {
      // Format date to DD-MM-YYYY
      const dateParts = row.tanggal.split('-');
      const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
      
      // Clean text: remove newlines and escape double quotes
      const q = (val: any) => `"${String(val).replace(/[\r\n]+/g, ' ').replace(/"/g, '""')}"`;
      
      const cols = [
        '', // A (Empty)
        row.no, // B (No)
        formattedDate, // C (Tanggal)
        row.hari, // D (Hari)
        row.jenis, // E (Jenis)
        row.tujuan, // F (Tujuan)
        row.hookType, // G (Hook)
        q(row.headline), // H (Headline)
        q(row.fullNarrative), // I (Isi/Body)
        q(row.caption), // J (Caption+Hashtag)
        q(row.refLink), // K (Refrensi Link)
        row.format, // L (Format)
        q(row.visualNotes) // M (Keterangan)
      ];
      
      return cols.join(';');
    }).join('\n');
    
    return `${emptyLine}\n${emptyLine}\n${headers}\n${rows}`;
  }, [generatedContent]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(rawMarkdown);
  };

  const downloadCsv = () => {
    if (!isUnlimited && downloadCount >= downloadLimit) return;
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content_strategy_${format(new Date(), 'yyyyMMdd')}.csv`;
    a.click();
    
    if (!isUnlimited) {
      if (downloadCount < 1) {
        setDownloadCount(prev => prev + 1);
      } else if (hasSubmittedTestimonial && bonusDownloadUsed < 10) {
        setBonusDownloadUsed(prev => prev + 1);
      }
    }

    // Show tips notification
    setShowTipsNotification(true);
    setTimeout(() => setShowTipsNotification(false), 5000);
  };

  // --- Render Helpers ---

  if (step === 'auth') {
    return (
      <div className={cn(
        "min-h-screen flex items-center justify-center p-6 transition-colors duration-300",
        theme === 'dark' ? "bg-black" : "bg-zinc-50"
      )}>
        {/* Top Controls for Gate/Auth */}
        <div className="absolute top-6 right-6 flex items-center gap-4">
          <div className={cn(
            "flex items-center gap-1 p-1 rounded-xl border transition-all",
            theme === 'dark' ? "bg-zinc-900/50 border-zinc-800" : "bg-white border-zinc-200"
          )}>
            <button 
              onClick={() => setLanguage('id')}
              className={cn(
                "px-2 py-1 rounded-lg text-[10px] font-bold transition-all",
                language === 'id' 
                  ? (theme === 'dark' ? "bg-zinc-800 text-white" : "bg-zinc-100 text-black")
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              )}
            >
              IDN
            </button>
            <button 
              onClick={() => setLanguage('en')}
              className={cn(
                "px-2 py-1 rounded-lg text-[10px] font-bold transition-all",
                language === 'en' 
                  ? (theme === 'dark' ? "bg-zinc-800 text-white" : "bg-zinc-100 text-black")
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              )}
            >
              ENG
            </button>
          </div>
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={cn(
              "p-2 rounded-xl border transition-all",
              theme === 'dark' ? "bg-zinc-900/50 border-zinc-800 text-white" : "bg-white border-zinc-200 text-black"
            )}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            "w-full max-w-md space-y-8 p-8 rounded-3xl border backdrop-blur-xl transition-all",
            theme === 'dark' ? "bg-zinc-900/30 border-zinc-800/50" : "bg-white border-zinc-200 shadow-xl"
          )}
        >
          <div className="space-y-2">
            <h2 className={cn(
              "text-xl transition-colors",
              theme === 'dark' ? "text-white" : "text-black"
            )}>
              <span className="font-bold">Content+</span> <span className="font-light">By Pujoops</span>
            </h2>
            <p className={cn(
              "text-sm transition-colors",
              theme === 'dark' ? "text-zinc-500" : "text-zinc-400"
            )}>{t.enterCodeDesc}</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <input 
                type="text"
                placeholder={t.accessCodePlaceholder}
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                className={cn(
                  "w-full border rounded-xl px-4 py-3 transition-all focus:outline-none",
                  theme === 'dark' 
                    ? "bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-700 focus:border-zinc-600" 
                    : "bg-zinc-50 border-zinc-200 text-black placeholder:text-zinc-400 focus:border-zinc-400"
                )}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Zap className={cn(
                  "w-4 h-4 transition-colors", 
                  accessCode 
                    ? (theme === 'dark' ? "text-white" : "text-black") 
                    : (theme === 'dark' ? "text-zinc-800" : "text-zinc-200")
                )} />
              </div>
            </div>
            
            {error && (
              <div className="flex items-center gap-2 text-red-500 text-xs bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                <AlertCircle className="w-3 h-3" />
                {error}
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2">
              <button 
                onClick={handleVerify}
                className={cn(
                  "w-full font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2",
                  theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                )}
              >
                {t.verifyBtn}
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => { setAccessCode(''); handleVerify(); }}
                className={cn(
                  "w-full bg-transparent text-sm py-2 transition-colors",
                  theme === 'dark' ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-400 hover:text-zinc-600"
                )}
              >
                {t.trialModeBtn}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen font-sans selection:bg-white selection:text-black transition-colors duration-300 flex justify-center",
      theme === 'dark' ? "bg-[#050505]" : "bg-white"
    )}>
      <div className={cn(
        "w-full max-w-4xl min-h-screen flex flex-col transition-colors duration-300",
        theme === 'dark' ? "text-zinc-300" : "text-zinc-700"
      )}>
        {/* Header */}
        <header className={cn(
          "sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-300",
          theme === 'dark' ? "border-zinc-900 bg-black/80" : "border-zinc-200 bg-white/80"
        )}>
          <div className="px-4 sm:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className={cn(
              "w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-colors",
              theme === 'dark' ? "bg-white" : "bg-black"
            )}>
              <Logo className={cn("w-4 h-4 sm:w-5 sm:h-5", theme === 'dark' ? "text-black" : "text-white")} />
            </div>
            <div className="flex flex-col">
              <h1 className={cn(
                "text-sm sm:text-lg font-medium tracking-tight transition-colors leading-none",
                theme === 'dark' ? "text-white" : "text-black"
              )}>
                {t.title} <span className="text-zinc-600 font-light hidden sm:inline">{t.by}</span>
              </h1>
              <span className="text-[8px] text-zinc-500 font-mono sm:hidden leading-none mt-0.5">
                {t.by}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-6">
            {/* Language Toggle */}
            <div className="flex items-center gap-1 bg-zinc-900/10 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 dark:bg-zinc-900/50">
              <button 
                onClick={() => setLanguage('id')}
                className={cn(
                  "px-2 py-1 rounded-lg text-[10px] font-bold transition-all",
                  language === 'id' 
                    ? "bg-white text-black shadow-sm dark:bg-zinc-800 dark:text-white" 
                    : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                )}
              >
                {t.id}
              </button>
              <button 
                onClick={() => setLanguage('en')}
                className={cn(
                  "px-2 py-1 rounded-lg text-[10px] font-bold transition-all",
                  language === 'en' 
                    ? "bg-white text-black shadow-sm dark:bg-zinc-800 dark:text-white" 
                    : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                )}
              >
                {t.en}
              </button>
            </div>

            {/* Theme Toggle */}
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all text-[10px] font-bold uppercase tracking-widest",
                theme === 'dark' 
                  ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white" 
                  : "bg-white border-zinc-200 text-zinc-500 hover:text-black shadow-sm"
              )}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.light}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.dark}</span>
                </>
              )}
            </button>

            {/* Cloud Sync Indicator */}
            {isVerified && (
              <div className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all text-[10px] font-bold uppercase tracking-widest",
                theme === 'dark' 
                  ? "bg-zinc-900 border-zinc-800 text-zinc-500" 
                  : "bg-white border-zinc-200 text-zinc-400 shadow-sm"
              )}>
                <div className={cn(
                  "w-1.5 h-1.5 rounded-full animate-pulse",
                  isSyncing ? "bg-amber-500" : "bg-emerald-500"
                )} />
                <span className="hidden sm:inline">
                  {isSyncing ? "Syncing..." : "Cloud Active"}
                </span>
              </div>
            )}

            {/* History Button */}
            <button 
              onClick={() => setShowHistoryModal(true)}
              className={cn(
                "p-2 rounded-xl border transition-all hover:scale-105 active:scale-95",
                theme === 'dark' 
                  ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white" 
                  : "bg-white border-zinc-200 text-zinc-500 hover:text-black shadow-sm"
              )}
            >
              <History className="w-3.5 h-3.5" />
            </button>

            {!isVerified && (
              <div className={cn(
                "px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold flex items-center gap-2",
                theme === 'dark' ? "bg-zinc-800 text-zinc-500" : "bg-zinc-200 text-zinc-500"
              )}>
                <Lock className="w-3 h-3" />
                {t.trialMode}
              </div>
            )}
          </div>
        </div>
      </header>

        <main className="px-4 sm:px-10 py-8 sm:py-12 space-y-12 sm:space-y-16 flex-1">
        {/* Sidebar Controls */}
        <aside className="space-y-8 sm:space-y-10">
          <div className="text-center space-y-3 sm:space-y-4 px-2 sm:px-4">
            <h2 className={cn(
              "text-3xl sm:text-4xl lg:text-6xl font-black tracking-tighter leading-[1.1] transition-colors",
              theme === 'dark' ? "text-white" : "text-black"
            )}>
              {dynamicHeadline || t.headline}
            </h2>
            <p className="text-zinc-500 text-base sm:text-lg font-medium">{dynamicSubheadline || t.subheadline}</p>
            
            {promoText && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "inline-block px-6 py-2 rounded-2xl border font-bold text-xs uppercase tracking-[0.2em] mt-4",
                  theme === 'dark' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-emerald-50 border-emerald-100 text-emerald-600"
                )}
              >
                {promoText}
              </motion.div>
            )}
          </div>

          <section className="space-y-6">
            <div className="space-y-4 relative">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-2">
                  {t.uac}
                  <button 
                    onClick={() => setShowUacInfo(!showUacInfo)}
                    className="text-zinc-700 hover:text-zinc-400 transition-colors"
                  >
                    <Info className="w-3 h-3" />
                  </button>
                </label>
              </div>

              <AnimatePresence>
                {showUacInfo && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className={cn(
                      "absolute z-30 left-0 right-0 -top-32 p-4 border rounded-2xl shadow-2xl backdrop-blur-xl",
                      theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={cn(
                        "text-[10px] font-bold uppercase tracking-widest",
                        theme === 'dark' ? "text-white" : "text-black"
                      )}>{t.uac}</h4>
                      <button onClick={() => setShowUacInfo(false)} className="text-zinc-500 hover:text-white">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      {t.uacInfo}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <input 
                  type="text"
                  placeholder="6-digit UAC"
                  value={uacCode}
                  onChange={(e) => setUacCode(e.target.value)}
                  className={cn(
                    "w-full sm:w-1/3 border rounded-2xl px-4 py-3 transition-all text-xs focus:outline-none",
                    theme === 'dark' 
                      ? "bg-zinc-900/50 text-white placeholder:text-zinc-700 border-zinc-800 focus:border-zinc-600" 
                      : "bg-white text-black placeholder:text-zinc-300 border-zinc-200 focus:border-zinc-400"
                  )}
                />
                <div className="flex-1 w-full">
                  {isUnlimited ? (
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.uacUnlimited}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-tight block">
                      {dailyGenerations >= generationLimit 
                        ? t.uacEmpty 
                        : `${t.uacTrial}: ${generationLimit - dailyGenerations}x`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.coreTopic}</label>
                <motion.button
                  onClick={() => setShowTopicInfo(true)}
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className={cn(
                    "p-1 rounded-full transition-colors",
                    theme === 'dark' ? "text-blue-400 hover:bg-blue-400/10" : "text-blue-500 hover:bg-blue-500/10"
                  )}
                >
                  <Info className="w-3 h-3" />
                </motion.button>
              </div>
              <textarea 
                placeholder={t.topicPlaceholder}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className={cn(
                  "w-full border rounded-2xl p-4 transition-colors min-h-[120px] resize-none focus:outline-none",
                  theme === 'dark'
                    ? "bg-zinc-900/50 text-white placeholder:text-zinc-700 border-zinc-800 focus:border-zinc-600"
                    : "bg-white text-black placeholder:text-zinc-300 border-zinc-200 focus:border-zinc-400"
                )}
              />
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.startDate}</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600 pointer-events-none" />
                  <input 
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={cn(
                      "w-full max-w-[180px] border rounded-2xl pl-10 pr-4 py-2.5 transition-colors focus:outline-none text-xs",
                      theme === 'dark'
                        ? "bg-zinc-900/50 text-white border-zinc-800 focus:border-zinc-600 [color-scheme:dark]"
                        : "bg-white text-black border-zinc-200 focus:border-zinc-400 [color-scheme:light]"
                    )}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.skipDays}</label>
                <div className="flex flex-wrap gap-1.5">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSkippedDays(prev => 
                          prev.includes(idx) ? prev.filter(d => d !== idx) : [...prev, idx]
                        )
                      }}
                      className={cn(
                        "w-9 h-9 rounded-xl text-[10px] font-bold transition-all border",
                        skippedDays.includes(idx)
                          ? "bg-white text-black border-white dark:bg-white dark:text-black"
                          : theme === 'dark'
                            ? "bg-zinc-900/50 text-zinc-600 border-zinc-800 hover:border-zinc-700"
                            : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300"
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-start gap-x-2 gap-y-4">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.targetAudience}</label>
                <div className="flex items-center gap-2">
                  {[t.male, t.female].map((gender) => (
                    <button
                      key={gender}
                      onClick={() => {
                        if (selectedGenders.includes(gender)) {
                          if (selectedGenders.length > 1) {
                            setSelectedGenders(selectedGenders.filter(g => g !== gender));
                          }
                        } else {
                          setSelectedGenders([...selectedGenders, gender]);
                        }
                      }}
                      className={cn(
                        "px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border",
                        selectedGenders.includes(gender) 
                          ? "bg-white text-black border-white dark:bg-white dark:text-black" 
                          : theme === 'dark'
                            ? "bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:border-zinc-600"
                            : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300"
                      )}
                    >
                      {gender}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.ageRange}</label>
                <div className="flex items-center">
                  <input 
                    type="text"
                    placeholder={t.ageRangePlaceholder}
                    value={ageRange}
                    onChange={(e) => setAgeRange(e.target.value)}
                    className={cn(
                      "w-28 border rounded-xl px-3 py-2 text-[10px] font-bold transition-all focus:outline-none",
                      theme === 'dark'
                        ? "bg-zinc-900/50 text-white border-zinc-800 focus:border-zinc-600"
                        : "bg-white text-black border-zinc-200 focus:border-zinc-400"
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.formats}</label>
              <div className="flex flex-wrap items-center gap-3">
                {['Single Feed', 'Carousel', 'Reels'].map((format) => (
                  <div key={format} className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (selectedFormats.includes(format)) {
                          if (selectedFormats.length > 1) {
                            setSelectedFormats(selectedFormats.filter(f => f !== format));
                          }
                        } else {
                          setSelectedFormats([...selectedFormats, format]);
                        }
                      }}
                      className={cn(
                        "px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border",
                        selectedFormats.includes(format) 
                          ? "bg-white text-black border-white dark:bg-white dark:text-black" 
                          : theme === 'dark'
                            ? "bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:border-zinc-600"
                            : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300"
                      )}
                    >
                      {format}
                    </button>
                    
                    {format === 'Reels' && selectedFormats.includes('Reels') && (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-1.5"
                      >
                        <div className="relative">
                          <input 
                            type="number"
                            min="1"
                            value={reelsDuration}
                            onChange={(e) => setReelsDuration(e.target.value)}
                            className={cn(
                              "w-16 border rounded-xl px-2 py-1.5 text-[10px] font-bold transition-colors focus:outline-none text-center",
                              theme === 'dark'
                                ? "bg-zinc-900/50 text-white border-zinc-800 focus:border-zinc-600"
                                : "bg-white text-black border-zinc-200 focus:border-zinc-400"
                            )}
                          />
                        </div>
                        <select
                          value={reelsDurationUnit}
                          onChange={(e) => setReelsDurationUnit(e.target.value as any)}
                          className={cn(
                            "border rounded-xl px-2 py-1.5 text-[10px] font-bold transition-colors focus:outline-none cursor-pointer",
                            theme === 'dark'
                              ? "bg-zinc-900/50 text-white border-zinc-800 focus:border-zinc-600"
                              : "bg-white text-black border-zinc-200 focus:border-zinc-400"
                          )}
                        >
                          <option value="seconds">{t.seconds}</option>
                          <option value="minutes">{t.minutes}</option>
                        </select>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 relative">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.funnelVolume}</label>
              
              <AnimatePresence>
                {activeInfo && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className={cn(
                      "absolute z-20 left-0 right-0 -top-24 p-4 border rounded-2xl shadow-2xl backdrop-blur-xl",
                      theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={cn(
                        "text-[10px] font-bold uppercase tracking-widest",
                        theme === 'dark' ? "text-white" : "text-black"
                      )}>{t.funnel[activeInfo as keyof typeof t.funnel].title}</h4>
                      <button onClick={() => setActiveInfo(null)} className="text-zinc-500 hover:text-white">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      {t.funnel[activeInfo as keyof typeof t.funnel].desc}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between sm:justify-start gap-1">
                    <span className="text-[9px] text-zinc-600 uppercase">TOFU</span>
                    <button onClick={() => setActiveInfo('TOFU')} className="text-zinc-800 hover:text-zinc-500 transition-colors">
                      <Info className="w-2.5 h-2.5" />
                    </button>
                  </div>
                  <MinimalNumberInput 
                    disabled={!isVerified}
                    value={isVerified ? tofuCount : 1}
                    onChange={(val) => setTofuCount(val)}
                    min={0}
                    max={50}
                    theme={theme}
                    className="w-full"
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between sm:justify-start gap-1">
                    <span className="text-[9px] text-zinc-600 uppercase">MOFU</span>
                    <button onClick={() => setActiveInfo('MOFU')} className="text-zinc-800 hover:text-zinc-500 transition-colors">
                      <Info className="w-2.5 h-2.5" />
                    </button>
                  </div>
                  <MinimalNumberInput 
                    disabled={!isVerified}
                    value={isVerified ? mofuCount : 0}
                    onChange={(val) => setMofuCount(val)}
                    min={0}
                    max={50}
                    theme={theme}
                    className="w-full"
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between sm:justify-start gap-1">
                    <span className="text-[9px] text-zinc-600 uppercase">BOFU</span>
                    <button onClick={() => setActiveInfo('BOFU')} className="text-zinc-800 hover:text-zinc-500 transition-colors">
                      <Info className="w-2.5 h-2.5" />
                    </button>
                  </div>
                  <MinimalNumberInput 
                    disabled={!isVerified}
                    value={isVerified ? bofuCount : 0}
                    onChange={(val) => setBofuCount(val)}
                    min={0}
                    max={50}
                    theme={theme}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.characterVoice}</label>
              <div className="relative">
                <select 
                  value={characterVoice}
                  onChange={(e) => setCharacterVoice(e.target.value)}
                  className={cn(
                    "w-full border rounded-xl px-4 py-3 text-xs focus:outline-none appearance-none transition-colors cursor-pointer",
                    theme === 'dark'
                      ? "bg-zinc-900/50 text-white border-zinc-800 focus:border-zinc-600"
                      : "bg-white text-black border-zinc-200 focus:border-zinc-400"
                  )}
                >
                  {t.voices.map(voice => (
                    <option 
                      key={voice} 
                      value={voice}
                      className={theme === 'dark' ? "bg-zinc-900 text-white" : "bg-white text-black"}
                    >
                      {voice}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <ChevronDown className={cn("w-3.5 h-3.5 opacity-30", theme === 'dark' ? "text-white" : "text-black")} />
                </div>
              </div>
            </div>

            <div className="space-y-2 relative">
              <div className="flex gap-2 items-center">
                <label className="flex-1 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.hookDistribution}</label>
                <div className="w-24 flex justify-center">
                  <span className={cn(
                    "text-[10px] font-bold",
                    hookSlots.reduce((a, b) => a + b.percentage, 0) === 100 ? "text-emerald-500" : "text-red-500"
                  )}>
                    {hookSlots.reduce((a, b) => a + b.percentage, 0)}%
                  </span>
                </div>
              </div>

              <AnimatePresence>
                {activeHookInfo && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className={cn(
                      "absolute z-20 left-0 right-0 -top-32 p-4 border rounded-2xl shadow-2xl backdrop-blur-xl",
                      theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={cn(
                        "text-[10px] font-bold uppercase tracking-widest",
                        theme === 'dark' ? "text-white" : "text-black"
                      )}>{t.hooks[activeHookInfo as keyof typeof t.hooks].title}</h4>
                      <button onClick={() => setActiveHookInfo(null)} className="text-zinc-500 hover:text-white">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <p className={cn(
                      "text-[11px] leading-relaxed mb-2",
                      theme === 'dark' ? "text-zinc-300" : "text-zinc-600"
                    )}>
                      {t.hooks[activeHookInfo as keyof typeof t.hooks].desc}
                    </p>
                    <div className={cn(
                      "p-2 rounded-lg border",
                      theme === 'dark' ? "bg-black/60 border-zinc-800" : "bg-zinc-50 border-zinc-200"
                    )}>
                      <span className={cn(
                        "text-[9px] uppercase tracking-widest font-bold block mb-1",
                        theme === 'dark' ? "text-zinc-500" : "text-zinc-400"
                      )}>Example</span>
                      <p className={cn(
                        "text-[10px] italic",
                        theme === 'dark' ? "text-zinc-200" : "text-zinc-700"
                      )}>"{t.hooks[activeHookInfo as keyof typeof t.hooks].example}"</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-3">
                {hookSlots.map((slot, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                    <div className={cn(
                      "flex-1 flex gap-2 items-center border rounded-xl px-3 py-2 transition-colors",
                      theme === 'dark' ? "bg-zinc-900/50 border-zinc-800" : "bg-white border-zinc-200"
                    )}>
                      <select 
                        value={slot.type}
                          onChange={(e) => {
                            const newSlots = [...hookSlots];
                            newSlots[idx].type = e.target.value;
                            setHookSlots(newSlots);
                          }}
                          className={cn(
                            "flex-1 bg-transparent text-xs focus:outline-none appearance-none cursor-pointer",
                            theme === 'dark' ? "text-white" : "text-black"
                          )}
                        >
                          {HOOK_TYPES.map(t => (
                            <option 
                              key={t} 
                              value={t}
                              className={theme === 'dark' ? "bg-zinc-900 text-white" : "bg-white text-black"}
                            >
                              {t}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => setActiveHookInfo(slot.type as any)}
                            className={cn(
                              "p-1 rounded-md transition-colors",
                              theme === 'dark' ? "text-zinc-500 hover:text-white hover:bg-zinc-800" : "text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
                            )}
                          >
                            <Info className="w-3 h-3" />
                          </button>
                          <ChevronDown className={cn("w-3 h-3 opacity-30", theme === 'dark' ? "text-white" : "text-black")} />
                        </div>
                    </div>
                    <MinimalNumberInput 
                      value={slot.percentage}
                      onChange={(val) => {
                        const newSlots = [...hookSlots];
                        newSlots[idx].percentage = val;
                        setHookSlots(newSlots);
                      }}
                      className="w-full sm:w-24"
                      min={0}
                      max={100}
                      theme={theme}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.generationMode}</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={() => setGenerationMode('basic')}
                  className={cn(
                    "px-4 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all border flex flex-col items-center gap-1 text-center",
                    generationMode === 'basic' 
                      ? "bg-white text-black border-white dark:bg-white dark:text-black" 
                      : theme === 'dark'
                        ? "bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:border-zinc-600"
                        : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300"
                  )}
                >
                  <span>{t.basicMode}</span>
                  <span className="text-[8px] opacity-60 normal-case font-normal">{t.basicDesc}</span>
                </button>
                <button
                  onClick={() => setGenerationMode('humanis')}
                  className={cn(
                    "px-4 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all border flex flex-col items-center gap-1 text-center",
                    generationMode === 'humanis' 
                      ? "bg-white text-black border-white dark:bg-white dark:text-black" 
                      : theme === 'dark'
                        ? "bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:border-zinc-600"
                        : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300"
                  )}
                >
                  <span>{t.humanisMode}</span>
                  <span className="text-[8px] opacity-60 normal-case font-normal">{t.humanisDesc}</span>
                </button>
              </div>
              {generationMode === 'humanis' && (
                <p className="text-[9px] text-zinc-600 italic text-center">{t.humanisNote}</p>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={runAssessment}
                disabled={isGenerating || isAssessing}
                className={cn(
                  "w-full font-bold py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest border",
                  theme === 'dark' 
                    ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600" 
                    : "bg-zinc-50 border-zinc-200 text-zinc-500 hover:text-black hover:border-zinc-300"
                )}
              >
                {isAssessing ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <ClipboardCheck className="w-3 h-3" />
                )}
                {t.assessment}
              </button>

              <button 
                onClick={generateContent}
                disabled={isGenerating || !topic || hookSlots.reduce((a, b) => a + b.percentage, 0) !== 100 || selectedFormats.length === 0}
                className={cn(
                  "w-full font-bold py-4 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group",
                  theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                )}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    {t.generating}
                  </>
                ) : (
                  <>
                    <Flame className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    {t.generateBtn}
                  </>
                )}
              </button>
            </div>
          </section>

          <div className={cn(
            "p-6 rounded-2xl border space-y-4 transition-colors",
            theme === 'dark' ? "bg-zinc-900/20 border-zinc-800/50" : "bg-white border-zinc-200 shadow-sm"
          )}>
            <h3 className={cn(
              "text-xs font-bold uppercase tracking-widest flex items-center gap-2",
              theme === 'dark' ? "text-white" : "text-black"
            )}>
              <Instagram className="w-4 h-4" />
              {t.creatorNote}
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              {t.creatorDesc}
            </p>
          </div>
        </aside>

        {/* Content Display */}
        <section className="space-y-8">
          <AnimatePresence mode="wait">
            {generatedContent.length > 0 ? (
              <motion.div 
                key="results"
                id="strategy-output"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Revision Input */}
                <div className={cn(
                  "p-6 rounded-3xl border transition-all space-y-4",
                  theme === 'dark' ? "bg-zinc-900/30 border-zinc-800/50" : "bg-white border-zinc-200 shadow-sm"
                )}>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-xl flex items-center justify-center",
                      theme === 'dark' ? "bg-zinc-800 text-white" : "bg-zinc-100 text-black"
                    )}>
                      <RefreshCw className={cn("w-4 h-4", isRevising && "animate-spin")} />
                    </div>
                    <div>
                      <h3 className={cn("text-sm font-bold uppercase tracking-widest", theme === 'dark' ? "text-white" : "text-black")}>
                        {t.revisionTitle}
                      </h3>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-medium">
                        {isRevising ? t.revising : "Refine your strategy"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input 
                      type="text"
                      placeholder={t.revisionPlaceholder}
                      value={revisionPrompt}
                      onChange={(e) => setRevisionPrompt(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleRevision()}
                      className={cn(
                        "flex-1 border rounded-2xl px-4 py-3 transition-all text-xs focus:outline-none",
                        theme === 'dark' 
                          ? "bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-700 focus:border-zinc-600" 
                          : "bg-zinc-50 border-zinc-200 text-black placeholder:text-zinc-400 focus:border-zinc-400"
                      )}
                    />
                    <button 
                      onClick={handleRevision}
                      disabled={isRevising || !revisionPrompt}
                      className={cn(
                        "px-6 py-3 rounded-2xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2",
                        isRevising || !revisionPrompt
                          ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                          : theme === 'dark' 
                            ? "bg-white text-black hover:bg-zinc-200" 
                            : "bg-black text-white hover:bg-zinc-800"
                      )}
                    >
                      {isRevising ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          {t.revising}
                        </>
                      ) : (
                        <>
                          <Send className="w-3 h-3" />
                          {t.revisionBtn}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                    <h2 className={cn(
                      "text-xl sm:text-2xl font-light tracking-tight",
                      theme === 'dark' ? "text-white" : "text-black"
                    )}>{t.outputTitle}</h2>
                    
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "flex p-1 rounded-xl border transition-all",
                        theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-zinc-100 border-zinc-200"
                      )}>
                        <button 
                          onClick={() => setViewMode('table')}
                          className={cn(
                            "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                            viewMode === 'table' 
                              ? (theme === 'dark' ? "bg-white text-black shadow-lg shadow-white/10" : "bg-black text-white shadow-lg shadow-black/10")
                              : (theme === 'dark' ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-400 hover:text-zinc-600")
                          )}
                        >
                          Table
                        </button>
                        <button 
                          onClick={() => setViewMode('calendar')}
                          className={cn(
                            "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                            viewMode === 'calendar' 
                              ? (theme === 'dark' ? "bg-white text-black shadow-lg shadow-white/10" : "bg-black text-white shadow-lg shadow-black/10")
                              : (theme === 'dark' ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-400 hover:text-zinc-600")
                          )}
                        >
                          Calendar
                        </button>
                      </div>

                      <button 
                        onClick={() => setIsStrategyMinimized(!isStrategyMinimized)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
                          theme === 'dark' 
                            ? "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white" 
                            : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-black"
                        )}
                      >
                        {isStrategyMinimized ? (
                          <>
                            <ChevronDown className="w-3 h-3" />
                            Expand
                          </>
                        ) : (
                          <>
                            <ChevronUp className="w-3 h-3" />
                            Minimize
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                      onClick={copyToClipboard}
                      className={cn(
                        "flex-1 sm:p-2 py-2 rounded-lg border transition-colors flex items-center justify-center gap-2 sm:gap-0",
                        theme === 'dark' ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white" : "bg-white border-zinc-200 text-zinc-500 hover:text-black shadow-sm"
                      )}
                      title={t.copyMd}
                    >
                      <Copy className="w-4 h-4" />
                      <span className="sm:hidden text-[10px] font-bold uppercase tracking-widest">{t.copyMd}</span>
                    </button>
                    <button 
                      onClick={downloadCsv}
                      className={cn(
                        "flex-1 sm:p-2 py-2 rounded-lg border transition-colors flex items-center justify-center gap-2 sm:gap-0",
                        theme === 'dark' ? "bg-white border-zinc-800 text-black hover:bg-zinc-200" : "bg-black border-zinc-200 text-white hover:bg-zinc-800 shadow-sm"
                      )}
                      title={t.downloadCsv}
                    >
                      <Download className="w-4 h-4" />
                      <span className="sm:hidden text-[10px] font-bold uppercase tracking-widest">CSV</span>
                    </button>
                  </div>
                </div>

                {/* Table/List Wrapper */}
                <div className="overflow-hidden">
                  {viewMode === 'calendar' ? (
                    <CalendarView 
                      content={generatedContent}
                      onUpdateContent={(newContent) => {
                        setGeneratedContent(newContent);
                        localStorage.setItem('generatedContent', JSON.stringify(newContent));
                      }}
                      theme={theme}
                      language={language}
                    />
                  ) : (
                    <>
                      {/* Desktop Table */}
                  <div className={cn(
                    "hidden sm:block overflow-x-auto rounded-2xl border backdrop-blur-sm transition-colors",
                    theme === 'dark' ? "border-zinc-800 bg-zinc-900/20" : "border-zinc-200 bg-white shadow-sm"
                  )}>
                    <table className="w-full text-left border-collapse min-w-[1000px]">
                      <thead>
                        <tr className={cn(
                          "border-b transition-colors",
                          theme === 'dark' ? "border-zinc-800 bg-zinc-900/50" : "border-zinc-100 bg-zinc-50"
                        )}>
                          <th className="p-4 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.no}</th>
                          <th className="p-4 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.schedule}</th>
                          <th className="p-4 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.type}</th>
                          <th className="p-4 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.hook}</th>
                          <th className="p-4 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.headlineCol}</th>
                          <th className="p-4 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.formatCol}</th>
                          <th className="p-4 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.actions}</th>
                        </tr>
                      </thead>
                      <tbody className={cn(
                        "divide-y transition-colors",
                        theme === 'dark' ? "divide-zinc-800/50" : "divide-zinc-100"
                      )}>
                        <AnimatePresence initial={false}>
                          {(isStrategyMinimized ? generatedContent.slice(0, 4) : generatedContent).map((row) => (
                            <motion.tr 
                              key={row.no}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              layout
                              className={cn(
                                "transition-colors group",
                                theme === 'dark' ? "hover:bg-zinc-800/20" : "hover:bg-zinc-50"
                              )}
                            >
                              <td className="p-4 text-sm font-mono text-zinc-500">{row.no}</td>
                              <td className="p-4">
                                <div className={cn(
                                  "text-sm font-medium",
                                  theme === 'dark' ? "text-white" : "text-black"
                                )}>{row.hari}</div>
                                <div className="text-[10px] text-zinc-500">{row.tanggal}</div>
                              </td>
                              <td className="p-4">
                                <span className={cn(
                                  "px-2 py-0.5 rounded text-[10px] font-bold",
                                  row.jenis.includes('TOFU') ? "bg-orange-500/10 text-orange-500" :
                                  row.jenis.includes('MOFU') ? "bg-blue-500/10 text-blue-500" :
                                  "bg-purple-500/10 text-purple-500"
                                )}>
                                  {row.jenis}
                                </span>
                              </td>
                              <td className="p-4 text-xs font-medium text-zinc-400">{row.hookType}</td>
                              <td className={cn(
                                "p-4 text-sm max-w-xs truncate",
                                theme === 'dark' ? "text-white" : "text-black"
                              )}>
                                {row.headline}
                              </td>
                              <td className="p-4">
                                <div className="flex items-center gap-2 text-xs text-zinc-500">
                                  <MoreHorizontal className="w-3 h-3" />
                                  {row.format}
                                </div>
                              </td>
                              <td className="p-4">
                                <button className="text-zinc-600 hover:text-white transition-colors">
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              </td>
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile List View */}
                  <div className="sm:hidden space-y-4">
                    <AnimatePresence initial={false}>
                      {(isStrategyMinimized ? generatedContent.slice(0, 4) : generatedContent).map((row) => (
                        <motion.div
                          key={row.no}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className={cn(
                            "p-4 rounded-2xl border space-y-3 transition-colors",
                            theme === 'dark' ? "bg-zinc-900/40 border-zinc-800" : "bg-white border-zinc-200 shadow-sm"
                          )}
                        >
                          <div className="flex items-center justify-between border-b border-zinc-800/50 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-zinc-500">#{row.no}</span>
                              <span className="text-xs text-zinc-400">{row.tanggal}</span>
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">
                              {row.hookType}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <p className={cn(
                              "text-sm font-medium leading-relaxed",
                              theme === 'dark' ? "text-white" : "text-black"
                            )}>
                              {row.headline}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                              <span>Format:</span>
                              <span className={theme === 'dark' ? "text-zinc-300" : "text-zinc-700"}>
                                {row.format || 'Reels/Carousel'}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </>
              )}
            </div>

                {/* Detailed View (Optional/Selected) */}
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <h3 className={cn(
                      "text-lg font-light",
                      theme === 'dark' ? "text-white" : "text-black"
                    )}>{t.fullBreakdown}</h3>
                    <button 
                      onClick={() => setIsBreakdownMinimized(!isBreakdownMinimized)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
                        theme === 'dark' 
                          ? "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white" 
                          : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-black"
                      )}
                    >
                      {isBreakdownMinimized ? (
                        <>
                          <ChevronDown className="w-3 h-3" />
                          Expand
                        </>
                      ) : (
                        <>
                          <ChevronUp className="w-3 h-3" />
                          Minimize
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <AnimatePresence initial={false}>
                      {(isBreakdownMinimized ? generatedContent.slice(0, 4) : generatedContent).map((row) => (
                        <motion.div 
                          key={row.no}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          layout
                          className={cn(
                            "p-6 rounded-3xl border space-y-4 transition-colors",
                            theme === 'dark' ? "bg-zinc-900/40 border-zinc-800" : "bg-white border-zinc-200 shadow-sm"
                          )}
                        >
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{row.tujuan}</span>
                              <h4 className={cn(
                                "text-lg font-medium leading-tight",
                                theme === 'dark' ? "text-white" : "text-black"
                              )}>{row.headline}</h4>
                            </div>
                            <div className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono transition-colors",
                              theme === 'dark' ? "bg-zinc-800 text-zinc-400" : "bg-zinc-100 text-zinc-500"
                            )}>
                              {row.no}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">{t.narrative}</label>
                            <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">{row.fullNarrative}</p>
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">{t.caption}</label>
                            <div className={cn(
                              "p-3 rounded-xl border text-xs font-mono whitespace-pre-wrap transition-colors",
                              theme === 'dark' ? "bg-black/40 border-zinc-800/50 text-zinc-500" : "bg-zinc-50 border-zinc-100 text-zinc-600"
                            )}>
                              {row.caption}
                            </div>
                          </div>

                          <div className={cn(
                            "pt-4 border-t flex items-center justify-between transition-colors",
                            theme === 'dark' ? "border-zinc-800/50" : "border-zinc-100"
                          )}>
                            <div className="text-[10px] text-zinc-600 italic">{t.visual}: {row.visualNotes}</div>
                            <a href={row.refLink} target="_blank" rel="noopener noreferrer" className={cn(
                              "text-[10px] hover:underline flex items-center gap-1 transition-colors",
                              theme === 'dark' ? "text-white" : "text-black"
                            )}>
                              {t.reference} <ChevronRight className="w-3 h-3" />
                            </a>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* CSV Block */}
                <div className="space-y-4">
                  <h3 className={cn(
                    "text-lg font-light",
                    theme === 'dark' ? "text-white" : "text-black"
                  )}>{t.rawData}</h3>
                  <pre className={cn(
                    "p-6 rounded-2xl border text-[10px] font-mono overflow-x-auto transition-colors",
                    theme === 'dark' ? "bg-zinc-950 border-zinc-800 text-zinc-500" : "bg-zinc-50 border-zinc-200 text-zinc-600"
                  )}>
                    {csvData}
                  </pre>
                  <div className="flex flex-col items-center gap-4 pt-4">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={downloadCsv}
                        disabled={!isUnlimited && downloadCount >= downloadLimit}
                        className={cn(
                          "flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-sm transition-all shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
                          theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                        )}
                      >
                        <Download className="w-5 h-5" />
                        {t.downloadCsv}
                      </button>
                      <button 
                        onClick={() => setShowTutorialModal(true)}
                        className={cn(
                          "p-4 rounded-2xl border transition-all hover:scale-105 active:scale-95",
                          theme === 'dark' ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white" : "bg-white border-zinc-200 text-zinc-500 hover:text-black shadow-sm"
                        )}
                        title="Tutorial Setting Table"
                      >
                        <Info className="w-5 h-5" />
                      </button>
                    </div>
                    {!isUnlimited && (
                      <p className="text-[10px] text-zinc-500 italic text-center max-w-xs">
                        {hasSubmittedTestimonial 
                          ? `Bonus Testimoni: Tersisa ${Math.max(0, 10 - bonusDownloadUsed)}x bonus download.`
                          : t.downloadLimitNote}
                      </p>
                    )}
                  </div>
                </div>

              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={cn(
                  "min-h-[400px] sm:h-[600px] flex flex-col items-center justify-center text-center p-6 space-y-6 border-2 border-dashed rounded-[40px] transition-colors",
                  theme === 'dark' ? "border-zinc-900" : "border-zinc-200"
                )}
              >
                <div className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center transition-colors",
                  theme === 'dark' ? "bg-zinc-900" : "bg-zinc-100"
                )}>
                  <Zap className={cn("w-8 h-8", theme === 'dark' ? "text-zinc-700" : "text-zinc-300")} />
                </div>
                <div className="space-y-2">
                  <h2 className={cn(
                    "text-xl font-medium transition-colors",
                    theme === 'dark' ? "text-white" : "text-black"
                  )}>{t.readyTitle}</h2>
                  <p className="text-zinc-500 text-sm max-w-xs mx-auto">
                    {t.readyDesc}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Testimonial Section - Always Visible */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-12 border-t border-zinc-800/50">
            {/* Column 1: Submit Testimonial */}
            <div className={cn(
              "p-8 rounded-[32px] border space-y-6 transition-colors",
              theme === 'dark' ? "bg-zinc-900/40 border-zinc-800" : "bg-white border-zinc-200 shadow-sm"
            )}>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-pink-500/10 flex items-center justify-center">
                    <Heart className="w-5 h-5 text-pink-500 fill-pink-500" />
                  </div>
                  <h3 className={cn(
                    "text-xl font-medium",
                    theme === 'dark' ? "text-white" : "text-black"
                  )}>Beri Testimoni</h3>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Suka dengan Content +? Berikan testimoni jujur Anda dan dapatkan bonus <span className="text-pink-500 font-bold">10x Download</span> & <span className="text-pink-500 font-bold">10x Generate Gratis</span> (berlaku 1x)!
                </p>
              </div>

              <div className="space-y-4">
                {/* Rating */}
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setTestimonialForm(prev => ({ ...prev, rating: star }))}
                      className="transition-transform active:scale-90"
                    >
                      <Heart 
                        className={cn(
                          "w-6 h-6 transition-colors",
                          star <= testimonialForm.rating 
                            ? "text-pink-500 fill-pink-500" 
                            : "text-zinc-700 hover:text-pink-400"
                        )} 
                      />
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-2">
                      <User className="w-3 h-3" /> Nama Lengkap
                    </label>
                    <input 
                      type="text"
                      required
                      value={testimonialForm.name}
                      onChange={(e) => setTestimonialForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Contoh: Budi Santoso"
                      className={cn(
                        "w-full px-4 py-3 rounded-xl border text-xs focus:outline-none transition-all",
                        theme === 'dark' ? "bg-zinc-950/50 border-zinc-800 text-white focus:border-pink-500/50" : "bg-zinc-50 border-zinc-200 text-black focus:border-pink-500/50"
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-2">
                      <Briefcase className="w-3 h-3" /> Pekerjaan
                    </label>
                    <input 
                      type="text"
                      required
                      value={testimonialForm.job}
                      onChange={(e) => setTestimonialForm(prev => ({ ...prev, job: e.target.value }))}
                      placeholder="Contoh: Content Creator"
                      className={cn(
                        "w-full px-4 py-3 rounded-xl border text-xs focus:outline-none transition-all",
                        theme === 'dark' ? "bg-zinc-950/50 border-zinc-800 text-white focus:border-pink-500/50" : "bg-zinc-50 border-zinc-200 text-black focus:border-pink-500/50"
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-2">
                    <MessageSquare className="w-3 h-3" /> Testimoni Singkat
                  </label>
                  <textarea 
                    required
                    value={testimonialForm.text}
                    onChange={(e) => setTestimonialForm(prev => ({ ...prev, text: e.target.value }))}
                    placeholder="Apa yang paling Anda sukai dari aplikasi ini?"
                    className={cn(
                      "w-full px-4 py-3 rounded-xl border text-xs focus:outline-none transition-all resize-none h-24",
                      theme === 'dark' ? "bg-zinc-950/50 border-zinc-800 text-white focus:border-pink-500/50" : "bg-zinc-50 border-zinc-200 text-black focus:border-pink-500/50"
                    )}
                  />
                </div>

                <button 
                  onClick={() => {
                    if (!testimonialForm.name || !testimonialForm.job || !testimonialForm.text) {
                      alert("Harap isi semua field wajib!");
                      return;
                    }
                    addDoc(collection(db, 'testimonials'), {
                      ...testimonialForm,
                      date: new Date().toISOString()
                    }).catch(err => console.error("Error submitting testimonial:", err));
                    setHasSubmittedTestimonial(true);
                    setTestimonialForm({ name: '', job: '', text: '', rating: 5 });
                  }}
                  disabled={hasSubmittedTestimonial}
                  className={cn(
                    "w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                    hasSubmittedTestimonial
                      ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 cursor-default"
                      : theme === 'dark' ? "bg-pink-600 text-white hover:bg-pink-500" : "bg-pink-500 text-white hover:bg-pink-600"
                  )}
                >
                  {hasSubmittedTestimonial ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Bonus Aktif!
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Kirim & Ambil Bonus
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Column 2: Testimonials List */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className={cn(
                  "text-lg font-light",
                  theme === 'dark' ? "text-white" : "text-black"
                )}>Apa Kata Mereka?</h3>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {testimonials.length} Testimoni
                </div>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {testimonials.map((t) => (
                  <motion.div 
                    key={t.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "p-5 rounded-2xl border space-y-3 transition-colors",
                      theme === 'dark' ? "bg-zinc-900/20 border-zinc-800/50" : "bg-white border-zinc-100 shadow-sm"
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold",
                          theme === 'dark' ? "bg-zinc-800 text-zinc-400" : "bg-zinc-100 text-zinc-500"
                        )}>
                          {t.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className={cn(
                            "text-sm font-medium",
                            theme === 'dark' ? "text-white" : "text-black"
                          )}>{t.name}</h4>
                          <p className="text-[10px] text-zinc-500">{t.job}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {[...Array(t.rating)].map((_, i) => (
                          <Heart key={i} className="w-3 h-3 text-pink-500 fill-pink-500" />
                        ))}
                      </div>
                    </div>
                    <p className={cn(
                      "text-xs leading-relaxed italic",
                      theme === 'dark' ? "text-zinc-400" : "text-zinc-600"
                    )}>
                      "{t.text}"
                    </p>
                    <div className="text-[9px] text-zinc-600 font-mono text-right">
                      {format(new Date(t.date), 'dd MMM yyyy')}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Topic Info Modal */}
        <AnimatePresence>
          {showTopicInfo && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowTopicInfo(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className={cn(
                  "relative w-full max-w-lg p-6 sm:p-8 rounded-[32px] border shadow-2xl space-y-6 overflow-hidden",
                  theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                      <Info className="w-5 h-5 text-blue-500" />
                    </div>
                    <h3 className={cn(
                      "text-xl font-medium",
                      theme === 'dark' ? "text-white" : "text-black"
                    )}>{t.topicAdviceTitle}</h3>
                  </div>
                  <button 
                    onClick={() => setShowTopicInfo(false)}
                    className={cn(
                      "p-2 rounded-xl transition-colors",
                      theme === 'dark' ? "hover:bg-zinc-800 text-zinc-500" : "hover:bg-zinc-100 text-zinc-400"
                    )}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  {t.topicAdvice.map((advice: string, idx: number) => (
                    <div 
                      key={idx}
                      className={cn(
                        "p-4 rounded-2xl border transition-colors",
                        theme === 'dark' ? "bg-zinc-950/50 border-zinc-800/50" : "bg-zinc-50 border-zinc-100"
                      )}
                    >
                      <p className={cn(
                        "text-sm leading-relaxed",
                        theme === 'dark' ? "text-zinc-400" : "text-zinc-600"
                      )}>
                        {advice}
                      </p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setShowTopicInfo(false)}
                  className={cn(
                    "w-full py-4 rounded-2xl font-bold text-sm transition-all",
                    theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                  )}
                >
                  {t.ready}
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Queue Wait Modal */}
        <AnimatePresence>
          {isQueueFull && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className={cn(
                  "relative w-full max-w-md p-8 rounded-[40px] border shadow-2xl text-center space-y-6 overflow-hidden",
                  theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
                )}
              >
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-orange-500/10 flex items-center justify-center animate-pulse">
                      <Clock className="w-10 h-10 text-orange-500" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-bold border-4 border-zinc-900">
                      {waitCountdown}s
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className={cn(
                    "text-2xl font-bold tracking-tight",
                    theme === 'dark' ? "text-white" : "text-black"
                  )}>Sabar ya, Kak! 🙏</h3>
                  <p className={cn(
                    "text-sm leading-relaxed",
                    theme === 'dark' ? "text-zinc-400" : "text-zinc-600"
                  )}>
                    Saat ini ada <span className="text-orange-500 font-bold">{activeUsers} orang</span> yang sedang meracik strategi konten mereka.
                  </p>
                </div>

                <div className={cn(
                  "p-5 rounded-3xl border text-left space-y-3",
                  theme === 'dark' ? "bg-black/40 border-zinc-800" : "bg-zinc-50 border-zinc-200"
                )}>
                  <p className={cn(
                    "text-xs italic leading-relaxed",
                    theme === 'dark' ? "text-zinc-500" : "text-zinc-500"
                  )}>
                    "Kami membatasi akses agar AI bisa fokus memberikan hasil yang paling tajam dan berkualitas untuk setiap user. Kualitas butuh ketenangan, bukan?"
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-orange-500"
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: waitCountdown, ease: "linear" }}
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">
                    Slot akan terbuka otomatis dalam {waitCountdown} detik
                  </p>
                </div>

                <button 
                  onClick={() => setIsQueueFull(false)}
                  className={cn(
                    "w-full py-4 rounded-2xl font-bold text-sm transition-all",
                    theme === 'dark' ? "bg-zinc-800 text-white hover:bg-zinc-700" : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  )}
                >
                  Tunggu Sebentar
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* History Modal */}
        <AnimatePresence>
          {showHistoryModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHistoryModal(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className={cn(
                  "relative w-full max-w-2xl p-6 sm:p-8 rounded-[32px] border shadow-2xl space-y-6 overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[80vh]",
                  theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                      <History className="w-5 h-5 text-purple-500" />
                    </div>
                    <h3 className={cn(
                      "text-xl font-medium",
                      theme === 'dark' ? "text-white" : "text-black"
                    )}>{t.historyTitle}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {history.length > 0 && (
                      <button 
                        onClick={() => {
                          setHistory([]);
                        }}
                        className="text-[10px] font-bold uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors px-3 py-1.5 rounded-xl hover:bg-red-500/10"
                      >
                        {t.clearHistory}
                      </button>
                    )}
                    <button 
                      onClick={() => setShowHistoryModal(false)}
                      className={cn(
                        "p-2 rounded-xl transition-colors",
                        theme === 'dark' ? "hover:bg-zinc-800 text-zinc-500" : "hover:bg-zinc-100 text-zinc-400"
                      )}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                  {history.length === 0 ? (
                    <div className="py-12 text-center space-y-3">
                      <History className="w-12 h-12 text-zinc-800 mx-auto opacity-20" />
                      <p className="text-zinc-500 text-sm">{t.noHistory}</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <div 
                        key={item.id}
                        className={cn(
                          "p-4 rounded-2xl border transition-all group hover:scale-[1.01]",
                          theme === 'dark' ? "bg-zinc-950/50 border-zinc-800/50 hover:border-zinc-700" : "bg-zinc-50 border-zinc-100 hover:border-zinc-200"
                        )}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-zinc-500">
                                {format(new Date(item.date), 'dd MMM yyyy, HH:mm')}
                              </span>
                            </div>
                            <h4 className={cn(
                              "text-sm font-medium line-clamp-1",
                              theme === 'dark' ? "text-white" : "text-black"
                            )}>{item.topic}</h4>
                          </div>
                          <button
                            onClick={() => {
                              setGeneratedContent(item.content);
                              setRawMarkdown(item.markdown);
                              setShowHistoryModal(false);
                              // Scroll to output
                              setTimeout(() => {
                                const outputElement = document.getElementById('strategy-output');
                                if (outputElement) {
                                  outputElement.scrollIntoView({ behavior: 'smooth' });
                                }
                              }, 100);
                            }}
                            className={cn(
                              "px-4 py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all",
                              theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                            )}
                          >
                            {t.viewDetails}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Assessment Modal */}
        <AnimatePresence>
          {showAssessmentModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAssessmentModal(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className={cn(
                  "relative w-full max-w-lg p-6 sm:p-8 rounded-[32px] border shadow-2xl space-y-6 overflow-hidden flex flex-col max-h-[95vh] sm:max-h-[90vh]",
                  theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                      <ClipboardCheck className="w-5 h-5 text-emerald-500" />
                    </div>
                    <h3 className={cn(
                      "text-xl font-medium",
                      theme === 'dark' ? "text-white" : "text-black"
                    )}>{t.assessmentTitle}</h3>
                  </div>
                  <button 
                    onClick={() => setShowAssessmentModal(false)}
                    className={cn(
                      "p-2 rounded-xl transition-colors",
                      theme === 'dark' ? "hover:bg-zinc-800 text-zinc-500" : "hover:bg-zinc-100 text-zinc-400"
                    )}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar">
                  {/* Missing Fields */}
                  {missingFields.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-red-500">
                        <AlertCircle className="w-4 h-4" />
                        <h4 className="text-[10px] font-bold uppercase tracking-widest">{t.assessmentMissing}</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {missingFields.map(field => (
                          <span 
                            key={field}
                            className={cn(
                              "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border",
                              theme === 'dark' ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-red-50 border-red-100 text-red-600"
                            )}
                          >
                            {field}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* AI Questions */}
                  {isAssessing ? (
                    <div className="py-12 flex flex-col items-center gap-4">
                      <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
                      <p className="text-zinc-500 text-xs animate-pulse">{t.calibrating}</p>
                    </div>
                  ) : assessmentQuestions.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-500">
                        <Zap className="w-4 h-4" />
                        <h4 className="text-[10px] font-bold uppercase tracking-widest">{t.assessmentQuestion}</h4>
                      </div>
                      <div className="space-y-4">
                        {assessmentQuestions.map((q, i) => (
                          <div key={i} className="space-y-2">
                            <p className={cn(
                              "text-xs leading-relaxed",
                              theme === 'dark' ? "text-zinc-300" : "text-zinc-600"
                            )}>{q}</p>
                            <textarea
                              value={assessmentAnswers[i]}
                              onChange={(e) => {
                                const newAnswers = [...assessmentAnswers];
                                newAnswers[i] = e.target.value;
                                setAssessmentAnswers(newAnswers);
                              }}
                              placeholder={t.assessmentAnswerPlaceholder}
                              className={cn(
                                "w-full border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all resize-none h-20",
                                theme === 'dark'
                                  ? "bg-zinc-950/50 text-white border-zinc-800 focus:border-zinc-600"
                                  : "bg-zinc-50 text-black border-zinc-200 focus:border-zinc-400"
                              )}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-zinc-800/50">
                  <button 
                    onClick={() => setShowAssessmentModal(false)}
                    className={cn(
                      "w-full font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3 group",
                      theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                    )}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    {t.assessmentReady}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>

        <footer className={cn(
          "border-t py-12 transition-colors",
          theme === 'dark' ? "border-zinc-900" : "border-zinc-200"
        )}>
          <div className="px-10 flex flex-col items-center md:flex-row justify-between gap-8 text-center md:text-left">
            {/* Row 1: Logo & Title */}
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-6 h-6 rounded flex items-center justify-center transition-colors",
                theme === 'dark' ? "bg-white" : "bg-black"
              )}>
                <Logo className={cn("w-4 h-4", theme === 'dark' ? "text-black" : "text-white")} />
              </div>
              <button 
                onClick={() => {
                  if (isAdmin) setShowAdminDashboard(true);
                  else setShowAdminLogin(true);
                }}
                className={cn(
                  "text-sm font-medium transition-colors hover:opacity-70",
                  theme === 'dark' ? "text-white" : "text-black"
                )}
              >
                {t.title}
              </button>
            </div>

            {/* Links Section */}
            <div className="flex flex-col items-center md:flex-row gap-6 md:gap-8">
              {/* Row 2: Instagram & Get Code */}
              <div className="flex items-center gap-6 text-xs text-zinc-500 uppercase tracking-widest font-bold">
                <a href="https://www.instagram.com/pujoops/" target="_blank" rel="noopener noreferrer" className={cn(
                  "transition-colors",
                  theme === 'dark' ? "hover:text-white" : "hover:text-black"
                )}>Instagram</a>
                <button 
                  onClick={() => window.open('https://wa.link/e9lxmc', '_blank')}
                  className={cn(
                    "px-3 py-1 rounded-full transition-colors",
                    theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                  )}
                >
                  {t.getCode}
                </button>
              </div>

              {/* Row 3: Privacy & Terms */}
              <div className="flex items-center gap-6 text-xs text-zinc-500 uppercase tracking-widest font-bold">
                <a href="#" className={cn(
                  "transition-colors",
                  theme === 'dark' ? "hover:text-white" : "hover:text-black"
                )}>{t.privacy}</a>
                <a href="#" className={cn(
                  "transition-colors",
                  theme === 'dark' ? "hover:text-white" : "hover:text-black"
                )}>{t.terms}</a>
              </div>
            </div>

            {/* Row 4: By Pujoops */}
            <div className="text-[10px] text-zinc-600 font-mono">
              {t.by}
            </div>
          </div>
        </footer>

      {/* Pro Access Popup */}
      <AnimatePresence>
        {showProPopup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-emerald-500 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 font-bold uppercase tracking-widest text-xs"
          >
            <Unlock className="w-4 h-4" />
            {t.proAccess} Active
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showAdminLogin && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdminLogin(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={cn(
                "relative w-full max-w-sm p-8 rounded-[32px] border shadow-2xl space-y-6",
                theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
              )}
            >
              <div className="text-center space-y-2">
                <h3 className={cn("text-xl font-bold", theme === 'dark' ? "text-white" : "text-black")}>Admin Login</h3>
                <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold">Enter credentials to access dashboard</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Username</label>
                  <input
                    type="text"
                    value={adminCredentials.username}
                    onChange={(e) => setAdminCredentials({ ...adminCredentials, username: e.target.value })}
                    className={cn(
                      "w-full border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all",
                      theme === 'dark' ? "bg-zinc-950 border-zinc-800 text-white" : "bg-zinc-50 border-zinc-200 text-black"
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Password</label>
                  <input
                    type="password"
                    value={adminCredentials.password}
                    onChange={(e) => setAdminCredentials({ ...adminCredentials, password: e.target.value })}
                    className={cn(
                      "w-full border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all",
                      theme === 'dark' ? "bg-zinc-950 border-zinc-800 text-white" : "bg-zinc-50 border-zinc-200 text-black"
                    )}
                  />
                </div>
                <button
                  onClick={handleAdminLogin}
                  className={cn(
                    "w-full font-bold py-4 rounded-2xl transition-all uppercase tracking-widest text-xs",
                    theme === 'dark' ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
                  )}
                >
                  Login
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial Modal */}
      <AnimatePresence>
        {showTutorialModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTutorialModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={cn(
                "relative w-full max-w-lg p-8 rounded-[40px] border shadow-2xl space-y-8 overflow-y-auto max-h-[90vh]",
                theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className={cn("text-2xl font-bold", theme === 'dark' ? "text-white" : "text-black")}>Tips Setting Table</h3>
                  <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold">Biar data "pedas" kamu makin rapi</p>
                </div>
                <button 
                  onClick={() => setShowTutorialModal(false)}
                  className={cn(
                    "p-2 rounded-full transition-colors",
                    theme === 'dark' ? "hover:bg-zinc-800 text-zinc-500 hover:text-white" : "hover:bg-zinc-100 text-zinc-400 hover:text-black"
                  )}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {[
                  {
                    title: "1. Blok & Klik Ikon Petir",
                    desc: "Blok seluruh data mulai dari sel B3 sampai ujung kanan bawah. Klik ikon kecil (Quick Analysis) yang muncul otomatis di pojok kanan bawah area yang kamu blok."
                  },
                  {
                    title: "2. Ubah Jadi Tabel",
                    desc: "Pilih tab Tables, lalu klik pilihan Table. Sekarang datanya sudah punya warna dan filter otomatis."
                  },
                  {
                    title: "3. Rapiin Ukuran Kolom (Fit To Text)",
                    desc: "Biar teks nggak kepotong dan kolomnya pas:\nKlik kotak di pojok kiri atas (antara angka 1 dan huruf A) untuk blok seluruh sheet.\nArahkan kursor ke garis pemisah antar huruf kolom (misal antara B dan C), lalu Klik 2x (Double Click). Kolom akan otomatis melebar sesuai panjang teks."
                  },
                  {
                    title: "4. Bikin Teks Masuk Kotak (Wrap Text)",
                    desc: "Kalau teksnya kepanjangan banget:\nBlok tabel kamu, lalu di menu Home, klik tombol Wrap Text."
                  }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-2">
                    <h4 className={cn("text-sm font-bold uppercase tracking-widest", theme === 'dark' ? "text-emerald-500" : "text-emerald-600")}>
                      {item.title}
                    </h4>
                    <p className={cn(
                      "text-sm leading-relaxed whitespace-pre-wrap",
                      theme === 'dark' ? "text-zinc-400" : "text-zinc-600"
                    )}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className={cn(
                "p-4 rounded-2xl text-center text-xs font-bold italic transition-colors",
                theme === 'dark' ? "bg-zinc-950 text-zinc-500" : "bg-zinc-50 text-zinc-400"
              )}>
                Sekarang semua tulisan "pedas" kamu bakal rapi di dalam kotak tanpa keluar jalur!
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tips Notification */}
      <AnimatePresence>
        {showTipsNotification && (
          <motion.div 
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-24 left-1/2 bg-emerald-500 text-white px-6 py-3 rounded-full text-xs font-bold shadow-2xl z-50 flex items-center gap-2"
          >
            <Zap className="w-4 h-4 fill-white" />
            Tips Setting Table
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Dashboard */}
      <AnimatePresence>
        {showAdminDashboard && (
          <AdminDashboard 
            theme={theme} 
            onClose={() => setShowAdminDashboard(false)} 
            setIsAdmin={setIsAdmin}
          />
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
