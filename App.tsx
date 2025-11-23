
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Match, ViewState, Message, UserFilters } from './types';
import { SwipeCard } from './components/SwipeCard';
import { Navigation } from './components/Navigation';
import { ChatInterface } from './components/ChatInterface';
import { Button } from './components/Button';
import { PaymentForm } from './components/PaymentForm';
import { EditableStatField } from './components/EditableStatField';
import { enhanceBio, editImage } from './services/geminiService';
import { requestNotificationPermission, sendNotification } from './services/notificationService';
import { 
  Search, Filter, Settings, Sparkles, MapPin, Camera, LogOut, X, 
  BarChart3, Activity, Briefcase, GraduationCap, Ruler, Wine, 
  Cigarette, Baby, Heart, Crown, ChevronRight, UserCircle2, Globe, Sun, Plus,
  ImagePlus, Trash2, Star as StarIcon, Check, Wand2, Loader2, ArrowRight
} from 'lucide-react';

// --- ASSETS ---
// Updated to user provided URL
const MOAI_BG = 'https://scontent.fhnl3-1.fna.fbcdn.net/v/t39.30808-6/588142054_10166333885213327_8639051373035092708_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=cc71e4&_nc_ohc=4vb9rmtAy6MQ7kNvwESpAZv&_nc_oc=AdndfJHho9WNs3DsM6IWX2KTVvDdGE46MEMKqJ_Gt5F7LheSJeggfmfWZy-o83f5WoE&_nc_zt=23&_nc_ht=scontent.fhnl3-1.fna&_nc_gid=gez10iq-CjLwXVuCzCAQdA&oh=00_Afj8poL2fVny3XmxyXvN4Z_hcvrF47zg40pXWzBxi036tA&oe=6926CDC6';

// Color matched to the new Moai image sky (Vibrant Blue)
const THEME_BG_COLOR = "#4B77BE"; 

