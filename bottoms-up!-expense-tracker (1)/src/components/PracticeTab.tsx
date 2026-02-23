import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Music, 
  MapPin, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  ExternalLink,
  Edit2,
  Youtube,
  User,
  Link as LinkIcon,
  CheckSquare,
  Square,
  Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  subscribePollOptions, 
  addPollOption, 
  deletePollOption, 
  toggleVote,
  choosePollOption,
  clearPoll,
  subscribeSetlist,
  addSetlistItem,
  updateSetlistItem,
  deleteSetlistItem,
  subscribeStudioInfo,
  updateStudioInfo
} from '../services/firebaseService';
import { PollOption, SetlistItem, StudioInfo } from '../types';
import { MEMBERS } from '../constants';
import { cn } from '../lib/utils';
import { format, parseISO } from 'date-fns';

export const PracticeTab: React.FC = () => {
  const [pollOptions, setPollOptions] = useState<PollOption[]>([]);
  const [setlist, setSetlist] = useState<SetlistItem[]>([]);
  const [studioInfo, setStudioInfo] = useState<StudioInfo>({ address: '' });
  const [newSong, setNewSong] = useState('');
  const [singer, setSinger] = useState('');
  const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
  const [remarks, setRemarks] = useState('');
  const [addedBy, setAddedBy] = useState(MEMBERS[0].name);
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [isEditingStudio, setIsEditingStudio] = useState(false);
  const [tempAddress, setTempAddress] = useState('');
  
  // Editing state for setlist
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSong, setEditSong] = useState('');
  const [editSinger, setEditSinger] = useState('');
  const [editYoutubeUrls, setEditYoutubeUrls] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [editAddedBy, setEditAddedBy] = useState('');

  useEffect(() => {
    const unsubPoll = subscribePollOptions(setPollOptions);
    const unsubSetlist = subscribeSetlist(setSetlist);
    const unsubStudio = subscribeStudioInfo((info) => {
      setStudioInfo(info);
      setTempAddress(info.address);
    });

    return () => {
      unsubPoll();
      unsubSetlist();
      unsubStudio();
    };
  }, []);

  const handleAddDate = async () => {
    if (!newDate) return;
    await addPollOption(newDate);
  };

  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSong.trim()) return;
    const urls = youtubeUrlInput.split(',').map(u => u.trim()).filter(u => u !== '');
    await addSetlistItem(newSong.trim(), addedBy, singer.trim(), urls, remarks.trim());
    setNewSong('');
    setSinger('');
    setYoutubeUrlInput('');
    setRemarks('');
  };

  const startEditing = (item: SetlistItem) => {
    setEditingId(item.id);
    setEditSong(item.song);
    setEditSinger(item.singer || '');
    setEditYoutubeUrls(item.youtubeUrls?.join(', ') || '');
    setEditRemarks(item.remarks || '');
    setEditAddedBy(item.addedBy);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleUpdateSong = async (id: string) => {
    const urls = editYoutubeUrls.split(',').map(u => u.trim()).filter(u => u !== '');
    await updateSetlistItem(id, {
      song: editSong.trim(),
      singer: editSinger.trim(),
      youtubeUrls: urls,
      remarks: editRemarks.trim(),
      addedBy: editAddedBy
    });
    setEditingId(null);
  };

  const handleUpdateStudio = async () => {
    await updateStudioInfo({ ...studioInfo, address: tempAddress });
    setIsEditingStudio(false);
  };

  const [isClearing, setIsClearing] = useState(false);

  const handleNewPractice = async () => {
    setIsClearing(true);
    try {
      await clearPoll();
    } catch (err) {
      console.error("Error clearing poll:", err);
      alert("Failed to clear poll. Please try again.");
    } finally {
      setIsClearing(false);
    }
  };

  const chosenDates = pollOptions.filter(o => o.isChosen);
  const isConfirmed = chosenDates.length > 0;

  return (
    <div className="space-y-8 pb-20">
      {/* Chosen Date Heading */}
      {isConfirmed && (
        <div className="space-y-4">
          <section className="bg-emerald-900 rounded-[2.5rem] p-6 text-white shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-400 rounded-xl flex items-center justify-center text-emerald-900">
                <CalendarIcon size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Next Practice Confirmed</p>
                <h2 className="text-xl font-black uppercase tracking-tight">
                  {chosenDates.map(d => format(parseISO(d.date), 'EEEE, MMM d')).join(' & ')}
                </h2>
              </div>
            </div>
          </section>
          
          <button 
            onClick={handleNewPractice}
            disabled={isClearing}
            className="w-full py-4 bg-white border-2 border-dashed border-stone-200 rounded-[2rem] text-stone-400 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50 transition-all flex items-center justify-center gap-2 group active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isClearing ? (
              <div className="w-4 h-4 border-2 border-stone-300 border-t-amber-600 rounded-full animate-spin" />
            ) : (
              <Plus size={18} className="group-hover:rotate-90 transition-transform" />
            )}
            <span className="text-[10px] font-black uppercase tracking-widest">
              {isClearing ? "Clearing..." : "Start New Practice Poll"}
            </span>
          </button>
        </div>
      )}

      {/* Date Poll Section */}
      {!isConfirmed && (
        <section className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-amber-50/50">
        <div className="flex items-center justify-between mb-6 border-b border-stone-50 pb-4">
          <div className="flex items-center gap-2">
            <CalendarIcon size={16} className="text-amber-500" />
            <h3 className="text-[11px] font-black uppercase text-amber-500 tracking-widest">Next Practice Poll</h3>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2">
            <input 
              type="date" 
              value={newDate} 
              onChange={(e) => setNewDate(e.target.value)}
              className="flex-1 px-4 py-3 bg-stone-50 rounded-xl text-sm font-bold outline-none border-none focus:ring-2 ring-amber-400/50"
            />
            <button 
              onClick={handleAddDate}
              className="p-3 bg-amber-900 text-white rounded-xl active:scale-90 transition-all"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-3">
            {pollOptions.map((option) => {
              const allVoted = MEMBERS.every(m => option.votes?.includes(m.name));
              return (
                <div 
                  key={option.id} 
                  className={cn(
                    "p-4 rounded-2xl border transition-all duration-300",
                    option.isChosen 
                      ? "bg-emerald-50 border-emerald-200" 
                      : allVoted 
                        ? "bg-emerald-50/30 border-emerald-100" 
                        : "bg-stone-50/50 border-stone-100/50"
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-stone-800">
                        {format(parseISO(option.date), 'EEEE, MMM d')}
                      </span>
                      {allVoted && !option.isChosen && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 text-[8px] font-black uppercase rounded-md tracking-tighter">
                          All Available
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => choosePollOption(option.id, option.isChosen || false)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all",
                          option.isChosen 
                            ? "bg-emerald-500 text-white shadow-sm" 
                            : "bg-white text-stone-400 border border-stone-100 hover:border-emerald-200 hover:text-emerald-500"
                        )}
                      >
                        {option.isChosen ? "Chosen" : "Choose this date"}
                      </button>
                      <button 
                        onClick={() => deletePollOption(option.id)}
                        className="text-stone-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {MEMBERS.map((member) => {
                      const hasVoted = option.votes?.includes(member.name);
                      return (
                        <button
                          key={member.name}
                          onClick={() => toggleVote(option.id, member.name, hasVoted)}
                          className={cn(
                            "px-2 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all flex items-center gap-1.5",
                            hasVoted 
                              ? "bg-emerald-500 text-white shadow-sm" 
                              : "bg-white text-stone-400 border border-stone-100"
                          )}
                        >
                          {hasVoted ? <CheckSquare size={12} /> : <Square size={12} className="opacity-20" />}
                          {member.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    )}

      {/* Setlist Section */}
      <section className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-amber-50/50">
        <div className="flex items-center justify-between mb-6 border-b border-stone-50 pb-4">
          <div className="flex items-center gap-2">
            <Music size={16} className="text-amber-500" />
            <h3 className="text-[11px] font-black uppercase text-amber-500 tracking-widest">Setlist</h3>
          </div>
        </div>

        {/* Entered Songs List */}
        <div className="space-y-4 mb-8">
          {setlist.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-stone-300 space-y-2">
              <Music size={32} className="opacity-20" />
              <p className="text-[10px] font-black uppercase tracking-widest">No songs added yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {setlist.map((item, index) => (
                <div key={item.id} className="group relative">
                  {editingId === item.id ? (
                    <div className="p-4 bg-stone-50 rounded-2xl border-2 border-amber-200 space-y-3">
                      <div className="flex gap-2">
                        <select 
                          value={editAddedBy} 
                          onChange={(e) => setEditAddedBy(e.target.value)}
                          className="w-24 px-2 py-2 bg-white rounded-lg text-[10px] font-black uppercase border border-stone-200 outline-none"
                        >
                          {MEMBERS.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
                        </select>
                        <input 
                          type="text" 
                          value={editSong}
                          onChange={(e) => setEditSong(e.target.value)}
                          className="flex-1 px-3 py-2 bg-white rounded-lg text-sm font-bold border border-stone-200 outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input 
                          type="text" 
                          value={editSinger}
                          onChange={(e) => setEditSinger(e.target.value)}
                          placeholder="Singer"
                          className="px-3 py-2 bg-white rounded-lg text-sm font-bold border border-stone-200 outline-none"
                        />
                        <input 
                          type="text" 
                          value={editYoutubeUrls}
                          onChange={(e) => setEditYoutubeUrls(e.target.value)}
                          placeholder="YouTube Links"
                          className="px-3 py-2 bg-white rounded-lg text-sm font-bold border border-stone-200 outline-none"
                        />
                      </div>
                      <input 
                        type="text" 
                        value={editRemarks}
                        onChange={(e) => setEditRemarks(e.target.value)}
                        placeholder="Remarks"
                        className="w-full px-3 py-2 bg-white rounded-lg text-sm font-bold border border-stone-200 outline-none"
                      />
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleUpdateSong(item.id)}
                          className="flex-1 bg-amber-900 text-white py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                          <Save size={14} /> Save
                        </button>
                        <button 
                          onClick={cancelEditing}
                          className="flex-1 bg-stone-200 text-stone-600 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                          <X size={14} /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex flex-col gap-3 p-5 bg-stone-50/50 hover:bg-amber-50/50 transition-all duration-300 rounded-3xl border border-stone-100 group shadow-sm hover:shadow-md hover:border-amber-100">
                      {/* Row 1: Song Name */}
                      <div className="flex items-start gap-4">
                        <div className="flex-none w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-xs font-black text-amber-900 shadow-sm group-hover:bg-amber-900 group-hover:text-white transition-all duration-500">
                          {(index + 1).toString().padStart(2, '0')}
                        </div>
                        
                        <div className="flex-1 min-w-0 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-lg font-black text-stone-800 uppercase tracking-tight leading-tight">
                              {item.song}
                            </h4>
                            {item.remarks && (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[8px] font-black uppercase rounded-md tracking-tighter">
                                {item.remarks}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Row 2: Singer, Added By, Links */}
                      <div className="flex flex-wrap items-center gap-4 pl-14 pr-20">
                        {item.singer && (
                          <div className="flex items-center gap-1.5 text-[10px] font-black text-amber-600 uppercase tracking-tight">
                            <Music size={12} />
                            <span>{item.singer}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-tight">
                          <User size={12} />
                          <span>{item.addedBy}</span>
                        </div>
                        
                        <div className="flex gap-1.5">
                          {item.youtubeUrls?.map((url, idx) => (
                            <a 
                              key={idx}
                              href={url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="w-9 h-9 flex items-center justify-center bg-white text-rose-500 rounded-xl shadow-sm hover:bg-rose-500 hover:text-white transition-all duration-300"
                              title={`Link ${idx + 1}`}
                            >
                              <Youtube size={16} />
                            </a>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Right: Actions */}
                      <div className="absolute bottom-3 right-4 flex items-center gap-1">
                        <button 
                          onClick={() => startEditing(item)}
                          className="w-8 h-8 flex items-center justify-center text-stone-300 hover:text-amber-500 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => deleteSetlistItem(item.id)}
                          className="w-8 h-8 flex items-center justify-center text-stone-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* New Song Entry Form */}
        <div className="pt-6 border-t border-stone-50">
          <div className="flex items-center gap-2 mb-4">
            <Plus size={14} className="text-amber-500" />
            <h4 className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Add New Song</h4>
          </div>
          <form onSubmit={handleAddSong} className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <div className="flex gap-2">
                <select 
                  value={addedBy} 
                  onChange={(e) => setAddedBy(e.target.value)}
                  className="w-24 px-2 py-3 bg-stone-50 rounded-xl text-[10px] font-black uppercase border-none outline-none"
                >
                  {MEMBERS.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
                </select>
                <div className="flex-1 relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
                    <Music size={14} />
                  </div>
                  <input 
                    type="text" 
                    value={newSong}
                    onChange={(e) => setNewSong(e.target.value)}
                    placeholder="Song name..."
                    className="w-full pl-9 pr-4 py-3 bg-stone-50 rounded-xl text-sm font-bold outline-none border-none focus:ring-2 ring-amber-400/50"
                    required
                  />
                </div>
              </div>
              
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
                    <User size={14} />
                  </div>
                  <input 
                    type="text" 
                    value={singer}
                    onChange={(e) => setSinger(e.target.value)}
                    placeholder="Singer..."
                    className="w-full pl-9 pr-4 py-3 bg-stone-50 rounded-xl text-sm font-bold outline-none border-none focus:ring-2 ring-amber-400/50"
                  />
                </div>
                <div className="flex-1 relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
                    <LinkIcon size={14} />
                  </div>
                  <input 
                    type="text" 
                    value={youtubeUrlInput}
                    onChange={(e) => setYoutubeUrlInput(e.target.value)}
                    placeholder="YouTube Links (comma separated)..."
                    className="w-full pl-9 pr-4 py-3 bg-stone-50 rounded-xl text-sm font-bold outline-none border-none focus:ring-2 ring-amber-400/50"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
                    <Edit2 size={14} />
                  </div>
                  <input 
                    type="text" 
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Remarks (in Key...)"
                    className="w-full pl-9 pr-4 py-3 bg-stone-50 rounded-xl text-sm font-bold outline-none border-none focus:ring-2 ring-amber-400/50"
                  />
                </div>
                <button 
                  type="submit"
                  className="px-6 bg-amber-900 text-white rounded-xl active:scale-90 transition-all font-black uppercase text-[10px] tracking-widest"
                >
                  Add Song
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Studio Address Card */}
      <section className="bg-amber-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute -bottom-4 -right-4 opacity-[0.05] rotate-12">
          <MapPin size={120} />
        </div>

        <div className="flex items-center justify-between mb-6 relative z-10">
          <h3 className="text-xs font-black uppercase text-amber-400 tracking-[0.2em] flex items-center gap-2">
            <MapPin size={18} /> Studio Location
          </h3>
          <button 
            onClick={() => setIsEditingStudio(!isEditingStudio)}
            className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
          >
            {isEditingStudio ? <X size={14} /> : <Edit2 size={14} />}
          </button>
        </div>

        <div className="relative z-10">
          {isEditingStudio ? (
            <div className="space-y-4">
              <textarea 
                value={tempAddress}
                onChange={(e) => setTempAddress(e.target.value)}
                className="w-full bg-white/10 border border-white/10 rounded-xl p-4 text-sm font-bold outline-none focus:ring-2 ring-amber-400/50 min-h-[100px]"
                placeholder="Enter studio address..."
              />
              <button 
                onClick={handleUpdateStudio}
                className="w-full bg-amber-400 text-amber-900 font-black py-3 rounded-xl uppercase text-[10px] tracking-widest active:scale-95 transition-all"
              >
                Save Address
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm font-bold leading-relaxed opacity-90">
                {studioInfo.address || "No address set yet."}
              </p>
              {studioInfo.address && (
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studioInfo.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-400 hover:text-amber-300 transition-colors"
                >
                  Open in Maps <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
