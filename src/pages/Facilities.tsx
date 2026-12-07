import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2 } from 'lucide-react';
import { Facility } from '../types';

export const Facilities: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);

  useEffect(() => {
    fetch('/api/facilities')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setFacilities(data);
      })
      .catch(err => console.error(err));
  }, []);

  const parseFeatures = (str: string) => {
    try {
      const p = JSON.parse(str);
      if (Array.isArray(p)) return p;
    } catch {}
    return [];
  };

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Infrastructure & Amenities
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            World-Class Campus Facilities
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            Our 75-acre smart campus offers cutting-edge infrastructure designed to nurture academic inquiry, physical wellness, and holistic student life.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {facilities.map((fac) => {
            const features = parseFeatures(fac.features);
            return (
              <div
                key={fac.id}
                className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="h-56 overflow-hidden relative">
                    <img
                      src={fac.image}
                      alt={fac.name}
                      className="w-full h-full object-cover hover:scale-110 transition duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-blue-950 mb-3">{fac.name}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">{fac.description}</p>
                    <div className="space-y-2">
                      {features.map((feat: string, idx: number) => (
                        <div key={idx} className="flex items-center space-x-2 text-xs font-semibold text-gray-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
