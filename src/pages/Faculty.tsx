import React, { useEffect, useState } from 'react';
import { Search, Mail, Briefcase, GraduationCap, Award } from 'lucide-react';
import { Faculty as FacultyType } from '../types';

export const Faculty: React.FC = () => {
  const [facultyList, setFacultyList] = useState<FacultyType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  useEffect(() => {
    fetch('/api/faculty')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setFacultyList(data);
      })
      .catch(err => console.error(err));
  }, []);

  const filteredFaculty = facultyList.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          f.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          f.designation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === 'ALL' || f.department_code === deptFilter;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Faculty Directory
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            Meet Our Distinguished Faculty
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            Our professors and researchers bring decades of academic excellence, industry insight, and path-breaking research from IITs, IISc, and global institutions.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, specialization..."
              className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {['ALL', 'CSE', 'AIML', 'ECE', 'EEE', 'MECH', 'CIVIL'].map(code => (
              <button
                key={code}
                onClick={() => setDeptFilter(code)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                  deptFilter === code
                    ? 'bg-blue-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Faculty Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredFaculty.map((fac) => (
            <div
              key={fac.id}
              className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="h-64 overflow-hidden relative">
                  <img
                    src={fac.image}
                    alt={fac.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-lg shadow">
                    {fac.department_code}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-blue-950 mb-1">{fac.name}</h3>
                  <p className="text-xs font-bold text-blue-700 mb-2">{fac.designation}</p>
                  <p className="text-xs text-gray-600 mb-1 flex items-center space-x-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-gray-400" />
                    <span>{fac.qualification}</span>
                  </p>
                  <p className="text-xs text-gray-600 mb-1 flex items-center space-x-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                    <span>{fac.experience} Experience</span>
                  </p>
                  <p className="text-xs text-gray-600 mb-4 flex items-center space-x-1.5">
                    <Award className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{fac.specialization}</span>
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-0 border-t border-gray-100 mt-auto">
                <a
                  href={`mailto:${fac.email}`}
                  className="w-full bg-blue-50 hover:bg-blue-900 hover:text-white text-blue-900 text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center space-x-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span className="truncate">{fac.email}</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {filteredFaculty.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            No faculty members found matching your search criteria.
          </div>
        )}
      </div>
    </div>
  );
};
