import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, Menu, X, Bell, ChevronDown, Bot, ShieldCheck, 
  BookOpen, Users, Building2, Award, Calendar, Phone, Image as ImageIcon, Home, Ticket
} from 'lucide-react';
import { Announcement } from '../types';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  onOpenChat: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, setCurrentPage, onOpenChat }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentAnnIndex, setCurrentAnnIndex] = useState(0);
  const [academicsDropdown, setAcademicsDropdown] = useState(false);

  useEffect(() => {
    fetch('/api/announcements')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAnnouncements(data);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentAnnIndex(prev => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements]);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'about', label: 'About', icon: Building2 },
    { id: 'departments', label: 'Departments', icon: BookOpen },
    { id: 'faculty', label: 'Faculty', icon: Users },
    { id: 'students', label: 'Students', icon: GraduationCap },
    { id: 'placements', label: 'Placements', icon: Award },
    { id: 'facilities', label: 'Facilities', icon: Building2 },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'my_registrations', label: 'My Registrations', icon: Ticket },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'contact', label: 'Contact', icon: Phone },
    { id: 'admin', label: 'Admin Portal', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* Top Announcement Ticker */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2 overflow-hidden">
            <span className="bg-amber-500 text-blue-950 px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wider shrink-0">
              Notice Board
            </span>
            {announcements.length > 0 ? (
              <span className="truncate transition-all duration-500 font-medium">
                {announcements[currentAnnIndex]?.title} — <span className="text-blue-200">{announcements[currentAnnIndex]?.content}</span>
              </span>
            ) : (
              <span>Welcome to St. Xavier Institute of Technology & Engineering (Smart Campus)</span>
            )}
          </div>
          <div className="hidden md:flex items-center space-x-4 text-blue-200">
            <span>Admissions 2026-27 Open</span>
            <span>|</span>
            <span>Helpline: +91 (040) 2345-6789</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            {/* Logo & Title */}
            <div className="flex items-center cursor-pointer" onClick={() => setCurrentPage('home')}>
              <div className="w-12 h-12 bg-blue-900 rounded-xl flex items-center justify-center text-white shadow-lg mr-3 transform transition hover:scale-105">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-extrabold text-blue-950 tracking-tight block leading-none">
                  SMART CAMPUS
                </span>
                <span className="text-xs text-blue-700 font-semibold tracking-wide uppercase">
                  B.Tech College Information Portal
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden xl:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-1.5 ${
                      isActive
                        ? 'bg-blue-900 text-white shadow-md'
                        : 'text-gray-700 hover:bg-blue-50 hover:text-blue-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {/* AI Assistant Button */}
              <button
                onClick={onOpenChat}
                className="ml-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md flex items-center space-x-2 transform transition hover:scale-105"
              >
                <Bot className="w-4 h-4 animate-pulse text-amber-300" />
                <span>AI Assistant</span>
              </button>
            </div>

            {/* Mobile / Tablet Menu Button */}
            <div className="flex xl:hidden items-center space-x-3">
              <button
                onClick={onOpenChat}
                className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1"
              >
                <Bot className="w-4 h-4" />
                <span className="hidden sm:inline">AI Chat</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-700 hover:text-blue-900 p-2 rounded-lg focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-white border-t border-gray-100 px-4 pt-2 pb-6 space-y-1 shadow-xl">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg text-base font-medium flex items-center space-x-3 ${
                    isActive
                      ? 'bg-blue-900 text-white'
                      : 'text-gray-700 hover:bg-blue-50 hover:text-blue-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </nav>
    </header>
  );
};
