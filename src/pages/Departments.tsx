import React, { useEffect, useState } from 'react';
import { BookOpen, Award, Users, ChevronRight, X, Mail, GraduationCap, Building2 } from 'lucide-react';
import { Department } from '../types';

export const Departments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  useEffect(() => {
    fetch('/api/departments')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDepartments(data);
      })
      .catch(err => console.error(err));
  }, []);

  const parseSubjects = (subjStr: string) => {
    try {
      const parsed = JSON.parse(subjStr);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // fallback
    }
    return subjStr.split(',');
  };

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Academic Offerings
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            B.Tech Academic Departments
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            Explore our state-of-the-art engineering departments offering industry-aligned curricula, world-class research facilities, and expert faculty.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {departments.map((dept) => (
            <div
              key={dept.id}
              onClick={() => setSelectedDept(dept)}
              className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="h-52 overflow-hidden relative">
                  <img
                    src={dept.image}
                    alt={dept.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-blue-900 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow">
                    {dept.code}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-blue-950 mb-2 group-hover:text-blue-700 transition">
                    {dept.name}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed mb-4">
                    {dept.intro}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-0 flex items-center justify-between border-t border-gray-100 mt-auto">
                <span className="text-xs font-semibold text-blue-800">{dept.duration}</span>
                <span className="text-sm font-bold text-blue-900 flex items-center space-x-1 group-hover:translate-x-1 transition">
                  <span>View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Department Detail Modal */}
      {selectedDept && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="relative h-64 sm:h-72">
              <img src={selectedDept.image} alt={selectedDept.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/40 to-transparent"></div>
              <button
                onClick={() => setSelectedDept(null)}
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white p-2.5 rounded-full backdrop-blur-md transition"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="bg-amber-500 text-blue-950 font-bold text-xs px-3 py-1 rounded-lg uppercase tracking-wider mb-2 inline-block">
                  {selectedDept.code} • {selectedDept.duration}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold">{selectedDept.name}</h2>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-10 space-y-8">
              {/* Overview */}
              <div>
                <h3 className="text-lg font-bold text-blue-950 mb-3 flex items-center space-x-2">
                  <BookOpen className="w-5 h-5 text-blue-900" />
                  <span>Course Overview</span>
                </h3>
                <p className="text-gray-700 text-base leading-relaxed">{selectedDept.overview}</p>
              </div>

              {/* HOD & Faculty */}
              <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center space-x-2">
                  <Users className="w-5 h-5 text-blue-900" />
                  <span>Head of Department</span>
                </h3>
                <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                  <img
                    src={selectedDept.hod_image}
                    alt={selectedDept.hod_name}
                    className="w-24 h-24 rounded-2xl object-cover shadow-md border-2 border-white"
                  />
                  <div>
                    <h4 className="font-bold text-lg text-gray-900">{selectedDept.hod_name}</h4>
                    <p className="text-sm font-semibold text-blue-800">{selectedDept.hod_qualification}</p>
                    <p className="text-xs text-gray-600 flex items-center space-x-1.5 mt-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{selectedDept.hod_email}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Subjects / Curriculum */}
              <div>
                <h3 className="text-lg font-bold text-blue-950 mb-4">Core Subjects & Curriculum</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {parseSubjects(selectedDept.subjects).map((subj: string, idx: number) => (
                    <div key={idx} className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-800 flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      <span>{subj}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Labs & Achievements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                  <h4 className="font-bold text-blue-950 mb-2 flex items-center space-x-2">
                    <Building2 className="w-5 h-5 text-blue-900" />
                    <span>Laboratory Facilities</span>
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{selectedDept.labs}</p>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                  <h4 className="font-bold text-blue-950 mb-2 flex items-center space-x-2">
                    <Award className="w-5 h-5 text-blue-900" />
                    <span>Department Achievements</span>
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{selectedDept.achievements}</p>
                </div>
              </div>

              {/* Close Button */}
              <div className="text-right pt-4 border-t border-gray-100">
                <button
                  onClick={() => setSelectedDept(null)}
                  className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-6 py-3 rounded-xl transition"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
