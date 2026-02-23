export interface Member {
  name: string;
  role: string;
  color: string;
  icon: string;
}

export interface Expense {
  id: string;
  payer: string;
  amount: number;
  description: string;
  date: string;
  splitAmong: string[];
  createdAt?: any;
}

export interface Settlement {
  from: string;
  to: string;
  amount: number;
}

export interface PaidMark {
  [key: string]: boolean;
}

export interface PollOption {
  id: string;
  date: string;
  votes: string[]; // Array of member names
  isChosen?: boolean;
}

export interface SetlistItem {
  id: string;
  song: string;
  addedBy: string;
  singer?: string;
  youtubeUrls?: string[];
  remarks?: string;
  createdAt: any;
}

export interface StudioInfo {
  address: string;
  mapUrl?: string;
}
