import React, { useState, useEffect, useRef } from 'react';
import { useHealth } from '../context/HealthContext';
import { UserRole, Language, Patient, Referral } from '../types';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Send,
  X,
  Bot,
  User,
  ArrowRight,
  Stethoscope,
  Phone,
  Calendar,
  AlertCircle,
  FileText,
  Activity,
  HeartPulse,
  RefreshCw,
  Globe,
  Radio,
  Key,
  ShieldCheck,
  CheckCircle2,
  Info,
  ChevronDown,
  ChevronUp,
  Siren,
  Pill,
  Building2,
  Check
} from 'lucide-react';
import {
  ROLE_TRAINING_PROFILES,
  generateRoleTrainedResponse,
  queryGeminiRoleAssistant,
  ChatbotResponse
} from '../services/roleChatbotTrainer';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language: Language;
  roleBadge?: string;
  source?: 'gemini' | 'clinical_knowledge_engine';
  action?: {
    label: string;
    type: 'open_teleconsult' | 'view_patient' | 'view_referrals' | 'call_asha' | 'view_prescriptions' | 'emergency_call' | 'view_stock';
    payload?: any;
  };
}

interface VoiceAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToModule?: (module: any) => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ isOpen, onClose, onNavigateToModule }) => {
  const {
    currentRole,
    currentUser,
    patients,
    referrals,
    followUps,
    appointments,
    encounters,
    medicines,
    facilities,
    emergencyDispatches,
    setActiveTeleconsultPatient,
    setSelectedPatientId,
    language: appLanguage,
    setNotification
  } = useHealth();

