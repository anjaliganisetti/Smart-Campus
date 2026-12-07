import React, { useEffect, useState } from 'react';
import { 
  GraduationCap, ArrowRight, BookOpen, Award, Building2, Users, 
  Calendar, CheckCircle2, ChevronRight, Sparkles, MapPin, Phone, Mail, Bell
} from 'lucide-react';
import { Department, Facility, EventItem, Announcement, GalleryItem } from '../types';

interface HomeProps {
  setCurrentPage: (page: string) => void;
  onOpenChat: () => void;
}

export const Home: React.FC<HomeProps> = ({ setCurrentPage, onOpenChat }) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/departments').then(res => res.json()),
      fetch('/api/facilities').then(res => res.json()),
      fetch('/api/events').then(res => res.json()),
      fetch('/api/announcements').then(res => res.json()),
      fetch('/api/gallery').then(res => res.json()),
    ]).then(([deptData, facData, eventData, annData, galData]) => {
      if (Array.isArray(deptData)) setDepartments(deptData);
      if (Array.isArray(facData)) setFacilities(facData);
      if (Array.isArray(eventData)) setEvents(eventData);
      if (Array.isArray(annData)) setAnnouncements(annData);
      if (Array.isArray(galData)) setGallery(galData);
    }).catch(err => console.error(err));
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-blue-950 text-white overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-40">
          <img 
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=1920" 
            alt="Campus background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950 via-blue-900/90 to-transparent"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center space-x-2 bg-blue-800/80 border border-blue-700 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-amber-300 mb-6 shadow-md">
              <Sparkles className="w-4 h-4" />
              <span>Autonomous Engineering Institution | NAAC A++</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Empowering Minds, <span className="text-amber-400">Engineering the Future</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-200 mb-8 leading-relaxed">
              Welcome to St. Xavier Institute of Technology & Engineering (Smart Campus). A premier destination for world-class technical education, research innovation, and 100% placement excellence.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => setCurrentPage('departments')}
                className="bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold px-8 py-4 rounded-xl shadow-lg transition flex items-center justify-center space-x-2 text-base"
              >
                <span>Explore Programs</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={onOpenChat}
                className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold px-8 py-4 rounded-xl shadow-lg transition flex items-center justify-center space-x-2 text-base backdrop-blur-sm"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>Ask AI Assistant</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="bg-white border-b border-gray-200 shadow-sm relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 border-r last:border-r-0 border-gray-100">
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-900 mb-1">4,500+</div>
              <div className="text-sm font-medium text-gray-600 uppercase tracking-wider">Enrolled Engineers</div>
            </div>
            <div className="p-4 border-r last:border-r-0 border-gray-100">
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-900 mb-1">180+</div>
              <div className="text-sm font-medium text-gray-600 uppercase tracking-wider">Top Recruiters</div>
            </div>
            <div className="p-4 border-r last:border-r-0 border-gray-100">
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-900 mb-1">₹ 54.5L</div>
              <div className="text-sm font-medium text-gray-600 uppercase tracking-wider">Highest Package</div>
            </div>
            <div className="p-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-900 mb-1">94.2%</div>
              <div className="text-sm font-medium text-gray-600 uppercase tracking-wider">Placement Rate</div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
              About Smart Campus
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-6 leading-tight">
              A Legacy of Academic Rigor & Technological Innovation
            </h2>
            <p className="text-gray-700 text-base leading-relaxed mb-6">
              St. Xavier Institute of Technology & Engineering is spread across an expansive 75-acre smart campus equipped with advanced computing laboratories, high-speed Wi-Fi, incubation centers, and holistic recreational facilities.
            </p>
            <ul className="space-y-3 mb-8 text-gray-700 font-medium">
              <li className="flex items-center space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Autonomous status with industry-aligned curriculum</span>
              </li>
              <li className="flex items-center space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Eminent faculty with Ph.D.s from IITs, IISc, and global universities</span>
              </li>
              <li className="flex items-center space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>State-of-the-art research centers in AI, VLSI, IoT, and Robotics</span>
              </li>
            </ul>
            <button
              onClick={() => setCurrentPage('about')}
              className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-6 py-3 rounded-xl shadow-md transition flex items-center space-x-2"
            >
              <span>Read Full College Profile</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=800" 
              alt="Students on campus" 
              className="rounded-2xl shadow-2xl object-cover w-full h-[450px]"
            />
            <div className="absolute -bottom-6 -left-6 bg-amber-400 text-blue-950 p-6 rounded-2xl shadow-xl hidden sm:block">
              <div className="text-3xl font-extrabold">20+ Years</div>
              <div className="text-xs font-bold uppercase tracking-wider">Of Educational Excellence</div>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Departments */}
      <div className="bg-white py-20 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
              Academics
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-3">
              B.Tech Academic Departments
            </h2>
            <p className="text-gray-600">
              Explore our comprehensive undergraduate engineering branches designed for future industry leaders.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {departments.map((dept) => (
              <div
                key={dept.id}
                onClick={() => setCurrentPage('departments')}
                className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={dept.image}
                      alt={dept.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    />
                    <div className="absolute top-4 left-4 bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-lg shadow">
                      {dept.code}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-blue-950 mb-2 group-hover:text-blue-700 transition">
                      {dept.name}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed mb-4">
                      {dept.intro}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-0 flex items-center justify-between border-t border-gray-100 mt-auto">
                  <span className="text-xs font-semibold text-blue-800">{dept.duration}</span>
                  <span className="text-sm font-bold text-blue-900 flex items-center space-x-1 group-hover:translate-x-1 transition">
                    <span>View Curriculum</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => setCurrentPage('departments')}
              className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-8 py-3.5 rounded-xl shadow-md transition"
            >
              View All Departments & Labs
            </button>
          </div>
        </div>
      </div>

      {/* Latest Announcements & Events */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Announcements */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <h3 className="text-xl font-bold text-blue-950 flex items-center space-x-2">
                <Bell className="w-5 h-5 text-amber-500" />
                <span>Latest Announcements</span>
              </h3>
              <button
                onClick={() => setCurrentPage('students')}
                className="text-sm font-semibold text-blue-700 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-4">
              {announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 hover:bg-blue-50 transition">
                  <div className="flex items-center justify-between text-xs text-blue-800 font-semibold mb-1">
                    <span className="uppercase">{ann.category}</span>
                    <span>{ann.date}</span>
                  </div>
                  <h4 className="font-bold text-gray-900 text-base mb-1">{ann.title}</h4>
                  <p className="text-sm text-gray-600 line-clamp-2">{ann.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <h3 className="text-xl font-bold text-blue-950 flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span>Upcoming Events</span>
              </h3>
              <button
                onClick={() => setCurrentPage('events')}
                className="text-sm font-semibold text-blue-700 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-4">
              {events.slice(0, 3).map((ev) => (
                <div key={ev.id} className="flex items-center space-x-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition">
                  <div className="w-16 h-16 bg-blue-900 text-white rounded-xl flex flex-col items-center justify-center shrink-0 shadow-sm">
                    <span className="text-xs uppercase font-bold text-amber-400">{ev.date.split(' ')[0]}</span>
                    <span className="text-lg font-extrabold">{ev.date.split(' ')[1]?.replace(',', '')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-blue-700 uppercase">{ev.category}</span>
                    <h4 className="font-bold text-gray-900 text-base truncate">{ev.title}</h4>
                    <p className="text-xs text-gray-500">{ev.venue} • {ev.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
