import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Lock, User, LogOut, Bell, Calendar, Users, BookOpen, 
  Award, Building2, MessageSquare, Plus, Trash2, Edit2, X, CheckCircle2, AlertCircle, Image as ImageIcon, Ticket, Download, Search 
} from 'lucide-react';
import { Announcement, EventItem, Faculty, Department, GalleryItem, ContactMessage, CollegeInfo, EventRegistration } from '../types';

export const Admin: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'announcements' | 'events' | 'faculty' | 'departments' | 'gallery' | 'messages' | 'registrations'>('announcements');
  
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [college, setCollege] = useState<CollegeInfo | null>(null);

  // Search & Filter for Registrations
  const [regSearch, setRegSearch] = useState('');
  const [regEventFilter, setRegEventFilter] = useState('ALL');

  // Modal / Form state for creating/editing
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'announcement' | 'event' | 'faculty' | 'department' | 'gallery'>('announcement');
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form fields
  const [formData, setFormData] = useState<any>({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) {
        setIsLoggedIn(true);
        loadAllData();
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Login failed. Please try again.');
    }
  };

  const loadAllData = () => {
    Promise.all([
      fetch('/api/announcements').then(res => res.json()),
      fetch('/api/events').then(res => res.json()),
      fetch('/api/faculty').then(res => res.json()),
      fetch('/api/departments').then(res => res.json()),
      fetch('/api/gallery').then(res => res.json()),
      fetch('/api/contact').then(res => res.json()),
      fetch('/api/registrations').then(res => res.json()),
      fetch('/api/college').then(res => res.json()),
    ]).then(([annData, evData, facData, deptData, galData, msgData, regData, colData]) => {
      if (Array.isArray(annData)) setAnnouncements(annData);
      if (Array.isArray(evData)) setEvents(evData);
      if (Array.isArray(facData)) setFaculty(facData);
      if (Array.isArray(deptData)) setDepartments(deptData);
      if (Array.isArray(galData)) setGallery(galData);
      if (Array.isArray(msgData)) setMessages(msgData);
      if (Array.isArray(regData)) setRegistrations(regData);
      if (colData) setCollege(colData);
    }).catch(err => console.error(err));
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadAllData();
    }
  }, [isLoggedIn]);

  const handleDelete = async (endpoint: string, id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/${endpoint}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openCreateModal = (type: 'announcement' | 'event' | 'faculty' | 'department' | 'gallery') => {
    setModalType(type);
    setEditingItem(null);
    setFormData({});
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let endpoint = '';
    if (modalType === 'announcement') endpoint = 'announcements';
    else if (modalType === 'event') endpoint = 'events';
    else if (modalType === 'faculty') endpoint = 'faculty';
    else if (modalType === 'department') endpoint = 'departments';
    else if (modalType === 'gallery') endpoint = 'gallery';

    const url = editingItem ? `/api/${endpoint}/${editingItem.id}` : `/api/${endpoint}`;
    const method = editingItem ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setModalOpen(false);
        loadAllData();
      } else {
        const errData = await res.json();
        alert(errData.error || 'Operation failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const exportRegistrationsCSV = () => {
    const headers = ['Registration ID', 'Student Name', 'Roll Number', 'Email', 'Mobile', 'College', 'Department', 'Year', 'Event Name', 'Event Date', 'Status'];
    const rows = registrations.map(r => [
      r.registration_id,
      r.student_name,
      r.roll_number,
      r.email,
      r.mobile,
      r.college_name,
      r.department,
      r.year,
      `"${r.event_name}"`,
      r.event_date,
      r.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Event_Registrations_SmartCampus.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRegistrations = registrations.filter(r => {
    const matchesSearch = r.student_name.toLowerCase().includes(regSearch.toLowerCase()) ||
                          r.roll_number.toLowerCase().includes(regSearch.toLowerCase()) ||
                          r.email.toLowerCase().includes(regSearch.toLowerCase()) ||
                          r.registration_id.toLowerCase().includes(regSearch.toLowerCase());
    const matchesEvent = regEventFilter === 'ALL' || r.event_name === regEventFilter;
    return matchesSearch && matchesEvent;
  });

  if (!isLoggedIn) {
    return (
      <div className="bg-gray-50 min-h-[80vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-200 p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-900 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-blue-950">Admin Portal Login</h2>
            <p className="text-sm text-gray-600 mt-1">St. Xavier Institute of Technology & Engineering</p>
          </div>

          {loginError && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl text-sm flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">Username</label>
              <div className="relative">
                <User className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-4 rounded-xl transition shadow-md"
            >
              Secure Login
            </button>
          </form>
          <div className="mt-6 text-center text-xs text-gray-400">
            Default Demo Credentials: <span className="font-semibold text-gray-600">admin / admin123</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-blue-900 text-white rounded-2xl flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-blue-950">Administrator Dashboard</h1>
              <p className="text-sm text-gray-600">Manage institutional data, announcements, events, and event registrations</p>
            </div>
          </div>
          <button
            onClick={() => setIsLoggedIn(false)}
            className="bg-red-50 hover:bg-red-100 text-red-700 font-bold px-6 py-3 rounded-xl transition flex items-center space-x-2 text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-blue-900 mb-1">{announcements.length}</div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Announcements</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-blue-900 mb-1">{events.length}</div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Campus Events</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-blue-900 mb-1">{registrations.length}</div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Event Registrations</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-blue-900 mb-1">{faculty.length}</div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Faculty Members</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-blue-900 mb-1">{messages.length}</div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Contact Inquiries</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {[
            { id: 'announcements', label: 'Announcements', icon: Bell },
            { id: 'events', label: 'Events', icon: Calendar },
            { id: 'registrations', label: 'Event Registrations', icon: Ticket },
            { id: 'faculty', label: 'Faculty', icon: Users },
            { id: 'departments', label: 'Departments', icon: BookOpen },
            { id: 'gallery', label: 'Gallery', icon: ImageIcon },
            { id: 'messages', label: 'Contact Messages', icon: MessageSquare },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition flex items-center space-x-2 shrink-0 shadow-sm ${
                  isActive
                    ? 'bg-blue-900 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
          {/* Announcements Tab */}
          {activeTab === 'announcements' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-blue-950">Manage Announcements</h3>
                <button
                  onClick={() => openCreateModal('announcement')}
                  className="bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Announcement</span>
                </button>
              </div>
              <div className="space-y-4">
                {announcements.map(ann => (
                  <div key={ann.id} className="border border-gray-200 rounded-2xl p-6 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2 text-xs text-blue-800 font-bold mb-1">
                        <span className="uppercase">{ann.category}</span>
                        <span>•</span>
                        <span>{ann.date}</span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-base">{ann.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{ann.content}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleDelete('announcements', ann.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 p-2.5 rounded-xl transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Events Tab */}
          {activeTab === 'events' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-blue-950">Manage Campus Events</h3>
                <button
                  onClick={() => openCreateModal('event')}
                  className="bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Event</span>
                </button>
              </div>
              <div className="space-y-4">
                {events.map(ev => (
                  <div key={ev.id} className="border border-gray-200 rounded-2xl p-6 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-blue-800 uppercase">{ev.category} • {ev.date}</span>
                      <h4 className="font-bold text-gray-900 text-base">{ev.title}</h4>
                      <p className="text-xs text-gray-600">Venue: {ev.venue}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleDelete('events', ev.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 p-2.5 rounded-xl transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Event Registrations Tab */}
          {activeTab === 'registrations' && (
            <div>
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-blue-950">Event Registrations ({filteredRegistrations.length})</h3>
                <button
                  onClick={exportRegistrationsCSV}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-5 py-3 rounded-xl transition flex items-center space-x-2 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              </div>

              {/* Search & Filter */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="relative">
                  <Search className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    placeholder="Search by student name, roll number, email, ID..."
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                </div>

                <div>
                  <select
                    value={regEventFilter}
                    onChange={(e) => setRegEventFilter(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
                  >
                    <option value="ALL">All Events</option>
                    {events.map(ev => (
                      <option key={ev.id} value={ev.title}>{ev.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Registrations List / Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 text-xs uppercase tracking-wider border-b border-gray-200">
                      <th className="p-4">Reg ID</th>
                      <th className="p-4">Student Name</th>
                      <th className="p-4">Roll Number</th>
                      <th className="p-4">Event</th>
                      <th className="p-4">Dept & Year</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-sm">
                    {filteredRegistrations.map(reg => (
                      <tr key={reg.id} className="hover:bg-gray-50 transition">
                        <td className="p-4 font-mono font-bold text-blue-900 text-xs">{reg.registration_id}</td>
                        <td className="p-4 font-bold text-gray-900">{reg.student_name}</td>
                        <td className="p-4 text-gray-600 font-medium">{reg.roll_number}</td>
                        <td className="p-4 text-blue-950 font-semibold">{reg.event_name}</td>
                        <td className="p-4 text-gray-600">{reg.department} ({reg.year})</td>
                        <td className="p-4 text-xs text-gray-600">
                          <div>{reg.email}</div>
                          <div>{reg.mobile}</div>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleDelete('registrations', reg.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-700 p-2 rounded-xl transition"
                            title="Delete Registration"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredRegistrations.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-500">
                          No event registrations found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Faculty Tab */}
          {activeTab === 'faculty' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-blue-950">Manage Faculty Members</h3>
                <button
                  onClick={() => openCreateModal('faculty')}
                  className="bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Faculty</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {faculty.map(fac => (
                  <div key={fac.id} className="border border-gray-200 rounded-2xl p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img src={fac.image} alt={fac.name} className="w-14 h-14 rounded-xl object-cover" />
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{fac.name}</h4>
                        <p className="text-xs text-blue-800 font-semibold">{fac.designation} ({fac.department_code})</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete('faculty', fac.id)}
                      className="bg-red-50 hover:bg-red-100 text-red-700 p-2 rounded-xl transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Departments Tab */}
          {activeTab === 'departments' && (
            <div>
              <h3 className="text-xl font-bold text-blue-950 mb-6">Academic Departments</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {departments.map(dept => (
                  <div key={dept.id} className="border border-gray-200 rounded-2xl p-6">
                    <span className="text-xs font-bold text-blue-800 uppercase">{dept.code}</span>
                    <h4 className="font-bold text-gray-900 text-base mb-1">{dept.name}</h4>
                    <p className="text-xs text-gray-600 line-clamp-2">{dept.intro}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gallery Tab */}
          {activeTab === 'gallery' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-blue-950">Manage Gallery Photographs</h3>
                <button
                  onClick={() => openCreateModal('gallery')}
                  className="bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Photograph</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {gallery.map(item => (
                  <div key={item.id} className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <img src={item.image_url} alt={item.title} className="w-full h-36 object-cover" />
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-gray-900">{item.title}</h4>
                        <span className="text-xs text-blue-800 font-semibold uppercase">{item.category}</span>
                      </div>
                      <button
                        onClick={() => handleDelete('gallery', item.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 p-2 rounded-xl transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Messages Tab */}
          {activeTab === 'messages' && (
            <div>
              <h3 className="text-xl font-bold text-blue-950 mb-6">Contact Form Inquiries</h3>
              <div className="space-y-4">
                {messages.map(msg => (
                  <div key={msg.id} className="border border-gray-200 rounded-2xl p-6 flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-1">
                        <span className="font-bold text-gray-900 text-base">{msg.name}</span>
                        <span className="text-xs text-gray-500">({msg.email})</span>
                        <span className="text-xs text-blue-800 font-semibold">• {msg.created_at}</span>
                      </div>
                      <h4 className="font-semibold text-blue-950 text-sm mb-2">Subject: {msg.subject}</h4>
                      <p className="text-sm text-gray-700">{msg.message}</p>
                    </div>
                    <button
                      onClick={() => handleDelete('contact', msg.id)}
                      className="bg-red-50 hover:bg-red-100 text-red-700 p-2.5 rounded-xl transition shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="text-center py-8 text-gray-500">No contact messages received yet.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-blue-950 uppercase tracking-wider">Add {modalType}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {modalType === 'announcement' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Title</label>
                    <input type="text" required value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Category</label>
                    <select value={formData.category || 'general'} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm">
                      <option value="exam">Exam</option>
                      <option value="holiday">Holiday</option>
                      <option value="event">Event</option>
                      <option value="placement">Placement</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Content</label>
                    <textarea rows={3} required value={formData.content || ''} onChange={e => setFormData({ ...formData, content: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm"></textarea>
                  </div>
                </>
              )}

              {modalType === 'event' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Event Title</label>
                    <input type="text" required value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Category</label>
                    <select value={formData.category || 'technical'} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm">
                      <option value="technical">Technical</option>
                      <option value="workshop">Workshop</option>
                      <option value="hackathon">Hackathon</option>
                      <option value="cultural">Cultural</option>
                      <option value="seminar">Seminar</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Date</label>
                    <input type="text" required placeholder="April 15, 2026" value={formData.date || ''} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Venue</label>
                    <input type="text" required placeholder="Main Auditorium" value={formData.venue || ''} onChange={e => setFormData({ ...formData, venue: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Image URL</label>
                    <input type="text" required value={formData.image || ''} onChange={e => setFormData({ ...formData, image: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Description</label>
                    <textarea rows={2} required value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm"></textarea>
                  </div>
                </>
              )}

              {modalType === 'faculty' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Full Name</label>
                    <input type="text" required value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Designation</label>
                    <input type="text" required placeholder="Professor" value={formData.designation || ''} onChange={e => setFormData({ ...formData, designation: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Department Code</label>
                    <select value={formData.department_code || 'CSE'} onChange={e => setFormData({ ...formData, department_code: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm">
                      <option value="CSE">CSE</option>
                      <option value="AIML">AIML</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                      <option value="MECH">MECH</option>
                      <option value="CIVIL">CIVIL</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Qualification</label>
                    <input type="text" required placeholder="Ph.D. IIT" value={formData.qualification || ''} onChange={e => setFormData({ ...formData, qualification: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Experience</label>
                    <input type="text" required placeholder="10 Years" value={formData.experience || ''} onChange={e => setFormData({ ...formData, experience: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Specialization</label>
                    <input type="text" required value={formData.specialization || ''} onChange={e => setFormData({ ...formData, specialization: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Email</label>
                    <input type="email" required value={formData.email || ''} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Image URL</label>
                    <input type="text" required value={formData.image || ''} onChange={e => setFormData({ ...formData, image: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                </>
              )}

              {modalType === 'gallery' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Title</label>
                    <input type="text" required value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Category</label>
                    <select value={formData.category || 'campus'} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm">
                      <option value="campus">Campus</option>
                      <option value="classroom">Classroom</option>
                      <option value="laboratory">Laboratory</option>
                      <option value="library">Library</option>
                      <option value="cultural">Cultural</option>
                      <option value="sports">Sports</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Image URL</label>
                    <input type="text" required value={formData.image_url || ''} onChange={e => setFormData({ ...formData, image_url: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Description</label>
                    <input type="text" required value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-blue-900 text-white text-sm font-bold shadow hover:bg-blue-800">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
