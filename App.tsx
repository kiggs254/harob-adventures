

import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
  Phone, Mail, MapPin, Menu, X, Instagram, Facebook, Twitter, 
  Plane, Hotel, CarFront, Map as MapIcon, Camera, CalendarHeart, 
  ChevronRight, Star, CheckCircle, ArrowRight, Sparkles, Loader2,
  ExternalLink, Info, Calendar, UserCheck, Users, Check, XCircle,
  Clock, ShieldCheck, Quote, BookOpen, Sun, Landmark, ChevronLeft,
  ChevronDown, User, Tag, Lock, Send, BellRing, UserPlus,
  // FIX: Added missing CalendarCheck icon used in NotificationToaster.
  CalendarCheck
} from 'lucide-react';
import { generateTripPlan } from './services/aiService';
import { AIItineraryResponse, TripPlanRequest, DestinationInsight, Booking, Package, Service } from './types';
import { DataProvider, useData } from './context/DataContext';
import AdminPage from './pages/Admin';

// --- Notification System ---

interface Notification {
  id: string;
  type: 'booking' | 'subscriber';
  message: string;
  timestamp: Date;
}

interface NotificationContextType {
  notifications: Notification[];
  newBookingCount: number;
  newSubscriberCount: number;
  addNotification: (type: 'booking' | 'subscriber', data: any) => void;
  clearNewBookings: () => void;
  clearNewSubscribers: () => void;
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within a NotificationProvider');
  return context;
};

const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [newBookingCount, setNewBookingCount] = useState(0);
  const [newSubscriberCount, setNewSubscriberCount] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const unlockAudio = () => {
        if (window.AudioContext && !audioCtxRef.current) {
            try {
                audioCtxRef.current = new window.AudioContext();
            } catch (e) {
                console.error("AudioContext not supported or blocked.", e);
            }
        }
        document.body.removeEventListener('click', unlockAudio);
    };
    document.body.addEventListener('click', unlockAudio);
    return () => { document.body.removeEventListener('click', unlockAudio); };
  }, []);

  const playSound = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current?.resume();
    }
    if (!audioCtxRef.current) return;
    const oscillator = audioCtxRef.current.createOscillator();
    const gainNode = audioCtxRef.current.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtxRef.current.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(523.25, audioCtxRef.current.currentTime); // C5
    gainNode.gain.setValueAtTime(0.3, audioCtxRef.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtxRef.current.currentTime + 0.5);
    oscillator.start(audioCtxRef.current.currentTime);
    oscillator.stop(audioCtxRef.current.currentTime + 0.5);
  };

  const addNotification = (type: 'booking' | 'subscriber', data: any) => {
    const id = crypto.randomUUID();
    let message = '';
    if (type === 'booking') {
      message = `New booking from ${data.customerName} for "${data.itemName}"`;
      setNewBookingCount(c => c + 1);
    } else {
      message = `New subscriber: ${data.email}`;
      setNewSubscriberCount(c => c + 1);
    }
    
    setNotifications(prev => [{ id, type, message, timestamp: new Date() }, ...prev].slice(0, 5));
    playSound();
  };

  const removeNotification = (id: string) => setNotifications(prev => prev.filter(n => n.id !== id));
  const clearNewBookings = () => setNewBookingCount(0);
  const clearNewSubscribers = () => setNewSubscriberCount(0);

  const value = {
    notifications, newBookingCount, newSubscriberCount,
    addNotification, clearNewBookings, clearNewSubscribers, removeNotification,
  };
  
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

const NotificationToaster = () => {
  const { notifications, removeNotification } = useNotification();
  
  useEffect(() => {
    notifications.forEach(notification => {
      const timer = setTimeout(() => {
        removeNotification(notification.id);
      }, 5000); // Auto-dismiss after 5 seconds
      return () => clearTimeout(timer);
    });
  }, [notifications, removeNotification]);

  return (
    <div className="fixed top-4 right-4 z-[200] space-y-3 w-80">
      {notifications.map(n => (
        <div key={n.id} className="bg-white rounded-xl shadow-2xl p-4 border-l-4 border-brand-purple flex items-start gap-3 animate-fade-in-up">
          <div className="bg-brand-light text-brand-purple p-2 rounded-full mt-1">
            {n.type === 'booking' ? <CalendarCheck size={20} /> : <UserPlus size={20} />}
          </div>
          <p className="flex-grow text-sm text-gray-700 font-medium">{n.message}</p>
          <button onClick={() => removeNotification(n.id)} className="p-1 text-gray-400 hover:text-gray-700"><X size={16} /></button>
        </div>
      ))}
    </div>
  );
};

// --- reusable UI components ---

const SectionHeading = ({ title, subtitle }: { title: string, subtitle: string }) => (
  <div className="text-center mb-12">
    <h2 className="text-3xl md:text-4xl font-bold text-brand-purple mb-4 font-serif">{title}</h2>
    <p className="text-gray-600 max-w-2xl mx-auto">{subtitle}</p>
    <div className="w-24 h-1 bg-brand-brown mx-auto mt-4"></div>
  </div>
);

const Button = ({ children, primary = true, onClick, className = "", type = "button", disabled = false }: any) => (
  <button 
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
      disabled ? 'opacity-70 cursor-not-allowed' : ''
    } ${
      primary 
        ? 'bg-brand-purple text-white hover:bg-purple-900 shadow-lg hover:shadow-xl' 
        : 'bg-brand-brown text-white hover:bg-amber-900 shadow-lg hover:shadow-xl'
    } ${className}`}
  >
    {children}
  </button>
);

const ServiceIcon = ({ type, className = "w-6 h-6 text-brand-purple" }: { type: string, className?: string }) => {
  switch (type) {
    case 'Flights': return <Plane className={className} />;
    case 'Hotels': return <Hotel className={className} />;
    case 'CarHire': return <CarFront className={className} />;
    case 'Tours': return <MapIcon className={className} />;
    case 'Events': return <CalendarHeart className={className} />;
    case 'Photo': return <Camera className={className} />;
    default: return <MapIcon className={className} />;
  }
};

// --- SEO & Scripts Handler ---
const SEOHandler = () => {
  const { settings } = useData();
  
  useEffect(() => {
    if (settings.seo) {
      document.title = settings.seo.title || 'Harob Adventures';
      
      // Update Meta Description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', settings.seo.description || '');

      // Update Meta Keywords
      let metaKeys = document.querySelector('meta[name="keywords"]');
      if (!metaKeys) {
        metaKeys = document.createElement('meta');
        metaKeys.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeys);
      }
      metaKeys.setAttribute('content', settings.seo.keywords || '');
    }
  }, [settings.seo]);

  return null;
};

// --- Favicon Handler ---
const FaviconHandler = () => {
  const { settings } = useData();

  useEffect(() => {
    if (settings.favicon) {
      let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.favicon;
    }
  }, [settings.favicon]);

  return null;
};


// --- Scroll To Top Component ---
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// --- Animation Wrapper Component ---
interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const RevealOnScroll: React.FC<RevealOnScrollProps> = ({ children, className = "", delay = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={ref} 
      className={`${className} transition-all duration-700 cubic-bezier(0.17, 0.55, 0.55, 1) transform ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// --- Package Card Component with Carousel ---

