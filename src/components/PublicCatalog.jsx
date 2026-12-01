import React, { useState } from 'react';
import { QrCode, Sprout } from 'lucide-react';
import { formatRp, getAvailableStock } from '../utils/calculations';

export default function PublicCatalog({ products, batches, gardenLogs, livestockLogs, orders, onSelectQR, onSubmitOrder }) {
  const [orderModal, setOrderModal] = useState(null);
  const [form, setForm] = useState({ name: '', wa: '', qty: 1, delivery: 'Ambil ke Rumah' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmitOrder(orderModal.product_id, form);
    setOrderModal(null);
    setForm({ name: '', wa: '', qty: 1, delivery: 'Ambil ke Rumah' });
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl p-6 border border-green-100 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <span className="bg-green-100 text-[#2D5A27] text-xs font-bold px-3 py-1 rounded-full">
            Segar Langsung dari Pekarangan Desa Sembung
          </span>
          <h2 className="text-2xl font-bold text-[#2D5A27] mt-2">Katalog Hasil Kebun & Ternak Naturnak</h2>
          <p className="text-sm text-gray-600 mt-1">
            Pesan lebih awal (Pre-Order) untuk kesegaran maksimal. Tersedia opsi <strong>ambil ke rumah</strong>, <strong>diantar sekitar</strong>, atau <strong>petik sendiri</strong>.
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-xl border border-green-200 text-xs text-gray-700 max-w-xs">
          <strong>Transparansi QR Code:</strong> Klik tombol <em>"Cek Asal & QR"</em> pada kartu produk untuk melihat asal panen, panduan simpan, dan pesan ulang.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => {
          const stock = getAvailableStock(p, gardenLogs, livestockLogs, orders);
          const batch = batches.find((b) => b.batch_id === p.source_batch_id) || {};
          return (
            <div key={p.product_id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-44 bg-green-50 overflow-hidden">
                  {p.photo_url ? (
                    <img src={p.photo_url} alt={p.product_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#2D5A27]/60 p-4 text-center">
                      <Sprout className="w-10 h-10 mb-1" />
                      <span className="text-[11px] font-medium">Pekarangan Naturnak ({p.business_unit})</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 right-3 flex justify-between items-center">
                    <span className="text-xs font-semibold bg-[#2D5A27]/90 text-white px-2.5 py-1 rounded-full">
                      {p.business_unit || 'Kebun'}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full shadow-sm ${stock > 0 ? 'bg-[#E9C46A] text-gray-900' : 'bg-red-500 text-white'}`}>
                      {stock > 0 ? `Stok: ${stock} ${p.unit}` : 'Pre-Order'}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-900">{p.product_name}</h3>
                  <div className="flex items-baseline justify-between my-2">
                    <span className="text-2xl font-extrabold text-[#2D5A27]">{formatRp(p.selling_price)}</span>
                    <span className="text-xs text-gray-500">per {p.unit}</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    {batch.qr_description || 'Dipanen segar langsung dari pekarangan rumah di Desa Sembung.'}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t flex gap-2">
                <button
                  onClick={() => onSelectQR({ prod: p, batch })}
                  className="flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-[#2D5A27] text-[#2D5A27] text-xs font-bold hover:bg-green-50"
                >
                  <QrCode className="w-4 h-4" /> Cek Asal & QR
                </button>
                <button
                  onClick={() => setOrderModal(p)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#2D5A27] text-white text-xs font-bold hover:bg-green-800"
                >
                  Pesan Pre-Order
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {orderModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl">
            <h3 className="text-lg font-bold text-[#2D5A27]">Pre-Order: {orderModal.product_name}</h3>
            <p className="text-xs text-gray-500">Harga: {formatRp(orderModal.selling_price)} / {orderModal.unit}</p>
            <input
              required
              placeholder="Nama Anda (contoh: Bu Made)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Nomor WhatsApp"
              value={form.wa}
              onChange={(e) => setForm({ ...form, wa: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="1"
                required
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={form.delivery}
                onChange={(e) => setForm({ ...form, delivery: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option>Ambil ke Rumah</option>
                <option>Diantar Sekitar</option>
                <option>Petik Sendiri</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOrderModal(null)} className="px-4 py-2 text-xs border rounded-lg">
                Batal
              </button>
              <button type="submit" className="px-4 py-2 text-xs bg-[#2D5A27] text-white font-bold rounded-lg">
                Kirim Pesanan
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
