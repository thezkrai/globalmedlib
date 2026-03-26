import React, { useState, useEffect, useRef, createContext, useContext, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";
import {
  Sparkles, Brain, Shield, Users, Baby, GraduationCap, Briefcase, Heart,
  MessageCircle, Mic, MicOff, Send, Settings, LogOut, Plus, Trash2, ChevronRight,
  Star, Check, X, Menu, Home, ShoppingBag, Gamepad2, BookOpen, Moon,
  Sun, Bell, Lock, Eye, EyeOff, Play, Award, Zap, Globe, Calendar,
  Clock, TrendingUp, AlertTriangle, Volume2, VolumeX, Loader2, User,
  Trophy, Target, Music, Palette, Code, Youtube, Search, UserPlus,
  BadgeCheck, Dumbbell, Swords, Puzzle, PenTool, Languages, FlaskConical,
  Calculator, History, MapPin, Video, Filter, RefreshCw, Upload, Camera,
  Cpu, Wifi, Thermometer, Battery, Activity, Radio, Scan, Database,
  Monitor, Power, Lightbulb, Wind, Droplets, Navigation, Compass,
  FileText, BarChart3, PieChart, LineChart, Layers, Box, Maximize2,
  Phone, PhoneOff, VolumeIcon, AudioLines, Pause, Square
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Badge } from "./components/ui/badge";
import { ScrollArea } from "./components/ui/scroll-area";
import { Progress } from "./components/ui/progress";
import { Switch } from "./components/ui/switch";
import { Slider } from "./components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("meai_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) fetchUser();
    else setLoading(false);
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      setUser(response.data.user);
    } catch (error) {
      localStorage.removeItem("meai_token");
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password });
    localStorage.setItem("meai_token", response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await axios.post(`${API}/auth/register`, { name, email, password });
    localStorage.setItem("meai_token", response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("meai_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Voice Options
const VOICE_OPTIONS = {
  alloy: { name: "Alloy", description: "Nötr ve dengeli", icon: "🎭" },
  echo: { name: "Echo", description: "Derin ve güçlü", icon: "🎤" },
  fable: { name: "Fable", description: "Sıcak ve anlatıcı", icon: "📖" },
  onyx: { name: "Onyx", description: "Derin ve otoriter", icon: "🪨" },
  nova: { name: "Nova", description: "Enerjik ve canlı", icon: "⭐" },
  shimmer: { name: "Shimmer", description: "Yumuşak ve nazik", icon: "✨" },
};

const LANGUAGE_OPTIONS = {
  tr: { name: "Türkçe", flag: "🇹🇷" },
  en: { name: "English", flag: "🇬🇧" },
  de: { name: "Deutsch", flag: "🇩🇪" },
  fr: { name: "Français", flag: "🇫🇷" },
  es: { name: "Español", flag: "🇪🇸" },
  it: { name: "Italiano", flag: "🇮🇹" },
  pt: { name: "Português", flag: "🇵🇹" },
  ru: { name: "Русский", flag: "🇷🇺" },
  ja: { name: "日本語", flag: "🇯🇵" },
  ko: { name: "한국어", flag: "🇰🇷" },
  zh: { name: "中文", flag: "🇨🇳" },
  ar: { name: "العربية", flag: "🇸🇦" },
};

// Voice Visualizer Component
const VoiceVisualizer = ({ isActive, intensity = 1 }) => {
  const bars = 7;
  return (
    <div className="flex items-center justify-center gap-1 h-10">
      {[...Array(bars)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-cyan-500 to-cyan-300 rounded-full"
          animate={{
            height: isActive ? [8, 24 + Math.random() * 16, 8] : 4,
            opacity: isActive ? 1 : 0.3,
          }}
          transition={{
            duration: 0.3 + Math.random() * 0.2,
            repeat: isActive ? Infinity : 0,
            delay: i * 0.05,
          }}
        />
      ))}
    </div>
  );
};

// Floating Mascot with Voice Indicator
const FloatingMascot = ({ imageUrl, name, isActive, isSpeaking, isListening }) => {
  return (
    <motion.div
      className="fixed bottom-24 right-8 z-50"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200 }}
    >
      <motion.div
        className="relative"
        animate={{
          y: [0, -10, 0],
          scale: isSpeaking ? [1, 1.05, 1] : 1,
        }}
        transition={{
          y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 0.3, repeat: isSpeaking ? Infinity : 0 }
        }}
      >
        {/* Glow effect */}
        <div className={`absolute inset-0 rounded-full blur-xl ${
          isSpeaking ? 'bg-cyan-400/50 animate-pulse' : 
          isListening ? 'bg-red-400/50 animate-pulse' : 
          'bg-cyan-500/30'
        }`} />
        
        {/* Holographic rings */}
        <div className="absolute -inset-4">
          <motion.div
            className={`absolute inset-0 rounded-full border-2 ${isSpeaking ? 'border-cyan-400/60' : 'border-cyan-400/30'}`}
            animate={{ rotate: 360, scale: isSpeaking ? [1, 1.2, 1] : 1 }}
            transition={{ rotate: { duration: 10, repeat: Infinity, ease: "linear" }, scale: { duration: 0.5, repeat: isSpeaking ? Infinity : 0 } }}
          />
        </div>
        
        {/* Avatar */}
        <div className={`relative w-24 h-24 rounded-full overflow-hidden border-2 ${
          isSpeaking ? 'border-cyan-400' : isListening ? 'border-red-400' : 'border-gray-400'
        } shadow-2xl`}>
          {imageUrl ? (
            <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Brain className="w-10 h-10 text-white" />
            </div>
          )}
          
          {/* Scan line when speaking */}
          {(isSpeaking || isListening) && (
            <motion.div
              className={`absolute inset-0 ${isSpeaking ? 'bg-gradient-to-b from-transparent via-cyan-400/30 to-transparent' : 'bg-gradient-to-b from-transparent via-red-400/30 to-transparent'}`}
              animate={{ y: [-100, 100] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          )}
        </div>
        
        {/* Status indicator */}
        <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold ${
          isSpeaking ? 'bg-cyan-500 text-white animate-pulse' : 
          isListening ? 'bg-red-500 text-white animate-pulse' : 
          isActive ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
        }`}>
          {isSpeaking ? '🔊 Konuşuyor' : isListening ? '🎤 Dinliyor' : isActive ? '● Aktif' : 'Beklemede'}
        </div>
      </motion.div>
    </motion.div>
  );
};

// Voice Settings Panel
const VoiceSettingsPanel = ({ voice, setVoice, language, setLanguage, voiceEnabled, setVoiceEnabled, autoSpeak, setAutoSpeak }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-cyan-400" />
          <span className="text-sm">Sesli Yanıt</span>
        </div>
        <Switch checked={voiceEnabled} onCheckedChange={setVoiceEnabled} />
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AudioLines className="w-4 h-4 text-cyan-400" />
          <span className="text-sm">Otomatik Konuş</span>
        </div>
        <Switch checked={autoSpeak} onCheckedChange={setAutoSpeak} />
      </div>
      
      <div>
        <label className="text-xs text-gray-400 mb-2 block">Ses Seçimi</label>
        <Select value={voice} onValueChange={setVoice}>
          <SelectTrigger className="bg-gray-800/50 border-cyan-500/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-gray-900 border-cyan-500/30">
            {Object.entries(VOICE_OPTIONS).map(([id, opt]) => (
              <SelectItem key={id} value={id}>
                <span className="mr-2">{opt.icon}</span>
                {opt.name} - {opt.description}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <label className="text-xs text-gray-400 mb-2 block">Dil</label>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="bg-gray-800/50 border-cyan-500/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-gray-900 border-cyan-500/30">
            {Object.entries(LANGUAGE_OPTIONS).map(([id, opt]) => (
              <SelectItem key={id} value={id}>
                <span className="mr-2">{opt.flag}</span>
                {opt.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

// Auth Modal
const AuthModal = ({ isOpen, onClose, mode, setMode }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await login(formData.email, formData.password);
        toast.success("Hoş geldiniz!");
      } else {
        await register(formData.name, formData.email, formData.password);
        toast.success("Hesabınız oluşturuldu!");
      }
      onClose();
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-950/95 border-cyan-500/30 backdrop-blur-xl max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center text-cyan-400">
            {mode === "login" ? "Sisteme Giriş" : "Kayıt Ol"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {mode === "register" && (
            <Input
              placeholder="Adınız"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="bg-gray-800/50 border-cyan-500/30"
              data-testid="register-name-input"
            />
          )}
          <Input
            type="email"
            placeholder="E-posta"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className="bg-gray-800/50 border-cyan-500/30"
            data-testid="auth-email-input"
          />
          <Input
            type="password"
            placeholder="Şifre"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            className="bg-gray-800/50 border-cyan-500/30"
            data-testid="auth-password-input"
          />
          <Button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-600" disabled={loading} data-testid="auth-submit-btn">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === "login" ? "Giriş Yap" : "Kayıt Ol"}
          </Button>
          <p className="text-center text-sm text-gray-400">
            {mode === "login" ? "Hesabınız yok mu?" : "Zaten hesabınız var mı?"}{" "}
            <button type="button" className="text-cyan-400 hover:underline" onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? "Kayıt Ol" : "Giriş Yap"}
            </button>
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Landing Page
const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authModal, setAuthModal] = useState({ open: false, mode: "register" });

  return (
    <div className="min-h-screen bg-[#030712] text-white overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/10 via-transparent to-blue-900/10" />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `linear-gradient(rgba(0,200,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center animate-pulse">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold"><span className="text-cyan-400">ME</span>AI</h1>
              <p className="text-xs text-cyan-400/60 font-mono">VOICE AI SYSTEM</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {user ? (
              <Button onClick={() => navigate("/dashboard")} className="bg-cyan-500 hover:bg-cyan-600">
                Dashboard
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => setAuthModal({ open: true, mode: "login" })} className="text-cyan-400" data-testid="login-btn">
                  Giriş
                </Button>
                <Button onClick={() => setAuthModal({ open: true, mode: "register" })} className="bg-cyan-500 hover:bg-cyan-600" data-testid="register-btn">
                  Başla
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-6 pt-20 pb-32">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Badge className="mb-6 bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                <Mic className="w-3 h-3 mr-2" />
                Sesli AI Asistan
              </Badge>
              
              <h2 className="text-5xl lg:text-7xl font-bold leading-tight mb-6">
                Seninle
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                  Konuşan AI
                </span>
              </h2>
              
              <p className="text-xl text-gray-400 mb-8 max-w-lg">
                Türkçe ve 12 farklı dilde konuşabilen, seni dinleyen ve sesli yanıt veren gerçek bir AI arkadaş.
              </p>

              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  onClick={() => user ? navigate("/dashboard") : setAuthModal({ open: true, mode: "register" })}
                  className="bg-cyan-500 hover:bg-cyan-600 text-lg px-8"
                  data-testid="hero-cta-btn"
                >
                  <Mic className="w-5 h-5 mr-2" />
                  Konuşmaya Başla
                </Button>
              </div>

              {/* Language flags */}
              <div className="flex flex-wrap gap-3 mt-10">
                {Object.entries(LANGUAGE_OPTIONS).slice(0, 6).map(([id, opt]) => (
                  <div key={id} className="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-800/50 border border-gray-700">
                    <span>{opt.flag}</span>
                    <span className="text-xs">{opt.name}</span>
                  </div>
                ))}
                <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-800/50 border border-gray-700">
                  <span>+6</span>
                </div>
              </div>
            </motion.div>

            {/* Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="relative"
            >
              <div className="relative w-80 h-80 mx-auto">
                <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-3xl animate-pulse" />
                
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-cyan-500/30"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
                
                <div className="absolute inset-12 rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-600/20 backdrop-blur-xl border border-cyan-400/30 flex items-center justify-center">
                  <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                    <Brain className="w-20 h-20 text-cyan-400" />
                  </motion.div>
                </div>

                {/* Voice waves */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2">
                  <VoiceVisualizer isActive={true} />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 py-24 bg-gradient-to-b from-transparent to-gray-950/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Mic, title: 'Sesli Komut', desc: 'Mikrofon ile konuş, AI seni dinlesin', color: 'cyan' },
              { icon: Volume2, title: 'Sesli Yanıt', desc: '6 farklı ses karakteri ile yanıt', color: 'blue' },
              { icon: Globe, title: '12 Dil Desteği', desc: 'Türkçe, İngilizce, Almanca ve daha fazlası', color: 'purple' },
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800 hover:border-cyan-500/50 transition-all"
              >
                <f.icon className="w-10 h-10 text-cyan-400 mb-4" />
                <h4 className="font-bold text-lg mb-2">{f.title}</h4>
                <p className="text-sm text-gray-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <AuthModal
        isOpen={authModal.open}
        onClose={() => setAuthModal({ ...authModal, open: false })}
        mode={authModal.mode}
        setMode={(mode) => setAuthModal({ ...authModal, mode })}
      />
      <Toaster position="top-center" theme="dark" />
    </div>
  );
};

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[#030712] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-cyan-400" /></div>;
  if (!user) return <Navigate to="/" replace />;
  return children;
};

// Dashboard Page with Voice
const DashboardPage = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [companions, setCompanions] = useState([]);
  const [selectedCompanion, setSelectedCompanion] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  
  // Voice states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState("nova");
  const [selectedLanguage, setSelectedLanguage] = useState("tr");
  
  const chatEndRef = useRef(null);
  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchCompanions();
  }, []);

  useEffect(() => {
    if (selectedCompanion) fetchChatHistory(selectedCompanion.id);
  }, [selectedCompanion]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchCompanions = async () => {
    try {
      const response = await axios.get(`${API}/companions`, { headers });
      setCompanions(response.data.companions);
      if (response.data.companions.length > 0 && !selectedCompanion) {
        setSelectedCompanion(response.data.companions[0]);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchChatHistory = async (companionId) => {
    try {
      const response = await axios.get(`${API}/chat/history/${companionId}`, { headers });
      setMessages(response.data.messages);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const createCompanion = async (data) => {
    try {
      const response = await axios.post(`${API}/companions`, data, { headers });
      toast.success(`${data.name} oluşturuldu!`);
      setCompanions([...companions, response.data.companion]);
      setSelectedCompanion(response.data.companion);
      setShowCreateModal(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Bir hata oluştu");
    }
  };

  // Play audio from base64
  const playAudio = useCallback((base64Audio) => {
    if (!base64Audio) return;
    
    try {
      setIsSpeaking(true);
      const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
      audioRef.current = audio;
      
      audio.onended = () => {
        setIsSpeaking(false);
      };
      
      audio.onerror = () => {
        setIsSpeaking(false);
        console.error("Audio playback error");
      };
      
      audio.play().catch(e => {
        console.error("Audio play failed:", e);
        setIsSpeaking(false);
      });
    } catch (error) {
      console.error("Audio error:", error);
      setIsSpeaking(false);
    }
  }, []);

  // Stop audio
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  // Send message with voice response
  const sendMessage = async (text = inputMessage) => {
    if (!text.trim() || !selectedCompanion || loading) return;

    const userMsg = { id: Date.now().toString(), role: "user", content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage("");
    setLoading(true);

    try {
      // Use voice chat endpoint if voice is enabled
      if (voiceEnabled && autoSpeak) {
        const response = await axios.post(`${API}/voice/chat`, {
          companion_id: selectedCompanion.id,
          message: text,
          voice: selectedVoice,
          language: selectedLanguage
        }, { headers });

        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response.data.response,
          timestamp: new Date().toISOString(),
          hasAudio: !!response.data.audio
        };
        setMessages(prev => [...prev, assistantMsg]);

        // Play audio response
        if (response.data.audio) {
          playAudio(response.data.audio);
        }
      } else {
        // Regular chat without voice
        const response = await axios.post(`${API}/chat`, {
          companion_id: selectedCompanion.id,
          message: text
        }, { headers });

        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response.data.response,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, assistantMsg]);
      }
    } catch (error) {
      toast.error("Mesaj gönderilemedi");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Start listening (microphone)
  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach(track => track.stop());
        
        // Send to STT
        const formData = new FormData();
        formData.append("file", audioBlob, "audio.webm");
        
        try {
          const response = await axios.post(`${API}/voice/stt?language=${selectedLanguage}`, formData, {
            headers: { ...headers, "Content-Type": "multipart/form-data" }
          });
          
          if (response.data.text) {
            setInputMessage(response.data.text);
            // Auto-send the message
            sendMessage(response.data.text);
          }
        } catch (error) {
          toast.error("Ses tanıma hatası");
          console.error(error);
        }
      };

      mediaRecorder.start();
      setIsListening(true);
      toast.info("🎤 Dinliyorum... Konuşun!");

      // Auto-stop after 10 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          stopListening();
        }
      }, 10000);
    } catch (error) {
      toast.error("Mikrofon erişimi reddedildi");
      console.error(error);
    }
  };

  // Stop listening
  const stopListening = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  };

  // Speak specific text
  const speakText = async (text) => {
    if (!voiceEnabled) return;
    
    try {
      setIsSpeaking(true);
      const response = await axios.post(`${API}/voice/tts`, {
        text,
        voice: selectedVoice
      }, { headers });

      if (response.data.audio) {
        playAudio(response.data.audio);
      }
    } catch (error) {
      console.error("TTS error:", error);
      setIsSpeaking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      {/* Floating Mascot */}
      {selectedCompanion && (
        <FloatingMascot
          imageUrl={selectedCompanion.avatar_file_id ? `${API}/files/${selectedCompanion.avatar_file_id}?auth=${token}` : null}
          name={selectedCompanion.name}
          isActive={true}
          isSpeaking={isSpeaking}
          isListening={isListening}
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-cyan-500/20 bg-gray-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg"><span className="text-cyan-400">ME</span>AI</span>
              <p className="text-xs text-cyan-400/60 font-mono">VOICE SYSTEM</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Voice Status */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-gray-800/50 border border-cyan-500/30">
              {isSpeaking ? (
                <><Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" /><span className="text-xs text-cyan-400">Konuşuyor</span></>
              ) : isListening ? (
                <><Mic className="w-4 h-4 text-red-400 animate-pulse" /><span className="text-xs text-red-400">Dinliyor</span></>
              ) : (
                <><Activity className="w-4 h-4 text-green-400" /><span className="text-xs text-green-400">Hazır</span></>
              )}
            </div>

            <Button variant="ghost" size="icon" onClick={() => setShowSettingsModal(true)} className="text-cyan-400">
              <Settings className="w-5 h-5" />
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-cyan-400">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-gray-900 border-cyan-500/30">
                <DropdownMenuItem disabled className="text-cyan-400">{user?.name}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/")} className="text-gray-300">
                  <Home className="w-4 h-4 mr-2" /> Ana Sayfa
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-gray-300">
                  <LogOut className="w-4 h-4 mr-2" /> Çıkış
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            {/* Companions */}
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-cyan-400">AI Asistanlar</h3>
                <Button size="icon" variant="ghost" onClick={() => setShowCreateModal(true)} className="text-cyan-400" data-testid="create-companion-btn">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              
              {companions.length === 0 ? (
                <div className="text-center py-8">
                  <Brain className="w-12 h-12 mx-auto text-cyan-500/30 mb-3" />
                  <Button onClick={() => setShowCreateModal(true)} className="bg-cyan-500 hover:bg-cyan-600">
                    <Plus className="w-4 h-4 mr-2" /> Oluştur
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {companions.map(companion => (
                    <motion.div
                      key={companion.id}
                      whileHover={{ x: 4 }}
                      className={`p-3 rounded-xl cursor-pointer transition-all ${
                        selectedCompanion?.id === companion.id
                          ? "bg-cyan-500/20 border border-cyan-500/50"
                          : "hover:bg-gray-800/50 border border-transparent"
                      }`}
                      onClick={() => setSelectedCompanion(companion)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
                          {companion.name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{companion.name}</p>
                          <p className="text-xs text-cyan-400/60 font-mono">{companion.passport_id}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Voice Settings Quick */}
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 p-4">
              <h4 className="font-medium text-sm text-cyan-400 mb-3 flex items-center gap-2">
                <Volume2 className="w-4 h-4" /> Ses Ayarları
              </h4>
              <VoiceSettingsPanel
                voice={selectedVoice}
                setVoice={setSelectedVoice}
                language={selectedLanguage}
                setLanguage={setSelectedLanguage}
                voiceEnabled={voiceEnabled}
                setVoiceEnabled={setVoiceEnabled}
                autoSpeak={autoSpeak}
                setAutoSpeak={setAutoSpeak}
              />
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-9">
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 h-[calc(100vh-180px)] flex flex-col">
              {selectedCompanion ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-cyan-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                        {selectedCompanion.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-lg">{selectedCompanion.name}</p>
                        <p className="text-xs text-cyan-400/60">
                          {LANGUAGE_OPTIONS[selectedLanguage]?.flag} {LANGUAGE_OPTIONS[selectedLanguage]?.name} • {VOICE_OPTIONS[selectedVoice]?.name}
                        </p>
                      </div>
                    </div>
                    <VoiceVisualizer isActive={isSpeaking} />
                  </div>

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4">
                    {messages.length === 0 ? (
                      <div className="text-center py-12">
                        <Mic className="w-16 h-16 mx-auto text-cyan-500/20 mb-4" />
                        <p className="text-gray-500 mb-4">Merhaba! Benimle konuşmaya başla.</p>
                        <Button onClick={startListening} className="bg-cyan-500 hover:bg-cyan-600">
                          <Mic className="w-4 h-4 mr-2" /> Konuşmaya Başla
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map(msg => (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div className={`max-w-[80%] p-4 rounded-2xl ${
                              msg.role === "user" 
                                ? "bg-cyan-500/20 border border-cyan-500/30 rounded-br-sm" 
                                : "bg-gray-800/50 border border-gray-700/50 rounded-bl-sm"
                            }`}>
                              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                              {msg.role === "assistant" && voiceEnabled && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="mt-2 text-xs text-cyan-400"
                                  onClick={() => speakText(msg.content)}
                                >
                                  <Volume2 className="w-3 h-3 mr-1" /> Sesli Dinle
                                </Button>
                              )}
                            </div>
                          </motion.div>
                        ))}
                        {loading && (
                          <div className="flex justify-start">
                            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl rounded-bl-sm p-4">
                              <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                            </div>
                          </div>
                        )}
                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </ScrollArea>

                  {/* Input Area */}
                  <div className="p-4 border-t border-cyan-500/20">
                    {/* Voice Control Bar */}
                    <div className="flex items-center justify-center gap-4 mb-4">
                      <Button
                        size="lg"
                        variant={isListening ? "destructive" : "default"}
                        className={`rounded-full w-16 h-16 ${isListening ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-cyan-500 hover:bg-cyan-600'}`}
                        onClick={isListening ? stopListening : startListening}
                        disabled={loading}
                      >
                        {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                      </Button>
                      
                      {isSpeaking && (
                        <Button
                          size="lg"
                          variant="outline"
                          className="rounded-full w-12 h-12 border-cyan-500/50"
                          onClick={stopAudio}
                        >
                          <Square className="w-5 h-5" />
                        </Button>
                      )}
                    </div>
                    
                    {/* Text Input */}
                    <div className="flex gap-2">
                      <Input
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                        placeholder="Mesajınızı yazın veya mikrofona basın..."
                        className="flex-1 bg-gray-800/50 border-cyan-500/30"
                        data-testid="chat-input"
                      />
                      <Button onClick={() => sendMessage()} disabled={loading || !inputMessage.trim()} className="bg-cyan-500 hover:bg-cyan-600" data-testid="send-message-btn">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <Brain className="w-20 h-20 mx-auto text-cyan-500/20 mb-4" />
                    <p className="text-gray-500">AI asistan seçin veya oluşturun</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="bg-gray-950/95 border-cyan-500/30 backdrop-blur-xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-cyan-400">Yeni AI Asistan</DialogTitle>
          </DialogHeader>
          <CompanionCreator onCreate={createCompanion} onCancel={() => setShowCreateModal(false)} />
        </DialogContent>
      </Dialog>

      {/* Settings Modal */}
      <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
        <DialogContent className="bg-gray-950/95 border-cyan-500/30 backdrop-blur-xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-cyan-400">Ses Ayarları</DialogTitle>
          </DialogHeader>
          <VoiceSettingsPanel
            voice={selectedVoice}
            setVoice={setSelectedVoice}
            language={selectedLanguage}
            setLanguage={setSelectedLanguage}
            voiceEnabled={voiceEnabled}
            setVoiceEnabled={setVoiceEnabled}
            autoSpeak={autoSpeak}
            setAutoSpeak={setAutoSpeak}
          />
        </DialogContent>
      </Dialog>

      <Toaster position="top-center" theme="dark" />
    </div>
  );
};

// Companion Creator
const CompanionCreator = ({ onCreate, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    personality: "friendly",
    age_mode: "adult",
    traits: [],
    interests: []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("İsim gerekli");
      return;
    }
    onCreate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        placeholder="Asistan adı (örn: JARVIS, LUNA)"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        className="bg-gray-800/50 border-cyan-500/30"
        data-testid="companion-name-input"
      />
      
      <div>
        <label className="text-sm text-cyan-400 mb-2 block">Kişilik</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: "friendly", name: "Arkadaş", icon: Heart },
            { id: "wise", name: "Bilge", icon: Brain },
            { id: "playful", name: "Eğlenceli", icon: Gamepad2 },
            { id: "protective", name: "Koruyucu", icon: Shield },
          ].map(p => (
            <button
              key={p.id}
              type="button"
              className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${
                formData.personality === p.id
                  ? "border-cyan-500 bg-cyan-500/10"
                  : "border-gray-700 hover:border-gray-600"
              }`}
              onClick={() => setFormData({ ...formData, personality: p.id })}
            >
              <p.icon className="w-4 h-4" />
              <span className="text-sm">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" className="flex-1 border-gray-700" onClick={onCancel}>İptal</Button>
        <Button type="submit" className="flex-1 bg-cyan-500 hover:bg-cyan-600" data-testid="create-companion-submit">Oluştur</Button>
      </div>
    </form>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