const PackageCard: React.FC<{ pkg: Package }> = ({ pkg }) => {
  const [currentImg, setCurrentImg] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  
  // Robust image extraction: prefer images array, fallback to image string, filter out nulls/empty
  const rawImages = (pkg.images && Array.isArray(pkg.images) && pkg.images.length > 0) 
    ? pkg.images 
    : (pkg.image ? [pkg.image] : []);
  
  const images = rawImages.filter(url => url && url.trim() !== '');
  
  // Fallback placeholder if no images exist
  if (images.length === 0) {
    images.push('https://placehold.co/800x600?text=No+Image');
  }

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImg((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImg((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div 
      className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 h-full flex flex-col hover:-translate-y-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-64 overflow-hidden bg-gray-200">
        <img 
          src={images[currentImg]} 
          alt={pkg.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
        />
        
        <div className="absolute top-4 right-4 bg-brand-purple text-white text-xs font-bold px-3 py-1 rounded-full shadow-md z-10">
          {pkg.type}
        </div>

        {/* Carousel Controls */}
        {images.length > 1 && (
          <>
            <button 
              onClick={prevImage}
              className={`absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 p-1.5 rounded-full text-brand-dark hover:bg-white transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              onClick={nextImage}
              className={`absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 p-1.5 rounded-full text-brand-dark hover:bg-white transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            >
              <ChevronRight size={16} />
            </button>
            
            {/* Dots */}
            <div className="absolute bottom-2 left-0 w-full flex justify-center gap-1.5">
              {images.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`w-1.5 h-1.5 rounded-full shadow-sm ${currentImg === idx ? 'bg-white' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-gray-800 group-hover:text-brand-purple transition-colors">{pkg.title}</h3>
          <div className="flex items-center gap-1 text-brand-gold bg-orange-50 px-2 py-1 rounded-lg">
            <Star size={12} fill="currentColor" />
            <span className="text-xs font-bold">{pkg.rating}</span>
          </div>
        </div>
        <p className="text-gray-500 text-xs font-bold uppercase mb-3 flex items-center gap-1">
          <MapPin size={12} /> {pkg.destination} • <Clock size={12} /> {pkg.duration}
        </p>
        <p className="text-gray-600 text-sm mb-6 line-clamp-2 flex-grow">{pkg.description}</p>
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
          <div>
             <span className="text-xs text-gray-400">From</span>
             <p className="text-xl font-bold text-brand-brown">${(Number(pkg.price) || 0).toLocaleString()}</p>
          </div>
          <Link to={`/tours/${pkg.id}`}>
            <button className="p-2 rounded-full bg-brand-light hover:bg-brand-purple hover:text-white transition-colors">
              <ArrowRight size={20} />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

// --- Layout Components ---

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { settings } = useData();

  // Admin route check: don't show main navbar on admin
  if (location.pathname.startsWith('/admin')) return null;

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Destinations', path: '/destinations' },
    { name: 'Services', path: '/services' },
    { name: 'Tours', path: '/tours' },
    { name: 'Blog', path: '/blog' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm transition-all duration-300">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo Construction */}
        <Link to="/" className="flex items-center gap-3 group">
          {settings.logo ? (
            <img src={settings.logo} alt={settings.siteName} className="h-16 w-auto object-contain transition-transform hover:scale-105" />
          ) : (
            <>
              <div className="relative flex items-center justify-center w-12 h-12 border-2 border-brand-purple rounded-lg p-1 group-hover:rotate-3 transition-transform">
                <Camera className="text-brand-purple w-8 h-8" strokeWidth={1.5} />
                <div className="absolute bottom-1 right-1 text-brand-brown">
                   <MapIcon size={12} />
                </div>
              </div>
              
              <div className="flex flex-col">
                 <div className="flex items-baseline gap-1 leading-none">
                    <span className="text-4xl font-handwriting text-brand-purple font-bold">
                      {settings.siteName?.split(' ')[0] || 'Harob'}
                    </span>
                    <span className="text-2xl font-serif font-bold text-brand-brown">
                      {settings.siteName?.split(' ').slice(1).join(' ') || 'Adventures'}
                    </span>
                 </div>
                 <div className="text-[0.6rem] text-brand-purple uppercase tracking-widest font-medium mt-1 hidden sm:block">
                    Tours & Travel | Event Management | Photography
                 </div>
              </div>
            </>
          )}
        </Link>

        {/* Desktop Nav */}
        <div className="hidden xl:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className={`text-sm font-medium hover:text-brand-purple transition-colors relative group ${
                location.pathname.startsWith(link.path) && link.path !== '/' || location.pathname === '/' && link.path === '/' ? 'text-brand-purple font-bold' : 'text-gray-700'
              }`}
            >
              {link.name}
              <span className={`absolute bottom-[-4px] left-0 w-full h-0.5 bg-brand-purple transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ${location.pathname === link.path ? 'scale-x-100' : ''}`}></span>
            </Link>
          ))}
          <Link to="/contact">
             <Button primary className="px-5 py-2 text-sm hover:scale-105">Get a Quote</Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button className="xl:hidden p-2 text-brand-purple" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="xl:hidden bg-white border-t absolute w-full shadow-lg z-50 animate-fade-in">
          <div className="flex flex-col p-4 space-y-4">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="text-gray-700 hover:text-brand-purple font-medium text-lg"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

const Footer = () => {
  const location = useLocation();
  const { settings, addSubscriber } = useData();
  const { newBookingCount, newSubscriberCount } = useNotification();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  
  const totalNewNotifications = newBookingCount + newSubscriberCount;

  if (location.pathname.startsWith('/admin')) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
      e.preventDefault();
      setStatus('submitting');
      if (!email) return;
      
      const success = await addSubscriber(email);
      if (success) {
          setStatus('success');
          setEmail('');
      } else {
          setStatus('error');
      }
  };

  return (
  <footer className="bg-white text-gray-800 pt-16 pb-8 border-t-4 border-brand-brown shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
    <RevealOnScroll>
    <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
      <div>
        <div className="mb-6">
          {settings.logo ? (
             <img src={settings.logo} alt={settings.siteName} className="h-16 w-auto object-contain" />
          ) : (
             <div className="flex items-baseline gap-1">
              <span className="text-4xl font-handwriting font-bold text-brand-purple">
                 {settings.siteName?.split(' ')[0] || 'Harob'}
              </span>
              <span className="text-2xl font-serif font-bold text-brand-brown">
                 {settings.siteName?.split(' ').slice(1).join(' ') || 'Adventures'}
              </span>
             </div>
          )}
        </div>
        <p className="text-gray-500 mb-8 leading-relaxed text-sm">Local & International Travel Made Easy. Discover, Explore, and Experience the world with us.</p>
        <div className="flex gap-4">
          <a href={settings.socials.instagram} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-brand-light text-brand-purple flex items-center justify-center hover:bg-brand-purple hover:text-white transition-all cursor-pointer hover:scale-110">
             <Instagram size={20} />
          </a>
          <a href={settings.socials.facebook} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-brand-light text-brand-purple flex items-center justify-center hover:bg-brand-purple hover:text-white transition-all cursor-pointer hover:scale-110">
             <Facebook size={20} />
          </a>
          <a href={settings.socials.twitter} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-brand-light text-brand-purple flex items-center justify-center hover:bg-brand-purple hover:text-white transition-all cursor-pointer hover:scale-110">
             <Twitter size={20} />
          </a>
        </div>
      </div>
      
      <div>
        <h4 className="text-lg font-bold mb-6 text-gray-900">Quick Links</h4>
        <ul className="space-y-3 text-gray-600 text-sm font-medium">
          <li><Link to="/destinations" className="hover:text-brand-purple hover:translate-x-1 transition-all inline-block">Destinations</Link></li>
          <li><Link to="/tours" className="hover:text-brand-purple hover:translate-x-1 transition-all inline-block">Safari Packages</Link></li>
          <li><Link to="/services" className="hover:text-brand-purple hover:translate-x-1 transition-all inline-block">Services</Link></li>
          <li><Link to="/blog" className="hover:text-brand-purple hover:translate-x-1 transition-all inline-block">Blog</Link></li>
          <li><Link to="/about" className="hover:text-brand-purple hover:translate-x-1 transition-all inline-block">About Us</Link></li>
          <li><Link to="/faq" className="hover:text-brand-purple hover:translate-x-1 transition-all inline-block">FAQs</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-lg font-bold mb-6 text-gray-900">Contact Us</h4>
        <ul className="space-y-4 text-gray-600 text-sm">
          <li className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-full bg-brand-light flex items-center justify-center text-brand-brown group-hover:bg-brand-purple group-hover:text-white transition-colors">
                <Phone size={14} />
            </div> 
            <span>{settings.phone[0]}</span>
          </li>
          <li className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-full bg-brand-light flex items-center justify-center text-brand-brown group-hover:bg-brand-purple group-hover:text-white transition-colors">
                <Mail size={14} />
            </div>
            <span>{settings.email}</span>
          </li>
          <li className="flex items-start gap-3 group">
            <div className="w-8 h-8 rounded-full bg-brand-light flex items-center justify-center text-brand-brown shrink-0 group-hover:bg-brand-purple group-hover:text-white transition-colors mt-1">
                <MapPin size={14} />
            </div>
            <span className="leading-relaxed">{settings.address}</span>
          </li>
        </ul>
      </div>

      <div>
        <h4 className="text-lg font-bold mb-6 text-gray-900">Newsletter</h4>
        <p className="text-sm text-gray-500 mb-4">Subscribe for exclusive deals and travel tips.</p>
        {status === 'success' ? (
             <div className="bg-green-100 text-green-700 p-4 rounded-lg text-sm border border-green-200 flex items-center gap-2">
                 <CheckCircle size={16} /> Subscribed successfully!
             </div>
        ) : (
            <form className="flex flex-col gap-3" onSubmit={handleSubscribe}>
              <input 
                type="email" 
                placeholder="Your Email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 text-gray-900 outline-none focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/10 transition-all" 
              />
              <button disabled={status === 'submitting'} className="bg-brand-brown text-white px-4 py-3 rounded-lg font-bold hover:bg-amber-900 transition-colors shadow-lg shadow-brand-brown/20 hover:-translate-y-0.5 disabled:opacity-70">
                 {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
              </button>
              {status === 'error' && <p className="text-xs text-red-500">Something went wrong. Try again.</p>}
            </form>
        )}
      </div>
    </div>
    </RevealOnScroll>
    <div className="border-t border-gray-100 pt-8 text-center text-gray-400 text-sm">
      © {new Date().getFullYear()} {settings.siteName}. All rights reserved. | 
      <Link to="/admin" className="text-gray-300 hover:text-brand-purple relative inline-flex items-center gap-1 ml-1">
        Admin Login
        {totalNewNotifications > 0 && (
          <span className="absolute -top-1 -right-4 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-[10px] items-center justify-center">
              {totalNewNotifications > 9 ? '9+' : totalNewNotifications}
            </span>
          </span>
        )}
      </Link>
    </div>
  </footer>
  );
};

const FloatingWhatsApp = () => {
  const { settings } = useData();
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;
  
  return (
    <a 
      href={`https://wa.me/${settings.whatsapp}`} 
      target="_blank" 
      rel="noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center border-2 border-white animate-bounce-slow"
    >
      <Phone className="w-6 h-6 fill-current" />
    </a>
  );
};

// --- Specific Page Components ---

const AITripPlanner = () => {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<AIItineraryResponse | null>(null);
  const [email, setEmail] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  
  const { addSubscriber, checkAiUsage, saveGeneratedPlan, settings } = useData();
  
  const [formData, setFormData] = useState<TripPlanRequest>({
    destination: '',
    days: 5,
    budget: 'Moderate',
    travelers: 2,
    interests: ''
  });

  const handleVerifyEmail = async (e: React.FormEvent) => {
      e.preventDefault();
      setAccessError(null);
      setLoading(true);
      
      if (!email.includes('@')) {
          setAccessError("Please enter a valid email address.");
          setLoading(false);
          return;
      }

      // Add to subscribers list and check for success
      const subscribeSuccess = await addSubscriber(email);
      if (!subscribeSuccess) {
          setAccessError("Could not verify your email. This might be a temporary issue or a configuration problem. Please try again or contact support.");
          setLoading(false);
          return;
      }


      // Check limit
      const allowed = await checkAiUsage(email);
      setLoading(false);

      if (allowed) {
          setIsVerified(true);
      } else {
          setAccessError("Usage limit reached. You can only generate 2 plans. Please contact us to book or plan a custom trip.");
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPlan(null);
    try {
      const result = await generateTripPlan(formData, settings.aiProvider);
      setPlan(result);
      
      // Save the plan to history
      await saveGeneratedPlan(email, formData, result);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailPlan = () => {
      // Since we don't have a backend mailer, we simulate the action
      alert(`Plan sent to ${email}! (Simulation: In a real app, this would trigger a backend email service)`);
  };

  return (
    <section className="py-20 bg-gradient-to-b from-brand-light to-white relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* Form Side */}
          <RevealOnScroll className="w-full lg:w-1/3 z-10">
            <div className="bg-white p-8 rounded-2xl shadow-xl border-t-4 border-brand-purple">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="text-brand-purple animate-pulse" />
                <h2 className="text-2xl font-bold text-brand-dark">AI Trip Planner</h2>
              </div>
              
              {!isVerified ? (
                  <div className="space-y-6 animate-fade-in">
                      <p className="text-gray-600 text-sm">
                          To use our AI planner, please enter your email address. You can generate up to 2 free personalized itineraries.
                      </p>
                      <form onSubmit={handleVerifyEmail} className="space-y-4">
                          <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                             <input 
                                type="email" required
                                placeholder="your@email.com"
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-purple outline-none transition-all"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                             />
                          </div>
                          {accessError && (
                              <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                                  {accessError}
                              </div>
                          )}
                          <Button type="submit" primary className="w-full justify-center mt-4 bg-brand-purple" disabled={loading}>
                              {loading ? <Loader2 className="animate-spin" /> : 'Start Planning'}
                          </Button>
                      </form>
                  </div>
              ) : (
                  <>
                    <p className="text-gray-600 mb-6 text-sm">Tell our AI about your dream trip and get a custom itinerary instantly.</p>
                    
                    <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in">
                        <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                        <input 
                            type="text" 
                            required
                            placeholder="e.g., Maasai Mara, Dubai"
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-purple outline-none transition-all"
                            value={formData.destination}
                            onChange={e => setFormData({...formData, destination: e.target.value})}
                        />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Days</label>
                            <input 
                            type="number" 
                            min="1" max="30"
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-purple outline-none transition-all"
                            value={formData.days}
                            onChange={e => setFormData({...formData, days: parseInt(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Travelers</label>
                            <input 
                            type="number" 
                            min="1"
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-purple outline-none transition-all"
                            value={formData.travelers}
                            onChange={e => setFormData({...formData, travelers: parseInt(e.target.value)})}
                            />
                        </div>
                        </div>

                        <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Budget</label>
                        <select 
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-purple outline-none transition-all"
                            value={formData.budget}
                            onChange={e => setFormData({...formData, budget: e.target.value as any})}
                        >
                            <option value="Budget">Budget Friendly</option>
                            <option value="Moderate">Moderate</option>
                            <option value="Luxury">Luxury</option>
                        </select>
                        </div>

                        <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Interests (Optional)</label>
                        <input 
                            type="text" 
                            placeholder="Wildlife, Beach, Culture..."
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-purple outline-none transition-all"
                            value={formData.interests}
                            onChange={e => setFormData({...formData, interests: e.target.value})}
                        />
                        </div>

                        <Button type="submit" primary className="w-full justify-center mt-4 bg-brand-purple" disabled={loading}>
                        {loading ? <><Loader2 className="animate-spin" /> Generating...</> : 'Generate Itinerary'}
                        </Button>
                    </form>
                  </>
              )}
            </div>
          </RevealOnScroll>

          {/* Results Side */}
          <RevealOnScroll delay={200} className="w-full lg:w-2/3 min-h-[400px] flex flex-col justify-center">
             {!plan && !loading && (
               <div className="text-center opacity-50">
                  <MapIcon className="w-24 h-24 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-medium text-gray-500">Your adventure begins here</h3>
                  <p>
                      {isVerified ? 'Fill out the form to see the magic.' : 'Enter your email to unlock the planner.'}
                  </p>
               </div>
             )}

             {loading && (
               <div className="text-center space-y-4">
                 <Loader2 className="w-16 h-16 animate-spin text-brand-purple mx-auto" />
                 <p className="text-lg font-medium animate-pulse text-brand-brown">Crafting your perfect journey...</p>
               </div>
             )}

             {plan && (
               <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 animate-fade-in">
                  <div className="flex flex-col md:flex-row justify-between items-start mb-6 border-b pb-4 gap-4">
                    <div>
                      <h3 className="text-3xl font-serif font-bold text-brand-purple">{plan.tripTitle}</h3>
                      <p className="text-gray-600 mt-2">{plan.summary}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <div className="bg-brand-light px-4 py-2 rounded-lg text-right">
                            <p className="text-xs text-gray-500 uppercase font-bold">Est. Cost</p>
                            <p className="text-xl font-bold text-brand-brown">{plan.estimatedCost}</p>
                        </div>
                        <button onClick={handleEmailPlan} className="text-xs flex items-center gap-1 text-brand-purple hover:underline font-bold">
                            <Mail size={12} /> Email me this plan
                        </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {plan.itinerary.map((day) => (
                      <div key={day.day} className="flex gap-4">
                        <div className="flex-shrink-0 w-12 h-12 bg-brand-purple text-white rounded-full flex items-center justify-center font-bold shadow-md">
                          Day {day.day}
                        </div>
                        <div className="flex-grow bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-bold text-lg text-brand-dark mb-2">{day.title}</h4>
                          <ul className="list-disc list-inside space-y-1 text-gray-600">
                            {day.activities.map((act, idx) => (
                              <li key={idx}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-8 flex justify-end gap-4">
                    <Link 
                        to="/contact" 
                        state={{ 
                            plan: plan, 
                            request: formData,
                            customerEmail: email 
                        }}
                    >
                      <Button primary>Book This Trip</Button>
                    </Link>
                  </div>
               </div>
             )}
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
};

const Hero = () => {
  const { settings } = useData();
  const hero = settings.hero || {
    videoUrl: 'https://cdn.pixabay.com/video/2022/03/10/110362-687206285_large.mp4',
    fallbackImage: 'https://images.unsplash.com/photo-1489392191049-fc10c97e64b6?q=80&w=2067&auto=format&fit=crop',
    title: 'Discover. Explore.',
    subtitle: ''
  };

  return (
    <div className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Video */}
      <div className="absolute inset-0 w-full h-full">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="w-full h-full object-cover"
        >
          <source src={hero.videoUrl} type="video/mp4" />
          <img src={hero.fallbackImage} alt="Landscape" className="w-full h-full object-cover" />
        </video>
      </div>
      
      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-black/40"></div>
      
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h1 className="text-6xl md:text-8xl font-bold text-white font-serif mb-4 leading-tight drop-shadow-lg animate-fade-in-up">
          {hero.title}
        </h1>
         {/* Optional Subtitle if needed, but request focused on "Discover. Explore." */}
         {hero.subtitle && <p className="text-xl md:text-2xl text-gray-200 font-light drop-shadow-md animate-fade-in delay-300">{hero.subtitle}</p>}
        
         <div className="mt-8 animate-fade-in delay-500">
            <Link to="/tours">
               <button className="bg-brand-purple text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-purple-900 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
                  Start Exploring
               </button>
            </Link>
         </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white animate-bounce cursor-pointer" onClick={() => window.scrollTo({top: window.innerHeight, behavior: 'smooth'})}>
         <ChevronDown size={40} />
      </div>
    </div>
  );
};

const QuickServices = () => {
  const { services } = useData();
  
  // Map standard icons if services have proper IDs or fallback
  const safeServices = Array.isArray(services) ? services.slice(0, 8) : [];

  return (
    <div className="bg-white/90 backdrop-blur-sm shadow-sm sticky top-[72px] xl:top-[76px] z-40 border-b border-gray-100 hidden md:block transition-all duration-300">
      <div className="container mx-auto px-4">
        <RevealOnScroll className="flex justify-center gap-6 lg:gap-10 py-3">
          {safeServices.map((s) => (
            <Link key={s.id} to={`/services/${s.id}`} className="flex flex-col items-center justify-center group min-w-[70px] py-1">
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-gray-50 group-hover:bg-brand-purple group-hover:shadow-lg transition-all duration-300 ease-out transform group-hover:-translate-y-1">
                   <ServiceIcon type={s.iconName || 'Tours'} className="w-6 h-6 text-brand-purple group-hover:text-white transition-colors duration-300" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400 mt-2 group-hover:text-brand-purple transition-colors duration-300">{s.title}</span>
            </Link>
          ))}
        </RevealOnScroll>
      </div>
    </div>
  );
};

const FeaturedPackages = () => {
  const { packages } = useData();
  // Safety check
  const safePackages = Array.isArray(packages) ? packages.filter(p => p) : [];

  return (
  <section className="py-20 bg-white">
    <div className="container mx-auto px-4">
      <RevealOnScroll>
        <SectionHeading title="Featured Packages" subtitle="Handpicked adventures for every type of traveler" />
      </RevealOnScroll>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {safePackages.slice(0, 3).map((pkg, index) => {
          if (!pkg) return null;
          return (
            <RevealOnScroll key={pkg.id} delay={index * 150}>
              <PackageCard pkg={pkg} />
            </RevealOnScroll>
          );
        })}
      </div>
      
      <div className="text-center mt-12">
        <Link to="/tours">
          <button className="px-8 py-3 rounded-full font-semibold transition-all duration-300 border-2 border-brand-purple text-brand-purple bg-transparent hover:bg-brand-purple hover:text-white shadow-sm hover:shadow-md hover:-translate-y-0.5">
            View All Packages
          </button>
        </Link>
      </div>
    </div>
  </section>
  );
};

const PopularDestinations = () => {
  const { destinations } = useData();
  // Safety check to prevent crash
  const safeDestinations = Array.isArray(destinations) ? destinations.filter(d => d) : [];

  return (
  <section className="py-20 bg-gray-50">
    <div className="container mx-auto px-4">
      <RevealOnScroll>
        <SectionHeading title="Popular Destinations" subtitle="Explore the top rated locations in our catalog" />
      </RevealOnScroll>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {safeDestinations.slice(0, 3).map((dest, index) => {
          if (!dest) return null;
          return (
          <RevealOnScroll key={dest.id || Math.random()} delay={index * 150}>
            <Link to={`/destinations/${dest.id}`} className="group block relative overflow-hidden rounded-xl h-72 shadow-lg hover:-translate-y-1 transition-transform duration-300">
              <img src={dest.image} alt={dest.name} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" onError={(e: any) => e.target.src = 'https://placehold.co/400x300?text=Image'} />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-purple/80 via-transparent to-transparent"></div>
              <div className="absolute bottom-0 left-0 w-full p-6 text-white">
                <h3 className="text-2xl font-bold mb-1 group-hover:text-brand-brown transition-colors font-serif">{dest.name}</h3>
                <p className="text-gray-200 text-sm mb-2 line-clamp-2">{dest.description}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold bg-white/20 px-2 py-1 rounded backdrop-blur-sm border border-white/30">
                  {dest.packageCount} Packages <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          </RevealOnScroll>
        )})}
      </div>
      
      <div className="text-center mt-8">
        <Link to="/destinations" className="text-brand-purple font-semibold hover:text-brand-brown flex items-center justify-center gap-2 hover:gap-3 transition-all">
          Explore All Destinations <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  </section>
  );
};

// --- Pages ---

const HomePage = () => {
  // Helper to get initials for avatar
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').substring(0, 2);
  const { testimonials } = useData();
  const safeTestimonials = Array.isArray(testimonials) ? testimonials : [];

  return (
    <>
      <Hero />
      <QuickServices />
      <PopularDestinations />
      <div className="bg-brand-light py-12 border-b border-gray-200">
         <div className="container mx-auto px-4">
            <RevealOnScroll className="flex flex-wrap justify-center gap-6 md:gap-12 text-gray-600">
              <div className="flex items-center gap-2"><CheckCircle className="text-brand-brown" /> 24/7 Customer Support</div>
              <div className="flex items-center gap-2"><CheckCircle className="text-brand-brown" /> Verified Partners</div>
              <div className="flex items-center gap-2"><CheckCircle className="text-brand-brown" /> Secure Bookings</div>
            </RevealOnScroll>
         </div>
      </div>
      <FeaturedPackages />
      <AITripPlanner />
      
      {/* Testimonials Reimagined */}
      <section className="py-24 bg-brand-light/30 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-brand-purple/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-brand-brown/5 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <RevealOnScroll>
            <SectionHeading title="Client Testimonials" subtitle="Real stories from our happy travelers" />
          </RevealOnScroll>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {safeTestimonials.map((t, index) => (
              <RevealOnScroll key={t.id} delay={index * 100}>
                <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative border border-gray-100 flex flex-col h-full">
                  <Quote className="absolute top-6 right-6 text-brand-light w-12 h-12 transform rotate-180 opacity-50" fill="currentColor" />
                  
                  <div className="mb-6 flex items-center gap-1 text-brand-gold">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} fill={i < t.rating ? "currentColor" : "none"} className={i < t.rating ? "text-brand-gold" : "text-gray-300"} />
                    ))}
                  </div>
                  
                  <p className="text-gray-600 italic mb-8 flex-grow leading-relaxed relative z-10 font-medium">
                    "{t.content}"
                  </p>
                  
                  <div className="flex items-center gap-4 mt-auto pt-6 border-t border-gray-50">
                    <div className="w-12 h-12 rounded-full bg-brand-purple text-white flex items-center justify-center font-bold text-sm shadow">
                      {getInitials(t.name)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{t.name}</p>
                      <p className="text-xs text-brand-brown font-bold uppercase tracking-wider">{t.role}</p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
          
          <RevealOnScroll delay={300}>
            <div className="text-center mt-12">
              <p className="text-gray-500 text-sm">Rated <span className="font-bold text-brand-dark">4.9/5</span> based on 500+ reviews on Google & TripAdvisor</p>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
};

const FaqPage = () => {
  const { faqs } = useData();
  const safeFaqs = Array.isArray(faqs) ? faqs : [];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 max-w-4xl">
        <RevealOnScroll>
          <SectionHeading title="Frequently Asked Questions" subtitle="Find answers to common questions about our services, booking process, and travel policies." />
        </RevealOnScroll>
        <div className="space-y-4">
          {safeFaqs.map((faq, index) => (
            <RevealOnScroll key={faq.id} delay={index * 50}>
              <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
                <button
                  className={`w-full flex justify-between items-center p-5 text-left transition-colors duration-300 ${openFaq === index ? 'bg-brand-purple text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`}
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <span className="font-bold text-lg">{faq.question}</span>
                  <ChevronDown size={20} className={`transition-transform duration-300 ${openFaq === index ? 'rotate-180' : ''}`} />
                </button>
                <div 
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${openFaq === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                >
                  <div className="p-6 text-gray-600 leading-relaxed border-t border-gray-100 bg-gray-50/50">
                    {faq.answer}
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          ))}
          {safeFaqs.length === 0 && (
            <p className="text-center text-gray-500 py-10">No FAQs have been added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};


const AboutPage = () => {
  const { settings, faqs } = useData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const safeFaqs = Array.isArray(faqs) ? faqs.slice(0, 4) : [];
  const about = settings.about;

  return (
    <div className="pt-12 pb-20">
      <div className="container mx-auto px-4">
        <RevealOnScroll>
          <SectionHeading title="About Us" subtitle={about.subtitle} />
        </RevealOnScroll>
        <div className="flex flex-col md:flex-row gap-12 items-center mb-20">
          <RevealOnScroll className="w-full md:w-1/2">
            <img src={about.imageUrl} alt="Our Team" className="rounded-xl shadow-xl border-4 border-brand-light hover:scale-[1.02] transition-transform duration-500" />
          </RevealOnScroll>
          <RevealOnScroll delay={200} className="w-full md:w-1/2">
            <h3 className="text-3xl font-bold mb-4 text-brand-purple font-handwriting">{about.title}</h3>
            <p className="text-gray-600 mb-4 leading-relaxed">
              {about.paragraph1}
            </p>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {about.paragraph2}
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-brand-light p-4 rounded-lg text-center border-l-4 border-brand-brown">
                <h4 className="text-3xl font-bold text-brand-brown">{about.stat1_value}</h4>
                <p className="text-sm text-gray-600">{about.stat1_label}</p>
              </div>
              <div className="bg-brand-light p-4 rounded-lg text-center border-l-4 border-brand-purple">
                <h4 className="text-3xl font-bold text-brand-purple">{about.stat2_value}</h4>
                <p className="text-sm text-gray-600">{about.stat2_label}</p>
              </div>
            </div>
          </RevealOnScroll>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mt-24">
          <RevealOnScroll>
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold text-brand-dark font-serif mb-3">Frequently Asked Questions</h3>
              <p className="text-gray-500">A few of our most common questions.</p>
            </div>
          </RevealOnScroll>
          
          <div className="space-y-4">
            {safeFaqs.map((faq, index) => (
              <RevealOnScroll key={faq.id} delay={index * 100}>
                <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
                  <button
                    className={`w-full flex justify-between items-center p-5 text-left transition-colors duration-300 ${openFaq === index ? 'bg-brand-purple text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`}
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  >
                    <span className="font-bold text-lg">{faq.question}</span>
                    <ChevronDown size={20} className={`transition-transform duration-300 ${openFaq === index ? 'rotate-180' : ''}`} />
                  </button>
                  <div 
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${openFaq === index ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}
                  >
                    <div className="p-6 text-gray-600 leading-relaxed border-t border-gray-100 bg-gray-50">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          <RevealOnScroll delay={300}>
            <div className="text-center mt-8">
              <Link to="/faq" className="font-semibold text-brand-purple hover:underline">
                See All FAQs &rarr;
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </div>
  );
};

const ServicesPage = () => {
  const { services } = useData();
  const safeServices = Array.isArray(services) ? services : [];
  
  return (
    <div className="py-12">
      <div className="container mx-auto px-4">
        <RevealOnScroll>
          <SectionHeading title="Our Services" subtitle="Comprehensive travel solutions under one roof" />
        </RevealOnScroll>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {safeServices.map((s, idx) => (
            <RevealOnScroll key={idx} delay={idx * 100}>
              <div className="bg-white rounded-xl shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-gray-100 group flex flex-col h-full">
                <div className="h-48 overflow-hidden">
                   <img src={s.image} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onError={(e: any) => e.target.src = 'https://placehold.co/400x300?text=Service'} />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex items-center gap-3 mb-3">
                     <div className="p-2 bg-brand-light rounded-lg text-brand-purple">
                        <ServiceIcon type={s.iconName || 'Tours'} />
                     </div>
                     <h3 className="text-xl font-bold text-brand-purple">{s.title}</h3>
                  </div>
                  <p className="text-gray-600 mb-6 line-clamp-3 flex-grow">{s.description}</p>
                  <Link to={`/services/${s.id}`} className="mt-auto text-brand-brown font-semibold text-sm hover:underline flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Learn More & Book <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </div>
  );
};

const ServiceDetailsPage = () => {
  const { id } = useParams();
  const { services, addBooking } = useData();
  const safeServices = Array.isArray(services) ? services : [];
  const service = safeServices.find(s => s.id === id);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  if (!service) return <div className="p-20 text-center">Service not found. <Link to="/services" className="text-brand-purple underline">View all services</Link></div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus('submitting');
    
    const success = await addBooking({
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      serviceType: 'Service', // Correctly categorize the booking type
      itemName: service.title, // Use the service title as the specific item name
      travelDate: date,
      status: 'New',
      notes: notes
    });

    if (success) {
      setSubmitStatus('success');
    } else {
      setSubmitStatus('idle'); // Reset form on failure
      alert('Sorry, there was an error submitting your request. Please try again or contact us directly.');
    }
  };

  // Robust markdown-like parser that correctly handles lists
  const renderDescription = (text?: string) => {
    if (!text) return <p>No details available.</p>;

    const elements: React.ReactNode[] = [];
    let listItems: string[] = [];

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`ul-${elements.length}`} className="list-disc pl-5 my-4 space-y-1">
            {listItems.map((item, idx) => (
              <li key={idx} className="text-gray-600 leading-relaxed">{item}</li>
            ))}
          </ul>
        );
        listItems = [];
      }
    };

    text.split('\n').forEach((line, i) => {
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith('**')) {
        flushList();
        elements.push(<h4 key={i} className="font-bold text-lg mt-4 mb-2 text-gray-800">{trimmedLine.replace(/\*\*/g, '')}</h4>);
      } else if (trimmedLine.startsWith('- ')) {
        listItems.push(trimmedLine.substring(2).trim());
      } else {
        flushList();
        if (trimmedLine) {
            elements.push(<p key={i} className="mb-3 text-gray-600 leading-relaxed">{trimmedLine}</p>);
        }
      }
    });

    flushList(); // Flush any remaining list items
    return elements;
  };

  return (
    <div className="min-h-screen bg-white pb-20">
       {/* Hero */}
       <div className="relative h-[50vh] w-full animate-fade-in">
          <img src={service.image} alt={service.title} className="w-full h-full object-cover" onError={(e: any) => e.target.src = 'https://placehold.co/1200x600?text=Service'} />
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
             <div className="text-center text-white px-4 max-w-4xl">
                <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-6 text-brand-gold border border-white/20 animate-bounce-slow">
                   <ServiceIcon type={service.iconName || 'Tours'} className="w-8 h-8" />
                </div>
                <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4">{service.title}</h1>
                <p className="text-xl text-gray-200">{service.description}</p>
             </div>
          </div>
       </div>

       <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row gap-12">
             {/* Content */}
             <div className="w-full lg:w-2/3">
                <RevealOnScroll>
                  <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
                     <h2 className="text-2xl font-bold text-brand-purple mb-6 border-b pb-4">Service Details</h2>
                     <div className="prose max-w-none text-gray-600">
                        {renderDescription(service.fullDescription)}
                     </div>
                  </div>
                </RevealOnScroll>
                
                {/* Why Choose Us Block */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                   <RevealOnScroll delay={100} className="bg-brand-light p-6 rounded-xl text-center">
                      <ShieldCheck className="w-10 h-10 mx-auto text-brand-brown mb-4" />
                      <h3 className="font-bold mb-2">Reliable & Safe</h3>
                      <p className="text-sm text-gray-600">Trusted by thousands of travelers.</p>
                   </RevealOnScroll>
                   <RevealOnScroll delay={200} className="bg-brand-light p-6 rounded-xl text-center">
                      <Clock className="w-10 h-10 mx-auto text-brand-brown mb-4" />
                      <h3 className="font-bold mb-2">Timely Service</h3>
                      <p className="text-sm text-gray-600">We respect your time and schedule.</p>
                   </RevealOnScroll>
                   <RevealOnScroll delay={300} className="bg-brand-light p-6 rounded-xl text-center">
                      <Users className="w-10 h-10 mx-auto text-brand-brown mb-4" />
                      <h3 className="font-bold mb-2">Expert Team</h3>
                      <p className="text-sm text-gray-600">Professionals dedicated to your needs.</p>
                   </RevealOnScroll>
                </div>
             </div>

             {/* Booking Form */}
             <div className="w-full lg:w-1/3">
                <div className="bg-white rounded-xl shadow-xl p-8 sticky top-24 border-t-4 border-brand-purple animate-fade-in">
                   <h3 className="text-xl font-bold mb-2">Enquire Now</h3>
                   <p className="text-sm text-gray-500 mb-6">Fill out the form below to get a quote or book this service.</p>

                   {submitStatus === 'success' ? (
                      <div className="text-center py-8">
                         <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                           <CheckCircle size={32} />
                         </div>
                         <h3 className="text-xl font-bold text-green-800 mb-2">Request Sent!</h3>
                         <p className="text-gray-600 text-sm mb-6">
                           We have received your enquiry for <span className="font-bold">{service.title}</span>. Our team will contact you shortly.
                         </p>
                         <button onClick={() => { setSubmitStatus('idle'); setName(''); setNotes(''); }} className="text-brand-purple font-bold text-sm hover:underline">
                           Send another enquiry
                         </button>
                      </div>
                   ) : (
                      <form onSubmit={handleSubmit} className="space-y-4">
                         <div>
                           <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Full Name</label>
                           <input 
                             type="text" required 
                             className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                             value={name} onChange={e => setName(e.target.value)}
                           />
                         </div>
                         <div>
                           <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Phone Number</label>
                           <input 
                             type="tel" required 
                             className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                             value={phone} onChange={e => setPhone(e.target.value)}
                           />
                         </div>
                         <div>
                           <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email Address</label>
                           <input 
                             type="email" required 
                             className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                             value={email} onChange={e => setEmail(e.target.value)}
                           />
                         </div>
                         <div>
                           <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Preferred Date (Optional)</label>
                           <input 
                             type="date" 
                             className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                             value={date} onChange={e => setDate(e.target.value)}
                           />
                         </div>
                         <div>
                           <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Additional Details / Requirements</label>
                           <textarea 
                             rows={4}
                             className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                             value={notes} onChange={e => setNotes(e.target.value)}
                             placeholder="Tell us more about what you need..."
                           ></textarea>
                         </div>
                         <Button primary type="submit" className="w-full justify-center" disabled={submitStatus === 'submitting'}>
                            {submitStatus === 'submitting' ? <><Loader2 className="animate-spin" /> Sending...</> : 'Send Enquiry'}
                         </Button>
                      </form>
                   )}
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};

const ToursPage = () => {
  const { packages } = useData();
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'Safari', 'Honeymoon', 'Family', 'International'];
  
  const safePackages = Array.isArray(packages) ? packages.filter(p => p) : [];

  const filteredPackages = filter === 'All' ? safePackages : safePackages.filter(p => p && p.type === filter);

  return (
    <div className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        <RevealOnScroll>
          <SectionHeading title="Tours & Packages" subtitle="Find your next adventure" />
        </RevealOnScroll>
        
        {/* Filter Bar */}
        <RevealOnScroll className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === cat 
                ? 'bg-brand-purple text-white' 
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPackages.map((pkg, index) => (
            <RevealOnScroll key={pkg.id} delay={index * 100}>
               <PackageCard pkg={pkg} />
            </RevealOnScroll>
          ))}
        </div>
        {filteredPackages.length === 0 && <p className="text-center text-gray-500 italic mt-10">No packages found in this category.</p>}
      </div>
    </div>
  );
};

const PackageDetailsPage = () => {
  const { id } = useParams();
  const { packages, addBooking, settings } = useData();

  const safePackages = Array.isArray(packages) ? packages : [];
  const pkg = safePackages.find(p => p && p.id === id);

  const [travelers, setTravelers] = useState(1);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  // Carousel State
  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus('submitting');
    
    await addBooking({
      customerName: name,
      customerEmail: 'Not Provided',
      customerPhone: phone,
      serviceType: 'Package',
      itemName: pkg?.title,
      travelDate: date,
      travelers: travelers,
      totalPrice: (pkg?.price || 0) * travelers,
      status: 'New'
    });
    
    setSubmitStatus('success');
  };

  if (!pkg) return <div className="p-20 text-center text-xl">Package not found. <Link to="/tours" className="text-brand-purple underline">Return to Tours</Link></div>;

  const totalPrice = (pkg.price || 0) * travelers;

  // Robust image extraction
  const rawImages = (pkg.images && Array.isArray(pkg.images) && pkg.images.length > 0)
    ? pkg.images
    : (pkg.image ? [pkg.image] : []);

  const images = rawImages.filter(url => url && url.trim() !== '');
  if (images.length === 0) images.push('https://placehold.co/800x600?text=No+Image');

  // Auto-slide effect
  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentImgIndex(prev => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [images.length]);

  const nextImage = () => setCurrentImgIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImgIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
       {/* Responsive Height Carousel Hero */}
       <div className="relative h-[60vh] md:h-screen w-full overflow-hidden bg-black group">
          {images.map((img, idx) => (
             <div
               key={idx}
               className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === currentImgIndex ? 'opacity-100' : 'opacity-0'}`}
             >
                <img src={img} alt={pkg.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/20"></div>
             </div>
          ))}

          {/* Navigation Controls */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 backdrop-blur-sm p-3 rounded-full transition-all opacity-0 group-hover:opacity-100"
              >
                <ChevronLeft size={32} />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 backdrop-blur-sm p-3 rounded-full transition-all opacity-0 group-hover:opacity-100"
              >
                <ChevronRight size={32} />
              </button>

              <div className="absolute bottom-24 md:bottom-32 left-0 w-full flex justify-center gap-2 z-20">
                 {images.map((_, idx) => (
                   <button
                     key={idx}
                     onClick={() => setCurrentImgIndex(idx)}
                     className={`w-2 h-2 rounded-full transition-all ${idx === currentImgIndex ? 'bg-white w-6' : 'bg-white/50'}`}
                   />
                 ))}
              </div>
            </>
          )}

          {/* Hero Content */}
          <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 pb-8 md:pb-12 text-white z-10">
             <div className="container mx-auto flex flex-col md:flex-row justify-between items-end gap-6">
                <div className="max-w-3xl animate-fade-in-up">
                   <div className="flex items-center gap-2 text-brand-gold mb-4">
                      {[...Array(Math.round(pkg.rating))].map((_, i) => <Star key={i} size={20} fill="currentColor" />)}
                      <span className="text-sm font-bold ml-2 bg-white/10 backdrop-blur-md px-2 py-0.5 rounded">
                        {pkg.rating} / 5
                      </span>
                      <span className="bg-brand-purple text-white px-3 py-0.5 rounded text-xs uppercase font-bold tracking-wider ml-2">{pkg.type}</span>
                   </div>
                   <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 leading-tight">{pkg.title}</h1>
                   <div className="flex flex-wrap gap-6 text-sm md:text-lg font-medium text-gray-200">
                     <span className="flex items-center gap-2"><MapPin size={20} className="text-brand-gold" /> {pkg.destination}</span>
                     <span className="flex items-center gap-2"><Clock size={20} className="text-brand-gold" /> {pkg.duration}</span>
                   </div>
                </div>
                <div className="hidden md:block text-right animate-fade-in delay-300">
                   <p className="text-sm text-gray-300 mb-1">Starting From</p>
                   <p className="text-5xl font-bold text-brand-gold font-serif">${(Number(pkg.price) || 0).toLocaleString()}</p>
                   <button
                      onClick={() => document.getElementById('booking-section')?.scrollIntoView({ behavior: 'smooth' })}
                      className="mt-4 bg-white text-brand-dark px-8 py-3 rounded-full font-bold hover:bg-brand-purple hover:text-white transition-colors shadow-lg hover:scale-105"
                   >
                      Book Now
                   </button>
                </div>
             </div>
          </div>
       </div>

       <div className="container mx-auto px-4 py-12">
          {/* Mobile Price Bar */}
          <div className="md:hidden bg-white rounded-xl p-6 shadow-lg border border-gray-100 -mt-8 relative z-20 mb-8 flex justify-between items-center">
             <div>
                <p className="text-xs text-gray-500 uppercase font-bold">Price Per Person</p>
                <p className="text-2xl font-bold text-brand-brown">${(Number(pkg.price) || 0).toLocaleString()}</p>
             </div>
             <button
                onClick={() => document.getElementById('booking-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-brand-purple text-white px-6 py-2 rounded-full font-bold text-sm shadow-md"
             >
                Book Now
             </button>
          </div>

         <div className="flex flex-col lg:flex-row gap-12">
            {/* Main Content (Left) */}
            <div className="w-full lg:w-2/3">
               <RevealOnScroll>
                 <div className="bg-white rounded-xl shadow-sm p-8 mb-8 border border-gray-100">
                    <h2 className="text-3xl font-bold text-brand-purple mb-6 font-serif">Trip Overview</h2>
                    <p className="text-gray-600 leading-relaxed mb-8 whitespace-pre-wrap text-lg">{pkg.description}</p>

                    {/* Quick Highlights Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                      <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-100">
                        <ShieldCheck className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                        <p className="text-xs font-bold text-gray-600">Secure Booking</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-100">
                        <Users className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                        <p className="text-xs font-bold text-gray-600">Small Groups</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-100">
                        <UserCheck className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                        <p className="text-xs font-bold text-gray-600">Expert Guides</p>
                      </div>
                       <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-100">
                        <Calendar className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                        <p className="text-xs font-bold text-gray-600">Flexible Dates</p>
                      </div>
                    </div>

                    <h2 className="text-2xl font-bold text-brand-purple mb-6 font-serif">Daily Itinerary</h2>
                    <div className="space-y-6 border-l-2 border-brand-light ml-3 pl-6">
                       {pkg.detailedItinerary && pkg.detailedItinerary.map((day, idx) => (
                         <div key={day.day} className="relative">
                           <div className="absolute -left-[31px] top-0 w-6 h-6 rounded-full bg-brand-purple text-white flex items-center justify-center text-xs font-bold">
                             {day.day}
                           </div>
                           <h3 className="text-lg font-bold text-gray-800 mb-1">{day.title}</h3>
                           <p className="text-gray-600 text-sm">{day.description}</p>
                         </div>
                       ))}
                       {(!pkg.detailedItinerary || pkg.detailedItinerary.length === 0) && (
                          <p className="text-gray-500 italic">Detailed itinerary available upon request.</p>
                       )}
                    </div>
                 </div>
               </RevealOnScroll>

               <RevealOnScroll delay={200}>
                 <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
                   <h2 className="text-2xl font-bold text-brand-purple mb-6 font-serif">What's Included</h2>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="font-bold text-green-700 mb-3 flex items-center gap-2"><CheckCircle size={18} /> Inclusions</h4>
                        <ul className="space-y-2">
                          {pkg.inclusions && pkg.inclusions.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <Check size={14} className="text-green-500 mt-1 shrink-0" /> {item}
                            </li>
                          ))}
                          {(!pkg.inclusions || pkg.inclusions.length === 0) && <li className="text-gray-400 text-sm italic">No specific inclusions listed.</li>}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-bold text-red-700 mb-3 flex items-center gap-2"><XCircle size={18} /> Exclusions</h4>
                        <ul className="space-y-2">
                          {pkg.exclusions && pkg.exclusions.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                              <X size={14} className="text-red-500 mt-1 shrink-0" /> {item}
                            </li>
                          ))}
                          {(!pkg.exclusions || pkg.exclusions.length === 0) && <li className="text-gray-400 text-sm italic">No specific exclusions listed.</li>}
                        </ul>
                      </div>
                   </div>
                 </div>
               </RevealOnScroll>
            </div>

            {/* Booking Sidebar (Right) */}
            <div className="w-full lg:w-1/3" id="booking-section">
               <div className="bg-white rounded-xl shadow-xl p-6 sticky top-24 border-t-4 border-brand-brown animate-fade-in">
                  <h3 className="font-bold text-lg mb-4">Book This Adventure</h3>
                  
                  {submitStatus === 'success' ? (
                    <div className="text-center p-8 bg-green-50 rounded-xl border border-green-200 animate-fade-in">
                      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-green-800 mb-2">Request Received!</h3>
                      <p className="text-green-700 text-sm mb-6">
                        Thank you, <span className="font-bold">{name}</span>. We have received your booking request for <span className="font-bold">{pkg.title}</span>.
                        Our team will contact you shortly at <span className="font-bold">{phone}</span> to finalize.
                      </p>
                      <button onClick={() => setSubmitStatus('idle')} className="text-brand-purple font-bold text-sm hover:underline">
                        Make another booking
                      </button>
                    </div>
                  ) : (
                    <form className="space-y-4" onSubmit={handleSubmit}>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Travel Date</label>
                        <input 
                          type="date" 
                          required 
                          disabled={submitStatus === 'submitting'}
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-purple disabled:opacity-50"
                          onChange={(e) => setDate(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Travelers</label>
                        <input 
                          type="number" 
                          min="1" 
                          value={travelers}
                          disabled={submitStatus === 'submitting'}
                          onChange={(e) => setTravelers(parseInt(e.target.value) || 1)}
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-purple disabled:opacity-50" 
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Full Name</label>
                        <input 
                          type="text" 
                          required 
                          disabled={submitStatus === 'submitting'}
                          placeholder="Your Name" 
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-purple disabled:opacity-50"
                          onChange={(e) => setName(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Contact Phone</label>
                        <input 
                          type="tel" 
                          required 
                          disabled={submitStatus === 'submitting'}
                          placeholder="+254..." 
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-purple disabled:opacity-50"
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>

                      <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                        <span className="font-bold text-gray-600">Total Price</span>
                        <span className="font-bold text-2xl text-brand-brown">${totalPrice.toLocaleString()}</span>
                      </div>

                      <Button primary type="submit" className="w-full justify-center mt-4" disabled={submitStatus === 'submitting'}>
                        {submitStatus === 'submitting' ? (
                          <>
                            <Loader2 className="animate-spin mr-2" size={20} /> Processing...
                          </>
                        ) : 'Request Booking'}
                      </Button>
                      <p className="text-xs text-center text-gray-400 mt-2">No payment required now.</p>
                    </form>
                  )}

                  <div className="mt-6 bg-brand-light p-6 rounded-xl text-center border border-brand-purple/10">
                     <p className="text-sm font-bold text-gray-600 mb-2">Need Help?</p>
                     <a href={`tel:${settings.phone[0]}`} className="text-brand-purple font-bold text-lg block hover:underline">{settings.phone[0]}</a>
                     <a href={`mailto:${settings.email}`} className="text-gray-500 text-sm hover:underline">{settings.email}</a>
                  </div>
               </div>
            </div>

         </div>
       </div>
    </div>
  );
};

const DestinationDetailsPage = () => {
  const { id } = useParams();
  const { destinations, packages } = useData();
  
  // Safety checks
  const safeDestinations = Array.isArray(destinations) ? destinations : [];
  const safePackages = Array.isArray(packages) ? packages : [];

  const destination = safeDestinations.find(d => d && d.id === id);
  const [activeTab, setActiveTab] = useState<'packages' | 'guide'>('packages');
  
  // No more useState/useEffect for insights - use the persisted data
  const insights = destination?.insight;

  if (!destination) return <div className="p-20 text-center">Destination not found</div>;

  // Filter packages that match the destination name
  const relatedPackages = safePackages.filter(pkg => 
    pkg && (pkg.destination === destination.name || 
    pkg.title.toLowerCase().includes(destination.name.toLowerCase()))
  );

  // Enhanced Content Renderer
  const renderContent = (content: string) => {
    const sections = content.split('##').filter(s => s.trim());
    return sections.map((section, idx) => {
      const lines = section.split('\n');
      const title = lines[0].trim();
      const body = lines.slice(1).join('\n').trim();

      // Determine Icon
      let Icon = Info;
      let colorClass = "text-brand-purple";
      if (title.toLowerCase().includes('time')) { Icon = Calendar; colorClass = "text-orange-500"; }
      else if (title.toLowerCase().includes('attraction')) { Icon = Camera; colorClass = "text-blue-500"; }
      else if (title.toLowerCase().includes('culture') || title.toLowerCase().includes('tip')) { Icon = BookOpen; colorClass = "text-green-600"; }
      else if (title.toLowerCase().includes('weather')) { Icon = Sun; colorClass = "text-yellow-500"; }
      else { Icon = Landmark; }

      // Format Body (Detect lists and bold)
      const formatBody = (text: string) => {
        const textLines = text.split('\n');
        return textLines.map((line, i) => {
          // Check for list items
          if (line.trim().startsWith('*') || line.trim().startsWith('-')) {
             const cleanLine = line.trim().substring(1).trim();
             // Simple bold parser for **text**
             const parts = cleanLine.split(/(\*\*.*?\*\*)/g);
             return (
               <li key={i} className="flex items-start gap-2 mb-2 text-gray-700 text-sm leading-relaxed">
                  <span className={`mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-purple shrink-0`}></span>
                  <span>
                    {parts.map((part, j) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={j} className="text-gray-900 font-semibold">{part.slice(2, -2)}</strong>;
                        }
                        return part;
                    })}
                  </span>
               </li>
             );
          }
          
          // Regular Paragraph
           if (line.trim() === "") return null;
           const parts = line.split(/(\*\*.*?\*\*)/g);
           return (
             <p key={i} className="mb-3 text-gray-600 text-sm leading-relaxed">
               {parts.map((part, j) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={j} className="text-gray-900 font-semibold">{part.slice(2, -2)}</strong>;
                    }
                    return part;
                })}
             </p>
           );
        });
      };

      return (
        <div key={idx} className="mb-8 bg-gray-50 p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4 border-b border-gray-200 pb-3">
            <div className={`p-2 bg-white rounded-lg shadow-sm ${colorClass}`}>
               <Icon size={24} />
            </div>
            <h4 className="text-lg font-bold text-gray-800 uppercase tracking-wide">{title.trim()}</h4>
          </div>
          <div className="pl-1">
             {title.toLowerCase().includes('attraction') || title.toLowerCase().includes('tip') 
                ? <ul className="space-y-1">{formatBody(body)}</ul> 
                : <div>{formatBody(body)}</div>
             }
          </div>
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header Image */}
      <div className="relative h-[50vh] animate-fade-in">
        <img src={destination.image} alt={destination.name} className="w-full h-full object-cover" onError={(e: any) => e.target.src = 'https://placehold.co/1200x600?text=Destination'} />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-5xl md:text-6xl font-serif font-bold mb-4">{destination.name}</h1>
            <p className="text-xl max-w-2xl mx-auto">{destination.description}</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-[88px] xl:top-[80px] z-30 shadow-sm">
        <div className="container mx-auto px-4 flex justify-center">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('packages')}
              className={`py-4 font-bold text-lg border-b-4 transition-colors px-4 ${activeTab === 'packages' ? 'border-brand-purple text-brand-purple' : 'border-transparent text-gray-500 hover:text-brand-purple'}`}
            >
              Available Packages ({relatedPackages.length})
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`py-4 font-bold text-lg border-b-4 transition-colors flex items-center gap-2 px-4 ${activeTab === 'guide' ? 'border-brand-purple text-brand-purple' : 'border-transparent text-gray-500 hover:text-brand-purple'}`}
            >
              <Sparkles size={18} /> Travel Guide
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
          {/* Content Area */}
          {activeTab === 'packages' && (
             <div className="animate-fade-in">
               {relatedPackages.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {relatedPackages.map((pkg, index) => (
                      <RevealOnScroll key={pkg.id} delay={index * 100}>
                         <PackageCard pkg={pkg} />
                      </RevealOnScroll>
                    ))}
                  </div>
               ) : (
                  <div className="bg-gray-50 p-16 rounded-xl text-center border-2 border-dashed border-gray-200 max-w-2xl mx-auto">
                     <CalendarHeart className="w-16 h-16 text-gray-300 mx-auto mb-6" />
                     <h3 className="text-2xl font-bold text-gray-600 mb-2">No specific packages listed yet</h3>
                     <p className="text-gray-500 mb-8">But we can create a custom {destination.name} itinerary just for you.</p>
                     <Link to="/contact">
                        <Button primary>Plan a Custom Trip to {destination.name}</Button>
                     </Link>
                  </div>
               )}
             </div>
          )}

          {activeTab === 'guide' && (
             <div className="animate-fade-in max-w-4xl mx-auto">
                <div className="bg-brand-light p-6 rounded-xl mb-8 flex items-center gap-4 border-l-4 border-brand-brown">
                    <div className="bg-white p-3 rounded-full shadow-sm">
                        <Landmark className="text-brand-brown w-8 h-8" />
                    </div>
                    <div>
                        <h4 className="font-bold text-brand-dark text-lg">Quick Fact</h4>
                        <p className="text-gray-700 italic">"{destination.description}"</p>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 relative">
                   <div>
                      {insights ? (
                        <>
                          <div className="space-y-2">
                             {renderContent(insights.content)}
                          </div>
                          
                          {/* Sources */}
                          <div className="mt-10 pt-6 border-t border-gray-100 bg-gray-50 p-4 rounded-lg">
                             <h5 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-1">
                               <ExternalLink size={12} /> Verified Information Sources
                             </h5>
                             {insights.sources && insights.sources.length > 0 ? (
                               <div className="flex flex-wrap gap-3">
                                 {insights.sources.slice(0,3).map((source, i) => (
                                   <a 
                                     key={i}
                                     href={source.url} 
                                     target="_blank" 
                                     rel="noopener noreferrer"
                                     className="text-xs bg-white border border-gray-200 px-3 py-1 rounded-full text-brand-purple hover:bg-brand-purple hover:text-white transition-colors truncate max-w-[200px]"
                                   >
                                     {source.title || "Source link"}
                                   </a>
                                 ))}
                               </div>
                             ) : (
                               <p className="text-xs text-gray-400 italic">AI generated insights.</p>
                             )}
                          </div>
                        </>
                      ) : (
                         <div className="text-center py-12">
                             <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                             <p className="text-gray-500 font-medium">Travel guide has not been generated for this destination yet.</p>
                             <p className="text-sm text-gray-400">Check back soon or contact us for details.</p>
                         </div>
                      )}
                    </div>
                </div>
             </div>
          )}
      </div>
    </div>
  );
};

const DestinationsPage = () => {
  const { destinations } = useData();
  // Safety checks
  const safeDestinations = Array.isArray(destinations) ? destinations.filter(d => d) : [];

  return (
    <div className="py-12">
      <div className="container mx-auto px-4">
        <RevealOnScroll>
          <SectionHeading title="Top Destinations" subtitle="Discover our most popular travel locations" />
        </RevealOnScroll>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {safeDestinations.map((dest, idx) => {
            if (!dest) return null;
            return (
            <RevealOnScroll key={dest.id || Math.random()} delay={idx * 100}>
              <div className="group rounded-2xl overflow-hidden shadow-lg bg-white flex flex-col h-full hover:-translate-y-1 transition-transform duration-300">
                <div className="relative h-64">
                  <img src={dest.image} alt={dest.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" onError={(e: any) => e.target.src = 'https://placehold.co/400x300?text=Destination'} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 p-6 text-white w-full">
                    <h3 className="text-2xl font-serif font-bold">{dest.name}</h3>
                    <p className="text-white/80 text-sm">{dest.packageCount} Packages Available</p>
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <p className="text-gray-600 mb-6 line-clamp-3 flex-grow">{dest.description}</p>
                  <Link to={`/destinations/${dest.id}`} className="block w-full mt-auto">
                    <button className="w-full py-3 rounded-full font-semibold transition-all duration-300 flex items-center justify-center gap-2 bg-brand-purple text-white hover:bg-brand-brown shadow-md hover:shadow-lg">
                      View Guide & Details
                    </button>
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          )})}
          {safeDestinations.length === 0 && <p className="text-center text-gray-500 italic">No destinations found.</p>}
        </div>
      </div>
    </div>
  );
};

const ContactPage = () => {
  const { settings, addBooking } = useData();
  const location = useLocation();
  
  // Extract AI Plan details if available
  const aiPlanState = location.state as { plan: AIItineraryResponse, request: TripPlanRequest, customerEmail: string } | undefined;

  // Form handling
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(aiPlanState?.customerEmail || '');
  const [message, setMessage] = useState(aiPlanState ? `I am interested in the AI generated plan for ${aiPlanState.plan.tripTitle}. Est. Budget: ${aiPlanState.plan.estimatedCost}` : '');
  const [service, setService] = useState(aiPlanState ? 'AI Plan' : 'Tours & Safaris');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus('submitting');
    
    await addBooking({
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      serviceType: service,
      status: 'New',
      notes: message + (aiPlanState ? `\n\n[AI Plan JSON attached in backend]` : '')
    });
    
    setSubmitStatus('success');
  };

  return (
  <div className="py-12 bg-gray-50 min-h-screen">
    <div className="container mx-auto px-4">
      <RevealOnScroll>
         <SectionHeading title="Contact Us" subtitle="We'd love to hear from you" />
      </RevealOnScroll>
      
      <div className="flex flex-col lg:flex-row gap-12 bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in">
        {/* Info Panel */}
        <div className="lg:w-2/5 bg-brand-purple text-white p-10 flex flex-col justify-between">
          <div>
            <h3 className="text-2xl font-serif font-bold mb-6">Get in touch</h3>
            <p className="text-gray-200 mb-8">
              Visit us at our offices or send us a message. We are available 24/7 for support.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-white/10 p-3 rounded-lg"><Phone className="text-brand-brown" /></div>
                <div>
                  <p className="text-xs text-gray-300 uppercase tracking-wide font-bold">Call Us</p>
                  {settings.phone.map((p, i) => (
                    <p key={i} className="font-medium">{p}</p>
                  ))}
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="bg-white/10 p-3 rounded-lg"><Mail className="text-brand-brown" /></div>
                <div>
                  <p className="text-xs text-gray-300 uppercase tracking-wide font-bold">Email</p>
                  <p className="font-medium">{settings.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-white/10 p-3 rounded-lg"><MapPin className="text-brand-brown" /></div>
                <div>
                  <p className="text-xs text-gray-300 uppercase tracking-wide font-bold">Visit Us</p>
                  <p className="font-medium">{settings.address}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12">
             <iframe 
               src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.819917806137!2d36.8198!3d-1.2841!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMcKwMTcnMDMuMCJTIDM2wrA0OScxMS4zIkU!5e0!3m2!1sen!2ske!4v1635762345678!5m2!1sen!2ske" 
               width="100%" 
               height="200" 
               style={{border:0, borderRadius: '0.5rem', opacity: 0.8}} 
               allowFullScreen={true} 
               loading="lazy"
               title="Office Location"
             ></iframe>
          </div>
        </div>

        {/* Form Panel */}
        <div className="lg:w-3/5 p-10">
          {submitStatus === 'success' ? (
            <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 shadow-lg">
                  <CheckCircle size={40} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Message Sent!</h3>
                <p className="text-gray-600 mb-8 max-w-md">Thanks for reaching out, <span className="font-bold text-brand-purple">{name}</span>. We have received your message and will get back to you shortly.</p>
                <Button onClick={() => { setSubmitStatus('idle'); setName(''); setMessage(''); setEmail(''); setPhone(''); }}>Send Another Message</Button>
            </div>
          ) : (
            <>
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Send us a Message</h3>
              {aiPlanState && (
                   <div className="mb-6 bg-purple-50 p-4 rounded-lg border border-purple-100 flex gap-3 items-start">
                       <Sparkles className="text-brand-purple shrink-0 mt-1" size={18} />
                       <div>
                           <p className="text-sm font-bold text-brand-purple">AI Itinerary Inquiry</p>
                           <p className="text-xs text-gray-600">We've pre-filled some details based on your generated plan for <strong>{aiPlanState.plan.tripTitle}</strong>.</p>
                       </div>
                   </div>
              )}
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                    <input type="text" disabled={submitStatus === 'submitting'} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none disabled:opacity-50" placeholder="John Doe" required onChange={e => setName(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input type="tel" disabled={submitStatus === 'submitting'} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none disabled:opacity-50" placeholder="+254..." required onChange={e => setPhone(e.target.value)} />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input type="email" disabled={submitStatus === 'submitting'} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none disabled:opacity-50" placeholder="john@example.com" required value={email} onChange={e => setEmail(e.target.value)} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Service Interested In</label>
                  <select 
                    disabled={submitStatus === 'submitting'} 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none disabled:opacity-50" 
                    onChange={e => setService(e.target.value)}
                    value={service}
                  >
                    <option>Tours & Safaris</option>
                    <option>Car Hire</option>
                    <option>Flights</option>
                    <option>Events</option>
                    <option>AI Plan</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea rows={4} disabled={submitStatus === 'submitting'} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none disabled:opacity-50" placeholder="Tell us about your plans..." value={message} onChange={e => setMessage(e.target.value)}></textarea>
                </div>

                <Button primary type="submit" className="w-full justify-center" disabled={submitStatus === 'submitting'}>
                   {submitStatus === 'submitting' ? (
                      <>
                        <Loader2 className="animate-spin mr-2" size={20} /> Sending...
                      </>
                   ) : 'Send Message'}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  </div>
  );
};

// --- BLOG PAGES ---
const BlogPage = () => {
  const { posts } = useData();
  const safePosts = Array.isArray(posts) ? posts.filter(p => p.status === 'published') : [];

  return (
    <div className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <RevealOnScroll>
          <SectionHeading title="Travel Blog" subtitle="Tips, stories, and insights from our adventures" />
        </RevealOnScroll>
        {safePosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {safePosts.map((post, idx) => (
              <RevealOnScroll key={post.id} delay={idx * 100}>
                <Link to={`/blog/${post.slug}`} className="group bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col hover:-translate-y-1">
                  <div className="h-56 overflow-hidden rounded-t-xl">
                    <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-bold text-gray-800 group-hover:text-brand-purple transition-colors mb-2">{post.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                      <span className="flex items-center gap-1.5"><User size={12} /> {post.author_name}</span>
                      <span className="flex items-center gap-1.5"><Calendar size={12} /> {new Date(post.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-6 line-clamp-3 flex-grow">{post.excerpt}</p>
                    <div className="mt-auto pt-4 border-t border-gray-50">
                       <span className="text-brand-purple font-semibold text-sm group-hover:underline">Read More &rarr;</span>
                    </div>
                  </div>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">No blog posts have been published yet. Check back soon!</p>
        )}
      </div>
    </div>
  );
};

const PostDetailsPage = () => {
  const { slug } = useParams();
  const { posts } = useData();
  const safePosts = Array.isArray(posts) ? posts : [];
  const post = safePosts.find(p => p.slug === slug);

  if (!post) return <div className="p-20 text-center">Post not found.</div>;

  // More robust markdown-like renderer
  const renderContent = (content: string) => {
    const elements: React.ReactNode[] = [];
    let listItems: string[] = [];

    const flushList = () => {
        if (listItems.length > 0) {
            elements.push(
                <ul key={`ul-${elements.length}`} className="list-disc pl-6 space-y-2 my-4">
                    {listItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                    ))}
                </ul>
            );
            listItems = [];
        }
    };

    content.split('\n').forEach((line, i) => {
        const trimmedLine = line.trim();
        if (trimmedLine.startsWith('**')) {
            flushList();
            elements.push(<h3 key={i} className="text-xl font-bold mt-6 mb-3 text-gray-800">{trimmedLine.replace(/\*\*/g, '')}</h3>);
        } else if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
            listItems.push(trimmedLine.substring(2).trim());
        } else {
            flushList();
            if (trimmedLine) {
                elements.push(<p key={i} className="mb-4 text-gray-700 leading-relaxed">{trimmedLine}</p>);
            }
        }
    });

    flushList(); // Flush any remaining list items
    return elements;
  };

  return (
    <div className="bg-white py-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <article className="animate-fade-in">
          <header className="mb-12 text-center border-b pb-10">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-brand-purple mb-4">{post.title}</h1>
            <div className="flex justify-center items-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-2"><User size={14} /> By {post.author_name}</span>
              <span className="flex items-center gap-2"><Calendar size={14} /> Published on {new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            {post.tags && post.tags.length > 0 && (
              <div className="mt-6 flex justify-center flex-wrap gap-2">
                {post.tags.map(tag => (
                  <span key={tag} className="bg-brand-light text-brand-purple text-xs font-bold px-3 py-1 rounded-full">{tag}</span>
                ))}
              </div>
            )}
          </header>

          <div className="prose lg:prose-lg max-w-none mx-auto">
            <img src={post.featured_image} alt={post.title} className="w-full rounded-xl shadow-lg mb-12" />
            <div className="whitespace-pre-wrap">
              {renderContent(post.content)}
            </div>
          </div>
        </article>
        
        <div className="mt-16 pt-8 border-t text-center">
            <Link to="/blog" className="text-brand-purple font-semibold hover:underline flex items-center justify-center gap-2">
                <ChevronLeft size={16} /> Back to All Articles
            </Link>
        </div>
      </div>
    </div>
  );
};


const App = () => {
  return (
    <NotificationProvider>
      <DataProvider>
        <FaviconHandler />
        <SEOHandler />
        <Router>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col font-sans text-gray-800 bg-white">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:id" element={<ServiceDetailsPage />} />
                <Route path="/tours" element={<ToursPage />} />
                <Route path="/tours/:id" element={<PackageDetailsPage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/destinations/:id" element={<DestinationDetailsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<PostDetailsPage />} />
                <Route path="/admin/*" element={<AdminPage />} />
              </Routes>
            </main>
            <Footer />
            <FloatingWhatsApp />
            <NotificationToaster />
          </div>
        </Router>
      </DataProvider>
    </NotificationProvider>
  );
};

export default App;
