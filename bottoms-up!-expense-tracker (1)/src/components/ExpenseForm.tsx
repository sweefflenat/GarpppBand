import React, { useState } from 'react';
import { Plus, Minus, DollarSign, Calendar as CalendarIcon, Type } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MemberSelector } from './MemberSelector';
import { MEMBERS } from '../constants';
import { addExpense } from '../services/firebaseService';
import { cn } from '../lib/utils';

export const ExpenseForm: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [payer, setPayer] = useState(MEMBERS[0].name);
  const [splitAmong, setSplitAmong] = useState(MEMBERS.map(m => m.name));
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleToggleSplit = (name: string) => {
    setSplitAmong(prev => 
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || splitAmong.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addExpense({
        payer,
        amount: parseFloat(amount),
        description: description || "Band Fee",
        date,
        splitAmong,
      });
      setAmount('');
      setDescription('');
      // Keep splitAmong as all members by default
      setSplitAmong(MEMBERS.map(m => m.name));
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4 bg-white p-3 rounded-2xl shadow-sm border border-amber-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-900 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-amber-900/20">
            B
          </div>
          <h1 className="text-xl font-black text-amber-900 tracking-tighter uppercase">Bottoms Up!</h1>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className={cn(
            "p-2.5 rounded-xl transition-all active:scale-90",
            isOpen ? "bg-stone-100 text-stone-500" : "bg-amber-900 text-white shadow-md shadow-amber-900/20"
          )}
        >
          {isOpen ? <Minus size={20} /> : <Plus size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0, scale: 0.95 }}
            animate={{ height: 'auto', opacity: 1, scale: 1 }}
            exit={{ height: 0, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="overflow-hidden"
          >
            <div className="bg-white rounded-[2.5rem] shadow-xl p-6 mb-6 border border-amber-50/50">
              <form onSubmit={handleSubmit} className="space-y-6">
                <MemberSelector 
                  label="Paid by" 
                  selected={payer} 
                  onSelect={setPayer} 
                />

                <MemberSelector 
                  label="Split among" 
                  selected={splitAmong} 
                  onSelect={handleToggleSplit}
                  multiple 
                />

                <div className="space-y-4">
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                      <Type size={18} />
                    </div>
                    <input 
                      type="text" 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                      placeholder="Studio, Pizza, Parking..." 
                      className="w-full pl-12 pr-4 py-4 bg-stone-50 rounded-2xl text-sm font-bold outline-none focus:ring-2 ring-amber-400/50 border-none transition-all" 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500 font-black">
                        $
                      </div>
                      <input 
                        type="number" 
                        step="0.01" 
                        value={amount} 
                        onChange={(e) => setAmount(e.target.value)} 
                        placeholder="0.00" 
                        className="w-full pl-10 pr-4 py-4 bg-stone-50 rounded-2xl text-sm font-black outline-none focus:ring-2 ring-amber-400/50 border-none transition-all" 
                        required 
                      />
                    </div>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none">
                        <CalendarIcon size={18} />
                      </div>
                      <input 
                        type="date" 
                        value={date} 
                        onChange={(e) => setDate(e.target.value)} 
                        className="w-full pl-12 pr-4 py-4 bg-stone-50 rounded-2xl text-[13px] font-bold outline-none border-none focus:ring-2 ring-amber-400/50 transition-all" 
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={splitAmong.length === 0 || isSubmitting} 
                  className="w-full bg-amber-900 text-white font-black py-5 rounded-[1.5rem] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-amber-900/30 active:scale-[0.98] disabled:opacity-30 transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Log Entry</>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
