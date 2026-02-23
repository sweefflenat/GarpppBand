import React from 'react';
import { Drum, Keyboard, Mic, Guitar, Music } from 'lucide-react';
import { MEMBERS } from '../constants';
import { cn } from '../lib/utils';

const IconMap: Record<string, any> = {
  drum: Drum,
  keyboard: Keyboard,
  mic: Mic,
  guitar: Guitar,
};

interface MemberSelectorProps {
  selected: string | string[];
  onSelect: (name: string) => void;
  label: string;
  multiple?: boolean;
}

export const MemberSelector: React.FC<MemberSelectorProps> = ({ 
  selected, 
  onSelect, 
  label,
  multiple = false 
}) => {
  const isSelected = (name: string) => {
    if (Array.isArray(selected)) {
      return selected.includes(name);
    }
    return selected === name;
  };

  return (
    <section className="space-y-2">
      <p className="text-[10px] font-black uppercase text-amber-500 tracking-widest px-1">{label}</p>
      <div className="flex gap-1.5 overflow-x-auto pb-2 px-1">
        {MEMBERS.map((m) => {
          const Icon = IconMap[m.icon] || Music;
          const active = isSelected(m.name);
          
          return (
            <button
              key={m.name}
              type="button"
              onClick={() => onSelect(m.name)}
              className={cn(
                "flex-1 min-w-[64px] flex flex-col items-center p-2 rounded-xl border-2 transition-all duration-200 active:scale-95",
                active 
                  ? "border-amber-400 bg-amber-50 shadow-sm" 
                  : "border-transparent bg-stone-100/50 opacity-40 grayscale-[0.5]"
              )}
            >
              <div 
                className="p-1.5 rounded-full mb-1"
                style={{ backgroundColor: active ? `${m.color}20` : 'transparent' }}
              >
                <Icon size={16} color={m.color} strokeWidth={2.5} />
              </div>
              <span className="text-[9px] font-black uppercase tracking-tighter text-stone-700">{m.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
