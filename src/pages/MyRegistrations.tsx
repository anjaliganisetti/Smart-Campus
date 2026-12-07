import React, { useState } from 'react';
import { Ticket, Search, Calendar, CheckCircle2, AlertCircle, Download, User, Mail, Phone, Building } from 'lucide-react';
import { EventRegistration } from '../types';

export const MyRegistrations: React.FC = () => {
  const [emailQuery, setEmailQuery] = useState('');
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailQuery.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/registrations/student?email=${encodeURIComponent(emailQuery.trim())}`);
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data)) {
          setRegistrations(data);
          setSearched(true);
        }
      } else {
        setError(data.error || 'Failed to fetch registrations.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTicket = (reg: EventRegistration) => {
    const ticketContent = `
========================================
       SMART CAMPUS - EVENT TICKET
========================================
Registration ID : ${reg.registration_id}
Event Name      : ${reg.event_name}
Event Date      : ${reg.event_date}
Status          : ${reg.status}
----------------------------------------
Student Name    : ${reg.student_name}
Roll Number     : ${reg.roll_number}
Email           : ${reg.email}
Mobile          : ${reg.mobile}
Department      : ${reg.department} (${reg.year})
College         : ${reg.college_name}
Registration Date: ${reg.registration_date}
========================================
Please present this ticket at the venue.
    `;
    const blob = new Blob([ticketContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ticket_${reg.registration_id}.txt`;
    a.click();
  };

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="w-16 h-16 bg-blue-900 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Ticket className="w-8 h-8 text-amber-400" />
          </div>
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Student Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-3">
            My Event Registrations
          </h1>
          <p className="text-gray-600 text-base">
            Enter your registered email address to view all your event registrations, ticket details, and confirmations.
          </p>
        </div>

        {/* Search Box */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 mb-10">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
              <input
                type="email"
                required
                value={emailQuery}
                onChange={(e) => setEmailQuery(e.target.value)}
                placeholder="Enter your student email address..."
                className="w-full bg-gray-50 border border-gray-300 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-bold px-8 py-3.5 rounded-2xl transition shadow-md flex items-center justify-center space-x-2 shrink-0"
            >
              <Search className="w-5 h-5" />
              <span>{loading ? 'Searching...' : 'Find Registrations'}</span>
            </button>
          </form>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl text-sm flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results */}
        {searched && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-blue-950">
              Registrations for <span className="text-blue-700">{emailQuery}</span> ({registrations.length})
            </h2>

            {registrations.length > 0 ? (
              registrations.map(reg => (
                <div key={reg.id} className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{reg.status}</span>
                      </span>
                      <span className="text-xs font-mono font-bold bg-gray-100 text-gray-800 px-3 py-1 rounded-lg">
                        ID: {reg.registration_id}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold text-blue-950">{reg.event_name}</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-xs text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span>Event Date: <strong>{reg.event_date}</strong></span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-blue-600" />
                        <span>Student: <strong>{reg.student_name}</strong> ({reg.roll_number})</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Building className="w-4 h-4 text-blue-600" />
                        <span>Dept: <strong>{reg.department}</strong> ({reg.year})</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-blue-600" />
                        <span>Mobile: <strong>{reg.mobile}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 w-full md:w-auto">
                    <button
                      onClick={() => handleDownloadTicket(reg)}
                      className="w-full md:w-auto bg-blue-900 hover:bg-blue-800 text-white font-bold px-6 py-3.5 rounded-xl transition shadow-md flex items-center justify-center space-x-2 text-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Confirmation</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 text-gray-500">
                No event registrations found for this email address.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
