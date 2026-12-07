import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { GalleryItem } from '../types';

export const Gallery: React.FC = () => {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [activeImage, setActiveImage] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setGallery(data);
      })
      .catch(err => console.error(err));
  }, []);

  const filteredGallery = gallery.filter(g => filter === 'ALL' || g.category === filter);

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-blue-700 font-bold uppercase tracking-wider text-xs bg-blue-100 px-3 py-1 rounded-full">
            Visual Tour
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-4 mb-4">
            Smart Campus Gallery
          </h1>
          <p className="text-gray-600 text-base leading-relaxed">
            Take a visual journey through our state-of-the-art campus, advanced laboratories, libraries, classrooms, and student life.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-12 justify-center no-scrollbar">
          {['ALL', 'campus', 'classroom', 'laboratory', 'library', 'cultural', 'sports'].map(cat => (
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

        {/* Image Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredGallery.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveImage(item)}
              className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col justify-between"
            >
              <div className="h-64 overflow-hidden relative">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
                <div className="absolute top-4 left-4 bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-lg uppercase tracking-wider shadow">
                  {item.category}
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-blue-950 mb-1 group-hover:text-blue-700 transition">
                  {item.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeImage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setActiveImage(null)}
              className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-black text-white p-2.5 rounded-full transition"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="max-h-[70vh] bg-black flex items-center justify-center">
              <img src={activeImage.image_url} alt={activeImage.title} className="max-h-[70vh] object-contain w-full" />
            </div>
            <div className="p-8">
              <span className="bg-blue-100 text-blue-900 text-xs font-bold px-3 py-1 rounded-lg uppercase tracking-wider mb-2 inline-block">
                {activeImage.category}
              </span>
              <h3 className="text-2xl font-bold text-blue-950 mb-2">{activeImage.title}</h3>
              <p className="text-gray-600 text-base leading-relaxed">{activeImage.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