// --- LOGO COMPONENT ---
const StatuLogo = ({ className = "w-8 h-8", color = "text-[#4B77BE]" }: { className?: string, color?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} ${color} fill-none stroke-current`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
    {/* Left Moai */}
    <path d="M15 15 H 35 V 30 L 42 38 L 35 45 V 60 H 15" />
    <circle cx="25" cy="25" r="3" fill="currentColor" stroke="none" />
    
    {/* Right Moai */}
    <path d="M85 15 H 65 V 30 L 58 38 L 65 45 V 60 H 85" />
    <circle cx="75" cy="25" r="3" fill="currentColor" stroke="none" />

    {/* Left Shaka */}
    <path d="M 15 70 L 22 85 H 38 L 45 70" />
    <path d="M 26 85 V 76" strokeWidth="3" />
    <path d="M 30 85 V 76" strokeWidth="3" />
    <path d="M 34 85 V 76" strokeWidth="3" />

    {/* Right Shaka */}
    <path d="M 85 70 L 78 85 H 62 L 55 70" />
    <path d="M 74 85 V 76" strokeWidth="3" />
    <path d="M 70 85 V 76" strokeWidth="3" />
    <path d="M 66 85 V 76" strokeWidth="3" />
  </svg>
);

// Mock Data
const MOCK_CURRENT_USER: UserProfile = {
  id: 'me',
  name: 'Tui',
  age: 24,
  location: 'Auckland, NZ',
  islandOrigin: 'Samoa / Tonga',
  bio: "Just looking for someone to share some oka with. Love the ocean, rugby, and Sunday toana'i. Let's connect!",
  interests: ['Rugby', 'Fishing', 'Reggae', 'Cooking', 'Church'],
  images: ['https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=800&q=80'],
  gender: 'Male',
  jobTitle: 'Carpenter',
  education: 'Trade School',
  height: "6'1\"",
  faith: 'Methodist',
  bodyType: 'Athletic',
  drinking: 'Socially',
  smoking: 'No',
  hasChildren: false,
  wantsChildren: true,
  isPremium: false
};

const MOCK_PROFILES: UserProfile[] = [
  {
    id: '1',
    name: 'Leilani',
    age: 23,
    location: 'Honolulu, HI',
    islandOrigin: 'Native Hawaiian',
    bio: "Island girl living in the city. Hula dancer by day, foodie by night. Looking for someone with real mana and respect.",
    interests: ['Hula', 'Surfing', 'Poke', 'Hiking', 'Culture'],
    images: ['https://images.unsplash.com/photo-1524638431109-93d95c968f03?auto=format&fit=crop&w=800&q=80'],
    gender: 'Female',
    jobTitle: 'Nurse',
    education: 'Undergrad',
    height: "5'6\"",
    faith: 'Spiritual',
    bodyType: 'Curvy',
    hasChildren: false,
    wantsChildren: true,
    isPremium: true
  },
  {
    id: '2',
    name: 'Sione',
    age: 26,
    location: 'Sydney, AU',
    islandOrigin: 'Tongan',
    bio: "Family first. Hard worker. Looking for my ride or die. Let's grab some kava and chill.",
    interests: ['Kava', 'Rugby League', 'Music', 'Family', 'Gym'],
    images: ['https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=800&q=80'],
    gender: 'Male',
    jobTitle: 'Personal Trainer',
    education: 'High School',
    height: "6'3\"",
    faith: 'LDS',
    bodyType: 'Athletic',
    hasChildren: true,
    wantsChildren: true
  },
  {
    id: '3',
    name: 'Moana',
    age: 22,
    location: 'Apia, Samoa',
    islandOrigin: 'Samoan',
    bio: "Ocean lover and adventurer. Always down for a road trip or a beach day. Swipe right if you can cook!",
    interests: ['Swimming', 'Travel', 'Cooking', 'Dancing', 'Volleyball'],
    images: ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80'],
    gender: 'Female',
    jobTitle: 'Student',
    education: 'Undergrad',
    height: "5'8\"",
    faith: 'Catholic',
    bodyType: 'Average',
    hasChildren: false,
    wantsChildren: true
  },
  {
    id: '4',
    name: 'Junior',
    age: 25,
    location: 'Brisbane, AU',
    islandOrigin: 'Cook Islands',
    bio: "Just moved here. Looking to meet new people and maybe find something special. Good vibes only.",
    interests: ['Drumming', 'Fishing', 'Movies', 'Food', 'Touch Rugby'],
    images: ['https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80'],
    gender: 'Male',
    jobTitle: 'Electrician',
    education: 'Trade School',
    height: "5'11\"",
    faith: 'Christian',
    bodyType: 'Average',
    hasChildren: false,
    wantsChildren: true
  }
];

const MOCK_MATCHES: Match[] = [
  {
    id: 'm1',
    user: MOCK_PROFILES[0],
    lastMessage: "Cheehoo! Let's grab some food?",
    unreadCount: 1,
    messages: [
      { id: '1', senderId: '1', text: "Talofa! I saw you like Surfing too.", timestamp: Date.now() - 100000 },
      { id: '2', senderId: 'me', text: "Yes! Best way to clear the mind. You surf often?", timestamp: Date.now() - 50000 },
      { id: '3', senderId: '1', text: "Cheehoo! Let's grab some food?", timestamp: Date.now() }
    ]
  }
];

// Suggested Interests
const SUGGESTED_INTERESTS = [
  'Surfing', 'Rugby', 'Hula', 'Fire Dancing', 'Ukulele', 'Kava', 'Reggae', 'R&B', 
  'Fishing', 'Weaving', 'Cooking', 'Volleyball', 'Church', 'Family', 'Travel', 'Tattoos'
];

export default function App() {
  const [view, setView] = useState<ViewState>(ViewState.LANDING);
  const [currentUser, setCurrentUser] = useState<UserProfile>(MOCK_CURRENT_USER);
  const [profiles, setProfiles] = useState<UserProfile[]>(MOCK_PROFILES);
  const [matches, setMatches] = useState<Match[]>(MOCK_MATCHES);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  
  // Feature States
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingInterest, setIsAddingInterest] = useState(false);
  const [customInterest, setCustomInterest] = useState('');
  
  // Discovery Settings State
  const [filters, setFilters] = useState<UserFilters>({
    ageRange: [18, 35],
    distanceKm: 50,
    genderPreference: 'Everyone',
    showGlobal: false
  });
  const [showSettings, setShowSettings] = useState(false);
  
  const [showPremium, setShowPremium] = useState(false);
  const [isCheckoutMode, setIsCheckoutMode] = useState(false);
  const [showPremiumPromo, setShowPremiumPromo] = useState(true);
  const [showMatchOverlay, setShowMatchOverlay] = useState<UserProfile | null>(null);
  
  // Camera States
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Image Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Image Editing States
  const [editingImageIndex, setEditingImageIndex] = useState<number | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [editedImagePreview, setEditedImagePreview] = useState<string | null>(null);

  // Chat Typing State
  const [isMatchTyping, setIsMatchTyping] = useState(false);

  // Request notifications on load if already logged in, otherwise on login
  useEffect(() => {
    if (view !== ViewState.LANDING && view !== ViewState.LOGIN && view !== ViewState.REGISTER && view !== ViewState.SETUP_PROFILE) {
       requestNotificationPermission();
    }
  }, [view]);

  // Profile Photo Management
  const handleAddImage = (url: string) => {
    setCurrentUser(prev => ({
      ...prev,
      images: [...prev.images, url]
    }));
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setCurrentUser(prev => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSetPrimaryImage = (indexToPromote: number) => {
    if (indexToPromote === 0) return;
    const newImages = [...currentUser.images];
    const [promoted] = newImages.splice(indexToPromote, 1);
    newImages.unshift(promoted);
    setCurrentUser(prev => ({
      ...prev,
      images: newImages
    }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          handleAddImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
    // Reset input so same file can be selected again if needed
    if (event.target) {
        event.target.value = '';
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleGenerateEditedImage = async () => {
    if (editingImageIndex === null || !editPrompt.trim()) return;
    
    setIsGeneratingImage(true);
    try {
      const originalImage = currentUser.images[editingImageIndex];
      let base64Data = originalImage;
      
      if (originalImage.startsWith('http')) {
        try {
          const response = await fetch(originalImage);
          const blob = await response.blob();
          base64Data = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
        } catch (e) {
          console.warn("CORS blocked fetching image for editing, using placeholder flow for demo");
        }
      }

      const newImage = await editImage(base64Data, editPrompt);
      if (newImage) {
        setEditedImagePreview(newImage);
      } else {
        alert("Could not edit image. Try a different prompt.");
      }
    } catch (error) {
      console.error("Edit failed", error);
      alert("Image generation failed.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const saveEditedImage = () => {
    if (editedImagePreview) {
      handleAddImage(editedImagePreview);
      setEditingImageIndex(null);
      setEditedImagePreview(null);
      setEditPrompt('');
    }
  };

  // Camera Functions
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      setStream(mediaStream);
      setShowCamera(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      }, 100);
    } catch (error) {
      console.error("Error accessing camera:", error);
      alert("Could not access camera. Please check your permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const takePicture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageUrl = canvas.toDataURL('image/jpeg', 0.8);
        handleAddImage(imageUrl);
        stopCamera();
      }
    }
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    if (direction === 'right') {
      const matchedProfile = profiles[0];
      // 50% chance to match for demo
      if (Math.random() > 0.5) {
        setShowMatchOverlay(matchedProfile);
        
        // Trigger Notification
        sendNotification(
          "CHEEHOO! It's a Match!", 
          `You and ${matchedProfile.name} found mana!`,
          matchedProfile.images[0]
        );
        
        const newMatch: Match = {
          id: Date.now().toString(),
          user: matchedProfile,
          unreadCount: 0,
          messages: []
        };
        setMatches(prev => [newMatch, ...prev]);
      }
    }
    setTimeout(() => {
      setProfiles(prev => prev.slice(1));
    }, 200);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Request permission on login
    await requestNotificationPermission();
    setView(ViewState.SWIPE);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestNotificationPermission();
    
    // Get form data to extract name
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('fullName') as string;
    
    // Initialize a fresh user profile
    const newProfile: UserProfile = {
      ...MOCK_CURRENT_USER, // Inherit structure
      id: `new_${Date.now()}`,
      name: name || "New User",
      age: 18,
      location: "",
      islandOrigin: "",
      bio: "",
      interests: [],
      images: [], // Clear images for setup
      gender: 'Male', // Default, will be editable
      isPremium: false,
      jobTitle: '',
      education: 'None',
      height: '',
      faith: '',
      bodyType: 'Average',
      drinking: 'Socially',
      smoking: 'No',
      hasChildren: false,
      wantsChildren: false
    };
    
    setCurrentUser(newProfile);
    setView(ViewState.SETUP_PROFILE);
  };

  const handleCompleteSetup = () => {
    if (!currentUser.images.length) {
      alert("Please add at least one photo to continue.");
      return;
    }
    setView(ViewState.SWIPE);
  };

  const handleSendMessage = (matchId: string, text: string) => {
    // 1. Add User Message
    setMatches(prev => prev.map(match => {
      if (match.id === matchId) {
        return {
          ...match,
          messages: [...match.messages, {
            id: Date.now().toString(),
            senderId: currentUser.id,
            text,
            timestamp: Date.now()
          }],
          lastMessage: text
        };
      }
      return match;
    }));

    // 2. Simulate Incoming Reply
    const matchToReply = matches.find(m => m.id === matchId);
    if (matchToReply) {
      // Start typing effect after 1 second
      setTimeout(() => {
        if (activeMatchId === matchId) setIsMatchTyping(true);
      }, 1000);

      // Send reply after 3 seconds total
      setTimeout(() => {
         setIsMatchTyping(false);
         const replyText = "Haha that's awesome! Tell me more about it 😊";
         
         // Trigger Notification for new message
         sendNotification(
           `New Message from ${matchToReply.user.name}`,
           replyText,
           matchToReply.user.images[0]
         );

         setMatches(prev => prev.map(match => {
          if (match.id === matchId) {
            return {
              ...match,
              messages: [...match.messages, {
                id: Date.now().toString(),
                senderId: match.user.id, // Message from match
                text: replyText,
                timestamp: Date.now()
              }],
              lastMessage: replyText,
              unreadCount: view === ViewState.CHAT && activeMatchId === matchId ? 0 : match.unreadCount + 1
            };
          }
          return match;
        }));
      }, 3000); // 3 second delay
    }
  };

  const handleUpdateProfile = (field: keyof UserProfile, value: any) => {
    setCurrentUser(prev => ({ ...prev, [field]: value }));
  };
  
  const handleAddInterest = (interest: string) => {
    if (interest.trim() && !currentUser.interests.includes(interest.trim())) {
       handleUpdateProfile('interests', [...currentUser.interests, interest.trim()]);
    }
    setCustomInterest('');
    setIsAddingInterest(false);
  };
  
  const handleRemoveInterest = (interest: string) => {
     handleUpdateProfile('interests', currentUser.interests.filter(i => i !== interest));
  };

  const handleAiBio = async () => {
    if (!currentUser.islandOrigin) return;
    const newBio = await enhanceBio(currentUser.bio, currentUser.interests, currentUser.islandOrigin);
    handleUpdateProfile('bio', newBio);
  };

  const handleUpgradeSuccess = () => {
    setCurrentUser(prev => ({ ...prev, isPremium: true }));
    setShowPremium(false);
    setIsCheckoutMode(false);
    setShowPremiumPromo(false);
  };

  const activeMatch = matches.find(m => m.id === activeMatchId);

  // --- RENDER HELPERS ---
  
  if (view === ViewState.LANDING) {
    return (
      <div className="h-[100dvh] w-full flex flex-col justify-between pb-12 p-6 relative overflow-hidden" style={{ backgroundColor: THEME_BG_COLOR }}>
         {/* Background Image Integration - Anchored Top Right */}
         <div className="absolute inset-0 z-0 flex items-center justify-center bg-[#4B77BE]">
            <img 
                src={MOAI_BG} 
                alt="Background" 
                className="w-full h-full object-contain opacity-100" 
                style={{ 
                  objectPosition: '63% center', 
                  maskImage: 'linear-gradient(to bottom, black 0%, black 65%, transparent 100%)', 
                  WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 65%, transparent 100%)',
                  transform: 'scale(1.43)', // Increased scale by 10% from 1.3
                }}
            />
         </div>
         {/* Gradient Overlay - reduced opacity */}
         <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 via-transparent to-transparent pointer-events-none"></div>

         <div className="z-10 flex flex-col items-center animate-fade-in-up relative w-full max-w-md mx-auto mt-10">
            {/* Branding - SCALED TO DEVICE */}
            <div className="relative z-10 flex flex-col items-center justify-start">
                 {/* Logo is placed above text. Size is responsive to viewport width (vw) for perfect scaling on any device. */}
                <StatuLogo className="w-[25vw] h-[25vw] drop-shadow-2xl" color="text-white" />
                <h1 className="text-[18vw] font-black text-white leading-none tracking-tighter drop-shadow-xl text-center">STAT'U</h1>
                <p className="text-xl text-blue-100 mt-4 font-medium tracking-wide drop-shadow-md text-center">Where Mana Meets Love</p>
            </div>
         </div>
         
         <div className="z-10 flex flex-col items-center w-full max-w-md mx-auto px-4 space-y-4">
            <Button 
              fullWidth 
              size="lg" 
              className="bg-white !text-[#35578f] border-2 border-transparent shadow-xl font-black tracking-wide text-lg py-4 transition-colors hover:bg-white"
              onClick={() => setView(ViewState.LOGIN)}
            >
              LOG IN
            </Button>
            <Button 
              fullWidth 
              size="lg" 
              className="shadow-xl font-black tracking-wide text-lg border-none bg-[#35578f] !text-white hover:bg-[#2a4575] py-4"
              onClick={() => setView(ViewState.REGISTER)}
            >
              JOIN THE WHĀNAU
            </Button>
            <p className="w-full text-center text-white/60 text-[10px] font-bold tracking-[0.3em] mt-4">MADE WITH AROHA IN THE PACIFIC</p>
         </div>
      </div>
    );
  }

  if (view === ViewState.LOGIN || view === ViewState.REGISTER) {
    return (
      <div className="h-[100dvh] w-full bg-[#F0F4FA] flex flex-col relative overflow-hidden">
        {/* Background Image behind everything - Full Fit */}
        <div className="absolute top-0 right-0 w-full h-full opacity-20 pointer-events-none" style={{ backgroundColor: THEME_BG_COLOR }}>
           <img src={MOAI_BG} alt="" className="w-full h-full object-contain" 
             style={{ 
               objectPosition: '75% top', 
               maskImage: 'linear-gradient(to bottom, black 0%, black 65%, transparent 100%)', 
               WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 65%, transparent 100%)' 
             }} 
            />
        </div>

        <div className="p-6 flex-none z-20">
           <button onClick={() => setView(ViewState.LANDING)} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
             <ChevronRight className="w-6 h-6 rotate-180" />
           </button>
        </div>
        
        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full px-6 relative z-10">
          <div className="text-center mb-10 relative">
             <StatuLogo className="w-20 h-20 mx-auto mb-4 drop-shadow-sm relative z-10" color="text-[#4B77BE]" />
             <h2 className="text-3xl font-black text-[#35578f] mb-2">{view === ViewState.LOGIN ? 'Welcome Back' : 'Create Account'}</h2>
             <p className="text-slate-500 font-medium">Connect with your roots.</p>
          </div>

          <form onSubmit={view === ViewState.LOGIN ? handleLogin : handleRegister} className="space-y-4">
            {view === ViewState.REGISTER && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input name="fullName" type="text" className="w-full p-4 bg-white rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-400 outline-none font-bold text-slate-700" placeholder="e.g. Tui" required />
              </div>
            )}
            <div className="space-y-2">
               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</label>
               <input name="email" type="email" className="w-full p-4 bg-white rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-400 outline-none font-bold text-slate-700" placeholder="hello@example.com" required />
            </div>
            <div className="space-y-2">
               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Password</label>
               <input name="password" type="password" className="w-full p-4 bg-white rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-400 outline-none font-bold text-slate-700" placeholder="••••••••" required />
            </div>
            
            <Button fullWidth size="lg" className="mt-8 shadow-lg shadow-blue-200/50 bg-[#4B77BE] hover:bg-[#35578f] py-4 text-base !text-white">
              {view === ViewState.LOGIN ? 'SIGN IN' : 'CONTINUE'}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  if (view === ViewState.SETUP_PROFILE) {
    return (
      <div className="h-[100dvh] w-full bg-[#F0F4FA] flex flex-col relative overflow-hidden">
         <div className="p-6 flex items-center justify-between z-20 bg-white/90 backdrop-blur-md border-b border-slate-100">
            <h2 className="text-xl font-black text-slate-800">Setup Profile</h2>
            <StatuLogo className="w-8 h-8" />
         </div>
         
         <div className="flex-1 overflow-y-auto p-6 space-y-8 max-w-md mx-auto w-full">
            <div className="text-center">
               <h3 className="text-2xl font-bold text-slate-800 mb-1">Welcome, {currentUser.name}!</h3>
               <p className="text-slate-500 text-sm">Let's build your mana profile to get matches.</p>
            </div>

            {/* Photo Upload Section */}
            <div className="space-y-3">
               <label className="text-sm font-bold text-slate-400 uppercase tracking-wider block text-center">Your Main Photo</label>
               <div className="flex flex-col items-center gap-4">
                  <div className="w-48 h-48 bg-slate-200 rounded-full overflow-hidden border-4 border-white shadow-lg relative group">
                     {currentUser.images.length > 0 ? (
                       <img src={currentUser.images[0]} alt="Profile" className="w-full h-full object-cover" />
                     ) : (
                       <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                         <UserCircle2 className="w-16 h-16" />
                       </div>
                     )}
                     <button onClick={startCamera} className="absolute bottom-1 right-2 p-3 bg-blue-600 text-white rounded-full shadow-md hover:bg-blue-700 transition-transform active:scale-110">
                       <Camera className="w-6 h-6" />
                     </button>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={startCamera} className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-2 rounded-lg hover:bg-blue-100 flex items-center gap-1">
                      <Camera className="w-3 h-3" /> Camera
                    </button>
                    {/* GALLERY UPLOAD BUTTON - Linked to triggerFileUpload */}
                    <button onClick={triggerFileUpload} className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-2 rounded-lg hover:bg-slate-200 flex items-center gap-1">
                      <ImagePlus className="w-3 h-3" /> Gallery
                    </button>
                  </div>
               </div>
            </div>

            {/* Basic Info */}
            <div className="space-y-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-xs font-bold text-slate-400 uppercase">Age</label>
                     <input type="number" min="18" max="99" value={currentUser.age} onChange={(e) => handleUpdateProfile('age', parseInt(e.target.value))} className="w-full p-3 bg-slate-50 rounded-xl font-bold text-slate-700 border border-slate-200 outline-none focus:border-blue-400" />
                  </div>
                  <div className="space-y-1">
                     <label className="text-xs font-bold text-slate-400 uppercase">Gender</label>
                     <select value={currentUser.gender} onChange={(e) => handleUpdateProfile('gender', e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl font-bold text-slate-700 border border-slate-200 outline-none focus:border-blue-400">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Non-binary">Non-binary</option>
                        <option value="Other">Other</option>
                     </select>
                  </div>
               </div>
               
               <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">Island Origin / Roots</label>
                  <input type="text" placeholder="e.g. Samoa, Tonga, Hawaii" value={currentUser.islandOrigin} onChange={(e) => handleUpdateProfile('islandOrigin', e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl font-bold text-slate-700 border border-slate-200 outline-none focus:border-blue-400" />
               </div>
               
               <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">Current Location</label>
                  <input type="text" placeholder="e.g. Auckland, NZ" value={currentUser.location} onChange={(e) => handleUpdateProfile('location', e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl font-bold text-slate-700 border border-slate-200 outline-none focus:border-blue-400" />
               </div>
            </div>

            {/* Interests Menu */}
            <div className="space-y-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <label className="text-xs font-bold text-slate-400 uppercase">Select Interests</label>
                <select 
                  onChange={(e) => {
                    if (e.target.value) handleAddInterest(e.target.value);
                    e.target.value = ""; // Reset
                  }}
                  className="w-full p-3 bg-slate-50 rounded-xl font-bold text-slate-700 border border-slate-200 outline-none focus:border-blue-400"
                >
                    <option value="">Choose from list...</option>
                    {SUGGESTED_INTERESTS.filter(i => !currentUser.interests.includes(i)).map(interest => (
                        <option key={interest} value={interest}>{interest}</option>
                    ))}
                </select>
                <div className="flex flex-wrap gap-2 mt-2">
                    {currentUser.interests.map(tag => (
                      <span key={tag} className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs rounded-lg font-bold border border-blue-100 flex items-center gap-1">
                        {tag}
                        <button onClick={() => handleRemoveInterest(tag)} className="ml-1 text-blue-400 hover:text-red-500"><X className="w-3 h-3"/></button>
                      </span>
                    ))}
                </div>
            </div>

            {/* Bio */}
            <div className="space-y-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
               <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-400 uppercase">Bio</label>
                  <button onClick={handleAiBio} className="text-[10px] font-bold text-orange-500 flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-full hover:bg-orange-100"><Sparkles className="w-3 h-3" /> AI Polish</button>
               </div>
               <textarea 
                 rows={3} 
                 placeholder="Tell us a bit about yourself..." 
                 value={currentUser.bio} 
                 onChange={(e) => handleUpdateProfile('bio', e.target.value)}
                 className="w-full p-3 bg-slate-50 rounded-xl font-medium text-slate-600 border border-slate-200 outline-none focus:border-blue-400 text-sm"
               />
            </div>
            
            <div className="pb-20">
               <Button fullWidth size="lg" onClick={handleCompleteSetup} className="shadow-xl shadow-blue-200/50 bg-[#4B77BE] hover:bg-[#35578f] py-4 flex items-center justify-center gap-2 !text-white">
                  START SWIPING <ArrowRight className="w-5 h-5" />
               </Button>
            </div>
         </div>

         {/* Camera Overlay if active */}
         {showCamera && (
            <div className="absolute inset-0 z-[100] bg-black flex flex-col">
              <div className="relative flex-1 bg-black overflow-hidden">
                <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" />
                <canvas ref={canvasRef} className="hidden" />
              </div>
              <div className="h-32 bg-black flex items-center justify-around px-8 pb-6">
                 <button onClick={stopCamera} className="p-4 bg-white/10 rounded-full text-white hover:bg-white/20"><X className="w-6 h-6" /></button>
                 <button onClick={takePicture} className="w-20 h-20 bg-white rounded-full border-4 border-slate-300 flex items-center justify-center active:scale-95 transition-transform"><div className="w-16 h-16 bg-white rounded-full border-2 border-black"></div></button>
                 <div className="w-14"></div>
              </div>
            </div>
         )}
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full bg-[#F0F4FA] flex flex-col overflow-hidden relative max-w-md mx-auto shadow-2xl">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*" 
      />

      {/* --- IMAGE EDITING MODAL --- */}
      {editingImageIndex !== null && (
        <div className="absolute inset-0 z-[100] bg-white flex flex-col animate-fade-in">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2"><Wand2 className="w-5 h-5 text-purple-500"/> AI Editor</h3>
            <button onClick={() => { setEditingImageIndex(null); setEditedImagePreview(null); }} className="p-2 bg-slate-100 rounded-full text-slate-500">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 bg-slate-50 p-6 flex flex-col items-center justify-center overflow-y-auto">
             <div className="w-full aspect-[3/4] bg-slate-200 rounded-2xl overflow-hidden shadow-lg relative">
               {isGeneratingImage ? (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-10">
                   <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
                   <p className="text-purple-600 font-bold animate-pulse">Creating magic...</p>
                 </div>
               ) : null}
               
               <img 
                 src={editedImagePreview || currentUser.images[editingImageIndex]} 
                 className="w-full h-full object-cover" 
                 alt="To Edit" 
               />
             </div>
          </div>
          
          <div className="p-4 bg-white border-t border-slate-100 space-y-4">
            {!editedImagePreview ? (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Prompt</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      placeholder="e.g., Add cool sunglasses, make it retro..."
                      className="w-full p-3 pr-10 bg-slate-50 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-400 outline-none text-sm font-medium text-slate-800"
                    />
                    <Sparkles className="w-4 h-4 text-purple-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <Button 
                  fullWidth 
                  onClick={handleGenerateEditedImage}
                  disabled={!editPrompt.trim() || isGeneratingImage}
                  className="bg-purple-600 hover:bg-purple-700 shadow-purple-200 text-white"
                >
                  GENERATE
                </Button>
              </>
            ) : (
              <div className="flex gap-3">
                <Button fullWidth variant="secondary" onClick={() => setEditedImagePreview(null)}>TRY AGAIN</Button>
                <Button fullWidth className="bg-green-500 hover:bg-green-600 shadow-green-200 text-white" onClick={saveEditedImage}>SAVE PHOTO</Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- CAMERA MODAL --- */}
      {showCamera && (
        <div className="absolute inset-0 z-[100] bg-black flex flex-col">
          <div className="relative flex-1 bg-black overflow-hidden">
            <video 
              ref={videoRef}
              autoPlay 
              playsInline 
              muted 
              className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {/* Camera Grid Overlay */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
              <div className="border-r border-white/20"></div>
              <div className="border-r border-white/20"></div>
              <div></div>
              <div className="border-r border-t border-white/20"></div>
              <div className="border-r border-t border-white/20"></div>
              <div className="border-t border-white/20"></div>
              <div className="border-r border-t border-white/20"></div>
              <div className="border-r border-t border-white/20"></div>
              <div className="border-t border-white/20"></div>
            </div>
          </div>

          {/* Camera Controls */}
          <div className="h-32 bg-black flex items-center justify-around px-8 pb-6">
             <button 
               onClick={stopCamera}
               className="p-4 bg-white/10 rounded-full text-white hover:bg-white/20"
             >
               <X className="w-6 h-6" />
             </button>
             
             <button 
               onClick={takePicture}
               className="w-20 h-20 bg-white rounded-full border-4 border-slate-300 flex items-center justify-center active:scale-95 transition-transform"
             >
               <div className="w-16 h-16 bg-white rounded-full border-2 border-black"></div>
             </button>
             
             <div className="w-14"></div> {/* Spacer */}
          </div>
        </div>
      )}

      {/* --- MATCH OVERLAY --- */}
      {showMatchOverlay && (
        <div className="absolute inset-0 z-[90] flex flex-col items-center justify-center p-6 animate-fade-in overflow-hidden">
           {/* Background Image with Overlay */}
           <div className="absolute inset-0 bg-[#4B77BE]"></div>
           <div className="absolute inset-0 opacity-30">
             <img src={MOAI_BG} className="w-full h-full object-cover" alt="" />
           </div>
           <div className="absolute inset-0 bg-[#4B77BE]/80 backdrop-blur-sm"></div>

           <div className="text-center mb-8 relative z-10">
             <h2 className="text-6xl font-black text-white italic tracking-tighter drop-shadow-lg animate-bounce-slow">CHEEHOO!</h2>
             <p className="text-2xl font-bold text-white/90 mt-2">IT'S A MATCH</p>
           </div>
           
           <div className="flex items-center justify-center gap-4 mb-12 relative z-10">
             <div className="w-28 h-28 rounded-full border-4 border-white shadow-2xl overflow-hidden rotate-[-10deg]">
               <img src={currentUser.images[0]} alt="Me" className="w-full h-full object-cover" />
             </div>
             <div className="w-28 h-28 rounded-full border-4 border-white shadow-2xl overflow-hidden rotate-[10deg] -ml-8">
               <img src={showMatchOverlay.images[0]} alt="Match" className="w-full h-full object-cover" />
             </div>
           </div>

           <div className="w-full space-y-3 relative z-10">
             <Button fullWidth variant="secondary" size="lg" className="shadow-xl text-lg bg-orange-500 hover:bg-orange-600 border-none text-white" onClick={() => {
               setShowMatchOverlay(null);
               setView(ViewState.CHAT);
             }}>
               SEND MESSAGE
             </Button>
             <Button fullWidth variant="ghost" className="text-white hover:bg-white/10" onClick={() => setShowMatchOverlay(null)}>
               KEEP SWIPING
             </Button>
           </div>
        </div>
      )}

      {/* --- SETTINGS MODAL --- */}
      {showSettings && (
        <div className="absolute inset-0 z-[80] bg-slate-50 flex flex-col animate-slide-up">
          <div className="bg-white p-4 border-b border-slate-100 flex items-center justify-between shadow-sm z-10">
             <h2 className="text-lg font-bold text-slate-800">Discovery Settings</h2>
             <button onClick={() => setShowSettings(false)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200">
               <X className="w-5 h-5" />
             </button>
          </div>
          <div className="p-6 space-y-8 overflow-y-auto">
             <div>
                <div className="flex justify-between mb-2">
                  <label className="font-bold text-slate-700">Maximum Distance</label>
                  <span className="font-bold text-blue-600">{filters.distanceKm}km</span>
                </div>
                <input 
                  type="range" 
                  min="1" max="200" 
                  value={filters.distanceKm} 
                  onChange={(e) => setFilters(prev => ({...prev, distanceKm: Number(e.target.value)}))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
             </div>
             
             <div>
                <div className="flex justify-between mb-2">
                  <label className="font-bold text-slate-700">Age Range</label>
                  <span className="font-bold text-blue-600">{filters.ageRange[0]} - {filters.ageRange[1]}</span>
                </div>
                <div className="flex gap-4">
                  <input 
                    type="number" min="18" max="50" value={filters.ageRange[0]}
                    onChange={(e) => setFilters(prev => ({...prev, ageRange: [Number(e.target.value), prev.ageRange[1]]}))}
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-center focus:ring-2 focus:ring-blue-400 outline-none"
                  />
                  <span className="self-center text-slate-300">-</span>
                  <input 
                     type="number" min="18" max="80" value={filters.ageRange[1]}
                     onChange={(e) => setFilters(prev => ({...prev, ageRange: [prev.ageRange[0], Number(e.target.value)]}))}
                     className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-center focus:ring-2 focus:ring-blue-400 outline-none"
                  />
                </div>
             </div>

             <div>
                <label className="font-bold text-slate-700 block mb-3">Show Me</label>
                <div className="flex bg-white rounded-xl border border-slate-200 p-1">
                   {(['Male', 'Female', 'Everyone'] as const).map(gender => (
                     <button
                       key={gender}
                       onClick={() => setFilters(prev => ({...prev, genderPreference: gender}))}
                       className={`flex-1 py-3 rounded-lg font-bold text-sm transition-colors ${
                         filters.genderPreference === gender ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'
                       }`}
                     >
                       {gender}
                     </button>
                   ))}
                </div>
             </div>

             <div className="pt-4 border-t border-slate-200">
               <div className="flex items-center justify-between">
                 <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2"><Globe className="w-4 h-4 text-orange-400"/> Global Mode</h3>
                    <p className="text-xs text-slate-400">See people around the world</p>
                 </div>
                 <button 
                   onClick={() => setFilters(prev => ({...prev, showGlobal: !prev.showGlobal}))}
                   className={`w-14 h-8 rounded-full p-1 transition-colors ${filters.showGlobal ? 'bg-orange-400' : 'bg-slate-200'}`}
                 >
                   <div className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${filters.showGlobal ? 'translate-x-6' : ''}`} />
                 </button>
               </div>
             </div>
          </div>
          
          <div className="p-6 mt-auto border-t border-slate-100">
             <Button fullWidth onClick={() => setShowSettings(false)}>APPLY FILTERS</Button>
          </div>
        </div>
      )}

      {/* --- PREMIUM MODAL --- */}
      {showPremium && (
        <div className="absolute inset-0 z-[85] bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
           <div className="bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-3xl p-1 w-full max-w-sm shadow-2xl">
              <div className="bg-white rounded-[1.4rem] p-6 flex flex-col items-center relative overflow-hidden min-h-[500px]">
                 
                 {/* Close Button */}
                 <button 
                   onClick={() => {
                     setShowPremium(false);
                     setIsCheckoutMode(false);
                   }} 
                   className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 z-20"
                 >
                   <X className="w-6 h-6" />
                 </button>

                 {!isCheckoutMode ? (
                   <>
                     {/* Header Graphic */}
                     <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-yellow-300/20 to-transparent" />
                     
                     <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-orange-200 z-10">
                        <Crown className="w-10 h-10 text-white" fill="currentColor" />
                     </div>
                     
                     <h2 className="text-3xl font-black text-slate-800 mb-1 z-10">Mana Elite</h2>
                     <p className="text-sm font-bold text-orange-500 tracking-wider mb-8 uppercase z-10">Unlock Your Full Potential</p>
                     
                     <div className="space-y-4 w-full text-left mb-8 pl-4 flex-1">
                        {[
                          'Unlimited Swipes',
                          'Passport to any Island',
                          'See who likes you',
                          '5 Super Tikis per week'
                        ].map((feat, i) => (
                          <div key={i} className="flex items-center gap-3">
                             <div className="p-1 bg-yellow-100 rounded-full"><Check className="w-4 h-4 text-orange-500" strokeWidth={3} /></div>
                             <span className="font-bold text-slate-700">{feat}</span>
                          </div>
                        ))}
                     </div>
                     
                     <Button 
                       fullWidth 
                       size="lg" 
                       className="bg-gradient-to-r from-yellow-400 to-orange-500 border-none shadow-orange-200 mb-2 text-white"
                       onClick={() => setIsCheckoutMode(true)}
                     >
                       UPGRADE FOR $9.99
                     </Button>
                     <p className="text-[10px] text-slate-400">Recurring billing, cancel anytime.</p>
                   </>
                 ) : (
                   <div className="w-full h-full flex flex-col">
                     {/* Checkout Mode */}
                     <div className="flex-1">
                       <PaymentForm 
                         amount="$9.99" 
                         onSuccess={handleUpgradeSuccess}
                         onCancel={() => setIsCheckoutMode(false)}
                       />
                     </div>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Header */}
      {view !== ViewState.CHAT && (
        <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-4 z-40 relative overflow-hidden shadow-sm">
          {/* Header Background Graphic - Behind Logo (Rule of Thirds offset) */}
          <div className="absolute top-0 right-0 w-32 h-full opacity-10 pointer-events-none overflow-hidden">
            <img src={MOAI_BG} alt="" className="w-full h-full object-cover object-top" />
          </div>
          
          <div className="flex items-center gap-2 relative z-10">
              <span className="font-black text-xl tracking-tight text-[#4B77BE]">STAT'U</span>
              <StatuLogo className="w-8 h-8" color="text-[#4B77BE]" />
          </div>
          
          <div className="flex gap-2 relative z-10">
          {view === ViewState.SWIPE && (
              <button onClick={() => setShowSettings(true)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
                <Filter className="w-6 h-6" />
              </button>
          )}
          {view === ViewState.PROFILE && (
            <button onClick={() => setView(ViewState.LANDING)} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors">
              <LogOut className="w-6 h-6" />
            </button>
          )}
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative bg-[#F0F4FA]">
        {/* Global Background Image Fade (Top of app) - Full Fit */}
         <div className="absolute inset-0 z-0 pointer-events-none">
            {/* Image at top 60%, faded out at bottom, centered and Full Fit */}
            <div className="absolute top-0 w-full h-3/5 opacity-20 flex justify-center">
               <img 
                 src={MOAI_BG} 
                 alt="" 
                 className="w-full h-full object-contain" 
                 style={{ 
                    objectPosition: 'center top',
                    maskImage: 'linear-gradient(to bottom, black 0%, black 65%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 65%, transparent 100%)'
                 }} 
                />
            </div>
         </div>

        {/* View: SWIPE */}
        {view === ViewState.SWIPE && (
          <div className="w-full h-full p-4 flex items-center justify-center relative z-10">
            {profiles.length > 0 ? (
               profiles.slice(0, 2).reverse().map((profile, index) => (
                <SwipeCard 
                  key={profile.id} 
                  profile={profile} 
                  onSwipe={handleSwipe} 
                />
              ))
            ) : (
              <div className="text-center p-8 z-10">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                   <Search className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">No more profiles</h3>
                <p className="text-slate-500 mb-6">Adjust your filters to see more people.</p>
                <Button variant="outline" onClick={() => setShowSettings(true)}>Update Filters</Button>
              </div>
            )}
          </div>
        )}

        {/* View: MATCHES */}
        {view === ViewState.MATCHES && (
          <div className="h-full flex flex-col bg-white/90 relative z-10">
            <div className="p-4 border-b border-slate-50 bg-white/80 backdrop-blur-sm">
               <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">New Matches</h2>
               <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  <div className="flex flex-col items-center space-y-1 min-w-[4.5rem]">
                     <div className="w-16 h-16 rounded-full border-2 border-dashed border-orange-300 flex items-center justify-center bg-orange-50 text-orange-400">
                        <span className="text-xs font-bold">99+</span>
                     </div>
                     <span className="text-xs font-medium text-slate-500">Likes</span>
                  </div>
                  {matches.map(match => (
                    <button key={match.id} onClick={() => { setActiveMatchId(match.id); setView(ViewState.CHAT); }} className="flex flex-col items-center space-y-1 min-w-[4.5rem]">
                      <img src={match.user.images[0]} alt={match.user.name} className="w-16 h-16 rounded-full object-cover border-2 border-blue-500 p-0.5" />
                      <span className="text-xs font-bold text-slate-700">{match.user.name}</span>
                    </button>
                  ))}
               </div>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-white/50">
              <h2 className="px-4 py-3 text-sm font-bold text-slate-400 uppercase tracking-wider sticky top-0 bg-white/90 backdrop-blur-sm z-10">Messages</h2>
              {matches.map(match => (
                <button 
                  key={match.id} 
                  onClick={() => { setActiveMatchId(match.id); setView(ViewState.CHAT); }}
                  className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors border-b border-slate-50"
                >
                  <div className="relative">
                    <img src={match.user.images[0]} alt={match.user.name} className="w-14 h-14 rounded-full object-cover" />
                    {match.unreadCount > 0 && <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white"></div>}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className="font-bold text-slate-800 text-lg">{match.user.name}</h3>
                      <span className="text-xs text-slate-400">2m ago</span>
                    </div>
                    <p className={`text-sm truncate ${match.unreadCount > 0 ? 'font-bold text-slate-800' : 'text-slate-500'}`}>
                      {match.lastMessage}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* View: CHAT */}
        {view === ViewState.CHAT && activeMatch && (
          <div className="z-20 h-full w-full relative">
            <ChatInterface 
              match={activeMatch} 
              currentUser={currentUser} 
              onBack={() => setView(ViewState.MATCHES)} 
              onSendMessage={handleSendMessage}
              isMatchTyping={isMatchTyping}
            />
          </div>
        )}

        {/* View: PROFILE / STATS */}
        {view === ViewState.PROFILE && (
          <div className="h-full overflow-y-auto bg-[#F0F4FA] pb-24 relative z-10">
             {/* Header Card */}
             <div className="bg-white p-6 pb-8 rounded-b-[2.5rem] shadow-sm relative overflow-hidden">
                {/* Profile Background Graphic - Header */}
                <div className="absolute top-0 left-0 w-full h-48 overflow-hidden">
                   <img src={MOAI_BG} className="w-full h-full object-cover opacity-100" style={{ objectPosition: 'center 35%' }} alt="" />
                   <div className="absolute inset-0 bg-gradient-to-b from-[#4B77BE]/60 via-[#4B77BE]/40 to-white"></div>
                </div>
                
                <div className="relative flex flex-col items-center pt-12">
                   <div className="relative mb-4">
                      <div className="w-32 h-32 rounded-full p-1 bg-white shadow-xl relative z-10">
                        <img src={currentUser.images[0]} alt="Profile" className="w-full h-full rounded-full object-cover" />
                        {/* Camera Button */}
                        <button 
                          onClick={startCamera}
                          className="absolute bottom-0 right-0 p-2.5 bg-slate-800 text-white rounded-full hover:bg-slate-700 border-4 border-white shadow-sm transition-transform hover:scale-105"
                        >
                          <Camera className="w-5 h-5" />
                        </button>
                      </div>
                      {currentUser.isPremium && (
                        <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 p-1.5 rounded-full shadow-md border-2 border-white z-20">
                          <Crown className="w-5 h-5" fill="currentColor" />
                        </div>
                      )}
                   </div>
                   
                   <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 relative z-10">
                     {currentUser.name}, {currentUser.age} 
                     <button onClick={() => setIsEditing(!isEditing)} className="text-blue-500 hover:text-blue-600 bg-blue-50 p-1 rounded-full transition-colors">
                       <Settings className="w-5 h-5" />
                     </button>
                   </h1>
                   <p className="text-slate-500 font-medium mb-4 flex items-center gap-1 relative z-10">
                     <MapPin className="w-3 h-3" /> {currentUser.location}
                   </p>
                </div>

                {/* Photo Gallery Strip */}
                <div className="mt-2 relative z-10">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">My Gallery</h3>
                    <span className="text-xs text-slate-300">{currentUser.images.length} / 6</span>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                    {currentUser.images.map((img, idx) => (
                      <div key={idx} className="relative flex-shrink-0 w-20 h-24 rounded-xl overflow-hidden shadow-sm group">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                           <div className="flex gap-1">
                            <button onClick={() => handleSetPrimaryImage(idx)} className="text-yellow-400 hover:scale-110" title="Set as Main"><StarIcon className="w-4 h-4" fill={idx === 0 ? "currentColor" : "none"} /></button>
                            <button onClick={() => handleRemoveImage(idx)} className="text-red-400 hover:scale-110" title="Delete"><Trash2 className="w-4 h-4" /></button>
                           </div>
                           <button onClick={() => setEditingImageIndex(idx)} className="text-purple-400 hover:scale-110" title="AI Edit"><Wand2 className="w-4 h-4" /></button>
                        </div>
                        {idx === 0 && <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-yellow-400 text-[8px] font-bold rounded text-yellow-900">MAIN</div>}
                      </div>
                    ))}
                    
                    {/* Camera Button in Gallery */}
                    <button 
                      onClick={startCamera}
                      className="flex-shrink-0 w-20 h-24 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-300 hover:bg-blue-50 transition-colors gap-1"
                    >
                      <Camera className="w-6 h-6" />
                      <span className="text-[8px] font-bold uppercase">Camera</span>
                    </button>

                    {/* Upload Button */}
                    <button 
                      onClick={triggerFileUpload}
                      className="flex-shrink-0 w-20 h-24 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-300 hover:bg-blue-50 transition-colors gap-1"
                    >
                      <ImagePlus className="w-6 h-6" />
                      <span className="text-[8px] font-bold uppercase">Upload</span>
                    </button>
                  </div>
                </div>
             </div>

             {/* Premium Banner */}
             <div className="mt-4 px-4">
                {currentUser.isPremium ? (
                   <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-4 flex items-center justify-between shadow-lg shadow-orange-200/50 text-white">
                      <div className="flex items-center gap-3">
                         <div className="p-2 bg-white/20 rounded-full"><Crown className="w-6 h-6" fill="currentColor"/></div>
                         <div>
                            <h3 className="font-bold text-lg leading-none">Elite Member</h3>
                            <p className="text-xs opacity-90 mt-1">Your mana is maxed out!</p>
                         </div>
                      </div>
                   </div>
                ) : (
                  showPremiumPromo ? (
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-orange-100 relative overflow-hidden">
                       <button onClick={() => setShowPremiumPromo(false)} className="absolute top-2 right-2 text-slate-300 hover:text-slate-500"><X className="w-4 h-4" /></button>
                       <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center text-orange-500 flex-shrink-0">
                             <Crown className="w-6 h-6" fill="currentColor" />
                          </div>
                          <div className="flex-1">
                             <h3 className="font-black text-slate-800 text-lg mb-1">Get Mana Elite</h3>
                             <p className="text-sm text-slate-500 mb-3 leading-relaxed">See who likes you, unlimited swipes, and passport to any island.</p>
                             <Button size="sm" variant="secondary" fullWidth onClick={() => setShowPremium(true)}>UPGRADE NOW</Button>
                          </div>
                       </div>
                    </div>
                  ) : (
                    <button onClick={() => setShowPremiumPromo(true)} className="w-full bg-gradient-to-r from-yellow-50 to-orange-50 border border-orange-100 p-3 rounded-xl flex items-center justify-center gap-2 text-orange-600 font-bold text-sm">
                       <Crown className="w-4 h-4" /> View Premium Benefits
                    </button>
                  )
                )}
             </div>

             {/* Stats Grid */}
             <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Player Stats</h3>
                  {isEditing && <span className="text-xs text-blue-500 font-bold animate-pulse">Editing Mode</span>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                   <EditableStatField 
                      label="Job" 
                      icon={<Briefcase className="w-3 h-3"/>}
                      value={currentUser.jobTitle}
                      onChange={(val) => handleUpdateProfile('jobTitle', val)}
                      isEditing={isEditing}
                   />
                   
                   <EditableStatField 
                      label="Education" 
                      icon={<GraduationCap className="w-3 h-3"/>}
                      value={currentUser.education}
                      onChange={(val) => handleUpdateProfile('education', val)}
                      isEditing={isEditing}
                      type="select"
                      options={['High School', 'Undergrad', 'Postgrad', 'Trade School', 'None']}
                   />
                   
                   <EditableStatField 
                      label="Height" 
                      icon={<Ruler className="w-3 h-3"/>}
                      value={currentUser.height}
                      onChange={(val) => handleUpdateProfile('height', val)}
                      isEditing={isEditing}
                   />
                   
                   <EditableStatField 
                      label="Body Type" 
                      icon={<Activity className="w-3 h-3"/>}
                      value={currentUser.bodyType}
                      onChange={(val) => handleUpdateProfile('bodyType', val)}
                      isEditing={isEditing}
                      type="select"
                      options={['Athletic', 'Average', 'Curvy', 'Plus', 'Slim']}
                   />

                   <div className="col-span-2">
                    <EditableStatField 
                        label="Island Roots" 
                        icon={<Sun className="w-3 h-3"/>}
                        value={currentUser.islandOrigin}
                        onChange={(val) => handleUpdateProfile('islandOrigin', val)}
                        isEditing={isEditing}
                    />
                   </div>

                   <EditableStatField 
                      label="Drinking" 
                      icon={<Wine className="w-3 h-3"/>}
                      value={currentUser.drinking}
                      onChange={(val) => handleUpdateProfile('drinking', val)}
                      isEditing={isEditing}
                      type="select"
                      options={['Never', 'Socially', 'Often']}
                   />
                   
                   <EditableStatField 
                      label="Smoking" 
                      icon={<Cigarette className="w-3 h-3"/>}
                      value={currentUser.smoking}
                      onChange={(val) => handleUpdateProfile('smoking', val)}
                      isEditing={isEditing}
                      type="select"
                      options={['No', 'Yes', 'Socially']}
                   />
                   
                   <EditableStatField 
                      label="Children" 
                      icon={<Baby className="w-3 h-3"/>}
                      value={currentUser.hasChildren ? 'Yes' : 'No'}
                      onChange={(val) => handleUpdateProfile('hasChildren', val === 'Yes')}
                      isEditing={isEditing}
                      type="select"
                      options={['No', 'Yes']}
                   />

                   <EditableStatField 
                      label="Wants Kids" 
                      icon={<Heart className="w-3 h-3"/>}
                      value={currentUser.wantsChildren ? 'Yes' : 'No'}
                      onChange={(val) => handleUpdateProfile('wantsChildren', val === 'Yes')}
                      isEditing={isEditing}
                      type="select"
                      options={['No', 'Yes']}
                   />
                </div>
             </div>

             {/* Bio & Interests */}
             <div className="p-4 pt-0">
               <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 mb-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Bio</h3>
                    {isEditing && <button onClick={handleAiBio} className="text-[10px] font-bold text-orange-500 flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-full"><Sparkles className="w-3 h-3" /> AI Polish</button>}
                  </div>
                  {isEditing ? (
                    <textarea 
                      className="w-full text-sm text-slate-600 font-medium p-2 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-blue-400" 
                      rows={4}
                      value={currentUser.bio}
                      onChange={(e) => handleUpdateProfile('bio', e.target.value)}
                    />
                  ) : (
                    <p className="text-sm text-slate-600 font-medium leading-relaxed">"{currentUser.bio}"</p>
                  )}
               </div>

               <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Interests</h3>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {currentUser.interests.map(tag => (
                      <div key={tag} className="relative group">
                        <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs rounded-lg font-bold border border-blue-100 flex items-center gap-1">
                          {tag}
                        </span>
                        {isEditing && (
                           <button onClick={() => handleRemoveInterest(tag)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-sm hover:scale-110 transition-transform">
                             <X className="w-2 h-2" />
                           </button>
                        )}
                      </div>
                    ))}
                    {isEditing && (
                      !isAddingInterest ? (
                        <button 
                          onClick={() => setIsAddingInterest(true)}
                          className="px-3 py-1.5 bg-slate-100 text-slate-400 text-xs rounded-lg font-bold border border-slate-200 flex items-center gap-1 hover:bg-slate-200"
                        >
                           <Plus className="w-3 h-3" /> Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <input 
                            type="text"
                            value={customInterest}
                            onChange={(e) => setCustomInterest(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddInterest(customInterest)}
                            placeholder="Type interest..."
                            className="px-3 py-1.5 bg-white border border-blue-400 text-slate-700 text-xs rounded-lg outline-none w-32"
                            autoFocus
                          />
                          <button onClick={() => handleAddInterest(customInterest)} className="p-1.5 bg-blue-500 text-white rounded-md">
                            <Check className="w-3 h-3" />
                          </button>
                          <button onClick={() => setIsAddingInterest(false)} className="p-1.5 bg-slate-200 text-slate-500 rounded-md">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )
                    )}
                  </div>
                  
                  {/* Suggested */}
                  {isEditing && (
                    <div className="pt-4 border-t border-slate-100">
                       <h4 className="text-xs font-bold text-slate-400 mb-2">Suggested for you</h4>
                       <div className="flex flex-wrap gap-2">
                         {SUGGESTED_INTERESTS.filter(i => !currentUser.interests.includes(i)).slice(0, 8).map(s => (
                           <button key={s} onClick={() => handleAddInterest(s)} className="px-2 py-1 bg-white border border-slate-200 text-slate-500 text-[10px] rounded-md font-bold hover:border-blue-400 hover:text-blue-500 transition-colors">
                             + {s}
                           </button>
                         ))}
                       </div>
                    </div>
                  )}
               </div>
             </div>
          </div>
        )}

      </main>

      {/* Navigation */}
      {view !== ViewState.CHAT && (
        <div className="absolute bottom-0 w-full z-50">
          <Navigation currentView={view} setView={setView} />
        </div>
      )}
    </div>
  );
}
