import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, User, ArrowRight, X, CheckCircle2, AlertCircle, Download, Ticket } from 'lucide-react';
import { EventItem } from '../types';

export const Events: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filter, setFilter] = useState('ALL');

  // Registration Modal State
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    student_name: '',
    roll_number: '',
    email: '',
    mobile: '',
    college_name: 'St. Xavier Institute of Technology & Engineering',
    department: 'CSE',
    year: '3rd Year'
  });

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<{ message: string; registration_id: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/events')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setEvents(data);
      })
      .catch(err => console.error(err));
  }, []);

  const filteredEvents = events.filter(e => filter === 'ALL' || e.category === filter);

  const openRegisterModal = (ev: EventItem) => {
    setSelectedEvent(ev);
    setSuccessData(null);
    setErrorMsg('');
    setRegisterModalOpen(true);
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateMobile = (mobile: string) => {
    return /^\d{10}$/.test(mobile.replace(/[^0-9]/g, ''));
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.student_name || !formData.roll_number || !formData.email || !formData.mobile || !formData.college_name) {
      setErrorMsg('All required fields must be completed.');
      return;
    }

    if (!validateEmail(formData.email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!validateMobile(formData.mobile)) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!selectedEvent) return;

    setLoading(true);

    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          event_id: selectedEvent.id,
          event_name: selectedEvent.title,
          event_date: selectedEvent.date
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessData({
          message: data.message || `Congratulations! Your registration for ${selectedEvent.title} has been completed successfully.`,
          registration_id: data.registration_id
        });
      } else {
        setErrorMsg(data.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setErrorMsg('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTicket = () => {
    if (!selectedEvent || !successData) return;
    const ticketContent = `
========================================
       SMART CAMPUS - EVENT TICKET
========================================
Registration ID : ${successData.registration_id}
Event Name      : ${selectedEvent.title}
Event Date      : ${selectedEvent.date}
Status          : Confirmed
----------------------------------------
Student Name    : ${formData.student_name}
Roll Number     : ${formData.roll_number}
Email           : ${formData.email}
Mobile          : ${formData.mobile}
Department      : ${formData.department} (${formData.year})
College         : ${formData.college_name}
========================================
Please present this ticket at the venue.
    `;
    const blob = new Blob([ticketContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ticket_${successData.registration_id}.txt`;
    a.click();
  };

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Campus Life
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            Events, Workshops & Hackathons
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            Stay updated with upcoming technical symposiums, coding hackathons, cultural festivals, and keynote guest lectures.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-12 justify-center no-scrollbar">
          {['ALL', 'technical', 'workshop', 'hackathon', 'cultural', 'seminar'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition shadow-sm ${
                filter === cat
                  ? 'bg-blue-900 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="h-64 overflow-hidden relative">
                  <img src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-lg uppercase tracking-wider shadow">
                    {ev.category}
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex items-center space-x-4 text-xs font-semibold text-blue-800 mb-3">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>{ev.date}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span>{ev.time}</span>
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-blue-950 mb-3">{ev.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">{ev.description}</p>
                  
                  <div className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-600 font-medium">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>Venue: {ev.venue}</span>
                    </div>
                    {ev.speaker && (
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span>Speaker / Guest: {ev.speaker}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="px-8 pb-8 pt-0 mt-auto">
                <button
                  onClick={() => openRegisterModal(ev)}
                  className="w-full bg-blue-900 hover:bg-blue-800 text-white text-sm font-bold py-3.5 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Register for Event</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Registration Modal */}
      {registerModalOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-8 relative animate-in zoom-in-95 duration-200 my-8">
            <button
              onClick={() => setRegisterModalOpen(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition"
            >
              <X className="w-6 h-6" />
            </button>

            {!successData ? (
              <div>
                <div className="mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    Event Registration Portal
                  </span>
                  <h2 className="text-2xl font-extrabold text-blue-950 mt-2">{selectedEvent.title}</h2>
                  <p className="text-xs text-gray-500 mt-1">Date: {selectedEvent.date} • Venue: {selectedEvent.venue}</p>
                </div>

                {errorMsg && (
                  <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl text-sm flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSubmitRegistration} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Student Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.student_name}
                      onChange={e => setFormData({ ...formData, student_name: e.target.value })}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Roll Number *</label>
                      <input
                        type="text"
                        required
                        value={formData.roll_number}
                        onChange={e => setFormData({ ...formData, roll_number: e.target.value })}
                        placeholder="e.g. 22B81A0501"
                        className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={formData.mobile}
                        onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                        placeholder="10-digit mobile"
                        className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="student@smartcampus.edu.in"
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">College Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.college_name}
                      onChange={e => setFormData({ ...formData, college_name: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Department *</label>
                      <select
                        value={formData.department}
                        onChange={e => setFormData({ ...formData, department: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
                      >
                        <option value="CSE">CSE</option>
                        <option value="AIML">AI & ML</option>
                        <option value="ECE">ECE</option>
                        <option value="EEE">EEE</option>
                        <option value="Mechanical">Mechanical</option>
                        <option value="Civil">Civil</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Year of Study *</label>
                      <select
                        value={formData.year}
                        onChange={e => setFormData({ ...formData, year: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                      </select>
                    </div>
                  </div>

                  {/* Read-only Event info */}
                  <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 text-xs space-y-1 text-gray-700">
                    <div><strong>Event Name:</strong> {selectedEvent.title}</div>
                    <div><strong>Event Date:</strong> {selectedEvent.date}</div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition shadow-md flex items-center justify-center space-x-2 mt-6"
                  >
                    <Ticket className="w-5 h-5" />
                    <span>{loading ? 'Submitting Registration...' : 'Submit Registration'}</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-6 space-y-6">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-12 h-12" />
                </div>

                <div>
                  <h3 className="text-2xl font-extrabold text-blue-950 mb-2">Registration Successful!</h3>
                  <p className="text-sm text-gray-600 leading-relaxed bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
                    {successData.message}
                  </p>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-left space-y-2 text-xs text-gray-700">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Registration ID:</span>
                    <span className="font-mono font-bold text-blue-900">{successData.registration_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Event Name:</span>
                    <span className="font-bold">{selectedEvent.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Student Name:</span>
                    <span className="font-bold">{formData.student_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Roll Number:</span>
                    <span className="font-bold">{formData.roll_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Department:</span>
                    <span className="font-bold">{formData.department} ({formData.year})</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    onClick={handleDownloadTicket}
                    className="flex-1 bg-blue-900 hover:bg-blue-800 text-white font-bold py-3.5 rounded-xl transition shadow-md flex items-center justify-center space-x-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Confirmation</span>
                  </button>
                  <button
                    onClick={() => setRegisterModalOpen(false)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3.5 rounded-xl transition text-sm"
                  >
                    Close Window
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
