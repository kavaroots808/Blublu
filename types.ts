
export interface UserProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  islandOrigin: string;
  bio: string;
  images: string[];
  interests: string[];
  verified?: boolean;
  
  // Extended Stats
  gender: 'Male' | 'Female' | 'Non-binary' | 'Other';
  jobTitle?: string;
  company?: string;
  school?: string;
  education?: 'High School' | 'Undergrad' | 'Postgrad' | 'Trade School' | 'None';
  faith?: string; // e.g., Methodist, Catholic, LDS, Spiritual
  height?: string;
  bodyType?: 'Athletic' | 'Average' | 'Curvy' | 'Plus' | 'Slim';
  drinking?: 'Socially' | 'Never' | 'Often';
  smoking?: 'No' | 'Yes' | 'Socially';
  hasChildren?: boolean;
  wantsChildren?: boolean;
  isPremium?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  isAiGenerated?: boolean;
}

export interface Match {
  id: string;
  user: UserProfile;
  lastMessage?: string;
  unreadCount: number;
  messages: Message[];
}

export interface UserFilters {
  ageRange: [number, number];
  distanceKm: number;
  genderPreference: 'Male' | 'Female' | 'Everyone';
  showGlobal: boolean;
}

export enum ViewState {
  LANDING = 'LANDING',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  SETUP_PROFILE = 'SETUP_PROFILE',
  SWIPE = 'SWIPE',
  MATCHES = 'MATCHES',
  CHAT = 'CHAT',
  PROFILE = 'PROFILE',
  SETTINGS = 'SETTINGS'
}
