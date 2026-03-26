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
  FileText, BarChart3, PieChart, LineChart, Layers, Box, Maximize2
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Badge } from "./components/ui/badge";
import { ScrollArea } from "./components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Progress } from "./components/ui/progress";
import { Slider } from "./components/ui/slider";
import { Switch } from "./components/ui/switch";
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

// 3D Floating Mascot Component
const FloatingMascot = ({ imageUrl, name, isActive, isSpeaking }) => {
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
          rotateY: isSpeaking ? [0, 5, -5, 0] : 0,
        }}
        transition={{
          y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
          rotateY: { duration: 0.5, repeat: isSpeaking ? Infinity : 0 }
        }}
      >
        {/* Glow effect */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 blur-xl opacity-50 animate-pulse" />
        
        {/* Holographic rings */}
        <div className="absolute -inset-4">
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-cyan-400/30"
            animate={{ rotate: 360, scale: [1, 1.1, 1] }}
            transition={{ rotate: { duration: 10, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity } }}
          />
          <motion.div
            className="absolute inset-2 rounded-full border border-cyan-300/20"
            animate={{ rotate: -360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          />
        </div>
        
        {/* Avatar */}
        <div className={`relative w-24 h-24 rounded-full overflow-hidden border-2 ${isActive ? 'border-cyan-400' : 'border-gray-400'} shadow-2xl`}>
          {imageUrl ? (
            <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Brain className="w-10 h-10 text-white" />
            </div>
          )}
          
          {/* Scan line effect */}
          {isActive && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent"
              animate={{ y: [-100, 100] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          )}
        </div>
        
        {/* Status indicator */}
        <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-medium ${
          isActive ? 'bg-cyan-500 text-white' : 'bg-gray-500 text-white'
        }`}>
          {isSpeaking ? 'Konuşuyor...' : isActive ? 'Aktif' : 'Beklemede'}
        </div>
      </motion.div>
    </motion.div>
  );
};

// JARVIS-style HUD Display
const JarvisHUD = ({ data }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Corner decorations */}
      <svg className="absolute top-0 left-0 w-32 h-32 text-cyan-500/20">
        <path d="M0 30 L0 0 L30 0" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M10 30 L10 10 L30 10" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <svg className="absolute top-0 right-0 w-32 h-32 text-cyan-500/20 rotate-90">
        <path d="M0 30 L0 0 L30 0" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <svg className="absolute bottom-0 left-0 w-32 h-32 text-cyan-500/20 -rotate-90">
        <path d="M0 30 L0 0 L30 0" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <svg className="absolute bottom-0 right-0 w-32 h-32 text-cyan-500/20 rotate-180">
        <path d="M0 30 L0 0 L30 0" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      
      {/* Data streams */}
      <div className="absolute top-4 right-4 font-mono text-xs text-cyan-500/50 text-right">
        <div>SYS: ONLINE</div>
        <div>CPU: {data?.cpu || '23'}%</div>
        <div>MEM: {data?.mem || '45'}%</div>
      </div>
    </div>
  );
};

// Voice Visualizer Component
const VoiceVisualizer = ({ isActive }) => {
  return (
    <div className="flex items-center justify-center gap-1 h-8">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-cyan-400 rounded-full"
          animate={{
            height: isActive ? [8, 24, 8] : 8,
          }}
          transition={{
            duration: 0.5,
            repeat: isActive ? Infinity : 0,
            delay: i * 0.1,
          }}
        />
      ))}
    </div>
  );
};

// Smart Home Panel (JARVIS style)
const SmartHomePanel = ({ devices, onToggle }) => {
  const defaultDevices = [
    { id: 'light1', name: 'Ana Işıklar', type: 'light', status: true, value: 80 },
    { id: 'ac1', name: 'Klima', type: 'thermostat', status: true, value: 22 },
    { id: 'security', name: 'Güvenlik', type: 'security', status: true },
    { id: 'music', name: 'Müzik Sistemi', type: 'speaker', status: false },
  ];
  
  const displayDevices = devices?.length > 0 ? devices : defaultDevices;
  
  const icons = {
    light: Lightbulb,
    thermostat: Thermometer,
    security: Shield,
    speaker: Volume2,
    lock: Lock,
    camera: Camera,
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {displayDevices.slice(0, 4).map((device) => {
        const Icon = icons[device.type] || Power;
        return (
          <motion.button
            key={device.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onToggle?.(device.id)}
            className={`p-4 rounded-xl border transition-all ${
              device.status 
                ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' 
                : 'bg-gray-900/50 border-gray-700 text-gray-500'
            }`}
          >
            <Icon className="w-6 h-6 mx-auto mb-2" />
            <p className="text-xs font-medium truncate">{device.name}</p>
            {device.value && (
              <p className="text-lg font-bold mt-1">
                {device.type === 'thermostat' ? `${device.value}°` : `${device.value}%`}
              </p>
            )}
          </motion.button>
        );
      })}
    </div>
  );
};

// System Status Panel (JARVIS style)
const SystemStatusPanel = () => {
  const [stats, setStats] = useState({
    cpu: 23,
    memory: 45,
    network: 98,
    security: 100,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats({
        cpu: Math.floor(Math.random() * 30) + 15,
        memory: Math.floor(Math.random() * 20) + 40,
        network: Math.floor(Math.random() * 10) + 90,
        security: 100,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span className="text-xs">İşlemci</span>
        </div>
        <div className="flex items-center gap-2">
          <Progress value={stats.cpu} className="w-20 h-1.5" />
          <span className="text-xs font-mono w-8">{stats.cpu}%</span>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-green-400" />
          <span className="text-xs">Bellek</span>
        </div>
        <div className="flex items-center gap-2">
          <Progress value={stats.memory} className="w-20 h-1.5" />
          <span className="text-xs font-mono w-8">{stats.memory}%</span>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-blue-400" />
          <span className="text-xs">Ağ</span>
        </div>
        <div className="flex items-center gap-2">
          <Progress value={stats.network} className="w-20 h-1.5" />
          <span className="text-xs font-mono w-8">{stats.network}%</span>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span className="text-xs">Güvenlik</span>
        </div>
        <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">AKTİF</Badge>
      </div>
    </div>
  );
};

// Weather Widget (JARVIS style)
const WeatherWidget = ({ weather }) => {
  const data = weather || { temp: 18, condition: 'Parçalı Bulutlu', humidity: 65, wind: 12 };
  
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-3xl font-bold text-cyan-400">{data.temp}°</p>
        <p className="text-xs text-gray-400">{data.condition}</p>
      </div>
      <div className="text-right text-xs space-y-1">
        <div className="flex items-center gap-1 justify-end">
          <Droplets className="w-3 h-3 text-blue-400" />
          <span>{data.humidity}%</span>
        </div>
        <div className="flex items-center gap-1 justify-end">
          <Wind className="w-3 h-3 text-gray-400" />
          <span>{data.wind} km/h</span>
        </div>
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
          <DialogTitle className="font-heading text-2xl text-center text-cyan-400">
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
              className="bg-gray-900/50 border-cyan-500/30"
              data-testid="register-name-input"
            />
          )}
          <Input
            type="email"
            placeholder="E-posta"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className="bg-gray-900/50 border-cyan-500/30"
            data-testid="auth-email-input"
          />
          <Input
            type="password"
            placeholder="Şifre"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            className="bg-gray-900/50 border-cyan-500/30"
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

// Landing Page - JARVIS Style
const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authModal, setAuthModal] = useState({ open: false, mode: "register" });

  return (
    <div className="min-h-screen bg-[#030712] text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/10 via-transparent to-blue-900/10" />
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, rgba(0,200,255,0.03) 0%, transparent 50%)`,
        }} />
        {/* Grid lines */}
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
              <h1 className="text-2xl font-bold tracking-tight">
                <span className="text-cyan-400">ME</span>AI
              </h1>
              <p className="text-xs text-cyan-400/60 font-mono">JARVIS SYSTEM v2.0</p>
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
                <Sparkles className="w-3 h-3 mr-2" />
                Yapay Zeka Asistanı
              </Badge>
              
              <h2 className="text-5xl lg:text-7xl font-bold leading-tight mb-6">
                Hayatını
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                  Kontrol Et
                </span>
              </h2>
              
              <p className="text-xl text-gray-400 mb-8 max-w-lg">
                Iron Man'in JARVIS'i gibi. Evinizi kontrol edin, güvenliğinizi sağlayın, 
                çocuklarınızı koruyun ve hayatınızı yönetin.
              </p>

              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  onClick={() => user ? navigate("/dashboard") : setAuthModal({ open: true, mode: "register" })}
                  className="bg-cyan-500 hover:bg-cyan-600 text-lg px-8"
                  data-testid="hero-cta-btn"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  Sistemi Aktive Et
                </Button>
                <Button size="lg" variant="outline" className="border-cyan-500/50 text-cyan-400 text-lg px-8">
                  <Play className="w-5 h-5 mr-2" />
                  Demo
                </Button>
              </div>

              {/* Feature badges */}
              <div className="flex flex-wrap gap-3 mt-10">
                {['Sesli Komut', 'Ev Kontrolü', 'Güvenlik', 'AR Oyunlar', 'Eğitim'].map((f, i) => (
                  <Badge key={i} variant="outline" className="border-cyan-500/30 text-cyan-400/80">
                    <Check className="w-3 h-3 mr-1" /> {f}
                  </Badge>
                ))}
              </div>
            </motion.div>

            {/* Hero Visual - JARVIS Orb */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="relative"
            >
              <div className="relative w-80 h-80 mx-auto">
                {/* Outer glow */}
                <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-3xl animate-pulse" />
                
                {/* Rotating rings */}
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-cyan-500/30"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  className="absolute inset-4 rounded-full border border-cyan-400/20"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  className="absolute inset-8 rounded-full border border-blue-500/20"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                />
                
                {/* Core */}
                <div className="absolute inset-12 rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-600/20 backdrop-blur-xl border border-cyan-400/30 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Brain className="w-20 h-20 text-cyan-400" />
                  </motion.div>
                </div>

                {/* Floating data points */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-cyan-400"
                    style={{
                      top: `${50 + 45 * Math.sin((i * Math.PI * 2) / 6)}%`,
                      left: `${50 + 45 * Math.cos((i * Math.PI * 2) / 6)}%`,
                    }}
                    animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 px-6 py-24 bg-gradient-to-b from-transparent to-gray-950/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-3xl lg:text-4xl font-bold mb-4">
              <span className="text-cyan-400">JARVIS</span> Özellikleri
            </h3>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Tüm ev otomasyonu, güvenlik ve kişisel asistan özellikleri tek bir sistemde
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Home, title: 'Ev Kontrolü', desc: 'Işıklar, klima, güvenlik sistemleri', color: 'cyan' },
              { icon: Shield, title: 'Koruma', desc: 'Zararlı içerik ve siber tehditler', color: 'green' },
              { icon: Gamepad2, title: 'AR Oyunlar', desc: 'Basketbol, satranç, bale', color: 'purple' },
              { icon: GraduationCap, title: 'Eğitim', desc: 'Ödev yardımı, proje desteği', color: 'yellow' },
              { icon: Mic, title: 'Sesli Komut', desc: 'Doğal dil ile kontrol', color: 'blue' },
              { icon: BarChart3, title: 'Analiz', desc: 'Veri analizi ve raporlar', color: 'pink' },
              { icon: Users, title: 'Sosyal', desc: 'Arkadaş uyumluluk sistemi', color: 'orange' },
              { icon: Camera, title: '3D Maskot', desc: 'Kişiselleştirilmiş avatar', color: 'teal' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800 hover:border-cyan-500/50 transition-all group"
              >
                <div className={`w-12 h-12 rounded-xl bg-${feature.color}-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color}-400`} />
                </div>
                <h4 className="font-bold text-lg mb-2">{feature.title}</h4>
                <p className="text-sm text-gray-400">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 py-24">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-12 rounded-3xl bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/30"
          >
            <h3 className="text-3xl lg:text-4xl font-bold mb-4">
              Kendi <span className="text-cyan-400">JARVIS</span>'ini Oluştur
            </h3>
            <p className="text-gray-400 mb-8 max-w-lg mx-auto">
              Resim yükle, kişilik seç, 3D maskotunu oluştur ve hayat boyu arkadaşınla tanış.
            </p>
            <Button 
              size="lg" 
              onClick={() => user ? navigate("/dashboard") : setAuthModal({ open: true, mode: "register" })}
              className="bg-cyan-500 hover:bg-cyan-600 text-lg px-12"
            >
              Ücretsiz Başla
            </Button>
          </motion.div>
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

// Dashboard - JARVIS Control Center
const DashboardPage = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [companions, setCompanions] = useState([]);
  const [selectedCompanion, setSelectedCompanion] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const handleAvatarUpload = async (e, companionId) => {
    const file = e.target.files[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => setAvatarPreview(e.target.result);
    reader.readAsDataURL(file);

    if (companionId) {
      setUploadingAvatar(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        await axios.put(`${API}/companions/${companionId}/avatar`, formData, {
          headers: { ...headers, 'Content-Type': 'multipart/form-data' }
        });
        toast.success("Maskot resmi yüklendi!");
        fetchCompanions();
      } catch (error) {
        toast.error("Yükleme hatası");
      } finally {
        setUploadingAvatar(false);
      }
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

  const sendMessage = async () => {
    if (!inputMessage.trim() || !selectedCompanion || loading) return;

    const userMsg = { id: Date.now().toString(), role: "user", content: inputMessage, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, { companion_id: selectedCompanion.id, message: inputMessage }, { headers });
      const assistantMsg = { id: (Date.now() + 1).toString(), role: "assistant", content: response.data.response, timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, assistantMsg]);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 3000);
    } catch (error) {
      toast.error("Mesaj gönderilemedi");
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    setIsListening(!isListening);
    if (!isListening) {
      toast.info("Dinliyorum...");
      setTimeout(() => setIsListening(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      {/* HUD Overlay */}
      <JarvisHUD data={{ cpu: 23, mem: 45 }} />

      {/* Floating Mascot */}
      {selectedCompanion && (
        <FloatingMascot
          imageUrl={avatarPreview || selectedCompanion.avatar_url}
          name={selectedCompanion.name}
          isActive={true}
          isSpeaking={isSpeaking}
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
              <p className="text-xs text-cyan-400/60 font-mono">JARVIS CONTROL</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 hidden sm:flex">
              <Activity className="w-3 h-3 mr-1 animate-pulse" /> SİSTEM AKTİF
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-cyan-400">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-gray-950 border-cyan-500/30">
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
            {/* AI Companions */}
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
                  <p className="text-sm text-gray-500 mb-4">Henüz asistan yok</p>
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
                        <div className="relative">
                          {companion.avatar_file_id ? (
                            <img 
                              src={`${API}/files/${companion.avatar_file_id}?auth=${token}`} 
                              alt={companion.name}
                              className="w-10 h-10 rounded-full object-cover border border-cyan-500/50"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
                              {companion.name[0]}
                            </div>
                          )}
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900" />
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

            {/* Upload Avatar */}
            {selectedCompanion && (
              <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 p-4">
                <h4 className="font-medium text-sm text-cyan-400 mb-3">Maskot Resmi Yükle</h4>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleAvatarUpload(e, selectedCompanion.id)}
                  className="hidden"
                />
                <Button 
                  variant="outline" 
                  className="w-full border-cyan-500/30 text-cyan-400"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                >
                  {uploadingAvatar ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                  Resim Yükle
                </Button>
              </div>
            )}

            {/* System Status */}
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 p-4">
              <h4 className="font-medium text-sm text-cyan-400 mb-3">Sistem Durumu</h4>
              <SystemStatusPanel />
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 h-[calc(100vh-180px)] flex flex-col">
              {selectedCompanion ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-cyan-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        {selectedCompanion.avatar_file_id ? (
                          <img 
                            src={`${API}/files/${selectedCompanion.avatar_file_id}?auth=${token}`} 
                            alt={selectedCompanion.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
                            {selectedCompanion.name[0]}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{selectedCompanion.name}</p>
                        <p className="text-xs text-green-400">● Çevrimiçi</p>
                      </div>
                    </div>
                    <VoiceVisualizer isActive={isSpeaking} />
                  </div>

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4">
                    {messages.length === 0 ? (
                      <div className="text-center py-12">
                        <Brain className="w-16 h-16 mx-auto text-cyan-500/20 mb-4" />
                        <p className="text-gray-500">Merhaba! Ben {selectedCompanion.name}. Size nasıl yardımcı olabilirim?</p>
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

                  {/* Input */}
                  <div className="p-4 border-t border-cyan-500/20">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleListening}
                        className={isListening ? "text-red-400 animate-pulse" : "text-cyan-400"}
                      >
                        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                      </Button>
                      <Input
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                        placeholder="Komut girin..."
                        className="flex-1 bg-gray-800/50 border-cyan-500/30"
                        data-testid="chat-input"
                      />
                      <Button onClick={sendMessage} disabled={loading} className="bg-cyan-500 hover:bg-cyan-600" data-testid="send-message-btn">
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

          {/* Right Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            {/* Weather */}
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 p-4">
              <h4 className="font-medium text-sm text-cyan-400 mb-3 flex items-center gap-2">
                <Sun className="w-4 h-4" /> Hava Durumu
              </h4>
              <WeatherWidget />
            </div>

            {/* Smart Home */}
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 p-4">
              <h4 className="font-medium text-sm text-cyan-400 mb-3 flex items-center gap-2">
                <Home className="w-4 h-4" /> Ev Kontrolü
              </h4>
              <SmartHomePanel />
            </div>

            {/* Quick Commands */}
            <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/20 p-4">
              <h4 className="font-medium text-sm text-cyan-400 mb-3">Hızlı Komutlar</h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: Lightbulb, label: 'Işıklar' },
                  { icon: Shield, label: 'Güvenlik' },
                  { icon: Gamepad2, label: 'Oyunlar' },
                  { icon: BookOpen, label: 'Eğitim' },
                ].map((cmd, i) => (
                  <Button key={i} variant="outline" size="sm" className="border-cyan-500/30 text-cyan-400 justify-start">
                    <cmd.icon className="w-4 h-4 mr-2" />
                    {cmd.label}
                  </Button>
                ))}
              </div>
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

      <Toaster position="top-center" theme="dark" />
    </div>
  );
};

// Companion Creator
const CompanionCreator = ({ onCreate, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    personality: "friendly",
    age_mode: "child",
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
