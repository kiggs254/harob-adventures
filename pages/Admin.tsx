

import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { 
  LayoutDashboard, Package, Map as MapIcon, Users, CalendarCheck, Settings, 
  LogOut, Plus, Edit, Trash2, Save, X, ChevronRight, 
  List, Image as ImageIcon, AlignLeft, Layers, Clock, ChevronLeft, Globe,
  Code, Search, PlayCircle, Briefcase, Sparkles, Loader2, ExternalLink,
  MessageSquare, Quote as QuoteIcon, Star, FileText, Cpu, Lock, Mail, Upload, Link as LinkIcon,
  BrainCircuit, UserPlus, Menu, MoreVertical, Check, PlusCircle, Trash,
  ChevronDown, Database
} from 'lucide-react';
import { Link, useNavigate, Routes, Route, useLocation } from 'react-router-dom';
import { getDestinationInsights } from '../services/aiService';
import apiClient from '../lib/apiClient';
import { AIItineraryResponse, Booking, DataContextType, GeneratedPlan, Package as PackageType, Destination, Service, Testimonial, FAQ, Post, Subscriber, SiteSettings } from '../types';
import { uploadFile as uploadFileService } from '../lib/storageService';
import { useNotification } from '../App';


// --- CRM Component for Booking Details ---
const BookingDetails = ({ booking }: { booking: Booking }) => {
    const { updateBookingStatus } = useData();
    const [status, setStatus] = useState(booking.status);
    const [isUpdating, setIsUpdating] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const getStatusColor = (s: string) => {
        switch(s) {
          case 'New': return 'bg-green-100 text-green-800 border-green-200';
          case 'Contacted': return 'bg-blue-100 text-blue-800 border-blue-200';
          case 'Booked': return 'bg-purple-100 text-purple-800 border-purple-200';
          case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
          default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value as Booking['status'];
        setIsUpdating(true);
        setStatus(newStatus);
        const success = await updateBookingStatus(booking.id, newStatus);
        if (success) {
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 2000);
        } else {
            setStatus(booking.status);
            alert("Failed to update status.");
        }
        setIsUpdating(false);
    };

    return (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div><strong>Booking Date:</strong> {new Date(booking.date).toLocaleString()}</div>
                
                <div className="flex items-center gap-2">
                    <strong>Status:</strong>
                    <div className="relative flex items-center">
                        <select
                            value={status}
                            onChange={handleStatusChange}
                            disabled={isUpdating}
                            className={`appearance-none font-bold text-xs rounded-full pl-3 pr-8 py-1 border focus:outline-none focus:ring-2 focus:ring-brand-purple transition-colors ${getStatusColor(status)}`}
                        >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Booked">Booked</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                        {!isUpdating && !showSuccess && <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-70" />}
                        {isUpdating && <Loader2 size={14} className="animate-spin absolute right-2 top-1/2 -translate-y-1/2" />}
                        {showSuccess && <Check size={14} className="text-green-600 absolute right-2 top-1/2 -translate-y-1/2" />}
                    </div>
                </div>

                <div className="col-span-2"><hr className="my-2"/></div>
                <div><strong>Customer:</strong> {booking.customerName}</div>
                <div><strong>Phone:</strong> <a href={`tel:${booking.customerPhone}`} className="text-blue-600 hover:underline">{booking.customerPhone}</a></div>
                <div className="col-span-2"><strong>Email:</strong> <a href={`mailto:${booking.customerEmail}`} className="text-blue-600 hover:underline">{booking.customerEmail}</a></div>
                <div className="col-span-2"><hr className="my-2"/></div>
                <div><strong>Service Type:</strong> {booking.serviceType}</div>
                <div><strong>Item:</strong> {booking.itemName}</div>
                {booking.travelDate && <div><strong>Travel Date:</strong> {new Date(booking.travelDate).toLocaleDateString()}</div>}
                {booking.travelers && <div><strong>Travelers:</strong> {booking.travelers}</div>}
                {booking.totalPrice != null && <div><strong>Total Price:</strong> <span className="font-mono font-bold">${Number(booking.totalPrice).toLocaleString()}</span></div>}
                <div className="col-span-2 mt-4">
                <h4 className="font-bold text-gray-700 mb-2">Notes / Message</h4>
                <div className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-200 text-gray-800 max-h-48 overflow-y-auto">{booking.notes || 'No additional notes.'}</div>
                </div>
            </div>
        </div>
    );
};

// --- Reusable UI Components (Modernized for Responsiveness) ---

const Modal = ({ children, onClose, title }: { children: React.ReactNode, onClose: () => void, title?: string }) => {
  const handleContentClick = (e: React.MouseEvent) => e.stopPropagation();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'auto'; };
  }, []);

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-fade-in-up"
        onClick={handleContentClick}
      >
        <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white rounded-t-xl z-10">
          <h3 className="text-lg font-bold text-gray-800">{title || 'Details'}</h3>
          <button onClick={onClose} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>
        <div className="p-6 md:p-8 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, value, onChange, type = "text", required = false, placeholder = "" }: any) => (
  <div className="mb-4">
    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{label}</label>
    {type === 'textarea' ? (
      <textarea 
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none text-sm transition-colors bg-gray-50 focus:bg-white"
        rows={4}
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
    ) : (
      <input 
        type={type}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none text-sm transition-colors bg-gray-50 focus:bg-white"
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
    )}
  </div>
);

const useUploader = () => {
    const { settings } = useData();
    const [isUploading, setIsUploading] = useState(false);

    const upload = async (file: File): Promise<string | null> => {
        setIsUploading(true);
        try {
            const url = await uploadFileService(file, settings);
            return url;
        } catch (error) {
            console.error("Upload hook error:", error);
            return null;
        } finally {
            setIsUploading(false);
        }
    };

    return { upload, isUploading };
};

const ImagePicker = ({ label, value, onChange, placeholder = "https://..." }: { label: string, value: string, onChange: (url: string) => void, placeholder?: string }) => {
  const { upload, isUploading } = useUploader();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const publicUrl = await upload(file);
    if (publicUrl) onChange(publicUrl);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{label}</label>
      <div className="flex gap-2">
        <div className="relative flex-grow">
          <LinkIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" className="w-full pl-9 p-3 border border-gray-300 rounded-lg text-sm bg-gray-50 focus:bg-white" value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
        </div>
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="bg-gray-800 text-white p-3 rounded-lg hover:bg-gray-700 transition-colors shadow-sm disabled:opacity-50" title="Upload Image">
          {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
        </button>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
      </div>
      {value && <img src={value} alt="Preview" className="w-full h-40 object-cover mt-2 rounded-lg border bg-gray-100" onError={(e: any) => e.target.style.display='none'} />}
    </div>
  );
};

