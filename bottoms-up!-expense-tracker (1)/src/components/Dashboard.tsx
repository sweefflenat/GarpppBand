import React, { useMemo } from 'react';
import { Trash2, ReceiptText, Coins, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Expense, Settlement } from '../types';
import { MEMBERS } from '../constants';
import { deleteExpense, togglePaidMark } from '../services/firebaseService';
import { cn } from '../lib/utils';
import { format, parseISO } from 'date-fns';

interface DashboardProps {
  expenses: Expense[];
  paidMarks: Record<string, boolean>;
  activeDate: string | null;
  onDateChange: (date: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  expenses, 
  paidMarks, 
  activeDate, 
  onDateChange 
}) => {
  const uniqueDates = useMemo(() => {
    const dates = [...new Set(expenses.map(e => e.date))] as string[];
    return dates.sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  const groupedData = useMemo(() => {
    const groups: Record<string, { items: Expense[]; settlements: Settlement[] }> = {};
    
    expenses.forEach(exp => {
      if (!groups[exp.date]) groups[exp.date] = { items: [], settlements: [] };
      groups[exp.date].items.push(exp);
    });

    Object.keys(groups).forEach(dateStr => {
      const balances: Record<string, number> = {};
      MEMBERS.forEach(m => balances[m.name] = 0);

      groups[dateStr].items.forEach(exp => {
        balances[exp.payer] += exp.amount;
        const splitList = exp.splitAmong || MEMBERS.map(m => m.name);
        const share = exp.amount / (splitList.length || 1);
        splitList.forEach(name => {
          if (balances[name] !== undefined) balances[name] -= share;
        });
      });

      const debtors: { name: string; amount: number }[] = [];
      const creditors: { name: string; amount: number }[] = [];

      for (const name in balances) {
        if (balances[name] > 0.01) creditors.push({ name, amount: balances[name] });
        else if (balances[name] < -0.01) debtors.push({ name, amount: Math.abs(balances[name]) });
      }

      const txs: Settlement[] = [];
      let i = 0, j = 0;
      const d = JSON.parse(JSON.stringify(debtors));
      const c = JSON.parse(JSON.stringify(creditors));

      while (i < d.length && j < c.length) {
        const p = Math.min(d[i].amount, c[j].amount);
        txs.push({ from: d[i].name, to: c[j].name, amount: p });
        d[i].amount -= p;
        c[j].amount -= p;
        if (d[i].amount < 0.01) i++;
        if (c[j].amount < 0.01) j++;
      }
      groups[dateStr].settlements = txs;
    });

    return groups;
  }, [expenses]);

  const currentGroup = activeDate ? groupedData[activeDate] : null;
  const totalAmount = currentGroup?.items.reduce((sum, item) => sum + item.amount, 0) || 0;

  return (
    <div className="space-y-6">
      {/* Date Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar -mx-1 px-1">
        {uniqueDates.map(date => (
          <button
            key={date}
            onClick={() => onDateChange(date)}
            className={cn(
              "px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap active:scale-95",
              activeDate === date 
                ? "bg-amber-400 text-white shadow-lg shadow-amber-400/20" 
                : "bg-white text-amber-800 border border-amber-100 shadow-sm"
            )}
          >
            {format(parseISO(date), 'MMM d, yyyy')}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {currentGroup ? (
          <motion.div
            key={activeDate}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Expense List */}
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-amber-50/50">
              <div className="flex justify-between items-center mb-6 border-b border-stone-50 pb-4">
                <div className="flex items-center gap-2">
                  <ReceiptText size={16} className="text-amber-500" />
                  <h3 className="text-[11px] font-black uppercase text-amber-500 tracking-widest">Expenses</h3>
                </div>
                <span className="text-lg font-black text-amber-900">${totalAmount.toFixed(2)}</span>
              </div>
              
              <div className="space-y-3">
                {currentGroup.items.map(exp => {
                  const member = MEMBERS.find(m => m.name === exp.payer);
                  return (
                    <div key={exp.id} className="group flex items-center justify-between p-4 bg-stone-50/50 rounded-2xl border border-stone-100/50 transition-all hover:bg-stone-50">
                      <div className="flex items-center gap-4">
                        <div 
                          className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm"
                          style={{ backgroundColor: `${member?.color}15` }}
                        >
                          <span className="text-[10px] font-black" style={{ color: member?.color }}>{exp.payer[0]}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-stone-800 leading-tight">{exp.description}</span>
                          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-tight">Paid by {exp.payer}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-black text-amber-900">${exp.amount.toFixed(2)}</span>
                        <button 
                          onClick={() => deleteExpense(exp.id)} 
                          className="p-2 text-stone-300 hover:text-red-500 transition-colors active:scale-90"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Settlements */}
            <div className="bg-amber-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute -top-4 -right-4 opacity-[0.03] rotate-12">
                <Coins size={160} />
              </div>
              
              <h3 className="text-xs font-black mb-6 uppercase text-amber-400 tracking-[0.2em] flex items-center gap-2 relative z-10">
                <Coins size={18} /> Settlements
              </h3>

              <div className="space-y-3 relative z-10">
                {currentGroup.settlements.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-xs italic font-bold text-amber-200/40">Everyone is even! 🎶</p>
                  </div>
                ) : (
                  currentGroup.settlements.map((s, idx) => {
                    const markId = `${activeDate}_${s.from}_${s.to}`.replace(/\s+/g, '');
                    const isPaid = paidMarks[markId] || false;
                    
                    return (
                      <motion.div 
                        key={idx} 
                        layout
                        onClick={() => togglePaidMark(markId, isPaid)}
                        className={cn(
                          "p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between active:scale-[0.98]",
                          isPaid 
                            ? "bg-emerald-500/20 border-emerald-500/20 opacity-60" 
                            : "bg-white/10 border-white/5 hover:bg-white/15"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "transition-all duration-300",
                            isPaid ? 'text-emerald-400 scale-110' : 'text-white/20'
                          )}>
                            {isPaid ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                          </div>
                          <div className="flex flex-col">
                            <div className={cn(
                              "flex items-center gap-2 text-[11px] font-black uppercase tracking-tight",
                              isPaid ? 'line-through text-white/40' : 'text-white'
                            )}>
                              {s.from} 
                              <ArrowRight size={12} className="opacity-30" /> 
                              {s.to}
                            </div>
                            <span className="text-[9px] font-bold text-amber-400/60 uppercase tracking-widest mt-0.5">
                              {isPaid ? 'Settled' : 'Pending'}
                            </span>
                          </div>
                        </div>
                        <span className={cn(
                          "text-base font-black transition-all",
                          isPaid ? 'text-white/30' : 'text-amber-400'
                        )}>
                          ${s.amount.toFixed(2)}
                        </span>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-24 opacity-20 flex flex-col items-center">
            <ReceiptText size={48} strokeWidth={1} className="mb-4 text-amber-900" />
            <p className="text-[10px] font-black tracking-[0.3em] uppercase text-amber-900">No Records Found</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
