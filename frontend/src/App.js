import React, { useState, useEffect, useRef, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";
import {
  Mic,
  MicOff,
  Send,
  Settings,
  Bell,
  Home,
  Heart,
  Calendar,
  Cloud,
  MapPin,
  Trophy,
  Lightbulb,
  Thermometer,
  Lock,
  Camera,
  Speaker,
  Wind,
  Sun,
  CloudRain,
  Volume2,
  VolumeX,
  Trash2,
  ChevronRight,
  Activity,
  Droplets,
  Zap,
  Shield,
  AlertTriangle,
  Star,
  Clock,
  X,
  Menu,
  Play,
  Pause,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Switch } from "./components/ui/switch";
import { Slider } from "./components/ui/slider";
import { Badge } from "./components/ui/badge";
import { ScrollArea } from "./components/ui/scroll-area";
import { Progress } from "./components/ui/progress";
import { Calendar as CalendarComponent } from "./components/ui/calendar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// AI Core Component - The holographic orb
const AICore = ({ isListening, isSpeaking, isThinking }) => {
  return (
    <motion.div
      className="relative w-48 h-48 mx-auto mb-6"
      animate={{
        scale: isListening ? 1.1 : isSpeaking ? 1.05 : 1,
      }}
      transition={{ duration: 0.3 }}
    >
      {/* Outer glow rings */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/20 to-cyan-400/10 blur-xl animate-pulse" />
      <div className="absolute inset-4 rounded-full bg-gradient-to-r from-cyan-400/30 to-blue-500/20 blur-lg animate-pulse" style={{ animationDelay: '0.5s' }} />
      
      {/* Main orb */}
      <motion.div
        className="relative w-full h-full rounded-full overflow-hidden border-2 border-cyan-400/50"
        animate={{
          boxShadow: isListening
            ? "0 0 60px rgba(0, 240, 255, 0.8), inset 0 0 30px rgba(0, 240, 255, 0.3)"
            : isSpeaking
            ? "0 0 40px rgba(0, 240, 255, 0.6), inset 0 0 20px rgba(0, 240, 255, 0.2)"
            : "0 0 30px rgba(0, 240, 255, 0.4), inset 0 0 15px rgba(0, 240, 255, 0.1)",
        }}
      >
        <img
          src="https://static.prod-images.emergentagent.com/jobs/0772fa5d-a8ee-45a6-9cb5-0411aa2ff23b/images/6060e91dddb712059d591079aae812eeb955b567129819c75ab09377abcf3918.png"
          alt="Me AI Core"
          className="w-full h-full object-cover animate-breathe"
        />
        
        {/* Scan line effect */}
        {(isListening || isThinking) && (
          <div className="absolute inset-0 overflow-hidden">
            <div className="scan-line" />
          </div>
        )}
      </motion.div>

      {/* Voice waves when speaking */}
      {isSpeaking && (
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 flex items-end gap-1 h-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="voice-bar" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      )}

      {/* Status indicator */}
      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
        <div className={`status-dot ${isListening ? 'status-warning' : isThinking ? 'status-active' : 'status-active'}`} />
      </div>
    </motion.div>
  );
};

// Chat Message Component
const ChatMessage = ({ message, isUser }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}
    >
      <div
        className={`max-w-[80%] p-4 rounded-2xl ${
          isUser
            ? "bg-cyan-500/20 border border-cyan-400/30 ml-4"
            : "bg-gray-900/60 border border-gray-700/50 mr-4"
        }`}
      >
        <p className="text-sm leading-relaxed">{message.content}</p>
        <span className="text-xs text-gray-500 mt-2 block">
          {new Date(message.timestamp).toLocaleTimeString("tr-TR")}
        </span>
      </div>
    </motion.div>
  );
};