// --- Specialized Form Components ---
const DynamicListEditor = ({ label, items, onChange }: { label: string, items: string[], onChange: (newItems: string[]) => void }) => {
  const handleItemChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    onChange(newItems);
  };
  const handleAddItem = () => onChange([...items, ""]);
  const handleRemoveItem = (index: number) => onChange(items.filter((_, i) => i !== index));
  
  return (
    <div className="mb-4 p-4 border rounded-lg bg-gray-50/50">
      <label className="block text-xs font-bold text-gray-700 uppercase mb-2">{label}</label>
      <div className="space-y-2">
        {(items || []).map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input type="text" value={item} onChange={e => handleItemChange(index, e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-sm" />
            <button type="button" onClick={() => handleRemoveItem(index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><Trash size={16} /></button>
          </div>
        ))}
      </div>
      <button type="button" onClick={handleAddItem} className="mt-3 text-sm font-semibold text-brand-purple flex items-center gap-1 hover:text-purple-800"><PlusCircle size={16} /> Add Item</button>
    </div>
  );
};

const ItineraryEditor = ({ items, onChange }: { items: { day: number, title: string, description: string }[], onChange: (newItems: any) => void }) => {
  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...(items || [])];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange(newItems);
  };

  const handleAddItem = () => {
    const newDay = items && items.length > 0 ? Math.max(...items.map(i => i.day)) + 1 : 1;
    onChange([...(items || []), { day: newDay, title: "", description: "" }]);
  };

  const handleRemoveItem = (index: number) => onChange((items || []).filter((_, i) => i !== index));

  return (
    <div className="mb-4 p-4 border rounded-lg bg-gray-50/50">
      <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Detailed Itinerary</label>
      <div className="space-y-4">
        {(items || []).map((item, index) => (
          <div key={index} className="p-3 border rounded-md bg-white relative">
            <button type="button" onClick={() => handleRemoveItem(index)} className="absolute top-2 right-2 p-1 text-red-500 hover:bg-red-100 rounded-full"><Trash size={14} /></button>
            <div className="flex gap-4">
              <input type="number" value={item.day || ""} onChange={e => handleItemChange(index, 'day', parseInt(e.target.value))} className="w-16 p-2 border rounded-md text-center font-bold" placeholder="Day"/>
              <input type="text" value={item.title || ""} onChange={e => handleItemChange(index, 'title', e.target.value)} className="w-full p-2 border rounded-md font-semibold" placeholder="Title (e.g., Arrival in Mara)" />
            </div>
            <textarea value={item.description || ""} onChange={e => handleItemChange(index, 'description', e.target.value)} className="w-full p-2 border rounded-md mt-2 text-sm" placeholder="Day's description..."></textarea>
          </div>
        ))}
      </div>
      <button type="button" onClick={handleAddItem} className="mt-3 text-sm font-semibold text-brand-purple flex items-center gap-1 hover:text-purple-800"><PlusCircle size={16} /> Add Day</button>
    </div>
  );
};

const ImageListEditor = ({ items, onChange }: { items: string[], onChange: (newItems: string[]) => void }) => {
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { upload, isUploading } = useUploader();
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  const handleItemChange = (index: number, value: string) => {
    const newItems = [...(items || [])];
    newItems[index] = value;
    onChange(newItems);
  };
  const handleAddItem = () => onChange([...(items || []), ""]);
  const handleRemoveItem = (index: number) => onChange((items || []).filter((_, i) => i !== index));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadingIndex(index);
    const file = e.target.files[0];
    const publicUrl = await upload(file);
    if (publicUrl) {
      handleItemChange(index, publicUrl);
    }
    setUploadingIndex(null);
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index]!.value = '';
    }
  };

  return (
    <div className="mb-4 p-4 border rounded-lg bg-gray-50/50">
      <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Image Gallery</label>
      <div className="space-y-3">
        {(items || []).map((item, index) => (
          <div key={index} className="flex flex-col sm:flex-row items-start gap-2 p-2 border bg-white rounded-md">
            {item && <img src={item} alt="Preview" className="w-24 h-24 object-cover rounded-md border bg-gray-100 shrink-0" />}
            <div className="flex-grow w-full">
                <div className="flex gap-2">
                    <input type="text" value={item} onChange={e => handleItemChange(index, e.target.value)} placeholder="Image URL" className="w-full p-2 border border-gray-300 rounded-md text-sm" />
                    <button type="button" onClick={() => fileInputRefs.current[index]?.click()} disabled={uploadingIndex === index || isUploading} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-md shrink-0 disabled:opacity-50">
                        {uploadingIndex === index ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    </button>
                    <input type="file" ref={el => { fileInputRefs.current[index] = el; }} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, index)} />
                </div>
                <p className="text-xs text-gray-400 mt-1">Enter a URL or upload an image.</p>
            </div>
            <button type="button" onClick={() => handleRemoveItem(index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full shrink-0"><Trash size={16} /></button>
          </div>
        ))}
      </div>
      <button type="button" onClick={handleAddItem} className="mt-3 text-sm font-semibold text-brand-purple flex items-center gap-1 hover:text-purple-800"><PlusCircle size={16} /> Add Image</button>
    </div>
  );
};


