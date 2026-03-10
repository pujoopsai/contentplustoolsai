import React, { useState, useEffect } from 'react';
import { 
  X, 
  LayoutDashboard, 
  Users, 
  Type, 
  Megaphone, 
  MessageSquare, 
  Shield, 
  Plus, 
  Trash2, 
  Save, 
  LogOut,
  CheckCircle2,
  AlertCircle,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, collection, getDocs, deleteDoc, query, orderBy, limit, addDoc } from 'firebase/firestore';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AdminDashboardProps {
  onClose: () => void;
  theme: 'dark' | 'light';
  setIsAdmin: (val: boolean) => void;
}

export const AdminDashboard = ({ onClose, theme, setIsAdmin }: AdminDashboardProps) => {
  const [activeTab, setActiveTab] = useState<'uac' | 'headline' | 'promo' | 'testimonials' | 'admins'>('uac');
  const [settings, setSettings] = useState<any>(null);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // New Item States
  const [newCode, setNewCode] = useState({ code: '', type: 'uac', genLimit: 9999, downloadLimit: 9999 });
  const [newAdmin, setNewAdmin] = useState({ username: '', password: '' });
  const [newTestimonial, setNewTestimonial] = useState({ name: '', job: '', text: '', rating: 5 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTestimonialId, setEditingTestimonialId] = useState<number | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const settingsRef = doc(db, 'settings', 'global');
      const settingsSnap = await getDoc(settingsRef);
      if (settingsSnap.exists()) {
        const data = settingsSnap.data();
        setSettings(data);
      } else {
        // Initialize with defaults if not exists
        const defaultSettings = {
          headline: "Hasilkan Lebih Banyak Content",
          subheadline: "Lebih efisien untuk waktu berhargamu",
          promoText: "",
          codes: [
            { code: "followpujoops", type: "access" },
            { code: "pujoops+", type: "access" },
            { code: "freengonten", type: "access" },
            { code: "pujoopscontent", type: "access" },
            { code: "pujoopsdigital", type: "access" },
            { code: "pujoops+content", type: "access" },
            { code: "followpujo", type: "access" },
            { code: "opsAI", type: "access" },
            { code: "AIbarengpujoops", type: "access" },
            ...[
              'Uk8F6q', '9Rz2mP', 'L5vX7t', 'bW3n4Y', 'kP9s1G', '2D7fRj', 'mQ5hB4', 'X6zN1p', 'tL2vK8', '4J9wM3', 
              'G7sH5r', 'nB1xP6', 'V4kL9y', '3M8zQ2', 'fR5tN7', 'pW2nJ9', '8X6mK4', 'yL3vG1', '5B9hS7', 'rP1zN4', 
              'K7dF2x', '6Q4wM8', 'jL9vT3', '1X5pB7', 'gR2mK9', '4N8zQ1', 'sL6vH3', '9P3wJ7', 'bK1xM5', '7D4fR2', 
              'vL9zG6', 'mX2pT8', '5N1wK4', 'qR7hB3', '2P9sJ1', 'kL4vG7', '8X3mN5', 'fD6tR2', '1B9zP4', 'sK2wM7', 
              '6J5hN3', 'vX1pG9', '4R8mK2', 'pL3zQ7', '9W5nB1', 'tD2fX8', '7M4sK6', 'bQ1vH9', '3N7zP2', 'gR5wM4'
            ].map(code => ({ code, type: 'uac' }))
          ],
          admins: [{ username: "Pujoops+", password: "Pujopunyauang1triliun" }]
        };
        setSettings(defaultSettings);
        await setDoc(settingsRef, defaultSettings);
      }

      // Fetch Testimonials
      const testimonialsRef = collection(db, 'testimonials');
      const q = query(testimonialsRef, orderBy('date', 'desc'), limit(50));
      const querySnapshot = await getDocs(q);
      const list = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTestimonials(list);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const settingsRef = doc(db, 'settings', 'global');
      await setDoc(settingsRef, settings);
      setMessage({ text: 'Settings saved successfully!', type: 'success' });
    } catch (e) {
      setMessage({ text: 'Error saving settings.', type: 'error' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const addCode = () => {
    if (!newCode.code.trim()) return;
    setSettings({ ...settings, codes: [...(settings.codes || []), { ...newCode, code: newCode.code.trim() }] });
    setNewCode({ code: '', type: 'uac', genLimit: 9999, downloadLimit: 9999 });
    setShowAddForm(false);
  };

  const addAdmin = () => {
    if (!newAdmin.username.trim() || !newAdmin.password.trim()) return;
    setSettings({ ...settings, admins: [...settings.admins, { ...newAdmin }] });
    setNewAdmin({ username: '', password: '' });
    setShowAddForm(false);
  };

  const addTestimonial = async () => {
    if (!newTestimonial.name.trim() || !newTestimonial.text.trim()) return;
    try {
      const testimonialsRef = collection(db, 'testimonials');
      const docRef = await addDoc(testimonialsRef, {
        ...newTestimonial,
        date: new Date().toISOString()
      });
      setTestimonials([{ ...newTestimonial, id: docRef.id, date: new Date().toISOString() }, ...testimonials]);
      setNewTestimonial({ name: '', job: '', text: '', rating: 5 });
      setShowAddForm(false);
    } catch (e) {
      console.error("Error adding testimonial:", e);
    }
  };

  const deleteTestimonial = async (id: string, index: number) => {
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      const newList = [...testimonials];
      newList.splice(index, 1);
      setTestimonials(newList);
    } catch (e) {
      console.error("Error deleting testimonial:", e);
    }
  };

  const updateTestimonial = async (id: string, index: number) => {
    try {
      const t = testimonials[index];
      await setDoc(doc(db, 'testimonials', id), t);
      setEditingTestimonialId(null);
    } catch (e) {
      console.error("Error updating testimonial:", e);
    }
  };

  const restoreLegacyCodes = () => {
    const legacyCodes = [
      { code: "followpujoops", type: "access" },
      { code: "pujoops+", type: "access" },
      { code: "freengonten", type: "access" },
      { code: "pujoopscontent", type: "access" },
      { code: "pujoopsdigital", type: "access" },
      { code: "pujoops+content", type: "access" },
      { code: "followpujo", type: "access" },
      { code: "opsAI", type: "access" },
      { code: "AIbarengpujoops", type: "access" },
      ...[
        'Uk8F6q', '9Rz2mP', 'L5vX7t', 'bW3n4Y', 'kP9s1G', '2D7fRj', 'mQ5hB4', 'X6zN1p', 'tL2vK8', '4J9wM3', 
        'G7sH5r', 'nB1xP6', 'V4kL9y', '3M8zQ2', 'fR5tN7', 'pW2nJ9', '8X6mK4', 'yL3vG1', '5B9hS7', 'rP1zN4', 
        'K7dF2x', '6Q4wM8', 'jL9vT3', '1X5pB7', 'gR2mK9', '4N8zQ1', 'sL6vH3', '9P3wJ7', 'bK1xM5', '7D4fR2', 
        'vL9zG6', 'mX2pT8', '5N1wK4', 'qR7hB3', '2P9sJ1', 'kL4vG7', '8X3mN5', 'fD6tR2', '1B9zP4', 'sK2wM7', 
        '6J5hN3', 'vX1pG9', '4R8mK2', 'pL3zQ7', '9W5nB1', 'tD2fX8', '7M4sK6', 'bQ1vH9', '3N7zP2', 'gR5wM4'
      ].map(code => ({ code, type: 'uac', genLimit: 9999, downloadLimit: 9999 }))
    ];

    // Merge with existing codes, avoiding duplicates
    const existingCodes = settings.codes || [];
    const newCodes = [...existingCodes];
    
    legacyCodes.forEach(lc => {
      if (!existingCodes.find((ec: any) => ec.code.toLowerCase() === lc.code.toLowerCase())) {
        newCodes.push(lc);
      }
    });

    setSettings({ ...settings, codes: newCodes });
    setMessage({ text: 'Legacy codes restored to list (Save to apply)', type: 'success' });
    setTimeout(() => setMessage(null), 3000);
  };

  if (isLoading) return null;

  const tabs = [
    { id: 'uac', label: 'UAC', icon: Users },
    { id: 'headline', label: 'Headline', icon: Type },
    { id: 'promo', label: 'Promo', icon: Megaphone },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
    { id: 'admins', label: 'Admins', icon: Shield },
  ];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={cn(
          "relative w-full max-w-5xl h-[80vh] rounded-[32px] border shadow-2xl overflow-hidden flex flex-col",
          theme === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-zinc-800/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h2 className={cn("text-xl font-bold", theme === 'dark' ? "text-white" : "text-black")}>Admin Dashboard</h2>
              <p className="text-zinc-500 text-xs">Manage your application settings</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
            >
              {isSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              SAVE CHANGES
            </button>
            <button
              onClick={onClose}
              className={cn(
                "p-2 rounded-xl transition-colors",
                theme === 'dark' ? "hover:bg-zinc-800 text-zinc-500" : "hover:bg-zinc-100 text-zinc-400"
              )}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-zinc-800/50 p-4 space-y-2 overflow-y-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setShowAddForm(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all",
                  activeTab === tab.id
                    ? (theme === 'dark' ? "bg-white text-black" : "bg-black text-white")
                    : (theme === 'dark' ? "text-zinc-500 hover:bg-zinc-800" : "text-zinc-400 hover:bg-zinc-100")
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
            
            <div className="pt-4 mt-4 border-t border-zinc-800/50">
              <button
                onClick={() => {
                  setIsAdmin(false);
                  localStorage.removeItem('isAdmin');
                  onClose();
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-red-500 hover:bg-red-500/10"
                )}
              >
                <LogOut className="w-4 h-4" />
                LOGOUT
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
            <AnimatePresence mode="wait">
              {activeTab === 'uac' && (
                <motion.div
                  key="uac"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className={cn("text-lg font-bold", theme === 'dark' ? "text-white" : "text-black")}>Access & Promo Codes</h3>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={restoreLegacyCodes}
                        className="px-3 py-1.5 bg-zinc-800 text-zinc-400 rounded-lg text-[10px] font-bold hover:bg-zinc-700 hover:text-white transition-all"
                      >
                        RESTORE LEGACY CODES
                      </button>
                      <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 text-white rounded-lg text-[10px] font-bold hover:bg-zinc-700 transition-all"
                      >
                        {showAddForm ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />} 
                        {showAddForm ? 'CANCEL' : 'ADD CODE'}
                      </button>
                    </div>
                  </div>

                  {showAddForm && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-zinc-500 uppercase">Code String</label>
                          <input 
                            type="text"
                            placeholder="e.g. PROMO2024"
                            value={newCode.code}
                            onChange={(e) => setNewCode({ ...newCode, code: e.target.value })}
                            className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-zinc-500 uppercase">Type</label>
                          <select 
                            value={newCode.type}
                            onChange={(e) => setNewCode({ ...newCode, type: e.target.value as any })}
                            className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                          >
                            <option value="access">Access Code (Login Only)</option>
                            <option value="uac">UAC (Unlimited Everything)</option>
                            <option value="promo">Promo Code (Custom Limits)</option>
                          </select>
                        </div>
                      </div>

                      {newCode.type === 'promo' && (
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase">Gen Limit</label>
                            <input 
                              type="number"
                              value={newCode.genLimit}
                              onChange={(e) => setNewCode({ ...newCode, genLimit: parseInt(e.target.value) })}
                              className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase">Download Limit</label>
                            <input 
                              type="number"
                              value={newCode.downloadLimit}
                              onChange={(e) => setNewCode({ ...newCode, downloadLimit: parseInt(e.target.value) })}
                              className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                        </div>
                      )}

                      <button 
                        onClick={addCode}
                        className="w-full py-3 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all"
                      >
                        ADD CODE
                      </button>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-1 gap-3">
                    {(settings.codes || []).map((c: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-zinc-800/30 border border-zinc-800">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "px-2 py-1 rounded text-[8px] font-bold uppercase",
                            c.type === 'uac' ? "bg-emerald-500/20 text-emerald-500" : 
                            c.type === 'promo' ? "bg-blue-500/20 text-blue-500" : "bg-zinc-500/20 text-zinc-400"
                          )}>
                            {c.type}
                          </div>
                          <div>
                            <span className="text-sm font-mono text-zinc-300">{c.code}</span>
                            {c.type === 'promo' && (
                              <p className="text-[10px] text-zinc-500">
                                Limits: {c.genLimit} Gen / {c.downloadLimit} DL
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            const newCodes = [...settings.codes];
                            newCodes.splice(i, 1);
                            setSettings({ ...settings, codes: newCodes });
                          }}
                          className="text-red-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'headline' && (
                <motion.div
                  key="headline"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <h3 className={cn("text-lg font-bold", theme === 'dark' ? "text-white" : "text-black")}>Headline Management</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Main Headline</label>
                      <input
                        type="text"
                        value={settings.headline}
                        onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
                        className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-zinc-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Subheadline</label>
                      <input
                        type="text"
                        value={settings.subheadline}
                        onChange={(e) => setSettings({ ...settings, subheadline: e.target.value })}
                        className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-zinc-600"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'promo' && (
                <motion.div
                  key="promo"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <h3 className={cn("text-lg font-bold", theme === 'dark' ? "text-white" : "text-black")}>Promo Section</h3>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Promo Text (Leave empty to hide)</label>
                    <textarea
                      value={settings.promoText}
                      onChange={(e) => setSettings({ ...settings, promoText: e.target.value })}
                      placeholder="e.g. DISKON 50% UNTUK HARI INI SAJA!"
                      className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-zinc-600 h-32 resize-none"
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === 'testimonials' && (
                <motion.div
                  key="testimonials"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className={cn("text-lg font-bold", theme === 'dark' ? "text-white" : "text-black")}>Testimonial Management</h3>
                    <button
                      onClick={() => setShowAddForm(!showAddForm)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 text-white rounded-lg text-[10px] font-bold hover:bg-zinc-700 transition-all"
                    >
                      {showAddForm ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />} 
                      {showAddForm ? 'CANCEL' : 'ADD TESTIMONIAL'}
                    </button>
                  </div>

                  {showAddForm && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text"
                          placeholder="Name"
                          value={newTestimonial.name}
                          onChange={(e) => setNewTestimonial({ ...newTestimonial, name: e.target.value })}
                          className="bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                        <input 
                          type="text"
                          placeholder="Job Title"
                          value={newTestimonial.job}
                          onChange={(e) => setNewTestimonial({ ...newTestimonial, job: e.target.value })}
                          className="bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <textarea 
                        placeholder="Testimonial text..."
                        value={newTestimonial.text}
                        onChange={(e) => setNewTestimonial({ ...newTestimonial, text: e.target.value })}
                        className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 h-24 resize-none"
                      />
                      <button 
                        onClick={addTestimonial}
                        className="w-full py-3 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all"
                      >
                        ADD TESTIMONIAL
                      </button>
                    </motion.div>
                  )}

                  <div className="space-y-4">
                    {testimonials.map((t: any, i: number) => (
                      <div key={t.id} className="p-4 rounded-2xl bg-zinc-800/30 border border-zinc-800 space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            {editingTestimonialId === t.id ? (
                              <div className="space-y-2">
                                <input
                                  type="text"
                                  value={t.name}
                                  onChange={(e) => {
                                    const newT = [...testimonials];
                                    newT[i].name = e.target.value;
                                    setTestimonials(newT);
                                  }}
                                  className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-1 text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
                                />
                                <input
                                  type="text"
                                  value={t.job}
                                  onChange={(e) => {
                                    const newT = [...testimonials];
                                    newT[i].job = e.target.value;
                                    setTestimonials(newT);
                                  }}
                                  className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-1 text-[10px] text-zinc-400 focus:outline-none focus:border-emerald-500"
                                />
                              </div>
                            ) : (
                              <div>
                                <h4 className="text-sm font-bold text-white">{t.name}</h4>
                                <p className="text-[10px] text-zinc-500">{t.job}</p>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (editingTestimonialId === t.id) {
                                  updateTestimonial(t.id, i);
                                } else {
                                  setEditingTestimonialId(t.id);
                                }
                              }}
                              className={cn(
                                "p-1.5 rounded-lg transition-colors",
                                editingTestimonialId === t.id ? "bg-emerald-500 text-white" : "text-zinc-500 hover:text-white hover:bg-zinc-800"
                              )}
                            >
                              {editingTestimonialId === t.id ? <Save className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => deleteTestimonial(t.id, i)}
                              className="p-1.5 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        
                        {editingTestimonialId === t.id ? (
                          <textarea
                            value={t.text}
                            onChange={(e) => {
                              const newT = [...testimonials];
                              newT[i].text = e.target.value;
                              setTestimonials(newT);
                            }}
                            className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-2 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 h-24 resize-none"
                          />
                        ) : (
                          <p className="text-xs text-zinc-400 leading-relaxed italic">"{t.text}"</p>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'admins' && (
                <motion.div
                  key="admins"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className={cn("text-lg font-bold", theme === 'dark' ? "text-white" : "text-black")}>Admin Accounts</h3>
                    <button
                      onClick={() => setShowAddForm(!showAddForm)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 text-white rounded-lg text-[10px] font-bold hover:bg-zinc-700 transition-all"
                    >
                      {showAddForm ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />} 
                      {showAddForm ? 'CANCEL' : 'ADD ADMIN'}
                    </button>
                  </div>

                  {showAddForm && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text"
                          placeholder="Username"
                          value={newAdmin.username}
                          onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                          className="bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                        <input 
                          type="password"
                          placeholder="Password"
                          value={newAdmin.password}
                          onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                          className="bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <button 
                        onClick={addAdmin}
                        className="w-full py-3 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all"
                      >
                        ADD ADMIN ACCOUNT
                      </button>
                    </motion.div>
                  )}

                  <div className="space-y-3">
                    {settings.admins.map((admin: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-zinc-800/30 border border-zinc-800">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
                            <Shield className="w-4 h-4 text-zinc-400" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{admin.username}</p>
                            <p className="text-[10px] text-zinc-500">Password: ••••••••</p>
                          </div>
                        </div>
                        {settings.admins.length > 1 && (
                          <button
                            onClick={() => {
                              const newAdmins = [...settings.admins];
                              newAdmins.splice(i, 1);
                              setSettings({ ...settings, admins: newAdmins });
                            }}
                            className="text-red-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Status Message */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className={cn(
                "absolute bottom-6 right-6 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-xs uppercase tracking-widest",
                message.type === 'success' ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
              )}
            >
              {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