// Smart Home Device Card
const DeviceCard = ({ device, onToggle, onValueChange }) => {
  const icons = {
    light: Lightbulb,
    thermostat: Thermometer,
    lock: Lock,
    camera: Camera,
    speaker: Speaker,
  };
  const Icon = icons[device.type] || Lightbulb;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`glass-card p-4 transition-all duration-300 ${
        device.status ? "border-cyan-400/50" : "border-gray-700/30"
      }`}
      data-testid={`device-card-${device.id}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${device.status ? "bg-cyan-500/20" : "bg-gray-800/50"}`}>
            <Icon className={`w-5 h-5 ${device.status ? "text-cyan-400" : "text-gray-500"}`} />
          </div>
          <div>
            <h4 className="font-medium text-sm">{device.name}</h4>
            <p className="text-xs text-gray-500">{device.room}</p>
          </div>
        </div>
        <Switch
          checked={device.status}
          onCheckedChange={(checked) => onToggle(device.id, checked)}
          data-testid={`device-switch-${device.id}`}
        />
      </div>
      {device.value !== null && device.status && (
        <div className="mt-2">
          <Slider
            value={[device.value]}
            max={device.type === "thermostat" ? 30 : 100}
            min={device.type === "thermostat" ? 16 : 0}
            step={1}
            onValueChange={([value]) => onValueChange(device.id, value)}
            className="w-full"
            data-testid={`device-slider-${device.id}`}
          />
          <p className="text-xs text-gray-500 mt-1 text-center">
            {device.type === "thermostat" ? `${device.value}°C` : `${device.value}%`}
          </p>
        </div>
      )}
    </motion.div>
  );
};

// Health Card Component
const HealthCard = ({ healthData }) => {
  const latest = healthData[0] || {};
  
  return (
    <div className="glass-card p-5" data-testid="health-card">
      <div className="flex items-center gap-2 mb-4">
        <Heart className="w-5 h-5 text-pink-500 animate-heartbeat" />
        <h3 className="font-semibold text-lg">Sağlık Monitörü</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900/50 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-pink-500" />
            <span className="text-xs text-gray-400">Kalp Atışı</span>
          </div>
          <p className="text-2xl font-bold text-pink-400">{latest.heart_rate || 72}</p>
          <span className="text-xs text-gray-500">bpm</span>
        </div>
        
        <div className="bg-gray-900/50 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <Droplets className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-gray-400">Oksijen</span>
          </div>
          <p className="text-2xl font-bold text-cyan-400">{latest.oxygen_level || 98}%</p>
          <span className="text-xs text-gray-500">SpO2</span>
        </div>
        
        <div className="bg-gray-900/50 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <Thermometer className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-gray-400">Vücut Sıcaklığı</span>
          </div>
          <p className="text-2xl font-bold text-orange-400">{latest.temperature || 36.5}°C</p>
        </div>
        
        <div className="bg-gray-900/50 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-green-400" />
            <span className="text-xs text-gray-400">Tansiyon</span>
          </div>
          <p className="text-2xl font-bold text-green-400">
            {latest.blood_pressure_sys || 120}/{latest.blood_pressure_dia || 80}
          </p>
          <span className="text-xs text-gray-500">mmHg</span>
        </div>
      </div>
      
      <div className="mt-4 flex items-center gap-2">
        <div className="status-dot status-active" />
        <span className="text-xs text-gray-400">Tüm değerler normal</span>
      </div>
    </div>
  );
};