  const [language, setLanguage] = useState<Language>(appLanguage);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeSpeechSentence, setActiveSpeechSentence] = useState<string>('');
  const [showTrainingInfo, setShowTrainingInfo] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    return localStorage.getItem('sanjeevani_gemini_api_key') || '';
  });
  const [tempApiKey, setTempApiKey] = useState<string>('');

  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const speechQueueRef = useRef<string[]>([]);
  const isSpeakingRef = useRef<boolean>(false);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const activeProfile = ROLE_TRAINING_PROFILES[currentRole] || ROLE_TRAINING_PROFILES.patient;

  // Synchronize language when app language changes
  useEffect(() => {
    setLanguage(appLanguage);
  }, [appLanguage]);

  // Clean up speech synthesis on unmount or close
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const stopSpeaking = () => {
    speechQueueRef.current = [];
    isSpeakingRef.current = false;
    setIsSpeaking(false);
    setActiveSpeechSentence('');
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // ignore
      }
    }
  };

  // Find best browser voice for chosen language
  const getBestVoice = (lang: Language): SpeechSynthesisVoice | null => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    if (lang === 'hi') {
      const hiVoice =
        voices.find(
          (v) =>
            v.lang.toLowerCase().includes('hi') ||
            v.name.toLowerCase().includes('hindi') ||
            v.name.includes('हिन्दी')
        ) ||
        voices.find((v) => v.lang === 'hi-IN') ||
        voices.find((v) => v.lang === 'en-IN');
      return hiVoice || null;
    }

    if (lang === 'mr') {
      const mrVoice =
        voices.find(
          (v) =>
            v.lang.toLowerCase().includes('mr') ||
            v.name.toLowerCase().includes('marathi') ||
            v.name.includes('मराठी')
        ) ||
        voices.find((v) => v.lang.toLowerCase().includes('hi')) ||
        voices.find((v) => v.lang === 'en-IN');
      return mrVoice || null;
    }

    // Default English (prefer Indian English if available)
    const enVoice =
      voices.find((v) => v.lang === 'en-IN' || v.name.toLowerCase().includes('india')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0];
    return enVoice || null;
  };

  // Sanitize text for clear, natural speech synthesis without saying "dot", "bullet", or gibberish
  const prepareTextForSpeech = (rawText: string, lang: Language): string[] => {
    if (!rawText) return [];

    let cleaned = rawText;

    // 1. Remove markdown symbols
    cleaned = cleaned.replace(/[*_~`#]/g, '');

    // 2. Remove bullet symbols (which synthesizers pronounce as "dot" or "bullet")
    cleaned = cleaned.replace(/[•●▪◆■★-]\s*/g, ' ');
    cleaned = cleaned.replace(/\s*•\s*/g, ' ');
    cleaned = cleaned.replace(/\.{2,}/g, '. '); // Replace ellipses (...) with single period

    // 3. Remove numbered list markers like "1. ", "2. " to avoid "one dot", "two dot"
    cleaned = cleaned.replace(/^\s*\d+\.\s*/gm, ' ');
    cleaned = cleaned.replace(/\n\s*\d+\.\s*/g, '. ');

    // 4. Expand medical shorthand and symbols phonetically
    if (lang === 'hi') {
      cleaned = cleaned.replace(/BP/gi, 'रक्तचाप');
      cleaned = cleaned.replace(/mmHg/gi, 'मिलीमीटर मरकरी');
      cleaned = cleaned.replace(/Tab\b|Tab\./gi, 'दवा गोली');
      cleaned = cleaned.replace(/(\d+)\/(\d+)/g, '$1 बटा $2');
      cleaned = cleaned.replace(/(\d+)\s*mg\b/gi, '$1 मिलीग्राम');
      cleaned = cleaned.replace(/SpO2/gi, 'ऑक्सीजन स्तर');
      cleaned = cleaned.replace(/bpm/gi, 'धड़कन प्रति मिनट');
      cleaned = cleaned.replace(/OPD/gi, 'ओ पी डी');
      cleaned = cleaned.replace(/PHC/gi, 'प्राथमिक स्वास्थ्य केंद्र');
      cleaned = cleaned.replace(/ABHA/gi, 'आभा');
    } else if (lang === 'mr') {
      cleaned = cleaned.replace(/BP/gi, 'रक्तदाब');
      cleaned = cleaned.replace(/mmHg/gi, 'मिलीमीटर मरक्युरी');
      cleaned = cleaned.replace(/Tab\b|Tab\./gi, 'गोळी');
      cleaned = cleaned.replace(/(\d+)\/(\d+)/g, '$1 भागिले $2');
      cleaned = cleaned.replace(/(\d+)\s*mg\b/gi, '$1 मिलीग्राम');
      cleaned = cleaned.replace(/SpO2/gi, 'ऑक्सिजन पातळी');
      cleaned = cleaned.replace(/bpm/gi, 'धडधड प्रति मिनिट');
      cleaned = cleaned.replace(/OPD/gi, 'ओ पी डी');
      cleaned = cleaned.replace(/PHC/gi, 'प्राथमिक आरोग्य केंद्र');
      cleaned = cleaned.replace(/ABHA/gi, 'आभा');
    } else {
      cleaned = cleaned.replace(/\bBP\b/g, 'Blood Pressure');
      cleaned = cleaned.replace(/mmHg/gi, 'millimeter mercury');
      cleaned = cleaned.replace(/Tab\b|Tab\./gi, 'Tablet');
      cleaned = cleaned.replace(/(\d+)\/(\d+)/g, '$1 over $2');
      cleaned = cleaned.replace(/(\d+)\s*mg\b/gi, '$1 milligrams');
      cleaned = cleaned.replace(/SpO2/gi, 'Oxygen level');
      cleaned = cleaned.replace(/bpm/gi, 'beats per minute');
      cleaned = cleaned.replace(/\bANC\b/g, 'Antenatal care');
      cleaned = cleaned.replace(/\bOPD\b/g, 'O P D');
      cleaned = cleaned.replace(/\bPHC\b/g, 'P H C');
      cleaned = cleaned.replace(/\bABHA\b/g, 'Abha');
    }

    // 5. Replace newlines and extra spaces
    cleaned = cleaned.replace(/\n+/g, '. ');
    cleaned = cleaned.replace(/\s+/g, ' ').trim();

    // 6. Split into clean, coherent sentences
    const rawSentences = cleaned.split(/(?<=[.?!।॥])\s+/);
    const validSentences: string[] = [];

    rawSentences.forEach((s) => {
      const trimmed = s.replace(/^[.,:;\s]+|[.,:;\s]+$/g, '').trim();
      if (trimmed.length > 0) {
        if (trimmed.length > 160) {
          const parts = trimmed.split(/,\s+/);
          parts.forEach((p) => {
            const pTrim = p.trim();
            if (pTrim.length > 0) validSentences.push(pTrim);
          });
        } else {
          validSentences.push(trimmed);
        }
      }
    });

    return validSentences;
  };

  // Robust Sentence-Chained Speech Synthesizer
  const speakResponse = (fullText: string, lang: Language) => {
    if (!isTtsEnabled || !('speechSynthesis' in window)) return;

    stopSpeaking();

    const sentences = prepareTextForSpeech(fullText, lang);
    if (sentences.length === 0) return;

    speechQueueRef.current = [...sentences];
    isSpeakingRef.current = true;
    setIsSpeaking(true);

    const playNextSentence = () => {
      if (!isSpeakingRef.current || speechQueueRef.current.length === 0) {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        setActiveSpeechSentence('');
        return;
      }

      const nextSentence = speechQueueRef.current.shift();
      if (!nextSentence) {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        setActiveSpeechSentence('');
        return;
      }

      setActiveSpeechSentence(nextSentence);

      const utterance = new SpeechSynthesisUtterance(nextSentence);
      const voice = getBestVoice(lang);
      if (voice) {
        utterance.voice = voice;
      }
      utterance.lang = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-IN';
      utterance.rate = lang === 'hi' || lang === 'mr' ? 0.95 : 1.0;
      utterance.pitch = 1.0;

      utterance.onend = () => {
        if (isSpeakingRef.current) {
          setTimeout(() => {
            playNextSentence();
          }, 80);
        }
      };

      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis error:', e);
        if (isSpeakingRef.current) {
          playNextSentence();
        }
      };

      currentUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        playNextSentence();
      };
    } else {
      playNextSentence();
    }
  };

  // Initialize Welcome Message tailored to current active role
  useEffect(() => {
    if (isOpen) {
      stopSpeaking();
      const initialGreeting = getInitialGreeting(currentRole, currentUser?.name, language);
      const welcomeMsg: Message = {
        id: `welcome-${currentRole}-${Date.now()}`,
        sender: 'assistant',
        text: initialGreeting.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
        roleBadge: activeProfile.badge,
        source: 'clinical_knowledge_engine',
        action: initialGreeting.action
      };
      setMessages([welcomeMsg]);

      if (isTtsEnabled) {
        setTimeout(() => {
          speakResponse(initialGreeting.text, language);
        }, 300);
      }
    }
  }, [isOpen, currentRole, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isListening, isProcessing]);

  // Speech Recognition (STT) Setup
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript('');
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
        if (event.results[0].isFinal) {
          handleUserQuery(currentTranscript);
          recognition.stop();
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [language, currentRole]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      stopSpeaking();
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.error('Failed to start speech recognition', e);
        setNotification({
          type: 'info',
          message: 'Microphone ready. You can speak or select quick chips below.'
        });
      }
    }
  };

  const handleUserQuery = async (query: string) => {
    if (!query.trim()) return;

    stopSpeaking();

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setTranscript('');
    setIsProcessing(true);

    // 1. Try Gemini Cloud AI if an API Key is available
    let responseData: ChatbotResponse | null = null;
    const effectiveKey = geminiApiKey || (typeof process !== 'undefined' ? (process.env as any)?.GEMINI_API_KEY : undefined);

    if (effectiveKey) {
      responseData = await queryGeminiRoleAssistant(effectiveKey, query, currentRole, currentUser, {
        patients,
        referrals,
        followUps,
        encounters,
        medicines,
        language
      });
    }

    // 2. If Gemini is not configured, offline, or returns null, use the Comprehensive Clinical Knowledge Engine
    if (!responseData) {
      responseData = generateRoleTrainedResponse(query, currentRole, currentUser, {
        patients,
        referrals,
        followUps,
        encounters,
        medicines,
        facilities,
        emergencyDispatches,
        language
      });
    }

    const assistantMsg: Message = {
      id: `assist-${Date.now()}`,
      sender: 'assistant',
      text: responseData.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
      roleBadge: responseData.roleBadge,
      source: responseData.source,
      action: responseData.action
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setIsProcessing(false);

    if (isTtsEnabled) {
      speakResponse(responseData.text, language);
    }
  };

  const handleExecuteAction = (action: Message['action']) => {
    if (!action) return;

    if (action.type === 'open_teleconsult') {
      const pat = patients.find((p) => p.id === action.payload?.patientId) || patients[0];
      setActiveTeleconsultPatient(pat);
      setNotification({
        type: 'success',
        message: `Teleconsultation room initiated with ${pat.name}.`
      });
      onClose();
    } else if (action.type === 'view_patient') {
      if (action.payload?.patientId) {
        setSelectedPatientId(action.payload.patientId);
        setNotification({
          type: 'info',
          message: `Opened clinical chart for patient ${action.payload.patientId}.`
        });
      }
      onClose();
    } else if (action.type === 'view_referrals') {
      onNavigateToModule?.('referrals');
      setNotification({
        type: 'info',
        message: `Navigated to Cross-Facility Referral Desk.`
      });
      onClose();
    } else if (action.type === 'view_stock') {
      onNavigateToModule?.('pharmacy');
      setNotification({
        type: 'info',
        message: `Navigated to Essential Pharmacy Inventory.`
      });
      onClose();
    } else if (action.type === 'call_asha') {
      setNotification({
        type: 'info',
        message: `Connecting call to village ASHA worker Sunita Bai (+91 94231 88990)...`
      });
    } else if (action.type === 'emergency_call') {
      onNavigateToModule?.('emergency');
      setNotification({
        type: 'alert',
        message: `Connecting to 108 Emergency Ambulance Dispatch Hub.`
      });
      onClose();
    } else if (action.type === 'view_prescriptions') {
      onClose();
    }
  };

  const handleSaveApiKey = () => {
    const trimmed = tempApiKey.trim();
    setGeminiApiKey(trimmed);
    localStorage.setItem('sanjeevani_gemini_api_key', trimmed);
    setShowKeyModal(false);
    setNotification({
      type: 'success',
      message: trimmed ? 'Gemini 2.5 Flash Cloud AI enabled.' : 'Switched to Built-in Offline Clinical Engine.'
    });
  };

  const roleSuggestions = activeProfile.quickPrompts[language] || activeProfile.quickPrompts.en;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl flex flex-col h-[88vh] max-h-[720px] overflow-hidden">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 text-white px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/30 border border-teal-300/40 flex items-center justify-center text-teal-200 shadow-inner">
              <Sparkles className="w-5 h-5 text-teal-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-base tracking-tight flex items-center space-x-1.5">
                  <span>Sanjeevani AI</span>
                  <span className="text-teal-300 font-normal text-xs">(संजीवनी)</span>
                </h3>
                <span className="bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Role-Trained AI
                </span>
              </div>
              <p className="text-xs text-teal-200/90 font-medium truncate max-w-[280px] sm:max-w-md">
                {language === 'hi' ? activeProfile.hindiTitle : language === 'mr' ? activeProfile.marathiTitle : activeProfile.title}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Language Switcher in Voice Modal */}
            <div className="flex items-center bg-teal-900/60 rounded-lg p-0.5 border border-teal-600/50">
              {(['en', 'hi', 'mr'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    stopSpeaking();
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer ${
                    language === lang
                      ? 'bg-white text-teal-900 shadow-xs'
                      : 'text-teal-200 hover:text-white'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}
                </button>
              ))}
            </div>

            {/* AI Engine Settings / Key Button */}
            <button
              onClick={() => {
                setTempApiKey(geminiApiKey);
                setShowKeyModal(!showKeyModal);
              }}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                geminiApiKey
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40 hover:bg-amber-500/30'
                  : 'bg-teal-900/40 text-teal-300 border-teal-700 hover:bg-teal-900'
              }`}
              title="Configure Gemini Cloud AI Key or Offline Engine"
            >
              <Key className="w-4 h-4" />
            </button>

            {/* Mute/Unmute Audio Button */}
            <button
              onClick={() => {
                if (isSpeaking) {
                  stopSpeaking();
                }
                setIsTtsEnabled(!isTtsEnabled);
              }}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isTtsEnabled
                  ? 'bg-teal-500/20 text-teal-200 border-teal-400/40 hover:bg-teal-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title={isTtsEnabled ? 'Mute Spoken Audio' : 'Enable Spoken Audio'}
            >
              {isTtsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              onClick={() => {
                stopSpeaking();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-teal-900/40 hover:bg-teal-900 text-teal-200 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Role Training & Persona Indicator Strip */}
        <div className="bg-teal-900 text-white px-4 py-2 border-b border-teal-800 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center space-x-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <span className="font-bold text-teal-200 uppercase tracking-wide text-[10px] shrink-0">
              Active Persona:
            </span>
            <span className="font-extrabold text-white text-xs truncate">
              {activeProfile.badge}
            </span>
            <span className="text-teal-400 hidden sm:inline">&bull;</span>
            <span className="text-[11px] text-teal-300 font-medium truncate hidden sm:inline">
              {currentUser?.name || 'Healthcare User'} ({currentUser?.facility || 'Rural Continuum'})
            </span>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setShowTrainingInfo(!showTrainingInfo)}
              className="text-[10px] font-bold text-teal-200 hover:text-white flex items-center space-x-1 bg-teal-800/80 px-2 py-0.5 rounded cursor-pointer border border-teal-700"
            >
              <Info className="w-3 h-3 text-teal-300" />
              <span>Training Scope</span>
              {showTrainingInfo ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Expandable Training Scope Card */}
        {showTrainingInfo && (
          <div className="bg-teal-50/90 border-b border-teal-200 p-3.5 text-xs text-slate-800 animate-in slide-in-from-top-2 shrink-0">
            <div className="flex items-start space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-extrabold text-teal-950 text-xs">
                  Domain Training Curriculum for {activeProfile.title}:
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed font-normal">
                  {activeProfile.trainingCurriculum}
                </p>
                <div className="pt-1 flex flex-wrap gap-2 text-[10px] font-semibold text-teal-800">
                  <span className="bg-white px-2 py-0.5 rounded border border-teal-200">
                    Mode: {geminiApiKey ? '✨ Gemini Cloud AI Enabled' : '🟢 Pre-Trained Clinical Knowledge Engine'}
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded border border-teal-200">
                    Offline Resilience: Zero-Latency Local Fallback
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Optional Gemini API Key Drawer */}
        {showKeyModal && (
          <div className="bg-amber-50/90 border-b border-amber-200 p-3.5 text-xs text-slate-800 animate-in slide-in-from-top-2 shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1">
                <div className="font-bold text-amber-900 text-xs flex items-center space-x-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-700" />
                  <span>Gemini Cloud AI Key (Optional)</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Enter your Google Gemini API key to enable live cloud LLM reasoning with role system instructions. Leave blank to use the built-in clinical knowledge engine (offline safe).
                </p>
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="password"
                    value={tempApiKey}
                    onChange={(e) => setTempApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="flex-1 bg-white border border-amber-300 rounded-lg px-2.5 py-1 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                  <button
                    onClick={handleSaveApiKey}
                    className="bg-amber-700 hover:bg-amber-800 text-white font-bold px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer shrink-0"
                  >
                    Save Key
                  </button>
                  {geminiApiKey && (
                    <button
                      onClick={() => {
                        setGeminiApiKey('');
                        setTempApiKey('');
                        localStorage.removeItem('sanjeevani_gemini_api_key');
                        setShowKeyModal(false);
                      }}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-2 py-1 rounded-lg text-xs transition-colors cursor-pointer shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <button
                onClick={() => setShowKeyModal(false)}
                className="text-amber-800 hover:text-amber-950 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Real-time Voice Live Speaking Strip */}
        {isSpeaking && (
          <div className="bg-teal-50 border-b border-teal-200 px-4 py-2 flex items-center justify-between text-teal-900 text-xs shrink-0 animate-in fade-in">
            <div className="flex items-center space-x-2 overflow-hidden">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600"></span>
              </span>
              <span className="font-bold text-teal-800 shrink-0">Sanjeevani Speaking:</span>
              <span className="italic truncate text-slate-700 text-[11px]">
                "{activeSpeechSentence || 'Speaking full message...'}"
              </span>
            </div>
            <button
              onClick={stopSpeaking}
              className="px-2 py-0.5 text-[10px] font-bold bg-teal-200 hover:bg-teal-300 text-teal-900 rounded cursor-pointer shrink-0 ml-2"
            >
              Stop Audio
            </button>
          </div>
        )}

        {/* Assistant Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/60">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-2.5 ${
                  isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-1 shadow-2xs ${
                    isUser
                      ? 'bg-slate-800 text-white'
                      : 'bg-teal-700 text-white shadow-teal-700/20'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div className={`max-w-[88%] sm:max-w-[82%] space-y-1.5`}>
                  {/* Role Badge on Assistant Output */}
                  {!isUser && msg.roleBadge && (
                    <div className="flex items-center space-x-1.5 text-[10px] text-teal-800 font-bold px-1">
                      <Sparkles className="w-2.5 h-2.5 text-teal-600" />
                      <span>{msg.roleBadge}</span>
                      {msg.source === 'gemini' && (
                        <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded text-[9px]">
                          Gemini 2.5
                        </span>
                      )}
                    </div>
                  )}

                  <div
                    className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-slate-900 text-white rounded-tr-xs shadow-xs'
                        : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-xs shadow-xs'
                    }`}
                  >
                    <div className="whitespace-pre-line text-xs sm:text-sm leading-relaxed font-normal">
                      {msg.text}
                    </div>

                    {/* Interactive Action Button if attached */}
                    {msg.action && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2">
                        <button
                          onClick={() => handleExecuteAction(msg.action)}
                          className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center space-x-1.5 shadow-2xs cursor-pointer"
                        >
                          {msg.action.type === 'open_teleconsult' && <Stethoscope className="w-3.5 h-3.5" />}
                          {msg.action.type === 'call_asha' && <Phone className="w-3.5 h-3.5" />}
                          {msg.action.type === 'view_patient' && <Activity className="w-3.5 h-3.5" />}
                          {msg.action.type === 'view_referrals' && <Building2 className="w-3.5 h-3.5" />}
                          {msg.action.type === 'view_stock' && <Pill className="w-3.5 h-3.5" />}
                          {msg.action.type === 'emergency_call' && <Siren className="w-3.5 h-3.5 animate-pulse" />}
                          {msg.action.type === 'view_prescriptions' && <FileText className="w-3.5 h-3.5" />}
                          <span>{msg.action.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className={`text-[10px] text-slate-400 font-mono px-1 flex items-center justify-between`}>
                    <span>{msg.timestamp}</span>
                    {!isUser && (
                      <button
                        onClick={() => speakResponse(msg.text, msg.language)}
                        className="text-teal-700 hover:text-teal-900 flex items-center space-x-1 cursor-pointer font-semibold"
                        title="Replay Voice Speech"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Replay Audio</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Processing / Speaking Animation Indicator */}
          {(isProcessing || isListening) && (
            <div className="flex items-center space-x-2 text-xs text-slate-500 bg-white border border-slate-200 rounded-xl p-3 shadow-2xs w-fit">
              {isListening && (
                <div className="flex items-center space-x-2 text-rose-600 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
                  <span>
                    Listening in {language === 'hi' ? 'हिन्दी' : language === 'mr' ? 'मराठी' : 'English'}...{' '}
                    {transcript ? `"${transcript}"` : 'Speak into microphone'}
                  </span>
                </div>
              )}
              {isProcessing && (
                <div className="flex items-center space-x-2 text-slate-600">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
                  <span>Sanjeevani {activeProfile.title} is formulating response...</span>
                </div>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Role-Trained Quick Prompts */}
        <div className="px-4 py-2 bg-slate-100/90 border-t border-slate-200/80 shrink-0">
          <div className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center justify-between">
            <span className="flex items-center space-x-1.5">
              <Sparkles className="w-3 h-3 text-teal-600" />
              <span>
                {language === 'hi'
                  ? `प्रशिक्षित प्रश्न (${activeProfile.hindiTitle}):`
                  : language === 'mr'
                  ? `प्रशिक्षित प्रश्न (${activeProfile.marathiTitle}):`
                  : `Trained Prompts for ${activeProfile.title}:`}
              </span>
            </span>
            <span className="text-[10px] text-slate-400 font-normal">Click to ask instantly</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
            {roleSuggestions.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleUserQuery(prompt)}
                className="px-2.5 py-1 bg-white hover:bg-teal-50 hover:border-teal-400 border border-slate-200 text-slate-700 hover:text-teal-900 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shadow-2xs shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar & Mic Button */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0">
          {/* Audio Wave Visualizer while listening */}
          {isListening && (
            <div className="mb-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between text-rose-700 animate-pulse">
              <div className="flex items-center space-x-2">
                <Mic className="w-4 h-4 text-rose-600" />
                <span className="text-xs font-bold">Microphone Active &bull; Speak clearly in {language === 'hi' ? 'हिन्दी' : language === 'mr' ? 'मराठी' : 'English'}</span>
              </div>
              <div className="flex items-center space-x-1">
                {[40, 75, 100, 60, 90, 45, 80, 50].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className="w-1 bg-rose-500 rounded-full h-4 animate-bounce"
                  ></span>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUserQuery(inputText);
            }}
            className="flex items-center space-x-2"
          >
            <button
              type="button"
              onClick={toggleListening}
              className={`p-2.5 rounded-xl font-bold transition-all flex items-center justify-center cursor-pointer shadow-xs ${
                isListening
                  ? 'bg-rose-600 text-white ring-4 ring-rose-200 animate-pulse'
                  : 'bg-teal-700 hover:bg-teal-800 text-white'
              }`}
              title={isListening ? 'Stop Listening' : 'Speak into Sanjeevani AI'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <div className="relative flex-1">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? `यहाँ बोलें या टाइप करें (उदा. ${roleSuggestions[0] || 'मुझसे पूछें'})...`
                    : language === 'mr'
                    ? `येथे बोला किंवा टाइप करा (उदा. ${roleSuggestions[0] || 'मला विचारा'})...`
                    : `Ask ${activeProfile.title} (e.g. ${roleSuggestions[0] || 'clinical queries'})...`
                }
                className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-hidden font-medium"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-teal-700 hover:text-teal-900 disabled:text-slate-300 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Initial Greeting with Natural Speech Phrasing and Role Context
function getInitialGreeting(
  role: UserRole,
  userName?: string,
  lang: Language = 'en'
): { text: string; action?: Message['action'] } {
  const name = userName || 'User';

  if (lang === 'hi') {
    if (role === 'patient') {
      return {
        text: `नमस्ते ${name}! मैं आपकी संजीवनी व्यक्तिगत स्वास्थ्य साथी हूँ। मैं आपके रक्तचाप, डॉक्टर की लिखी दवाइयों के सही समय, आहार एवं आशा कार्यकर्ता से संपर्क में सहायता के लिए प्रशिक्षित हूँ।`,
        action: { label: 'मेरी दवाइयाँ देखें', type: 'view_prescriptions' }
      };
    } else if (role === 'doctor') {
      return {
        text: `नमस्कार डॉक्टर ${name}। मैं आपकी संजीवनी क्लिनिकल निर्णय एवं ओपीडी सह-पायलट हूँ। मैं आईसीएमआर (ICMR) एवं मानक उपचार दिशानिर्देशों (STG) पर प्रशिक्षित हूँ। आप इनबाउंड रेफरल सारांश, गर्भावस्था में उच्च रक्तचाप प्रबंधन या टेलीकंसल्टेशन के बारे में पूछ सकते हैं।`,
        action: {
          label: 'सविता देवी केस रिव्यू करें',
          type: 'open_teleconsult',
          payload: { patientId: 'pat-101' }
        }
      };
    } else if (role === 'anm') {
      return {
        text: `नमस्ते एएनएम ${name}! संजीवनी उपकेंद्र क्लिनिकल कोपायलट सक्रिय है। मैं प्रसव पूर्व जांच (ANC), डिजिटल हीमोग्लोबिन विश्लेषण, यूरिन एल्बुमिन ट्राइएज एवं प्राथमिक स्वास्थ्य केंद्र डॉक्टर परामर्श में आपकी सहायता के लिए तैयार हूँ।`,
        action: { label: 'उपकेंद्र क्लिनिक रिकॉर्ड', type: 'view_patient', payload: { patientId: 'pat-101' } }
      };
    } else if (role === 'admin') {
      return {
        text: `नमस्ते अधिकारी महोदय। संजीवनी जिला स्वास्थ्य कमान विश्लेषिकी कोपायलट तैयार है। मैं ४-स्तरीय रेफरल क्लोजर दर, १०८ एम्बुलेंस बेड़े की स्थिति एवं आईसीयू/ऑक्सीजन बेड उपलब्धता के आंकड़ों पर प्रशिक्षित हूँ।`
      };
    } else {
      return {
        text: `नमस्ते आशा दीदी ${name}! मैं आपकी संजीवनी ग्राम स्वास्थ्य साथी हूँ। मैं राष्ट्रीय स्वास्थ्य मिशन (NHM) मॉड्यूल ६ व ७ पर प्रशिक्षित हूँ। आज की गृह भेंट, मातृ जांच एवं खतरे के लक्षणों की पहचान के बारे में पूछें।`,
        action: { label: 'आज की गृह भेंट सूची', type: 'view_patient', payload: { patientId: 'pat-101' } }
      };
    }
  }

  if (lang === 'mr') {
    if (role === 'patient') {
      return {
        text: `नमस्कार ${name}! मी आपली संजीवनी वैयक्तिक आरोग्य साथी आहे. मी आपला रक्तदाब, औषधोपचार वेळापत्रक, सकस आहार आणि आशा सेविकेशी संपर्कात मदत करण्यासाठी प्रशिक्षित आहे.`,
        action: { label: 'माझी औषधे पहा', type: 'view_prescriptions' }
      };
    } else if (role === 'doctor') {
      return {
        text: `नमस्कार डॉक्टर ${name}. मी आपली संजीवनी क्लिनिकल निर्णय व ओपीडी सहाय्यक आहे. मी आयसीएमआर (ICMR) मार्गदर्शक तत्त्वांवर प्रशिक्षित आहे. आपण प्रलंबित रेफरल्स, औषध सुरक्षा किंवा टेलिकन्सल्टेशनबद्दल विचारू शकता.`,
        action: {
          label: 'सविता देवी केस तपासा',
          type: 'open_teleconsult',
          payload: { patientId: 'pat-101' }
        }
      };
    } else if (role === 'anm') {
      return {
        text: `नमस्कार एएनएम ${name}! संजीवनी उपकेंद्र सहाय्यक सज्ज आहे. प्रसवपूर्व तपासणी (ANC), लॅब अहवाल विश्लेषण, टीडी लस व डॉक्टरांशी ऑनलाइन सल्लामसलत यासाठी मी मदत करू शकते.`,
        action: { label: 'उपकेंद्र तपासणी नोंद', type: 'view_patient', payload: { patientId: 'pat-101' } }
      };
    } else if (role === 'admin') {
      return {
        text: `नमस्कार अधिकारी महोदय. संजीवनी जिल्हा आरोग्य नियंत्रण सहाय्यक सज्ज आहे. रेफरल लूप क्लोजर दर, १०८ रुग्णवाहिका प्रतिसाद वेळ आणि अतिदक्षता बेड स्थितीविषयी माहिती विचारा.`
      };
    } else {
      return {
        text: `नमस्कार आशा ताई ${name}! मी आपली संजीवनी ग्राम आरोग्य साथी आहे. राष्ट्रीय आरोग्य अभियान (NHM) नियमांनुसार आजच्या गृहभेटी, मातृ आरोग्य तपासणी आणि धोक्याच्या लक्षणांविषयी विचारा.`,
        action: { label: 'आजच्या गृहभेटी', type: 'view_patient', payload: { patientId: 'pat-101' } }
      };
    }
  }

  // English
  if (role === 'patient') {
    return {
      text: `Hello ${name}! I am Sanjeevani, your personal citizen healthcare companion. I am trained to explain your blood pressure, guide your daily medicine schedule, suggest healthy foods, and connect you with your village ASHA worker.`,
      action: { label: 'View My Prescriptions', type: 'view_prescriptions' }
    };
  } else if (role === 'doctor') {
    return {
      text: `Welcome Doctor ${name}. Sanjeevani Clinical Decision Support Copilot is active. Trained on ICMR Standard Treatment Guidelines (STG), Indian Public Health Standards, pharmacotherapy interactions, and hospital OPD triage. How can I assist with your queue today?`,
      action: {
        label: 'Review Savita Devi Case',
        type: 'open_teleconsult',
        payload: { patientId: 'pat-101' }
      }
    };
  } else if (role === 'anm') {
    return {
      text: `Welcome ANM / CHO ${name}. Sanjeevani Sub-Centre Care Coordinator is ready. Trained on 4-stage ANC protocols, point-of-care digital diagnostics (Hb, Urine Albustix), cold chain management, and PHC teleconsultation escalation.`,
      action: { label: 'Sub-Centre Clinical Record', type: 'view_patient', payload: { patientId: 'pat-101' } }
    };
  } else if (role === 'admin') {
    return {
      text: `Greetings Officer. Sanjeevani District Healthcare Command Copilot is ready. Trained on 4-tier continuum referral loop closure metrics, 108 emergency fleet tracking, hospital bed capacity (ICU/Oxygen), and statutory NHM public health targets. Inquire about district telemetry.`
    };
  } else {
    return {
      text: `Hello ASHA Didi ${name}! Sanjeevani Frontline Village Health Companion is active. Trained on NHM ASHA Modules 6 & 7, doorstep maternal follow-ups, infant diarrhea ORS+Zinc management, and 108 emergency dispatch. Ask about your assigned visits today!`,
      action: { label: 'Today\'s Home Visit Tasks', type: 'view_patient', payload: { patientId: 'pat-101' } }
    };
  }
}
