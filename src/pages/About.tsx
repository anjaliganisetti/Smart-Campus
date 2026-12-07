import React, { useEffect, useState } from 'react';
import { Building2, Award, Target, Eye, BookOpen, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CollegeInfo } from '../types';

export const About: React.FC = () => {
  const [college, setCollege] = useState<CollegeInfo | null>(null);

  useEffect(() => {
    fetch('/api/college')
      .then(res => res.json())
      .then(data => setCollege(data))
      .catch(err => console.error(err));
  }, []);

  if (!college) return <div className="py-32 text-center text-gray-500">Loading college profile...</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Institutional Profile
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            About {college.name}
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            {college.tagline}
          </p>
        </div>

        {/* Main Introduction Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden mb-16 p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-center">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-blue-950 mb-4">Overview</h2>
              <p className="text-gray-700 text-base leading-relaxed mb-6">
                {college.about}
              </p>
              <h3 className="text-xl font-bold text-blue-950 mb-3">Our History</h3>
              <p className="text-gray-700 text-base leading-relaxed">
                {college.history}
              </p>
            </div>
            <div className="bg-blue-900 text-white p-8 rounded-2xl shadow-xl">
              <div className="flex items-center space-x-3 mb-6">
                <ShieldCheck className="w-8 h-8 text-amber-400" />
                <h3 className="text-xl font-bold">Accreditations</h3>
              </div>
              <p className="text-blue-100 text-sm leading-relaxed mb-6">
                {college.accreditations}
              </p>
              <div className="border-t border-blue-800 pt-4 text-xs text-blue-200">
                Autonomous Status conferred by University Grants Commission (UGC).
              </div>
            </div>
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-blue-100 text-blue-900 rounded-2xl flex items-center justify-center font-bold mb-6">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-blue-950 mb-4">Our Vision</h3>
              <p className="text-gray-700 text-base leading-relaxed">
                {college.vision}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-amber-100 text-amber-900 rounded-2xl flex items-center justify-center font-bold mb-6">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-blue-950 mb-4">Our Mission</h3>
              <p className="text-gray-700 text-base leading-relaxed whitespace-pre-line">
                {college.mission}
              </p>
            </div>
          </div>
        </div>

        {/* Objectives & Goals */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 sm:p-12">
          <h3 className="text-2xl font-bold text-blue-950 mb-6 flex items-center space-x-3">
            <Award className="w-7 h-7 text-blue-900" />
            <span>Key Institutional Objectives</span>
          </h3>
          <p className="text-gray-700 text-base leading-relaxed whitespace-pre-line bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
            {college.objectives}
          </p>
        </div>
      </div>
    </div>
  );
};
