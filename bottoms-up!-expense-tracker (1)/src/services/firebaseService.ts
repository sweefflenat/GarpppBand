import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  deleteDoc, 
  doc, 
  setDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  writeBatch,
  getDocs
} from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";
import { FIREBASE_CONFIG, APP_ID } from "../constants";
import { Expense, PollOption, SetlistItem, StudioInfo } from "../types";

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);

export const signIn = () => signInAnonymously(auth);

const getPublicDataRef = () => doc(db, 'artifacts', APP_ID, 'public', 'data');

// ... existing expense functions ...

export const subscribePollOptions = (callback: (options: PollOption[]) => void) => {
  const pollRef = collection(getPublicDataRef(), 'poll');
  const q = query(pollRef, orderBy('date', 'asc'));
  
  return onSnapshot(q, (snap) => {
    const options = snap.docs.map(d => ({ id: d.id, ...d.data() } as PollOption));
    callback(options);
  });
};

export const addPollOption = async (date: string) => {
  const pollRef = collection(getPublicDataRef(), 'poll');
  return addDoc(pollRef, {
    date,
    votes: []
  });
};

export const deletePollOption = async (id: string) => {
  const pollDoc = doc(getPublicDataRef(), 'poll', id);
  return deleteDoc(pollDoc);
};

export const toggleVote = async (optionId: string, memberName: string, hasVoted: boolean) => {
  const pollDoc = doc(getPublicDataRef(), 'poll', optionId);
  return updateDoc(pollDoc, {
    votes: hasVoted ? arrayRemove(memberName) : arrayUnion(memberName)
  });
};

export const choosePollOption = async (optionId: string, isChosen: boolean) => {
  const pollDoc = doc(getPublicDataRef(), 'poll', optionId);
  return updateDoc(pollDoc, {
    isChosen: !isChosen
  });
};

export const clearPoll = async () => {
  const pollCollection = collection(getPublicDataRef(), 'poll');
  const snap = await getDocs(pollCollection);
  
  if (snap.empty) return;

  const batch = writeBatch(db);
  snap.docs.forEach(d => {
    batch.delete(d.ref);
  });
  return batch.commit();
};

export const subscribeSetlist = (callback: (items: SetlistItem[]) => void) => {
  const setlistRef = collection(getPublicDataRef(), 'setlist');
  const q = query(setlistRef, orderBy('createdAt', 'asc'));
  
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SetlistItem));
    callback(items);
  });
};

export const addSetlistItem = async (song: string, addedBy: string, singer?: string, youtubeUrls?: string[], remarks?: string) => {
  const setlistRef = collection(getPublicDataRef(), 'setlist');
  return addDoc(setlistRef, {
    song,
    addedBy,
    singer: singer || "",
    youtubeUrls: youtubeUrls || [],
    remarks: remarks || "",
    createdAt: serverTimestamp()
  });
};

export const updateSetlistItem = async (id: string, data: Partial<Omit<SetlistItem, 'id' | 'createdAt'>>) => {
  const setlistDoc = doc(getPublicDataRef(), 'setlist', id);
  return updateDoc(setlistDoc, data);
};

export const deleteSetlistItem = async (id: string) => {
  const setlistDoc = doc(getPublicDataRef(), 'setlist', id);
  return deleteDoc(setlistDoc);
};

export const subscribeStudioInfo = (callback: (info: StudioInfo) => void) => {
  const studioDoc = doc(getPublicDataRef(), 'config', 'studio');
  
  return onSnapshot(studioDoc, (snap) => {
    if (snap.exists()) {
      callback(snap.data() as StudioInfo);
    } else {
      callback({ address: "Enter Studio Address" });
    }
  });
};

export const updateStudioInfo = async (info: StudioInfo) => {
  const studioDoc = doc(getPublicDataRef(), 'config', 'studio');
  return setDoc(studioDoc, info);
};

export const subscribeExpenses = (callback: (expenses: Expense[]) => void) => {
  const expensesRef = collection(getPublicDataRef(), 'expenses');
  const q = query(expensesRef, orderBy('date', 'desc'));
  
  return onSnapshot(q, (snap) => {
    const expenses = snap.docs.map(d => ({ id: d.id, ...d.data() } as Expense));
    callback(expenses);
  });
};

export const subscribeMarks = (callback: (marks: Record<string, boolean>) => void) => {
  const marksRef = collection(getPublicDataRef(), 'marks');
  
  return onSnapshot(marksRef, (snap) => {
    const marks: Record<string, boolean> = {};
    snap.docs.forEach(d => {
      marks[d.id] = d.data().isPaid;
    });
    callback(marks);
  });
};

export const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt'>) => {
  const expensesRef = collection(getPublicDataRef(), 'expenses');
  return addDoc(expensesRef, {
    ...expense,
    createdAt: serverTimestamp()
  });
};

export const deleteExpense = async (id: string) => {
  const expenseDoc = doc(getPublicDataRef(), 'expenses', id);
  return deleteDoc(expenseDoc);
};

export const togglePaidMark = async (markId: string, currentStatus: boolean) => {
  const markDoc = doc(getPublicDataRef(), 'marks', markId);
  return setDoc(markDoc, {
    isPaid: !currentStatus,
    updatedAt: serverTimestamp()
  });
};