// Fenerbahce Card Component
const FenerbahceCard = ({ matches, stats, news }) => {
  return (
    <div className="fenerbahce-card p-5" data-testid="fenerbahce-card">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
          <Trophy className="w-5 h-5 text-yellow-400" />
        </div>
        <div>
          <h3 className="font-bold text-lg text-yellow-400">Fenerbahçe</h3>
          <p className="text-xs text-gray-400">Süper Lig Lideri</p>
        </div>
        <Badge className="ml-auto bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
          #{stats?.league_position || 1}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="text-center p-2 bg-gray-900/50 rounded-lg">
          <p className="text-lg font-bold text-yellow-400">{stats?.wins || 15}</p>
          <p className="text-xs text-gray-500">Galibiyet</p>
        </div>
        <div className="text-center p-2 bg-gray-900/50 rounded-lg">
          <p className="text-lg font-bold text-gray-400">{stats?.draws || 3}</p>
          <p className="text-xs text-gray-500">Beraberlik</p>
        </div>
        <div className="text-center p-2 bg-gray-900/50 rounded-lg">
          <p className="text-lg font-bold text-red-400">{stats?.losses || 2}</p>
          <p className="text-xs text-gray-500">Mağlubiyet</p>
        </div>
        <div className="text-center p-2 bg-gray-900/50 rounded-lg">
          <p className="text-lg font-bold text-cyan-400">{stats?.points || 48}</p>
          <p className="text-xs text-gray-500">Puan</p>
        </div>
      </div>

      {/* Next Match */}
      {matches && matches[0] && (
        <div className="bg-gradient-to-r from-blue-900/30 to-yellow-900/20 rounded-xl p-4 mb-4 border border-yellow-500/20">
          <p className="text-xs text-gray-400 mb-2">Sonraki Maç</p>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-white">{matches[0].opponent}</p>
              <p className="text-xs text-gray-400">{matches[0].competition}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-yellow-400">{matches[0].date}</p>
              <p className="text-xs text-gray-400">{matches[0].time}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <MapPin className="w-3 h-3 text-gray-500" />
            <span className="text-xs text-gray-500">{matches[0].venue}</span>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">Son 5 Maç:</span>
        {(stats?.form || ["W", "W", "D", "W", "W"]).map((result, i) => (
          <span
            key={i}
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              result === "W"
                ? "bg-green-500/20 text-green-400"
                : result === "D"
                ? "bg-gray-500/20 text-gray-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {result}
          </span>
        ))}
      </div>
    </div>
  );
};

// Weather Card Component
const WeatherCard = ({ weather }) => {
  const getWeatherIcon = (condition) => {
    if (condition?.includes("Güneşli")) return Sun;
    if (condition?.includes("Yağmur")) return CloudRain;
    if (condition?.includes("Rüzgar")) return Wind;
    return Cloud;
  };
  
  const Icon = getWeatherIcon(weather?.condition);

  return (
    <div className="glass-card p-5" data-testid="weather-card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-gray-400">{weather?.location || "İstanbul"}</span>
          </div>
          <p className="text-4xl font-bold">{weather?.temperature || 12}°</p>
          <p className="text-sm text-gray-400">{weather?.condition || "Parçalı Bulutlu"}</p>
        </div>
        <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center">
          <Icon className="w-8 h-8 text-cyan-400" />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-blue-400" />
          <span className="text-sm text-gray-400">Nem: {weather?.humidity || 65}%</span>
        </div>
        <div className="flex items-center gap-2">
          <Wind className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-400">Rüzgar: {weather?.wind_speed || 15} km/h</span>
        </div>
      </div>

      {/* Forecast */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(weather?.forecast || []).slice(0, 5).map((day, i) => {
          const DayIcon = getWeatherIcon(day.condition);
          return (
            <div key={i} className="flex-shrink-0 text-center p-2 bg-gray-900/50 rounded-lg min-w-[60px]">
              <p className="text-xs text-gray-500 mb-1">{day.day?.slice(0, 3)}</p>
              <DayIcon className="w-4 h-4 mx-auto text-gray-400 mb-1" />
              <p className="text-xs">
                <span className="text-white">{day.high}°</span>
                <span className="text-gray-500">/{day.low}°</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Notifications Panel
const NotificationsPanel = ({ notifications, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className="fixed right-0 top-0 h-full w-80 bg-gray-950/95 backdrop-blur-xl border-l border-cyan-500/20 z-50 p-6"
      data-testid="notifications-panel"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-bold text-lg">Bildirimler</h2>
        <Button variant="ghost" size="icon" onClick={onClose} data-testid="close-notifications">
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <ScrollArea className="h-[calc(100vh-100px)]">
        {notifications.map((notification, i) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-4 rounded-xl mb-3 ${
              notification.type === "fenerbahce"
                ? "bg-yellow-500/10 border border-yellow-500/20"
                : notification.type === "alert"
                ? "bg-red-500/10 border border-red-500/20"
                : "bg-gray-800/50 border border-gray-700/30"
            } ${notification.read ? "opacity-60" : ""}`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${
                notification.type === "fenerbahce"
                  ? "bg-yellow-500/20"
                  : notification.type === "alert"
                  ? "bg-red-500/20"
                  : "bg-cyan-500/20"
              }`}>
                {notification.type === "fenerbahce" ? (
                  <Trophy className="w-4 h-4 text-yellow-400" />
                ) : notification.type === "alert" ? (
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                ) : (
                  <Bell className="w-4 h-4 text-cyan-400" />
                )}
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-sm">{notification.title}</h4>
                <p className="text-xs text-gray-400 mt-1">{notification.message}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(notification.timestamp).toLocaleString("tr-TR")}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </ScrollArea>
    </motion.div>
  );
};

// Main Dashboard Component
const Dashboard = () => {
  // State
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const [devices, setDevices] = useState([]);
  const [healthData, setHealthData] = useState([]);
  const [fenerbahceMatches, setFenerbahceMatches] = useState([]);
  const [fenerbahceStats, setFenerbahceStats] = useState(null);
  const [weather, setWeather] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const chatEndRef = useRef(null);
  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);

  // Fetch initial data
  useEffect(() => {
    fetchDevices();
    fetchHealthData();
    fetchFenerbahceData();
    fetchWeather();
    fetchNotifications();
    fetchCalendarEvents();
    fetchChatHistory();
  }, []);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${API}/chat/history/${sessionId}`);
      if (response.data.messages) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error("Error fetching chat history:", error);
    }
  };

  const fetchDevices = async () => {
    try {
      const response = await axios.get(`${API}/smarthome/devices`);
      setDevices(response.data.devices);
    } catch (error) {
      console.error("Error fetching devices:", error);
    }
  };

  const fetchHealthData = async () => {
    try {
      const response = await axios.get(`${API}/health/data/user-1`);
      setHealthData(response.data.health_data);
    } catch (error) {
      console.error("Error fetching health data:", error);
    }
  };

  const fetchFenerbahceData = async () => {
    try {
      const [matchesRes, statsRes] = await Promise.all([
        axios.get(`${API}/fenerbahce/matches`),
        axios.get(`${API}/fenerbahce/stats`),
      ]);
      setFenerbahceMatches(matchesRes.data.matches);
      setFenerbahceStats(statsRes.data.stats);
    } catch (error) {
      console.error("Error fetching Fenerbahce data:", error);
    }
  };

  const fetchWeather = async () => {
    try {
      const response = await axios.get(`${API}/weather`);
      setWeather(response.data.weather);
    } catch (error) {
      console.error("Error fetching weather:", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${API}/notifications`);
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const fetchCalendarEvents = async () => {
    try {
      const response = await axios.get(`${API}/calendar/events`);
      setCalendarEvents(response.data.events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        session_id: sessionId,
        message: inputMessage,
      });

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.data.response,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Text-to-speech
      if (voiceEnabled) {
        speakText(response.data.response);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Mesaj gönderilemedi");
    } finally {
      setIsLoading(false);
    }
  };

  const speakText = async (text) => {
    try {
      setIsSpeaking(true);
      const response = await axios.post(
        `${API}/tts/base64`,
        { text, voice: "nova" },
        { timeout: 30000 }
      );

      const audio = new Audio(`data:audio/mp3;base64,${response.data.audio}`);
      audioRef.current = audio;
      
      audio.onended = () => {
        setIsSpeaking(false);
      };
      
      audio.play();
    } catch (error) {
      console.error("TTS error:", error);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const formData = new FormData();
        formData.append("file", blob, "audio.webm");

        try {
          const response = await axios.post(`${API}/stt`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          if (response.data.text) {
            setInputMessage(response.data.text);
          }
        } catch (error) {
          console.error("STT error:", error);
          toast.error("Ses tanıma başarısız");
        }
        
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsListening(true);
      
      // Auto stop after 10 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          stopListening();
        }
      }, 10000);
    } catch (error) {
      console.error("Microphone error:", error);
      toast.error("Mikrofon erişimi reddedildi");
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  };

  const handleDeviceToggle = async (deviceId, status) => {
    try {
      await axios.put(`${API}/smarthome/devices/${deviceId}?status=${status}`);
      setDevices((prev) =>
        prev.map((d) => (d.id === deviceId ? { ...d, status } : d))
      );
      toast.success(status ? "Cihaz açıldı" : "Cihaz kapatıldı");
    } catch (error) {
      console.error("Error toggling device:", error);
    }
  };

  const handleDeviceValueChange = async (deviceId, value) => {
    try {
      await axios.put(`${API}/smarthome/devices/${deviceId}?value=${value}`);
      setDevices((prev) =>
        prev.map((d) => (d.id === deviceId ? { ...d, value } : d))
      );
    } catch (error) {
      console.error("Error updating device value:", error);
    }
  };

  const clearChat = async () => {
    try {
      await axios.delete(`${API}/chat/history/${sessionId}`);
      setMessages([]);
      toast.success("Sohbet temizlendi");
    } catch (error) {
      console.error("Error clearing chat:", error);
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <div 
      className="min-h-screen bg-[#030712] grid-bg"
      style={{
        backgroundImage: `url(https://static.prod-images.emergentagent.com/jobs/0772fa5d-a8ee-45a6-9cb5-0411aa2ff23b/images/a13035e91d0697dd77acadc59cae5fba9703f06a3c4d07b81cf32b546cc77efa.png)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-black/50 border-b border-cyan-500/20">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              data-testid="mobile-menu-btn"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
                <span className="font-bold text-black text-lg">M</span>
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight" style={{ fontFamily: 'Unbounded' }}>
                  <span className="text-cyan-400">Me</span>
                </h1>
                <p className="text-xs text-gray-500">JARVIS AI Assistant</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              data-testid="voice-toggle-btn"
            >
              {voiceEnabled ? (
                <Volume2 className="w-5 h-5 text-cyan-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-gray-500" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setShowNotifications(true)}
              data-testid="notifications-btn"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="settings-btn">
                  <Settings className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={clearChat}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Sohbeti Temizle
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Chat */}
          <div className="lg:col-span-5 space-y-6">
            {/* AI Core */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-6 text-center"
              data-testid="ai-core-container"
            >
              <AICore
                isListening={isListening}
                isSpeaking={isSpeaking}
                isThinking={isLoading}
              />
              <h2 className="text-xl font-bold mb-1" style={{ fontFamily: 'Unbounded' }}>
                Merhaba, Ben <span className="text-cyan-400">Me</span>
              </h2>
              <p className="text-sm text-gray-400 mb-4">
                Size nasıl yardımcı olabilirim?
              </p>
              
              {/* Voice Controls */}
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant={isListening ? "destructive" : "default"}
                  size="lg"
                  className={`rounded-full ${isListening ? "animate-pulse" : ""}`}
                  onClick={isListening ? stopListening : startListening}
                  data-testid="voice-btn"
                >
                  {isListening ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </Button>
                
                {isSpeaking && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full"
                    onClick={stopSpeaking}
                    data-testid="stop-speaking-btn"
                  >
                    <Pause className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </motion.div>

            {/* Chat Messages */}
            <div className="glass-card p-4" data-testid="chat-container">
              <ScrollArea className="h-[300px] pr-4">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <p>Henüz mesaj yok.</p>
                    <p className="text-sm mt-2">Bir şeyler sorun veya mikrofonu kullanın!</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      isUser={msg.role === "user"}
                    />
                  ))
                )}
                {isLoading && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                )}
                <div ref={chatEndRef} />
              </ScrollArea>

              {/* Input */}
              <div className="flex gap-2 mt-4">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Mesajınızı yazın..."
                  className="flex-1 bg-gray-900/50 border-gray-700"
                  data-testid="chat-input"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputMessage.trim()}
                  className="bg-cyan-500 hover:bg-cyan-600"
                  data-testid="send-btn"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column - Widgets */}
          <div className="lg:col-span-7 space-y-6">
            {/* Top Row - Weather & Health */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <WeatherCard weather={weather} />
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <HealthCard healthData={healthData} />
              </motion.div>
            </div>

            {/* Fenerbahce */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <FenerbahceCard
                matches={fenerbahceMatches}
                stats={fenerbahceStats}
              />
            </motion.div>

            {/* Smart Home */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-5"
              data-testid="smart-home-panel"
            >
              <div className="flex items-center gap-2 mb-4">
                <Home className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-lg">Akıllı Ev</h3>
                <Badge variant="outline" className="ml-auto">
                  {devices.filter((d) => d.status).length} Aktif
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {devices.slice(0, 8).map((device) => (
                  <DeviceCard
                    key={device.id}
                    device={device}
                    onToggle={handleDeviceToggle}
                    onValueChange={handleDeviceValueChange}
                  />
                ))}
              </div>
            </motion.div>

            {/* Calendar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="glass-card p-5"
              data-testid="calendar-panel"
            >
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-lg">Takvim</h3>
              </div>
              
              <div className="flex flex-col md:flex-row gap-4">
                <CalendarComponent
                  mode="single"
                  selected={calendarDate}
                  onSelect={setCalendarDate}
                  className="rounded-md border border-gray-800"
                />
                
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Yaklaşan Etkinlikler</h4>
                  <div className="space-y-2">
                    {calendarEvents.slice(0, 3).map((event) => (
                      <div
                        key={event.id}
                        className={`p-3 rounded-lg border ${
                          event.type === "fenerbahce"
                            ? "bg-yellow-500/10 border-yellow-500/20"
                            : event.type === "health"
                            ? "bg-pink-500/10 border-pink-500/20"
                            : "bg-gray-800/50 border-gray-700/30"
                        }`}
                      >
                        <p className="font-medium text-sm">{event.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-gray-500" />
                          <span className="text-xs text-gray-500">
                            {event.date} - {event.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Notifications Panel */}
      <AnimatePresence>
        {showNotifications && (
          <NotificationsPanel
            notifications={notifications}
            onClose={() => setShowNotifications(false)}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <Toaster position="bottom-right" theme="dark" />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
