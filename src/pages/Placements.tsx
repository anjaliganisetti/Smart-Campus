import React, { useEffect, useState } from 'react';
import { Award, TrendingUp, Building2, CheckCircle2, Briefcase } from 'lucide-react';
import { PlacementInfo } from '../types';

export const Placements: React.FC = () => {
  const [placement, setPlacement] = useState<PlacementInfo | null>(null);

  useEffect(() => {
    fetch('/api/placements')
      .then(res => res.json())
      .then(data => setPlacement(data))
      .catch(err => console.error(err));
  }, []);

  if (!placement) return <div className="py-32 text-center text-gray-500">Loading placement details...</div>;

  const parseArray = (str: string) => {
    try {
      const p = JSON.parse(str);
      if (Array.isArray(p)) return p;
    } catch {}
    return [];
  };

  const companies = parseArray(placement.companies);
  const training = parseArray(placement.training_programs);

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Career & Placements
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            Placement Excellence & Statistics ({placement.year})
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            {placement.overview}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-8 shadow-xl flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block mb-1">Highest Package</span>
              <div className="text-4xl sm:text-5xl font-extrabold">{placement.highest_package}</div>
            </div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <TrendingUp className="w-8 h-8 text-amber-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-8 shadow-xl flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block mb-1">Average Package</span>
              <div className="text-4xl sm:text-5xl font-extrabold">{placement.average_package}</div>
            </div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <Award className="w-8 h-8 text-amber-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-8 shadow-xl flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block mb-1">Placement Rate</span>
              <div className="text-4xl sm:text-5xl font-extrabold">{placement.total_placed}</div>
            </div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <Briefcase className="w-8 h-8 text-amber-400" />
            </div>
          </div>
        </div>

        {/* Top Recruiters */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 sm:p-12 mb-16">
          <h3 className="text-2xl font-bold text-blue-950 mb-8 text-center flex items-center justify-center space-x-2">
            <Building2 className="w-7 h-7 text-blue-900" />
            <span>Top Recruiting Partners</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-6">
            {companies.map((comp: string, idx: number) => (
              <div key={idx} className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition flex items-center justify-center">
                <span className="font-extrabold text-blue-950 text-base">{comp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Training Programs */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 sm:p-12">
          <h3 className="text-2xl font-bold text-blue-950 mb-6 flex items-center space-x-3">
            <Award className="w-7 h-7 text-blue-900" />
            <span>Rigorous Training Programs</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {training.map((prog: string, idx: number) => (
              <div key={idx} className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6 flex items-start space-x-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <span className="font-bold text-gray-900 text-base">{prog}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