// --- Login Component (Modernized) ---
const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{type: 'error'|'success', text: string} | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setMsg(null);
    try {
        await apiClient.auth.login(username, password);
        setMsg({type: 'success', text: 'Login successful!'});
        // Reload to trigger auth check
        setTimeout(() => window.location.reload(), 500);
    } catch (err: any) {
        setMsg({type: 'error', text: err.message || 'Authentication failed'});
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
        <div className="text-center mb-8">
            <div className="w-16 h-16 bg-brand-purple text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Lock size={32} />
            </div>
            <h2 className="text-3xl font-bold text-brand-dark">CMS Admin Panel</h2>
            <p className="text-gray-500 text-sm mt-2">Secure access for Harob Adventures</p>
        </div>
        {msg && <div className={`p-4 rounded-lg mb-6 text-sm font-medium flex items-start gap-2 ${msg.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
          {msg.type === 'error' ? <X size={16} className="mt-0.5" /> : <Check size={16} className="mt-0.5" />}<span>{msg.text}</span></div>}
        <form onSubmit={handleAuth} className="space-y-5">
          <InputField label="Username or Email" type="text" value={username} onChange={setUsername} required placeholder="admin" />
          <InputField label="Password" type="password" value={password} onChange={setPassword} required placeholder="••••••••" />
          <button type="submit" disabled={loading} className="w-full bg-brand-purple text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-purple-900 transition-all disabled:opacity-70 flex justify-center items-center gap-2">
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Page-level UI Components ---
const PageHeader = ({ title, onAdd, onSearch, searchTerm }: { title: string, onAdd?: () => void, onSearch?: (term: string) => void, searchTerm?: string }) => (
    <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800">{title}</h2>
        <div className="flex items-center gap-2">
            {onSearch && (
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={e => onSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full bg-white focus:ring-2 focus:ring-brand-purple outline-none"
                    />
                </div>
            )}
            {onAdd && (
                <button onClick={onAdd} className="bg-brand-purple text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-purple-800 transition-colors shadow-md shrink-0">
                    <Plus size={18} />
                    <span className="hidden sm:inline">Add New</span>
                </button>
            )}
        </div>
    </div>
);

const StatCard = ({ title, value, icon: Icon, change, colorClass = "text-brand-purple" }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 transition-all hover:shadow-lg hover:-translate-y-1">
        <div className="flex justify-between items-start mb-4">
            <h3 className="text-gray-500 text-sm font-bold uppercase">{title}</h3>
            <div className={`p-2 rounded-lg bg-opacity-10 ${colorClass.replace('text-', 'bg-')}`}>
                <Icon className={colorClass} />
            </div>
        </div>
        <p className="text-4xl font-bold text-gray-800">{value}</p>
        {change && <p className={`text-xs mt-2 font-bold ${change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{change}</p>}
    </div>
);

// --- Sub Views / Management Pages ---
const DashboardHome = () => {
    const { packages, bookings, generatedPlans, subscribers } = useData();
    const safeBookings = Array.isArray(bookings) ? bookings : [];
    const recentBookings = safeBookings.slice(0, 5);

    return (
        <div>
            <PageHeader title="Dashboard" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Bookings" value={bookings.length} icon={CalendarCheck} change={`+${safeBookings.filter(b => b.status === 'New').length} New`} colorClass="text-green-600" />
                <StatCard title="AI Plans Generated" value={generatedPlans.length} icon={BrainCircuit} colorClass="text-indigo-600" />
                <StatCard title="Packages Offered" value={packages.length} icon={Package} colorClass="text-blue-600" />
                <StatCard title="Subscribers" value={subscribers.length} icon={UserPlus} colorClass="text-orange-600" />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Bookings</h3>
                <div className="space-y-4">
                    {recentBookings.map(b => (
                        <div key={b.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 rounded-lg hover:bg-gray-50">
                            <div>
                                <p className="font-bold text-gray-800">{b.customerName}</p>
                                <p className="text-sm text-gray-500">{b.itemName}</p>
                            </div>
                            <div className="flex items-center gap-4 mt-2 sm:mt-0">
                                <p className="text-sm font-mono text-brand-brown font-bold">${(b.totalPrice || 0).toLocaleString()}</p>
                                <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full">{b.status}</span>
                            </div>
                        </div>
                    ))}
                    {recentBookings.length === 0 && <p className="text-center text-gray-400 py-8">No recent bookings.</p>}
                </div>
            </div>
        </div>
    );
};

const BookingsManager = ({ setModalContent }: { setModalContent: (content: React.ReactNode, title: string) => void }) => {
  const { bookings } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  const safeBookings = Array.isArray(bookings) ? bookings.filter(b => b) : [];
  const filteredBookings = safeBookings.filter(b => 
    b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.itemName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.customerPhone.includes(searchTerm)
  );
  
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'New': return 'bg-green-100 text-green-800 border-green-200';
      case 'Contacted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Booked': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleRowClick = (booking: Booking) => {
    setModalContent(
      <BookingDetails booking={booking} />,
      `Booking: ${booking.customerName}`
    );
  };
  
  return (
    <div>
        <PageHeader title="Booking Requests" onSearch={setSearchTerm} searchTerm={searchTerm} />
        {/* Desktop Table */}
        <div className="hidden md:block bg-white rounded-xl shadow-md border overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="p-4 font-bold text-sm text-gray-500 uppercase">Customer</th>
                        <th className="p-4 font-bold text-sm text-gray-500 uppercase">Details</th>
                        <th className="p-4 font-bold text-sm text-gray-500 uppercase">Status</th>
                        <th className="p-4 font-bold text-sm text-gray-500 uppercase">Date</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredBookings.map(b => (
                        <tr key={b.id} onClick={() => handleRowClick(b)} className="border-b hover:bg-gray-50 cursor-pointer">
                            <td className="p-4"><p className="font-bold">{b.customerName}</p><p className="text-xs text-gray-500">{b.customerPhone}</p></td>
                            <td className="p-4"><p className="font-semibold text-brand-purple">{b.itemName}</p><p className="text-xs text-gray-500">{b.serviceType}</p></td>
                            <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold border ${getStatusColor(b.status)}`}>{b.status}</span></td>
                            <td className="p-4 text-sm text-gray-500">{new Date(b.date).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        {/* Mobile Card List */}
        <div className="md:hidden space-y-4">
            {filteredBookings.map(b => (
                <div key={b.id} onClick={() => handleRowClick(b)} className="bg-white p-4 rounded-xl shadow-md border">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-bold">{b.customerName}</p>
                            <p className="text-sm text-brand-purple font-semibold">{b.itemName}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold border ${getStatusColor(b.status)}`}>{b.status}</span>
                    </div>
                    <div className="mt-2 pt-2 border-t text-sm text-gray-500 flex justify-between">
                        <span>{b.customerPhone}</span>
                        <span>{new Date(b.date).toLocaleDateString()}</span>
                    </div>
                </div>
            ))}
        </div>
        {filteredBookings.length === 0 && <div className="text-center py-12 text-gray-500">No bookings match your search.</div>}
    </div>
  );
};

const AiPlansManager = ({ setModalContent }: { setModalContent: (content: React.ReactNode, title: string) => void }) => {
    const { generatedPlans } = useData();
    const safePlans = Array.isArray(generatedPlans) ? generatedPlans : [];
    const [searchTerm, setSearchTerm] = useState('');

    const filteredPlans = safePlans.filter(p => 
        p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.request.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.response.tripTitle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleRowClick = (plan: GeneratedPlan) => {
      setModalContent(
        <div>
          <div className="space-y-4 text-sm">
            <p><strong>Email:</strong> {plan.email}</p>
            <p><strong>Request:</strong> {plan.request.destination} for {plan.request.days} days with a {plan.request.budget} budget.</p>
            <hr/>
            <h4 className="font-bold text-xl mt-4">{plan.response.tripTitle}</h4>
            <p className="italic text-gray-600 bg-gray-50 p-3 rounded-lg">{plan.response.summary}</p>
            <p><strong>Estimated Cost:</strong> <span className="font-bold text-brand-brown">{plan.response.estimatedCost}</span></p>
            <h5 className="font-bold mt-4 border-b pb-2">Itinerary Breakdown</h5>
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {(plan.response.itinerary || []).map((day: any) => (
                <div key={day.day} className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-10 h-10 bg-brand-light text-brand-purple rounded-full flex items-center justify-center font-bold mt-1">{day.day}</div>
                  <div>
                    <h6 className="font-bold text-gray-800 text-base">{day.title}</h6>
                    <ul className="list-disc list-inside text-gray-600 pl-1">
                      {(day.activities || []).map((act: string, i: number) => <li key={i}>{act}</li>)}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>,
        "AI Plan Details"
      );
    };

    return (
        <div>
            <PageHeader title="AI Generated Itineraries" onSearch={setSearchTerm} searchTerm={searchTerm} />
            {/* Mobile/Card view */}
            <div className="md:hidden space-y-3">
                {filteredPlans.map(plan => (
                    <div key={plan.id} onClick={() => handleRowClick(plan)} className="bg-white p-4 rounded-xl shadow-md border">
                        <p className="font-bold">{plan.response.tripTitle}</p>
                        <p className="text-sm text-gray-600">{plan.request.destination}</p>
                        <p className="text-xs text-gray-400 mt-2">{plan.email}</p>
                    </div>
                ))}
            </div>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-xl shadow-md border overflow-x-auto">
                <table className="w-full text-left">
                     <thead className="bg-gray-50">
                        <tr>
                            <th className="p-4 font-bold text-sm text-gray-500 uppercase">Trip Title</th>
                            <th className="p-4 font-bold text-sm text-gray-500 uppercase">User Email</th>
                            <th className="p-4 font-bold text-sm text-gray-500 uppercase">Destination</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPlans.map(plan => (
                            <tr key={plan.id} onClick={() => handleRowClick(plan)} className="border-b hover:bg-gray-50 cursor-pointer">
                                <td className="p-4 font-semibold text-gray-800">{plan.response.tripTitle}</td>
                                <td className="p-4 text-gray-600">{plan.email}</td>
                                <td className="p-4 text-gray-600">{plan.request.destination}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filteredPlans.length === 0 && <div className="text-center py-12 text-gray-500">No AI plans match your search.</div>}
        </div>
    );
};

// --- CRUD Manager Components ---

// Base Manager for DRY code
const createManager = <T extends { id: string, title?: string, name?: string, question?: string }> (
    options: {
        title: string;
        dataKey: keyof DataContextType;
        addFnKey: keyof DataContextType;
        updateFnKey: keyof DataContextType;
        deleteFnKey: keyof DataContextType;
        searchFields: (keyof T)[];
        FormComponent: React.FC<{ item: T | null; onSave: (item: T | Omit<T, 'id'>) => void; onCancel: () => void; }>;
    }
) => {
    return () => {
        const dataContext = useData();
        const addFn = dataContext[options.addFnKey] as any;
        const updateFn = dataContext[options.updateFnKey] as any;
        const deleteFn = dataContext[options.deleteFnKey] as any;
        
        const items = (dataContext[options.dataKey] as unknown as T[]) || [];
        const [searchTerm, setSearchTerm] = useState('');
        const [modal, setModal] = useState<{ type: 'add' | 'edit', item: T | null }>({ type: 'add', item: null });
        const [isModalOpen, setIsModalOpen] = useState(false);

        const filteredItems = items.filter(item => 
            options.searchFields.some(field => 
                String(item[field]).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );

        const handleAddNew = () => { setModal({ type: 'add', item: null }); setIsModalOpen(true); };
        const handleEdit = (item: T) => { setModal({ type: 'edit', item }); setIsModalOpen(true); };
        const handleDelete = async (id: string) => { if(window.confirm('Are you sure?')) await deleteFn(id); };

        const handleSave = async (item: T | Omit<T, 'id'>) => {
            let success = false;
            if ('id' in item) {
                success = await updateFn(item as T);
            } else {
                success = await addFn(item);
            }
            if (success) setIsModalOpen(false);
            else alert('Operation failed.');
        };

        const titleField = 'title' in (items[0] || {}) ? 'title' : 'name' in (items[0] || {}) ? 'name' : 'question';
        
        return (
            <div>
                <PageHeader title={options.title} onAdd={handleAddNew} onSearch={setSearchTerm} searchTerm={searchTerm} />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredItems.map(item => (
                        <div key={item.id} className="bg-white p-4 rounded-xl shadow-md border flex justify-between items-center">
                            <span className="font-semibold text-gray-800 truncate pr-4">{item[titleField as keyof T] as React.ReactNode}</span>
                            <div className="flex gap-2 shrink-0">
                                <button onClick={() => handleEdit(item)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-full"><Edit size={16} /></button>
                                <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-full"><Trash2 size={16} /></button>
                            </div>
                        </div>
                    ))}
                </div>
                {isModalOpen && (
                    <Modal onClose={() => setIsModalOpen(false)} title={modal.type === 'edit' ? `Edit ${options.title.slice(0,-1)}` : `Add New ${options.title.slice(0,-1)}`}>
                        <options.FormComponent item={modal.item} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
                    </Modal>
                )}
            </div>
        );
    };
};

// --- FORM COMPONENTS ---

const PackageForm = ({ item, onSave, onCancel }: { item: PackageType | null; onSave: (item: any) => void; onCancel: () => void; }) => {
    const { destinations } = useData();
    const [pkg, setPkg] = useState(item || { title: '', destination: '', type: 'Safari', price: 0, duration: '', images: [], description: '', rating: 4.5, inclusions: [], exclusions: [], detailedItinerary: [] });
    const setField = (field: string, value: any) => setPkg(p => ({ ...p, [field]: value }));

    const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave(pkg); };
    
    return (
        <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="Title" value={pkg.title} onChange={(v:string) => setField('title', v)} required />
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Destination</label>
                    <select 
                        value={pkg.destination} 
                        onChange={e => setField('destination', e.target.value)} 
                        className="w-full p-3 border rounded-lg bg-gray-50"
                        required
                    >
                        <option value="" disabled>-- Select a destination --</option>
                        {destinations.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                </div>
                <InputField label="Price (USD)" type="number" value={pkg.price} onChange={(v:string) => setField('price', parseFloat(v))} required />
                <InputField label="Duration" value={pkg.duration} onChange={(v:string) => setField('duration', v)} placeholder="e.g., 3 Days"/>
                <InputField label="Rating" type="number" value={pkg.rating} onChange={(v:string) => setField('rating', parseFloat(v))} />
                 <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Type</label>
                    <select value={pkg.type} onChange={e => setField('type', e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50">
                        {['Safari', 'Honeymoon', 'Family', 'Luxury', 'Budget', 'International'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
            </div>
            <InputField label="Description" type="textarea" value={pkg.description} onChange={(v:string) => setField('description', v)} />
            <ImageListEditor items={pkg.images} onChange={v => setField('images', v)} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DynamicListEditor label="Inclusions" items={pkg.inclusions} onChange={v => setField('inclusions', v)} />
                <DynamicListEditor label="Exclusions" items={pkg.exclusions} onChange={v => setField('exclusions', v)} />
            </div>
            <ItineraryEditor items={pkg.detailedItinerary} onChange={v => setField('detailedItinerary', v)} />
            <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-white bg-brand-purple hover:bg-purple-800">Save Package</button>
            </div>
        </form>
    );
};

const DestinationForm = ({ item, onSave, onCancel }: { item: Destination | null, onSave: (item: any) => void, onCancel: () => void }) => {
    const { settings } = useData();
    const [dest, setDest] = useState(item || { name: '', image: '', description: '', packageCount: 0, insight: undefined });
    const [aiLoading, setAiLoading] = useState(false);

    const handleGenerateGuide = async () => {
        if (!dest.name) { alert("Please enter a destination name first."); return; }
        setAiLoading(true);
        const insight = await getDestinationInsights(dest.name, settings.aiProvider);
        setDest(d => ({ ...d, insight }));
        setAiLoading(false);
    };

    const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave(dest); };

    return (
        <form onSubmit={handleSubmit}>
            <InputField label="Name" value={dest.name} onChange={v => setDest(d => ({ ...d, name: v }))} required />
            <ImagePicker label="Image URL" value={dest.image} onChange={v => setDest(d => ({ ...d, image: v }))} />
            <InputField label="Short Description" type="textarea" value={dest.description} onChange={v => setDest(d => ({ ...d, description: v }))} required />
            <InputField label="Package Count" type="number" value={dest.packageCount} onChange={v => setDest(d => ({ ...d, packageCount: parseInt(v) }))} />
            
            <div className="p-4 border rounded-lg bg-gray-50/50 mt-4">
                <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-gray-700 uppercase">AI Generated Guide</label>
                    <button type="button" onClick={handleGenerateGuide} disabled={aiLoading} className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-full flex items-center gap-1 disabled:opacity-50">
                        {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} Generate
                    </button>
                </div>
                <textarea className="w-full p-2 border rounded-md text-sm bg-white" rows={6} value={dest.insight?.content || ""} onChange={e => setDest(d => ({ ...d, insight: { sources: d.insight?.sources || [], content: e.target.value } }))} placeholder="Click generate or manually enter guide..."></textarea>
            </div>

            <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-white bg-brand-purple hover:bg-purple-800">Save Destination</button>
            </div>
        </form>
    );
};

const ServiceForm = ({ item, onSave, onCancel }: any) => {
    const [service, setService] = useState(item || { title: '', iconName: 'Tours', description: '', fullDescription: '', image: '' });
    const setField = (field: string, value: any) => setService(s => ({ ...s, [field]: value }));
    const icons = ['Flights', 'Hotels', 'CarHire', 'Tours', 'Events', 'Photo'];
    return (
        <form onSubmit={e => { e.preventDefault(); onSave(service); }}>
            <InputField label="Title" value={service.title} onChange={v => setField('title', v)} required />
            <ImagePicker label="Image URL" value={service.image} onChange={v => setField('image', v)} />
            <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Icon</label>
                <select value={service.iconName} onChange={e => setField('iconName', e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50">
                    {icons.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
            </div>
            <InputField label="Short Description" type="textarea" value={service.description} onChange={v => setField('description', v)} />
            <InputField label="Full Description (Markdown supported)" type="textarea" value={service.fullDescription} onChange={v => setField('fullDescription', v)} />
            <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-white bg-brand-purple hover:bg-purple-800">Save Service</button>
            </div>
        </form>
    );
};

const TestimonialForm = ({ item, onSave, onCancel }: any) => {
    const [t, setT] = useState(item || { name: '', role: '', content: '', rating: 5 });
    const setField = (field: string, value: any) => setT(c => ({ ...c, [field]: value }));
    return (
        <form onSubmit={e => { e.preventDefault(); onSave(t); }}>
            <InputField label="Name" value={t.name} onChange={v => setField('name', v)} required />
            <InputField label="Role/Title" value={t.role} onChange={v => setField('role', v)} />
            <InputField label="Content" type="textarea" value={t.content} onChange={v => setField('content', v)} required />
            <InputField label="Rating (1-5)" type="number" value={t.rating} onChange={v => setField('rating', parseFloat(v))} />
             <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-white bg-brand-purple hover:bg-purple-800">Save Testimonial</button>
            </div>
        </form>
    );
};

const FaqForm = ({ item, onSave, onCancel }: any) => {
    const [faq, setFaq] = useState(item || { question: '', answer: '' });
    const setField = (field: string, value: any) => setFaq(f => ({ ...f, [field]: value }));
    return (
        <form onSubmit={e => { e.preventDefault(); onSave(faq); }}>
            <InputField label="Question" value={faq.question} onChange={v => setField('question', v)} required />
            <InputField label="Answer" type="textarea" value={faq.answer} onChange={v => setField('answer', v)} required />
             <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-white bg-brand-purple hover:bg-purple-800">Save FAQ</button>
            </div>
        </form>
    );
};

const PostForm = ({ item, onSave, onCancel }: any) => {
    const [post, setPost] = useState(item || { title: '', slug: '', content: '', excerpt: '', featured_image: '', author_name: 'Harob Staff', tags: [], status: 'draft' });
    const setField = (field: string, value: any) => {
        let newPost = { ...post, [field]: value };
        if (field === 'title' && !post.slug) {
            newPost.slug = value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        }
        setPost(newPost);
    };

    return (
        <form onSubmit={e => { e.preventDefault(); onSave(post); }}>
            <InputField label="Title" value={post.title} onChange={v => setField('title', v)} required />
            <InputField label="Slug" value={post.slug} onChange={v => setField('slug', v)} />
            <ImagePicker label="Featured Image" value={post.featured_image} onChange={v => setField('featured_image', v)} />
            <InputField label="Content (Markdown)" type="textarea" value={post.content} onChange={v => setField('content', v)} />
            <InputField label="Excerpt" type="textarea" value={post.excerpt} onChange={v => setField('excerpt', v)} />
            <InputField label="Author Name" value={post.author_name} onChange={v => setField('author_name', v)} />
            <InputField label="Tags (comma-separated)" value={Array.isArray(post.tags) ? post.tags.join(', ') : ''} onChange={v => setField('tags', v.split(',').map((t:string) => t.trim()))} />
            <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Status</label>
                <select value={post.status} onChange={e => setField('status', e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                </select>
            </div>
            <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-white bg-brand-purple hover:bg-purple-800">Save Post</button>
            </div>
        </form>
    );
};


// --- MANAGER COMPONENTS ---
const PackagesManager = createManager<PackageType>({
    title: 'Packages', dataKey: 'packages',
    addFnKey: 'addPackage', updateFnKey: 'updatePackage', deleteFnKey: 'deletePackage',
    searchFields: ['title', 'destination'], FormComponent: PackageForm
});
const DestinationsManager = createManager<Destination>({
    title: 'Destinations', dataKey: 'destinations',
    addFnKey: 'addDestination', updateFnKey: 'updateDestination', deleteFnKey: 'deleteDestination',
    searchFields: ['name', 'description'], FormComponent: DestinationForm
});
const ServicesManager = createManager<Service>({
    title: 'Services', dataKey: 'services',
    addFnKey: 'addService', updateFnKey: 'updateService', deleteFnKey: 'deleteService',
    searchFields: ['title', 'description'], FormComponent: ServiceForm
});
const TestimonialsManager = createManager<Testimonial>({
    title: 'Testimonials', dataKey: 'testimonials',
    addFnKey: 'addTestimonial', updateFnKey: 'updateTestimonial', deleteFnKey: 'deleteTestimonial',
    searchFields: ['name', 'content'], FormComponent: TestimonialForm
});
const FaqsManager = createManager<FAQ>({
    title: 'FAQs', dataKey: 'faqs',
    addFnKey: 'addFaq', updateFnKey: 'updateFaq', deleteFnKey: 'deleteFaq',
    searchFields: ['question', 'answer'], FormComponent: FaqForm
});
const PostsManager = createManager<Post>({
    title: 'Blog Posts', dataKey: 'posts',
    addFnKey: 'addPost', updateFnKey: 'updatePost', deleteFnKey: 'deletePost',
    searchFields: ['title', 'content', 'author_name'], FormComponent: PostForm
});

const SubscribersManager = () => {
    const { subscribers, deleteSubscriber } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    
    const safeSubscribers = Array.isArray(subscribers) ? subscribers : [];

    const filteredSubscribers = safeSubscribers.filter(s => 
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleExport = () => {
        if (filteredSubscribers.length === 0) {
            alert('No subscribers to export.');
            return;
        }

        const headers = 'email,subscribed_at';
        const csvRows = filteredSubscribers.map(s => 
            `"${s.email}","${new Date(s.created_at).toISOString()}"`
        );
        const csvContent = `${headers}\n${csvRows.join('\n')}`;

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'subscribers.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };
    
    const handleDelete = async (id: string, email: string) => {
        if (window.confirm(`Are you sure you want to delete the subscriber: ${email}?`)) {
            const success = await deleteSubscriber(id);
            if (!success) {
                alert('Failed to delete subscriber.');
            }
        }
    };

    return (
        <div>
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Subscribers</h2>
                <div className="flex items-center gap-2">
                    <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search by email..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full bg-white focus:ring-2 focus:ring-brand-purple outline-none"
                        />
                    </div>
                    <button onClick={handleExport} className="bg-blue-600 text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-md shrink-0">
                        <ExternalLink size={16} />
                        <span className="hidden sm:inline">Export CSV</span>
                    </button>
                </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-xl shadow-md border overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-4 font-bold text-sm text-gray-500 uppercase">Email Address</th>
                            <th className="p-4 font-bold text-sm text-gray-500 uppercase">Subscribed On</th>
                            <th className="p-4 font-bold text-sm text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSubscribers.map(s => (
                            <tr key={s.id} className="border-b hover:bg-gray-50">
                                <td className="p-4 font-semibold text-gray-700">{s.email}</td>
                                <td className="p-4 text-gray-500">{new Date(s.created_at).toLocaleString()}</td>
                                <td className="p-4 text-right">
                                    <button onClick={() => handleDelete(s.id, s.email)} className="p-2 text-red-600 hover:bg-red-100 rounded-full">
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
                {filteredSubscribers.map(s => (
                    <div key={s.id} className="bg-white p-4 rounded-xl shadow-md border">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold break-all">{s.email}</p>
                                <p className="text-sm text-gray-500 mt-1">
                                    {new Date(s.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            <button onClick={() => handleDelete(s.id, s.email)} className="p-2 text-red-600 hover:bg-red-100 rounded-full shrink-0 ml-2">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredSubscribers.length === 0 && (
                <div className="text-center py-16 text-gray-500 bg-white rounded-xl shadow-md border mt-4">
                    <Users className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">{searchTerm ? 'No subscribers found' : 'No subscribers yet'}</h3>
                    <p className="mt-1 text-sm text-gray-500">{searchTerm ? 'Try a different search term.' : 'New subscribers will appear here.'}</p>
                </div>
            )}
        </div>
    );
};

const SettingsManager = () => {
    const { settings, updateSettings, resetData } = useData();
    const [localSettings, setLocalSettings] = useState<SiteSettings>(settings);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('general');
    
    // Account Management State
    const [accountEmail, setAccountEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [accountFeedback, setAccountFeedback] = useState<{type: 'error'|'success'|'', message: string}>({type:'', message:''});
    const [isUpdatingAccount, setIsUpdatingAccount] = useState(false);

    useEffect(() => { setLocalSettings(settings); }, [settings]);
    
    useEffect(() => {
        // For PHP backend, we don't have user email in token, so we'll leave it empty
        // or you could store it separately if needed
        setAccountEmail('');
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        if (await updateSettings(localSettings)) {
            alert('Settings saved!');
        } else {
            alert('Failed to save settings.');
        }
        setIsSaving(false);
    };

    const handleEmailUpdate = async () => {
        // PHP backend doesn't support email updates in the same way
        // You could implement this in the backend if needed
        setAccountFeedback({ type: 'error', message: 'Email update not supported in current backend. Please contact administrator.' });
    };

    const handlePasswordUpdate = async () => {
        if (newPassword.length < 6) {
            setAccountFeedback({ type: 'error', message: 'Password should be at least 6 characters.' });
            return;
        }

        if (newPassword !== confirmNewPassword) {
            setAccountFeedback({ type: 'error', message: 'Passwords do not match.' });
            return;
        }

        setIsUpdatingAccount(true);
        setAccountFeedback({ type: '', message: '' });

        try {
            const result = await apiClient.settings.changePassword(newPassword);
            if (result.success) {
                setAccountFeedback({ type: 'success', message: 'Password updated successfully!' });
                setNewPassword('');
                setConfirmNewPassword('');
            } else {
                setAccountFeedback({ type: 'error', message: 'Password update failed.' });
            }
        } catch (error: any) {
            setAccountFeedback({ type: 'error', message: `Password update failed: ${error.message}` });
        }
        setIsUpdatingAccount(false);
    };

    const setField = (field: string, value: any) => setLocalSettings(s => ({ ...s, [field]: value }));
    const setNestedField = (parent: keyof SiteSettings, field: string, value: any) => {
        setLocalSettings(s => ({
            ...s,
            [parent]: {
                ...(s[parent] as any),
                [field]: value,
            },
        }));
    };
    
    const tabs = [
      { id: 'general', label: 'General' },
      { id: 'contact', label: 'Contact & Socials' },
      { id: 'home', label: 'Home Page' },
      { id: 'about', label: 'About Page' },
      { id: 'account', label: 'Account' },
      { id: 'seo', label: 'SEO & Scripts' },
      { id: 'storage', label: 'Storage' },
      { id: 'email', label: 'Email' },
      { id: 'advanced', label: 'Advanced' }
    ];

    return (
        <div>
            <PageHeader title="Site Settings" />
            <div className="bg-white rounded-xl shadow-md border">
              <div className="border-b border-gray-200">
                <nav className="flex flex-wrap -mb-px px-4" aria-label="Tabs">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                        ${activeTab === tab.id
                          ? 'border-brand-purple text-brand-purple'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        } mr-8`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              <form onSubmit={handleSave} className="p-6">
                  <div className={activeTab === 'general' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">General</h3>
                      <InputField label="Site Name" value={localSettings.siteName} onChange={(v:string) => setField('siteName', v)} />
                      <ImagePicker label="Logo URL" value={localSettings.logo || ''} onChange={(v:string) => setField('logo', v)} />
                      <ImagePicker label="Favicon URL" value={localSettings.favicon || ''} onChange={(v:string) => setField('favicon', v)} />
                      <div className="mb-4">
                          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">AI Provider</label>
                          <select value={localSettings.aiProvider} onChange={e => setField('aiProvider', e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50">
                              <option value="gemini">Google Gemini</option>
                              <option value="openai">OpenAI GPT</option>
                          </select>
                      </div>
                  </div>

                  <div className={activeTab === 'contact' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">Contact Info & Socials</h3>
                      <DynamicListEditor label="Phone Numbers" items={localSettings.phone} onChange={v => setField('phone', v)} />
                      <InputField label="Email" value={localSettings.email} onChange={(v:string) => setField('email', v)} />
                      <InputField label="Address" value={localSettings.address} onChange={(v:string) => setField('address', v)} />
                      <InputField label="WhatsApp Number" value={localSettings.whatsapp} onChange={(v:string) => setField('whatsapp', v)} />
                      <InputField label="Facebook URL" value={localSettings.socials.facebook} onChange={(v:string) => setNestedField('socials', 'facebook', v)} />
                      <InputField label="Instagram URL" value={localSettings.socials.instagram} onChange={(v:string) => setNestedField('socials', 'instagram', v)} />
                      <InputField label="Twitter URL" value={localSettings.socials.twitter} onChange={(v:string) => setNestedField('socials', 'twitter', v)} />
                  </div>

                  <div className={activeTab === 'home' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">Home Page Hero</h3>
                      <InputField label="Video URL" value={localSettings.hero.videoUrl} onChange={(v:string) => setNestedField('hero', 'videoUrl', v)} />
                      <InputField label="Fallback Image URL" value={localSettings.hero.fallbackImage} onChange={(v:string) => setNestedField('hero', 'fallbackImage', v)} />
                      <InputField label="Hero Title" value={localSettings.hero.title} onChange={(v:string) => setNestedField('hero', 'title', v)} />
                      <InputField label="Hero Subtitle" value={localSettings.hero.subtitle} onChange={(v:string) => setNestedField('hero', 'subtitle', v)} />
                  </div>
                  
                  <div className={activeTab === 'about' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">About Page Content</h3>
                      <InputField label="Page Subtitle" value={localSettings.about.subtitle} onChange={(v: string) => setNestedField('about', 'subtitle', v)} />
                      <ImagePicker label="Image URL" value={localSettings.about.imageUrl} onChange={(v: string) => setNestedField('about', 'imageUrl', v)} />
                      <InputField label="Section Title" value={localSettings.about.title} onChange={(v: string) => setNestedField('about', 'title', v)} />
                      <InputField label="Paragraph 1" type="textarea" value={localSettings.about.paragraph1} onChange={(v: string) => setNestedField('about', 'paragraph1', v)} />
                      <InputField label="Paragraph 2" type="textarea" value={localSettings.about.paragraph2} onChange={(v: string) => setNestedField('about', 'paragraph2', v)} />
                      <div className="grid grid-cols-2 gap-4">
                        <InputField label="Stat 1 Value" value={localSettings.about.stat1_value} onChange={(v: string) => setNestedField('about', 'stat1_value', v)} />
                        <InputField label="Stat 1 Label" value={localSettings.about.stat1_label} onChange={(v: string) => setNestedField('about', 'stat1_label', v)} />
                        <InputField label="Stat 2 Value" value={localSettings.about.stat2_value} onChange={(v: string) => setNestedField('about', 'stat2_value', v)} />
                        <InputField label="Stat 2 Label" value={localSettings.about.stat2_label} onChange={(v: string) => setNestedField('about', 'stat2_label', v)} />
                      </div>
                  </div>
                  
                  <div className={activeTab === 'account' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">Admin Account</h3>
                      
                      {accountFeedback.message && (
                          <div className={`p-4 rounded-lg mb-6 text-sm font-medium flex items-start gap-2 ${accountFeedback.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                              {accountFeedback.type === 'error' ? <X size={16} className="mt-0.5" /> : <Check size={16} className="mt-0.5" />}
                              <span>{accountFeedback.message}</span>
                          </div>
                      )}

                      <div className="p-4 border rounded-lg bg-gray-50/50 mb-6">
                          <h4 className="font-bold mb-2">Change Email</h4>
                          <InputField label="Email Address" type="email" value={accountEmail} onChange={(v: string) => { setAccountEmail(v); setAccountFeedback({type:'', message:''}); }} required />
                          <div className="flex justify-end">
                              <button type="button" onClick={handleEmailUpdate} disabled={isUpdatingAccount} className="px-4 py-2 rounded-lg text-white bg-gray-700 hover:bg-gray-900 flex items-center gap-2 disabled:opacity-50">
                                  {isUpdatingAccount ? <Loader2 size={16} className="animate-spin"/> : <Mail size={16}/>}
                                  Update Email
                              </button>
                          </div>
                      </div>
                      
                      <div className="p-4 border rounded-lg bg-gray-50/50">
                          <h4 className="font-bold mb-2">Change Password</h4>
                          <InputField label="New Password" type="password" value={newPassword} onChange={(v: string) => { setNewPassword(v); setAccountFeedback({type:'', message:''}); }} placeholder="At least 6 characters" />
                          <InputField label="Confirm New Password" type="password" value={confirmNewPassword} onChange={(v: string) => { setConfirmNewPassword(v); setAccountFeedback({type:'', message:''}); }} />
                          <div className="flex justify-end">
                               <button type="button" onClick={handlePasswordUpdate} disabled={isUpdatingAccount} className="px-4 py-2 rounded-lg text-white bg-gray-700 hover:bg-gray-900 flex items-center gap-2 disabled:opacity-50">
                                  {isUpdatingAccount ? <Loader2 size={16} className="animate-spin"/> : <Lock size={16}/>}
                                  Update Password
                              </button>
                          </div>
                      </div>
                  </div>

                  <div className={activeTab === 'seo' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">SEO & Scripts</h3>
                      <InputField label="SEO Title" value={localSettings.seo.title} onChange={(v:string) => setNestedField('seo', 'title', v)} />
                      <InputField label="SEO Description" type="textarea" value={localSettings.seo.description} onChange={(v:string) => setNestedField('seo', 'description', v)} />
                      <InputField label="SEO Keywords" value={localSettings.seo.keywords} onChange={(v:string) => setNestedField('seo', 'keywords', v)} />
                      <InputField label="Header Scripts" type="textarea" value={localSettings.scripts.header} onChange={(v:string) => setNestedField('scripts', 'header', v)} />
                      <InputField label="Body Scripts" type="textarea" value={localSettings.scripts.body} onChange={(v:string) => setNestedField('scripts', 'body', v)} />
                  </div>
                  
                  <div className={activeTab === 'storage' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">Storage Provider</h3>
                       <p className="text-sm text-gray-500 mb-4">Choose where to upload and store your media files like package images.</p>
                      <fieldset className="space-y-2">
                        <legend className="sr-only">Storage Provider</legend>
                        <div onClick={() => setField('storageProvider', 'supabase')} className={`p-4 border rounded-lg cursor-pointer flex items-center gap-4 ${localSettings.storageProvider === 'supabase' ? 'bg-green-50 border-green-300 ring-2 ring-green-200' : 'bg-gray-50'}`}>
                          <input type="radio" name="storage-provider" value="supabase" checked={localSettings.storageProvider === 'supabase'} readOnly className="h-4 w-4 text-brand-purple focus:ring-brand-purple"/>
                          <label className="font-bold text-gray-800">Supabase Storage <span className="font-normal text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full">Recommended</span></label>
                        </div>
                        <div onClick={() => setField('storageProvider', 'wasabi')} className={`p-4 border rounded-lg cursor-pointer flex items-center gap-4 ${localSettings.storageProvider === 'wasabi' ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200' : 'bg-gray-50'}`}>
                          <input type="radio" name="storage-provider" value="wasabi" checked={localSettings.storageProvider === 'wasabi'} readOnly className="h-4 w-4 text-brand-purple focus:ring-brand-purple"/>
                           <label className="font-bold text-gray-800">Wasabi Cloud Storage <span className="font-normal text-xs bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full">S3-Compatible</span></label>
                        </div>
                      </fieldset>

                      {localSettings.storageProvider === 'wasabi' && (
                        <div className="mt-6 p-4 border-t animate-fade-in">
                          <h4 className="font-bold mb-2 text-gray-800">Wasabi Configuration</h4>
                          <InputField label="Access Key ID" value={localSettings.wasabi?.accessKeyId} onChange={(v:string) => setNestedField('wasabi', 'accessKeyId', v)} />
                          <InputField label="Secret Access Key" type="password" value={localSettings.wasabi?.secretAccessKey} onChange={(v:string) => setNestedField('wasabi', 'secretAccessKey', v)} />
                          <InputField label="Region" value={localSettings.wasabi?.region} onChange={(v:string) => setNestedField('wasabi', 'region', v)} placeholder="e.g., us-east-1" />
                          <InputField label="Bucket Name" value={localSettings.wasabi?.bucket} onChange={(v:string) => setNestedField('wasabi', 'bucket', v)} />
                        </div>
                      )}
                  </div>
                  
                  <div className={activeTab === 'email' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4">Email Notifications</h3>
                      <p className="text-sm text-gray-500 mb-4">Configure SMTP settings to send booking notifications to an administrator.</p>
                      <InputField label="Admin Notification Email" value={localSettings.adminEmail} onChange={(v:string) => setField('adminEmail', v)} placeholder="admin@yourdomain.com" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <InputField label="SMTP Server" value={localSettings.smtp?.server} onChange={(v:string) => setNestedField('smtp', 'server', v)} placeholder="smtp.example.com" />
                          <InputField label="SMTP Port" type="number" value={localSettings.smtp?.port} onChange={(v:string) => setNestedField('smtp', 'port', parseInt(v))} />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <InputField label="SMTP Username" value={localSettings.smtp?.user} onChange={(v:string) => setNestedField('smtp', 'user', v)} />
                          <InputField label="SMTP Password" type="password" value={localSettings.smtp?.pass} onChange={(v:string) => setNestedField('smtp', 'pass', v)} />
                      </div>
                  </div>

                  <div className={activeTab === 'advanced' ? 'block' : 'hidden'}>
                      <h3 className="text-xl font-bold mb-4 text-red-600">Advanced / Danger Zone</h3>
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <h4 className="font-bold text-red-800">Reset All Site Data</h4>
                        <p className="text-sm text-red-700 my-2">This action is irreversible. It will delete all packages, destinations, bookings, etc., and restore the site to its initial default state. Use with extreme caution.</p>
                        <button type="button" onClick={resetData} className="px-4 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 text-sm font-bold shadow-md">Reset All Data</button>
                      </div>
                  </div>
                
                  <div className="flex justify-end mt-8 pt-6 border-t">
                      <button type="submit" disabled={isSaving} className="px-6 py-3 rounded-lg text-white bg-brand-purple hover:bg-purple-800 font-bold shadow-lg flex items-center gap-2">
                         {isSaving ? <Loader2 className="animate-spin" /> : <Save />} Save Settings
                      </button>
                  </div>
              </form>
            </div>
        </div>
    );
};


// --- Main Admin Layout ---

const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { settings } = useData();
    const { newBookingCount, newSubscriberCount, clearNewBookings, clearNewSubscribers } = useNotification();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const handleLogout = async () => {
        await apiClient.auth.logout();
        navigate('/');
    };

    const Badge = ({ count }: { count: number }) => {
        if (count === 0) return null;
        return (
            <span className="ml-auto bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {count > 9 ? '9+' : count}
            </span>
        );
    };

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
        { name: 'Bookings', icon: CalendarCheck, path: '/admin/bookings', count: newBookingCount, clear: clearNewBookings },
        { name: 'AI Plans', icon: BrainCircuit, path: '/admin/ai-plans' },
        { name: 'Subscribers', icon: UserPlus, path: '/admin/subscribers', count: newSubscriberCount, clear: clearNewSubscribers },
        { name: 'Content', section: true },
        { name: 'Packages', icon: Package, path: '/admin/packages' },
        { name: 'Destinations', icon: Globe, path: '/admin/destinations' },
        { name: 'Services', icon: Briefcase, path: '/admin/services' },
        { name: 'Testimonials', icon: QuoteIcon, path: '/admin/testimonials' },
        { name: 'FAQs', icon: MessageSquare, path: '/admin/faqs' },
        { name: 'Blog Posts', icon: FileText, path: '/admin/posts' },
        { name: 'Site', section: true },
        { name: 'Settings', icon: Settings, path: '/admin/settings' },
    ];

    const Sidebar = () => (
        <aside className="w-64 bg-gray-900 text-white flex flex-col h-full">
            <div className="p-4 border-b border-gray-800 flex items-center gap-3">
                {settings.logo ? <img src={settings.logo} alt={settings.siteName} className="h-10 w-10 bg-white p-1 rounded-md object-contain" /> : <Package />}
                <span className="font-bold text-lg">{settings.siteName}</span>
            </div>
            <nav className="flex-grow p-2 space-y-1">
                {navItems.map((item, i) => (
                    item.section ? (
                        <h4 key={i} className="px-2 pt-4 pb-1 text-xs uppercase text-gray-500 font-bold tracking-wider">{item.name}</h4>
                    ) : (
                        <Link
                            key={item.name}
                            to={item.path!}
                            onClick={() => {
                                setIsSidebarOpen(false);
                                if (item.clear) item.clear();
                            }}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                                location.pathname === item.path ? 'bg-brand-purple text-white' : 'hover:bg-gray-800'
                            }`}
                        >
                            <item.icon size={18} />
                            <span>{item.name}</span>
                            {item.count !== undefined && <Badge count={item.count} />}
                        </Link>
                    )
                ))}
            </nav>
            <div className="p-4 border-t border-gray-800">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-red-600 transition-colors">
                    <LogOut size={18} /> Logout
                </button>
            </div>
        </aside>
    );

    const [modalContent, setModalContent] = useState<React.ReactNode | null>(null);
    const [modalTitle, setModalTitle] = useState<string>('');
    const openModal = (content: React.ReactNode, title: string) => { setModalContent(content); setModalTitle(title); };
    const closeModal = () => setModalContent(null);

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Desktop Sidebar */}
            <div className="hidden md:block">
                <Sidebar />
            </div>

            {/* Mobile Sidebar */}
            {isSidebarOpen && (
                <div className="md:hidden fixed inset-0 bg-black/50 z-50" onClick={() => setIsSidebarOpen(false)}>
                    <div className="w-64 h-full" onClick={e => e.stopPropagation()}>
                        <Sidebar />
                    </div>
                </div>
            )}

            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white shadow-sm p-4 flex items-center justify-between md:justify-end">
                    <button className="md:hidden p-2" onClick={() => setIsSidebarOpen(true)}>
                        <Menu />
                    </button>
                    <div className="flex items-center gap-4">
                       <Link to="/" target="_blank" className="text-sm font-semibold text-gray-600 hover:text-brand-purple flex items-center gap-1">
                           View Site <ExternalLink size={14} />
                       </Link>
                        <img src="https://i.pravatar.cc/40" alt="Admin" className="w-8 h-8 rounded-full" />
                    </div>
                </header>
                <div className="flex-1 p-6 md:p-8 overflow-y-auto">
                    <Routes>
                        <Route path="/" element={<DashboardHome />} />
                        <Route path="/bookings" element={<BookingsManager setModalContent={openModal} />} />
                        <Route path="/ai-plans" element={<AiPlansManager setModalContent={openModal} />} />
                        <Route path="/subscribers" element={<SubscribersManager />} />
                        <Route path="/packages" element={<PackagesManager />} />
                        <Route path="/destinations" element={<DestinationsManager />} />
                        <Route path="/services" element={<ServicesManager />} />
                        <Route path="/testimonials" element={<TestimonialsManager />} />
                        <Route path="/faqs" element={<FaqsManager />} />
                        <Route path="/posts" element={<PostsManager />} />
                        <Route path="/settings" element={<SettingsManager />} />
                    </Routes>
                </div>
            </main>
            {modalContent && <Modal onClose={closeModal} title={modalTitle}>{modalContent}</Modal>}
        </div>
    );
};

const AdminPage = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = () => {
            const authenticated = apiClient.auth.isAuthenticated();
            setIsAuthenticated(authenticated);
            setLoading(false);
        };
        checkAuth();
        
        // Check auth status periodically
        const interval = setInterval(checkAuth, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-brand-purple" size={48} /></div>;

    return isAuthenticated ? <AdminLayout /> : <Login />;
};

export default AdminPage;
