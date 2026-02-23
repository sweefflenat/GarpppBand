import React, { useState, useEffect } from 'react';
import { ExpenseForm } from './components/ExpenseForm';
import { Dashboard } from './components/Dashboard';
import { PracticeTab } from './components/PracticeTab';
import { 
  signIn, 
  subscribeExpenses, 
  subscribeMarks 
} from './services/firebaseService';
import { Expense } from './types';
import { Wifi, WifiOff, Loader2, ReceiptText, Calendar } from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type Tab = 'expenses' | 'practice';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('practice');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [paidMarks, setPaidMarks] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"connecting" | "online" | "offline" | "error">("connecting");
  const [activeDate, setActiveDate] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await signIn();
        setStatus("online");
        setError(null);
      } catch (err: any) {
        console.error("Auth Error:", err);
        setStatus("offline");
        if (err.message?.includes("requests-from-referer") || err.code === "auth/requests-from-referer-blocked") {
          setError("Domain Blocked: Add this URL to Firebase Authorized Domains.");
        }
      }
    };

    init();

    const unsubExpenses = subscribeExpenses((data) => {
      setExpenses(data);
      setLoading(false);
      
      // Auto-set active date if not set
      if (data.length > 0 && !activeDate) {
        const uniqueDates = [...new Set(data.map(e => e.date))].sort((a, b) => b.localeCompare(a));
        setActiveDate(uniqueDates[0]);
      }
    });

    const unsubMarks = subscribeMarks((data) => {
      setPaidMarks(data);
    });

    return () => {
      unsubExpenses();
      unsubMarks();
    };
  }, [activeDate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFBF9] flex flex-col items-center justify-center p-6">
        <div className="relative">
          <div className="w-16 h-16 bg-amber-900 rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-2xl shadow-amber-900/40 animate-pulse">
            B
          </div>
          <div className="absolute -bottom-2 -right-2">
            <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
          </div>
        </div>
        <p className="mt-8 text-[10px] font-black uppercase tracking-[0.4em] text-amber-900/40">
          Warming up the band...
        </p>
      </div>
    );
  }

  return (
    <main className="max-w-md mx-auto min-h-screen p-4 pb-24 safe-top safe-bottom">
      {/* Top Navigation */}
      <div className="flex items-center justify-center mb-8 p-1 bg-stone-100 rounded-2xl">
        <button 
          onClick={() => setActiveTab('practice')}
          className={cn(
            "flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300",
            activeTab === 'practice' ? "bg-white text-amber-900 shadow-sm" : "text-stone-400"
          )}
        >
          Practise
        </button>
        <button 
          onClick={() => setActiveTab('expenses')}
          className={cn(
            "flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300",
            activeTab === 'expenses' ? "bg-white text-amber-900 shadow-sm" : "text-stone-400"
          )}
        >
          Expenses
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-rose-50 border-2 border-rose-100 p-5 rounded-[2rem] animate-in fade-in slide-in-from-top-4 duration-500">
          <h2 className="text-rose-600 font-black text-xs uppercase tracking-widest mb-2">Setup Required</h2>
          <p className="text-[11px] text-rose-500 font-bold leading-relaxed mb-3">
            Firebase is blocking requests from this domain. Please add this URL to your "Authorized Domains" in the Firebase Console.
          </p>
          <div className="bg-white/50 p-3 rounded-xl border border-rose-100">
            <code className="text-[10px] font-mono text-rose-700 break-all select-all">
              {window.location.hostname}
            </code>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {activeTab === 'expenses' ? (
          <motion.div
            key="expenses"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <ExpenseForm />
            <Dashboard 
              expenses={expenses} 
              paidMarks={paidMarks} 
              activeDate={activeDate}
              onDateChange={setActiveDate}
            />
          </motion.div>
        ) : (
          <motion.div
            key="practice"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-6 bg-white p-3 rounded-2xl shadow-sm border border-amber-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-900 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-amber-900/20">
                  P
                </div>
                <h1 className="text-xl font-black text-amber-900 tracking-tighter uppercase">Next Practise</h1>
              </div>
            </div>
            <PracticeTab />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-white/80 backdrop-blur-xl border border-amber-50/50 rounded-[2rem] p-2 shadow-2xl shadow-amber-900/10 flex items-center justify-around z-50">
        <button 
          onClick={() => setActiveTab('practice')}
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl transition-all duration-300",
            activeTab === 'practice' ? "bg-amber-900 text-white shadow-lg shadow-amber-900/20" : "text-stone-400"
          )}
        >
          <Calendar size={20} />
          <span className="text-[9px] font-black uppercase tracking-widest">Practise</span>
        </button>
        <button 
          onClick={() => setActiveTab('expenses')}
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl transition-all duration-300",
            activeTab === 'expenses' ? "bg-amber-900 text-white shadow-lg shadow-amber-900/20" : "text-stone-400"
          )}
        >
          <ReceiptText size={20} />
          <span className="text-[9px] font-black uppercase tracking-widest">Expenses</span>
        </button>
      </nav>

      <footer className="mt-12 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-amber-50">
          <div className={cn(
            "w-2 h-2 rounded-full",
            status === "online" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : 
            status === "offline" ? "bg-rose-500" : "bg-amber-500 animate-pulse"
          )} />
          <span className="text-[9px] font-black uppercase text-stone-400 tracking-widest flex items-center gap-1.5">
            {status === "online" ? <Wifi size={10} /> : <WifiOff size={10} />}
            {status} Sync
          </span>
        </div>
        
        <p className="text-[8px] font-bold text-stone-300 uppercase tracking-[0.2em]">
          Crafted for Bottoms Up! &copy; {new Date().getFullYear()}
        </p>
      </footer>
    </main>
  );
}
