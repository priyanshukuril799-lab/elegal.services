import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Shield, 
  Scale, 
  MapPin, 
  FileCheck, 
  ExternalLink, 
  CreditCard, 
  Upload, 
  Search, 
  CheckCircle2, 
  Menu, 
  X, 
  ArrowRight,
  Info,
  Clock,
  Phone,
  Mail,
  Lock,
  Download,
  Sparkles, 
  BrainCircuit,
  Send,
  Loader2,
  AlertCircle,
  Globe,
  ShieldCheck,
  FileText,
  Gavel,
  RefreshCcw,
  AlertTriangle,
  Plus,
  Trash2,
  List
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  addDoc,
  updateDoc
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';

// --- Gemini API Integration ---
const apiKey = ""; 

const callGemini = async (prompt, systemInstruction = "") => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined
  };

  const maxRetries = 5;
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't process that.";
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      const delay = Math.pow(2, i) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// --- Firebase Configuration ---
const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
const appId = typeof __app_id !== 'undefined' ? __app_id : 'legal-tech-challan-app';

let app, auth, db;
if (firebaseConfig.apiKey) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

// --- Constants ---
const CITIES = ['Lucknow', 'Unnao', 'Greater Noida', 'Ghaziabad'];
const DISCOUNT_RATE = 0.40;
const PAYABLE_RATE = 0.60;
const LEGAL_DISCLAIMER_TEXT = "This platform provides legal assistance in traffic challan matters. Final disposal depends upon the competent court, traffic authority, or Lok Adalat. The platform does not guarantee any specific outcome.";

// --- Shared Components ---

const AIChatAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hello! I am your ✨ E-Legal Assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    try {
      const response = await callGemini(userMsg, "Legal assistant for E-Legal Services (Traffic Challans). Feel free to discuss our 40% discount on settlement fees.");
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "Service temporarily busy." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[200]">
      {isOpen ? (
        <div className="bg-white w-80 md:w-96 h-[450px] rounded-2xl shadow-2xl flex flex-col border border-gray-100 animate-in slide-in-from-bottom-4">
          <div className="bg-[#0A1F44] p-4 rounded-t-2xl flex justify-between items-center text-white">
            <span className="font-bold text-xs uppercase tracking-widest flex items-center gap-2"><Sparkles className="h-4 w-4 text-[#C8A96A]"/> E-Legal Assistant</span>
            <button onClick={() => setIsOpen(false)}><X className="h-4 w-4" /></button>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-xl ${m.role === 'user' ? 'bg-[#C8A96A] text-[#0A1F44]' : 'bg-gray-100 text-gray-700'}`}>{m.text}</div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t flex gap-2">
            <input className="flex-1 text-xs border rounded-lg px-3 py-2 outline-none" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleSend()}/>
            <button onClick={handleSend} className="bg-[#0A1F44] text-white p-2 rounded-lg"><Send className="h-4 w-4"/></button>
          </div>
        </div>
      ) : (
        <button onClick={() => setIsOpen(true)} className="bg-[#0A1F44] text-white p-4 rounded-full shadow-2xl hover:scale-105 transition-all"><Sparkles className="h-6 w-6 text-[#C8A96A]"/></button>
      )}
    </div>
  );
};

const Navbar = ({ setCurrentPage, isAdmin }) => (
  <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
      <div className="flex items-center cursor-pointer" onClick={() => setCurrentPage('home')}>
        <Scale className="h-8 w-8 text-[#0A1F44]" />
        <span className="ml-2 text-xl font-bold tracking-tighter text-[#0A1F44]">E-LEGAL <span className="text-[#C8A96A]">SERVICES</span></span>
      </div>
      <div className="hidden md:flex items-center space-x-8 text-[10px] font-bold uppercase tracking-widest text-[#0A1F44]">
        <button onClick={() => setCurrentPage('home')} className="hover:text-[#C8A96A]">Home</button>
        <button onClick={() => setCurrentPage('check')} className="hover:text-[#C8A96A]">Check Challan</button>
        <button onClick={() => setCurrentPage('submit')} className="hover:text-[#C8A96A]">Submit Challan</button>
        <button onClick={() => setCurrentPage('about')} className="hover:text-[#C8A96A]">About</button>
        {isAdmin && <button onClick={() => setCurrentPage('admin')} className="bg-[#0A1F44] text-white px-4 py-2 rounded-md">Admin</button>}
      </div>
    </div>
  </nav>
);

const Footer = ({ setCurrentPage }) => (
  <footer className="bg-[#0A1F44] text-white py-12 px-6">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-xs">
      <div className="col-span-1">
        <div className="flex items-center mb-4"><Scale className="h-5 w-5 text-[#C8A96A]"/><span className="ml-2 font-bold uppercase">E-Legal Services</span></div>
        <p className="text-gray-400">Digital legal representation for traffic challans in Lucknow, Unnao, and NCR.</p>
      </div>
      <div>
        <h3 className="font-bold text-[#C8A96A] uppercase mb-4 tracking-widest">Compliance</h3>
        <ul className="space-y-2 text-gray-500 font-bold uppercase tracking-tighter">
          <li><button onClick={() => setCurrentPage('privacy')} className="hover:text-[#C8A96A]">Privacy Policy</button></li>
          <li><button onClick={() => setCurrentPage('terms')} className="hover:text-[#C8A96A]">Terms of Service</button></li>
          <li><button onClick={() => setCurrentPage('refund')} className="hover:text-[#C8A96A]">Refund Policy</button></li>
          <li><button onClick={() => setCurrentPage('disclaimer')} className="hover:text-[#C8A96A]">Legal Disclaimer</button></li>
        </ul>
      </div>
      <div>
        <h3 className="font-bold text-[#C8A96A] uppercase mb-4 tracking-widest">Connect</h3>
        <ul className="space-y-2 text-gray-500">
          <li className="flex items-center gap-2"><Phone className="h-3 w-3" /> +91-XXXXX-XXXXX</li>
          <li className="flex items-center gap-2"><Mail className="h-3 w-3" /> support@e-legal.in</li>
        </ul>
      </div>
      <div className="text-right">
        <p className="text-gray-500 mb-4 italic">"{LEGAL_DISCLAIMER_TEXT}"</p>
        <p className="text-gray-500">© 2024 E-LEGAL SERVICES. ALL RIGHTS RESERVED.</p>
      </div>
    </div>
  </footer>
);

const PolicyPage = ({ title, icon: Icon, children }) => (
  <div className="max-w-4xl mx-auto py-20 px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="flex items-center gap-4 mb-8">
      <div className="bg-[#0A1F44] p-3 rounded-xl shadow-lg">
        <Icon className="h-6 w-6 text-[#C8A96A]" />
      </div>
      <h1 className="text-4xl font-black text-[#0A1F44] tracking-tighter uppercase">{title}</h1>
    </div>
    <div className="bg-white border rounded-3xl p-10 shadow-sm prose prose-sm max-w-none text-gray-600 leading-relaxed">
      {children}
    </div>
  </div>
);

// --- Pages ---

const Home = ({ setCurrentPage }) => (
  <div className="animate-in fade-in duration-700">
    <section className="h-[600px] bg-[#0A1F44] text-white flex items-center px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <span className="text-[#C8A96A] text-[10px] font-bold uppercase tracking-[0.2em] mb-4 block">Official Legal Desk</span>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6">E-LEGAL <span className="text-[#C8A96A]">SERVICES</span></h1>
        <p className="text-xl text-gray-300 max-w-2xl font-light mb-8">Settle your traffic violations with professional legal assistance. Enjoy an instant 40% discount on final settlements.</p>
        <button onClick={() => setCurrentPage('check')} className="bg-[#C8A96A] text-[#0A1F44] font-bold py-4 px-10 rounded-lg flex items-center hover:bg-white transition-all uppercase tracking-widest text-xs">Start Now <ArrowRight className="ml-2 h-4 w-4"/></button>
      </div>
      <div className="absolute top-0 right-0 w-1/2 h-full bg-[#C8A96A]/5 skew-x-12 transform translate-x-32"></div>
    </section>
  </div>
);

const CheckChallanPage = ({ setCurrentPage }) => {
  const [clicked, setClicked] = useState(false);
  const handlePortal = () => {
    window.open("https://echallan.parivahan.gov.in/index/accused-challan", "_blank");
    setClicked(true);
  };
  return (
    <div className="max-w-4xl mx-auto py-20 px-6 animate-in slide-in-from-bottom-4">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border">
        <div className="bg-[#0A1F44] p-10 text-center text-white">
          <Info className="h-12 w-12 text-[#C8A96A] mx-auto mb-4" />
          <h2 className="text-2xl font-bold uppercase tracking-tighter">Parivahan Verification</h2>
          <p className="text-gray-400 text-sm mt-2">Confirm your record on the government portal before proceeding.</p>
        </div>
        <div className="p-12 text-center">
          {!clicked ? (
            <div className="space-y-8">
              <div className="bg-blue-50 p-6 rounded-2xl border flex gap-4 text-left">
                <AlertCircle className="text-blue-600 shrink-0" />
                <p className="text-sm text-blue-800">Please visit the government portal to download your challan copy. We strictly follow official procedures to ensure accurate processing.</p>
              </div>
              <button onClick={handlePortal} className="bg-[#0A1F44] text-white font-bold py-5 px-12 rounded-xl flex items-center mx-auto hover:bg-black transition-all">Check on Gov Portal <ExternalLink className="ml-2 h-5 w-5"/></button>
            </div>
          ) : (
            <div className="space-y-8 animate-in zoom-in-95">
              <div className="bg-green-50 p-6 rounded-2xl border flex gap-4 text-left">
                <CheckCircle2 className="text-green-600 shrink-0" />
                <p className="text-sm text-green-800">Successfully verified your challan? You are now eligible for our 40% discount program.</p>
              </div>
              <button onClick={() => setCurrentPage('submit')} className="bg-[#C8A96A] text-[#0A1F44] font-bold py-5 px-12 rounded-xl w-full max-w-sm mx-auto flex items-center justify-center hover:bg-[#0A1F44] hover:text-white transition-all">Proceed to Upload <ArrowRight className="ml-2 h-5 w-5"/></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SubmitChallanPage = ({ user, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({ 
    name: '', 
    phone: '', 
    vehicleNo: '', 
    city: 'Lucknow' 
  });
  const [challans, setChallans] = useState([{ id: Date.now(), amount: '' }]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const totalOriginalAmount = useMemo(() => {
    return challans.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
  }, [challans]);

  const payable = (totalOriginalAmount * PAYABLE_RATE).toFixed(2);
  const savingsValue = (totalOriginalAmount * DISCOUNT_RATE).toFixed(2);

  const addChallanField = () => {
    setChallans([...challans, { id: Date.now(), amount: '' }]);
  };

  const removeChallanField = (id) => {
    if (challans.length > 1) {
      setChallans(challans.filter(c => c.id !== id));
    }
  };

  const handleChallanChange = (id, field, value) => {
    setChallans(challans.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || !file) return;
    setLoading(true);
    try {
      const data = { 
        ...formData, 
        challans: challans.map(c => ({ amount: parseFloat(c.amount) })),
        userId: user.uid, 
        totalFine: totalOriginalAmount,
        serviceFee: parseFloat(payable), 
        status: 'Pending', 
        createdAt: new Date().toISOString(), 
        paymentStatus: 'Unpaid' 
      };
      const docRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'submissions'), data);
      onSubmitSuccess({ id: docRef.id, ...data });
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6 grid grid-cols-1 lg:grid-cols-2 gap-12">
      <div className="space-y-8 animate-in slide-in-from-left-4 duration-500">
        <h2 className="text-3xl font-bold text-[#0A1F44] tracking-tighter uppercase">Challan Submission</h2>
        <p className="text-gray-500 text-sm">Submit multiple challan fines for your vehicle. Our legal team will verify all details for discounted settlement.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[#C8A96A] border-b pb-2">Client Information</h3>
            <input required className="w-full p-4 border rounded-xl shadow-sm focus:ring-2 focus:ring-[#C8A96A] outline-none" placeholder="Full Name" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})}/>
            <div className="grid grid-cols-2 gap-4">
              <input required className="w-full p-4 border rounded-xl shadow-sm focus:ring-2 focus:ring-[#C8A96A] outline-none" placeholder="Phone Number" type="tel" value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})}/>
              <input required className="w-full p-4 border rounded-xl uppercase font-mono shadow-sm focus:ring-2 focus:ring-[#C8A96A] outline-none" placeholder="Vehicle No (UP32..)" value={formData.vehicleNo} onChange={e=>setFormData({...formData, vehicleNo: e.target.value.toUpperCase()})}/>
            </div>
            <select className="w-full p-4 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-[#C8A96A] outline-none" value={formData.city} onChange={e=>setFormData({...formData, city: e.target.value})}>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[#C8A96A]">Challan Fines</h3>
              <button 
                type="button" 
                onClick={addChallanField}
                className="flex items-center gap-1 text-[10px] font-black text-[#0A1F44] bg-[#C8A96A] px-3 py-1.5 rounded hover:bg-black hover:text-white transition-all shadow-sm"
              >
                <Plus className="h-3 w-3" /> Add Challan
              </button>
            </div>
            
            <div className="space-y-3">
              {challans.map((c, idx) => (
                <div key={c.id} className="flex items-center gap-3 animate-in fade-in zoom-in-95">
                  <div className="flex-1">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300 uppercase">Fine #{idx + 1}</span>
                      <input 
                        required 
                        type="number"
                        className="w-full pl-24 pr-4 py-4 border rounded-xl text-sm font-bold shadow-sm focus:ring-2 focus:ring-[#C8A96A] outline-none" 
                        placeholder="Amount (₹)"
                        value={c.amount}
                        onChange={(e) => handleChallanChange(c.id, 'amount', e.target.value)}
                      />
                    </div>
                  </div>
                  <button 
                    type="button" 
                    disabled={challans.length === 1}
                    onClick={() => removeChallanField(c.id)}
                    className="p-2 text-gray-300 hover:text-red-500 disabled:opacity-20 transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[#C8A96A] border-b pb-2">Supporting Documents</h3>
            <div className="border-2 border-dashed rounded-2xl p-10 text-center bg-gray-50 hover:bg-white transition-all group">
              <Upload className="mx-auto h-10 w-10 text-gray-300 mb-3 group-hover:text-[#C8A96A] transition-colors"/>
              <label className="cursor-pointer text-xs font-bold uppercase tracking-widest text-[#0A1F44] block">
                {file ? file.name : 'Upload Screenshot / PDF'}
                <input type="file" required className="hidden" onChange={e=>setFile(e.target.files[0])}/>
              </label>
              <p className="text-[9px] text-gray-400 mt-2 uppercase tracking-tight">Ensure fine amounts are clearly visible</p>
            </div>
          </div>

          <button disabled={loading||!file} className="w-full bg-[#0A1F44] text-white font-bold py-5 rounded-2xl hover:bg-black disabled:opacity-50 transition-all uppercase tracking-widest text-xs shadow-lg">Redirect to Payment</button>
        </form>
      </div>

      <div className="lg:mt-16 animate-in slide-in-from-right-4 duration-500">
        <div className="bg-[#0A1F44] text-white p-8 rounded-3xl shadow-2xl border border-white/5 sticky top-24">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold uppercase text-xs tracking-widest text-[#C8A96A]">Bill Summary</h3>
            <span className="bg-[#C8A96A] text-[#0A1F44] px-2 py-1 rounded text-[10px] font-black">BULK SAVINGS</span>
          </div>
          
          <div className="space-y-5 mb-8">
            <div className="max-h-48 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {challans.map((c, idx) => (
                <div key={c.id} className="flex justify-between text-xs text-gray-400 font-mono items-center">
                  <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#C8A96A]"></div> Fine Item #{idx + 1}</span>
                  <span className="font-bold text-gray-300">₹{parseFloat(c.amount || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
            
            <div className="pt-6 border-t border-white/10 flex justify-between text-gray-400 text-sm">
              <span className="font-medium">Original Total Fine</span>
              <span className="line-through opacity-50 font-mono">₹{totalOriginalAmount.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between text-green-400 font-bold">
              <span className="text-[10px] uppercase tracking-widest">E-Legal Savings (40%)</span>
              <span className="font-mono">- ₹{parseFloat(savingsValue).toLocaleString()}</span>
            </div>
            
            <div className="pt-6 border-t border-white/10 flex justify-between items-center">
              <span className="text-xs uppercase font-black tracking-widest text-gray-300">Final Payable Amount</span>
              <span className="text-4xl font-black text-[#C8A96A] tracking-tighter">₹{parseFloat(payable).toLocaleString()}</span>
            </div>
          </div>
          
          <div className="bg-white/5 p-5 rounded-2xl flex gap-4 border border-white/5">
            <ShieldCheck className="h-6 w-6 text-[#C8A96A] shrink-0"/>
            <p className="text-[10px] text-gray-400 leading-relaxed uppercase tracking-tighter">
              Batch processing initiated. Our counsel will reconcile these items with official records before court disposal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const PaymentPage = ({ submission, onPaymentSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  
  const handleCashfree = () => {
    setIsProcessing(true);
    setTimeout(async () => {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'submissions', submission.id), { paymentStatus: 'Paid', method: 'Cashfree', updatedAt: new Date().toISOString() });
        onPaymentSuccess();
      } catch (err) { console.error(err); }
    }, 3000);
  };

  return (
    <div className="max-w-2xl mx-auto py-20 px-6 animate-in zoom-in-95">
      <div className="bg-white rounded-[2.5rem] shadow-2xl border overflow-hidden">
        <div className="bg-[#0A1F44] p-12 text-center text-white">
          <div className="bg-[#C8A96A] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"><Globe className="h-8 w-8 text-[#0A1F44] animate-pulse"/></div>
          <h2 className="text-2xl font-black uppercase tracking-tighter">Payment Gateway</h2>
          <p className="text-gray-400 text-xs tracking-widest mt-2">SECURE BATCH PROCESSING</p>
        </div>
        <div className="p-12 text-sm">
          <div className="bg-gray-50 rounded-2xl p-8 mb-10 space-y-4">
            <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest border-b pb-2">
              <span>Vehicle Profile</span>
              <span className="text-[#0A1F44]">{submission.vehicleNo}</span>
            </div>
            <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest border-b pb-2">
              <span>Items for Settlement</span>
              <span className="text-[#0A1F44]">{submission.challans?.length || 1} Total</span>
            </div>
            <div className="flex justify-between items-end pt-2">
              <span className="text-xs font-black text-[#0A1F44] uppercase tracking-tighter">Settlement Total</span>
              <span className="text-5xl font-black text-[#C8A96A] tracking-tighter">₹{submission.serviceFee}</span>
            </div>
          </div>
          <button onClick={handleCashfree} disabled={isProcessing} className="w-full bg-[#0A1F44] text-white font-bold py-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-50 group uppercase tracking-widest text-xs">
            {isProcessing ? <><Loader2 className="animate-spin h-5 w-5"/> Processing Session...</> : <>Pay with Cashfree <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform"/></>}
          </button>
        </div>
      </div>
    </div>
  );
};

const SuccessModal = ({ onDashboard }) => (
  <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-6 text-center">
    <div className="bg-white rounded-[3rem] max-w-lg w-full p-12 shadow-2xl animate-in zoom-in-95">
      <div className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"><CheckCircle2 className="h-12 w-12 text-green-600" /></div>
      <h2 className="text-3xl font-black text-[#0A1F44] mb-4 tracking-tighter uppercase">Payment Verified</h2>
      <p className="text-gray-500 mb-10 text-sm leading-relaxed">Your payment via Cashfree has been verified. Our legal desk is now coordinating the unified judicial disposal of your cases.</p>
      <button onClick={onDashboard} className="w-full bg-[#0A1F44] text-white font-bold py-6 rounded-2xl shadow-xl hover:bg-black transition-all uppercase tracking-widest text-xs">Return to Home</button>
    </div>
  </div>
);

const AdminDashboard = ({ user }) => {
  const [subs, setSubs] = useState([]);
  const [analysis, setAnalysis] = useState({ id: null, text: '', loading: false });

  useEffect(() => {
    if (!user || !db) return;
    return onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'submissions')), snap => {
      setSubs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const updateStatus = async (id, s) => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'submissions', id), { status: s }); };
  
  const getStrategy = async (s) => {
    setAnalysis({ id: s.id, text: '', loading: true });
    try {
      const challanDetails = s.challans?.map((c, i) => `Fine ${i+1}: ₹${c.amount}`).join(', ') || `Fine: ₹${s.totalFine}`;
      const res = await callGemini(`Unified strategy for: ${s.name} (${s.vehicleNo}) with ${s.challans?.length} fines (${challanDetails}) in ${s.city}.`, "Senior Legal Counsel.");
      setAnalysis({ id: s.id, text: res, loading: false });
    } catch { setAnalysis({ id: s.id, text: 'Analysis failed.', loading: false }); }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6">
      <h2 className="text-2xl font-black text-[#0A1F44] uppercase tracking-tighter mb-8">Admin Console</h2>
      <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
        <table className="w-full text-left text-[10px] uppercase tracking-widest font-bold">
          <thead className="bg-gray-50 text-gray-400">
            <tr>
              <th className="px-6 py-6">Client & Vehicle</th>
              <th className="px-6 py-6">Fine Batch</th>
              <th className="px-6 py-5 text-green-600">Settlement (₹)</th>
              <th className="px-6 py-5">Status</th>
              <th className="px-6 py-5 text-center">AI Brief</th>
              <th className="px-6 py-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y text-[11px]">
            {subs.map(s => (
              <React.Fragment key={s.id}>
                <tr className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-6">
                    <p className="text-[#0A1F44] mb-1">{s.name}</p>
                    <p className="font-mono text-[#C8A96A]">{s.vehicleNo}</p>
                  </td>
                  <td className="px-6 py-6">
                    <div className="space-y-1">
                      {s.challans?.map((c, i) => (
                        <div key={i} className="text-gray-400 flex items-center gap-2">
                          <List className="h-3 w-3" /> Fine {i + 1}: ₹{c.amount}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-6 text-green-600 font-black text-sm">₹{s.serviceFee}</td>
                  <td className="px-6 py-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black tracking-widest ${s.status === 'Disposed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <button onClick={() => getStrategy(s)} className="text-[#0A1F44] bg-[#C8A96A]/20 p-2 rounded-lg hover:bg-[#C8A96A] transition-colors inline-flex">
                      <BrainCircuit className="h-4 w-4" />
                    </button>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <select value={s.status} onChange={e=>updateStatus(s.id, e.target.value)} className="border rounded-lg px-2 py-1 outline-none text-[9px] font-black uppercase bg-white">
                      <option value="Pending">Pending</option>
                      <option value="In Process">Process</option>
                      <option value="Disposed">Disposed</option>
                    </select>
                  </td>
                </tr>
                {analysis.id === s.id && (
                  <tr>
                    <td colSpan="6" className="bg-gray-50 p-6">
                      <div className="bg-white p-8 rounded-2xl border border-[#C8A96A]/20 shadow-xl animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-[#0A1F44] flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-[#C8A96A]" /> Case Strategy Brief
                          </h4>
                          <button onClick={() => setAnalysis({ id: null, text: '', loading: false })}><X className="h-4 w-4 text-gray-300 hover:text-red-500" /></button>
                        </div>
                        <p className="text-xs normal-case font-medium text-gray-600 leading-relaxed italic border-l-4 border-[#C8A96A] pl-4">
                          {analysis.loading ? 'Consulting Legal AI Counsel...' : analysis.text}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- App ---

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);
  const [activeSub, setActiveSub] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    if (!auth) return;
    onAuthStateChanged(auth, u => setUser(u));
    const init = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token).catch(()=>signInAnonymously(auth));
      else await signInAnonymously(auth);
    };
    init();
  }, []);

  const render = () => {
    switch(currentPage) {
      case 'home': return <Home setCurrentPage={setCurrentPage}/>;
      case 'check': return <CheckChallanPage setCurrentPage={setCurrentPage}/>;
      case 'submit': return <SubmitChallanPage user={user} onSubmitSuccess={s => { setActiveSub(s); setCurrentPage('payment'); }}/>;
      case 'payment': return <PaymentPage submission={activeSub} onPaymentSuccess={() => setShowSuccess(true)}/>;
      case 'admin': return <AdminDashboard user={user}/>;
      case 'about': return (
        <div className="max-w-3xl mx-auto py-24 px-6 text-center animate-in fade-in">
          <h2 className="text-4xl font-black text-[#0A1F44] tracking-tighter uppercase mb-6">E-LEGAL <span className="text-[#C8A96A]">SERVICES</span></h2>
          <p className="text-gray-500 font-light mb-12">Professional traffic desk providing digital intervention and legal strategies for municipal disputes. Our batch-processing technology allows users to settle multiple violations in one simple transaction with significant savings.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left mb-16">
            <div className="p-6 border rounded-2xl"><h4 className="font-bold text-[#0A1F44] mb-2 uppercase text-xs tracking-widest text-[#C8A96A]">Expert Counsel</h4><p className="text-xs text-gray-500">We represent you in traffic courts to seek maximum disposal efficiency.</p></div>
            <div className="p-6 border rounded-2xl"><h4 className="font-bold text-[#0A1F44] mb-2 uppercase text-xs tracking-widest text-[#C8A96A]">40% Savings</h4><p className="text-xs text-gray-500">Instant savings guaranteed on the aggregate fine amount for all submitted items.</p></div>
          </div>
          <button onClick={() => setAdmin(!admin)} className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-300 hover:text-[#C8A96A] transition-colors">Admin Entry</button>
        </div>
      );
      // Legal Pages
      case 'privacy': return (
        <PolicyPage title="Privacy Policy" icon={Shield}>
          <h3>1. Data We Collect</h3>
          <p>We collect personal identifiers such as your name, phone number, and vehicle details. This data is essential for providing legal services on your behalf.</p>
          <h3>2. How We Use Data</h3>
          <p>Your information is used strictly for batch processing, status updates, and coordination with competent traffic authorities.</p>
          <h3>3. Data Security</h3>
          <p>We use military-grade SSL encryption and secure cloud infrastructure to ensure your sensitive legal documents are protected.</p>
        </PolicyPage>
      );
      case 'terms': return (
        <PolicyPage title="Terms of Service" icon={FileText}>
          <h3>1. Professional Services</h3>
          <p>E-Legal Services acts as your legal representative for multiple fines bundled into unified case files where applicable.</p>
          <h3>2. User Responsibilities</h3>
          <p>Users must provide accurate fine amounts. Our team reconciles these with official government portals before court filing.</p>
          <h3>3. Authority Discretion</h3>
          <p>While we seek fine reductions, the final disposal of each individual fine depends entirely on the authority's discretion.</p>
        </PolicyPage>
      );
      case 'refund': return (
        <PolicyPage title="Refund Policy" icon={RefreshCcw}>
          <h3>1. Service Fees</h3>
          <p>Service fees for discounted submissions are non-refundable once the case drafting has been initiated by our legal team.</p>
          <h3>2. Partial Resolution</h3>
          <p>In the event that certain items are not resolved as expected, the savings already achieved remain applicable to the settled items.</p>
        </PolicyPage>
      );
      case 'disclaimer': return (
        <PolicyPage title="Legal Disclaimer" icon={AlertTriangle}>
          <h3>1. Outcome Policy</h3>
          <p>{LEGAL_DISCLAIMER_TEXT}</p>
          <h3>2. Grouped Settlement</h3>
          <p>Grouping multiple fines is a strategic choice for efficiency; however, court timelines may vary based on authority backlogs.</p>
        </PolicyPage>
      );
      default: return <Home setCurrentPage={setCurrentPage}/>;
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-[#C8A96A] selection:text-[#0A1F44]">
      <Navbar setCurrentPage={setCurrentPage} isAdmin={admin} />
      <main className="flex-grow">{render()}</main>
      <AIChatAssistant />
      {showSuccess && <SuccessModal onDashboard={() => { setShowSuccess(false); setCurrentPage('home'); }}/>}
      <Footer setCurrentPage={setCurrentPage} />
    </div>
  );
}