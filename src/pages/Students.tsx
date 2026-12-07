import React, { useEffect, useState } from 'react';
import { Calendar, Clock, FileText, Award, Bell, ShieldCheck, Download } from 'lucide-react';
import { StudentInfo } from '../types';

export const Students: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'timetable' | 'exam_schedule' | 'results' | 'notifications' | 'regulations'>('calendar');
  const [items, setItems] = useState<StudentInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/students?category=${activeTab}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setItems(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [activeTab]);

  const tabs = [
    { id: 'calendar', label: 'Academic Calendar', icon: Calendar },
    { id: 'timetable', label: 'Class Timetable', icon: Clock },
    { id: 'exam_schedule', label: 'Exam Schedule', icon: FileText },
    { id: 'results', label: 'Examination Results', icon: Award },
    { id: 'notifications', label: 'Student Notifications', icon: Bell },
    { id: 'regulations', label: 'Academic Regulations', icon: ShieldCheck },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Student Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            Academic Information & Resources
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            Access academic calendars, class timetables, examination schedules, grade cards, and institutional regulations in one convenient hub.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-5 py-3 rounded-2xl text-sm font-bold transition flex items-center space-x-2 shrink-0 shadow-sm ${
                  isActive
                    ? 'bg-blue-900 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-900 border border-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content List */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-16 text-gray-500">Loading information...</div>
          ) : items.length > 0 ? (
            items.map(item => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="bg-blue-100 text-blue-900 text-xs font-bold px-3 py-1 rounded-lg uppercase tracking-wider">
                      {item.category.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-500 font-medium">Published: {item.date}</span>
                  </div>
                  <h3 className="text-xl font-bold text-blue-950">{item.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                </div>
                <div>
                  <a
                    href={item.file_url || '#'}
                    onClick={(e) => { e.preventDefault(); alert('Downloading academic document...'); }}
                    className="bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold px-6 py-3 rounded-xl transition flex items-center space-x-2 shadow-md shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 text-gray-500 bg-white rounded-3xl border border-gray-200 shadow-sm">
              No records found for this category.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
