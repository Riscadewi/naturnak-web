import React from 'react';
import { Sprout, ShoppingCart, LayoutDashboard } from 'lucide-react';

export default function Navbar({ view, setView }) {
  return (
    <header className="bg-[#2D5A27] text-white sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2.5">
          <Sprout className="w-7 h-7 text-[#E9C46A]" />
          <div>
            <h1 className="font-bold text-lg leading-tight">NATURNAK</h1>
            <p className="text-[11px] text-green-200">Dari Pekarangan, Tumbuh Hasil dan Peluang Usaha</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setView('public')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
              view === 'public' ? 'bg-[#E9C46A] text-gray-900' : 'bg-green-800 hover:bg-green-700'
            }`}
          >
            <ShoppingCart className="w-4 h-4" /> Katalog & QR Publik
          </button>
          <button
            onClick={() => setView('admin')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
              view === 'admin' ? 'bg-[#E9C46A] text-gray-900' : 'bg-green-800 hover:bg-green-700'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard Admin
          </button>
        </div>
      </div>
    </header>
  );
}