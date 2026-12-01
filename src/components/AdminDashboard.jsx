import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { formatRp, getAvailableStock, calculateFinancials } from '../utils/calculations';

export default function AdminDashboard({ data, onUpdatePayment, onAddRecord }) {
  const [activeTab, setActiveTab] = useState('products');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({});

  const { suppliers, expenses, batches, gardenLogs, livestockLogs, products, orders } = data;
  const fin = calculateFinancials(expenses, products, orders);

  const tabs = [
    ['suppliers', '1. Daftar Toko & Mitra'],
    ['expenses', '2. Catatan Modal & Biaya'],
    ['batches', '3. Kelompok Kebun & Ternak'],
    ['garden', '4. Catatan Panen Kebun'],
    ['livestock', '5. Catatan Panen Ternak'],
    ['products', '6. Harga Jual & Balik Modal'],
    ['orders', '7. Daftar Pesanan Pembeli'],
  ];

  const handleSave = async (e) => {
    e.preventDefault();
    await onAddRecord(activeTab, formData);
    setFormData({});
    setShowForm(false);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-3">
        <div className="bg-white p-3.5 rounded-xl border shadow-sm">
          <p className="text-[11px] text-gray-500">Modal Kandang, Bibit & Alat</p>
          <p className="text-base font-extrabold mt-1 text-gray-900">{formatRp(fin.fixedAssetCost)}</p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border shadow-sm">
          <p className="text-[11px] text-gray-500">Listrik, Air & Kuota / Bln</p>
          <p className="text-base font-extrabold mt-1 text-gray-900">{formatRp(fin.monthlyOverhead)}</p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border shadow-sm">
          <p className="text-[11px] text-gray-500">Belanja Pakan & Kemasan</p>
          <p className="text-base font-extrabold mt-1 text-gray-900">{formatRp(fin.varCost)}</p>
        </div>
        <div className="bg-green-50 p-3.5 rounded-xl border border-green-200 shadow-sm">
          <p className="text-[11px] text-gray-600">Uang Masuk (Lunas)</p>
          <p className="text-base font-extrabold text-green-700 mt-1">{formatRp(fin.omzetLunas)}</p>
        </div>
        <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 shadow-sm">
          <p className="text-[11px] text-gray-600">Pesanan Belum Dibayar</p>
          <p className="text-base font-extrabold text-amber-700 mt-1">{formatRp(fin.piutangPO)}</p>
        </div>
        <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-300 shadow-sm">
          <p className="text-[11px] text-gray-600">Untung Bersih Usaha</p>
          <p className="text-base font-extrabold text-[#2D5A27] mt-1">{formatRp(fin.labaOperasional)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-200">
          <p className="text-[11px] text-blue-800 font-semibold">Minimal Jual Tutup Listrik/Air (BEP)</p>
          <p className="text-sm font-extrabold text-blue-950 mt-0.5">{formatRp(fin.bepOperasionalRp)} / bulan</p>
        </div>
        <div className="bg-indigo-50/70 p-3 rounded-xl border border-indigo-200">
          <p className="text-[11px] text-indigo-800 font-semibold">Target Jual Balik Modal Alat & Kandang</p>
          <p className="text-sm font-extrabold text-indigo-950 mt-0.5">{formatRp(fin.bepInvestasiRp)} (total)</p>
        </div>
        <div className="bg-teal-50/70 p-3 rounded-xl border border-teal-200">
          <p className="text-[11px] text-teal-800 font-semibold">Perkiraan Waktu Balik Modal</p>
          <p className="text-sm font-extrabold text-teal-950 mt-0.5">± {fin.paybackAsetBulan} bulan</p>
        </div>
        <div className="bg-red-50/70 p-3 rounded-xl border border-red-200">
          <p className="text-[11px] text-red-800 font-semibold">Dipakai Sendiri / Rusak</p>
          <p className="text-sm font-extrabold text-red-700 mt-0.5">{formatRp(fin.bebanSusutKonsumsi)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b pb-3 items-center">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => { setActiveTab(key); setShowForm(false); setFormData({}); }}
            className={`px-3 py-2 rounded-lg text-xs font-bold ${activeTab === key ? 'bg-[#2D5A27] text-white' : 'bg-white border text-gray-700 hover:bg-green-50'}`}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => setShowForm(!showForm)}
          className="ml-auto flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-bold bg-[#E9C46A] text-gray-900 shadow-sm hover:brightness-95"
        >
          <Plus className="w-4 h-4" /> {showForm ? 'Tutup Form' : '+ Tambah Catatan Baru'}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleSave} className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-6 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          {activeTab === 'suppliers' && (
            <>
              <input required placeholder="Nama Toko / Peternakan Mitra" onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })} className="border bg-white rounded-lg p-2" />
              <select onChange={(e) => setFormData({ ...formData, sales_channel: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="Offline">Beli Langsung (Offline)</option><option value="Online">Beli Online</option>
              </select>
              <input required placeholder="Barang yang Dibeli (Pakan / Bibit)" onChange={(e) => setFormData({ ...formData, item_category: e.target.value })} className="border bg-white rounded-lg p-2" />
              <select onChange={(e) => setFormData({ ...formData, quality_rating: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="Recommended">Bagus (Recommended)</option><option value="Cukup Baik">Cukup Baik</option><option value="Blacklist">Kurang Bagus</option>
              </select>
            </>
          )}

          {activeTab === 'expenses' && (
            <>
              <select onChange={(e) => setFormData({ ...formData, business_unit: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="Kebun">Untuk: Kebun</option><option value="Ternak">Untuk: Ternak Ayam</option><option value="Umum">Untuk: Umum</option>
              </select>
              <select onChange={(e) => setFormData({ ...formData, cost_type: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="Biaya Variabel">Belanja Pakan / Bibit / Kemasan</option>
                <option value="Investasi Aset">Modal Kandang / Alat / Bibit Awal</option>
                <option value="Overhead Bulanan">Biaya Rutin Listrik / Air / Kuota</option>
              </select>
              <input required placeholder="Nama Barang (contoh: Pakan Sentrat 5kg)" onChange={(e) => setFormData({ ...formData, item_name: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required type="number" placeholder="Total Harga (Rp)" onChange={(e) => setFormData({ ...formData, total_cost: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input placeholder="Catatan Tambahan (contoh: Beli di toko Mengwi)" onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="border bg-white rounded-lg p-2 md:col-span-4" />
            </>
          )}

          {activeTab === 'batches' && (
            <>
              <input required placeholder="Kode Kelompok (contoh: KBN-03)" onChange={(e) => setFormData({ ...formData, batch_id: e.target.value.toUpperCase() })} className="border bg-white rounded-lg p-2" />
              <select onChange={(e) => setFormData({ ...formData, business_unit: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="Kebun">Kebun</option><option value="Ternak">Ternak</option>
              </select>
              <input required placeholder="Nama Tanaman / Ternak" onChange={(e) => setFormData({ ...formData, batch_name: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required placeholder="Info Perawatan untuk Pembeli (QR)" onChange={(e) => setFormData({ ...formData, qr_description: e.target.value })} className="border bg-white rounded-lg p-2" />
            </>
          )}

          {activeTab === 'garden' && (
            <>
              <select required onChange={(e) => setFormData({ ...formData, batch_id: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="">-- Pilih Kelompok Kebun --</option>
                {batches.filter((b) => b.business_unit === 'Kebun').map((b) => <option key={b.batch_id} value={b.batch_id}>{b.batch_id} - {b.batch_name}</option>)}
              </select>
              <input required placeholder="Kegiatan (contoh: Panen Pagi / Pupuk)" onChange={(e) => setFormData({ ...formData, activity_type: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required type="number" placeholder="Jumlah Hasil Panen" onChange={(e) => setFormData({ ...formData, harvest_qty: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required placeholder="Satuan (Ikat / Bungkus)" onChange={(e) => setFormData({ ...formData, unit: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input placeholder="Catatan Kebun (contoh: Kondisi daun segar, bebas hama)" onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="border bg-white rounded-lg p-2 md:col-span-4" />
            </>
          )}

          {activeTab === 'livestock' && (
            <>
              <select required onChange={(e) => setFormData({ ...formData, batch_id: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="">-- Pilih Kelompok Ternak --</option>
                {batches.filter((b) => b.business_unit === 'Ternak').map((b) => <option key={b.batch_id} value={b.batch_id}>{b.batch_id} - {b.batch_name}</option>)}
              </select>
              <input type="number" placeholder="Pakan Diberikan (Gram)" onChange={(e) => setFormData({ ...formData, external_feed_gram: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required type="number" placeholder="Jumlah Panen Telur (Mika)" onChange={(e) => setFormData({ ...formData, harvest_qty: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required placeholder="Satuan (Mika)" onChange={(e) => setFormData({ ...formData, unit: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input placeholder="Catatan Ternak (contoh: 10 ayam sehat, 8 butir utuh)" onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="border bg-white rounded-lg p-2 md:col-span-4" />
            </>
          )}

          {activeTab === 'products' && (
            <>
              <input required placeholder="Nama Produk Jual" onChange={(e) => setFormData({ ...formData, product_name: e.target.value })} className="border bg-white rounded-lg p-2" />
              <select required onChange={(e) => setFormData({ ...formData, source_batch_id: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="">-- Pilih Asal Kebun/Ternak --</option>
                {batches.map((b) => <option key={b.batch_id} value={b.batch_id}>{b.batch_id} - {b.batch_name}</option>)}
              </select>
              <input required type="number" placeholder="Modal Bahan/Pakan per Unit (Rp)" onChange={(e) => setFormData({ ...formData, base_hpp: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required type="number" placeholder="Biaya Kemasan & QR (Rp)" onChange={(e) => setFormData({ ...formData, packaging_cost: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required type="number" placeholder="Harga Jual ke Pembeli (Rp)" onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input required placeholder="Satuan (Ikat / Bungkus / Mika)" onChange={(e) => setFormData({ ...formData, unit: e.target.value })} className="border bg-white rounded-lg p-2" />
              <input placeholder="Link / Path Foto (contoh: /images/bunga.jpg)" onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })} className="border bg-white rounded-lg p-2 md:col-span-2" />
            </>
          )}

          {activeTab === 'orders' && (
            <>
              <input required placeholder="Nama Pembeli / Keterangan (contoh: Bu Komang / Keluarga)" onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })} className="border bg-white rounded-lg p-2" />
              <select required onChange={(e) => setFormData({ ...formData, product_id: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="">-- Pilih Produk --</option>
                {products.map((p) => <option key={p.product_id} value={p.product_id}>{p.product_name} ({formatRp(p.selling_price)})</option>)}
              </select>
              <input required type="number" min="1" placeholder="Jumlah Beli / Pakai" onChange={(e) => setFormData({ ...formData, qty: e.target.value })} className="border bg-white rounded-lg p-2" />
              <select onChange={(e) => setFormData({ ...formData, payment_status: e.target.value })} className="border bg-white rounded-lg p-2">
                <option value="Lunas">Beli Langsung (Lunas Tunai)</option>
                <option value="Belum Lunas (Piutang)">Pesanan Belum Bayar</option>
                <option value="Konsumsi Sendiri">Dipakai Keluarga Sendiri</option>
                <option value="Susut / Gagal">Barang Rusak / Susut</option>
              </select>
              <input placeholder="Catatan Transaksi (contoh: Datang langsung ke rumah pagi hari)" onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="border bg-white rounded-lg p-2 md:col-span-4" />
            </>
          )}

          <button type="submit" className="md:col-span-4 bg-[#2D5A27] text-white font-bold py-2.5 rounded-lg hover:bg-green-800">
            Simpan Catatan
          </button>
        </form>
      )}
      <div className="bg-white rounded-2xl border shadow-sm p-6 overflow-x-auto">
        {activeTab === 'products' && (
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-green-50 text-[#2D5A27] uppercase">
              <tr>
                <th className="p-3 border">Kode</th><th className="p-3 border">Nama Produk</th><th className="p-3 border">Modal / Unit (HPP)</th>
                <th className="p-3 border">Harga Jual</th><th className="p-3 border">Untung / Unit</th><th className="p-3 border">Target Balik Modal Alat</th><th className="p-3 border">Sisa Stok</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const totalHpp = Number(p.base_hpp) + Number(p.packaging_cost || 0);
                const margin = Number(p.selling_price) - totalHpp;
                const bep = margin > 0 ? Math.ceil(fin.fixedAssetCost / margin) : 'Rugi';
                return (
                  <tr key={p.product_id}>
                    <td className="p-3 border font-mono">{p.product_id}</td>
                    <td className="p-3 border font-bold">{p.product_name}</td>
                    <td className="p-3 border">{formatRp(totalHpp)}</td>
                    <td className="p-3 border font-bold text-[#2D5A27]">{formatRp(p.selling_price)}</td>
                    <td className="p-3 border text-green-700 font-semibold">{formatRp(margin)}</td>
                    <td className="p-3 border font-bold text-amber-700">{bep} {p.unit}</td>
                    <td className="p-3 border font-bold">{getAvailableStock(p, gardenLogs, livestockLogs, orders)} {p.unit}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {activeTab === 'orders' && (
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-green-50 text-[#2D5A27] uppercase">
              <tr>
                <th className="p-3 border">No. Order</th><th className="p-3 border">Tanggal</th><th className="p-3 border">Nama Pembeli</th>
                <th className="p-3 border">Produk</th><th className="p-3 border">Jumlah</th><th className="p-3 border">Cara Ambil</th>
                <th className="p-3 border">Catatan</th><th className="p-3 border">Status Bayar / Pemakaian</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan="8" className="p-4 text-center text-gray-500">Belum ada pesanan masuk. Klik "+ Tambah Catatan Baru" untuk mencatat pembelian langsung.</td></tr>
              ) : orders.map((o) => (
                <tr key={o.order_id}>
                  <td className="p-3 border font-mono">{o.order_id}</td>
                  <td className="p-3 border">{o.order_date}</td>
                  <td className="p-3 border font-semibold">{o.customer_name}</td>
                  <td className="p-3 border">{o.product_id}</td>
                  <td className="p-3 border font-bold">{o.qty}</td>
                  <td className="p-3 border">{o.delivery_method}</td>
                  <td className="p-3 border text-gray-600">{o.notes || '-'}</td>
                  <td className="p-3 border">
                    <select value={o.payment_status} onChange={(e) => onUpdatePayment(o.order_id, e.target.value)} className="border rounded px-2 py-1 font-semibold">
                      <option>Lunas</option>
                      <option>Belum Lunas (Piutang)</option>
                      <option>DP</option>
                      <option>Konsumsi Sendiri</option>
                      <option>Susut / Gagal</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {['expenses', 'batches', 'garden', 'livestock', 'suppliers'].includes(activeTab) && (() => {
          const mapData = { expenses, batches, garden: gardenLogs, livestock: livestockLogs, suppliers };
          const rows = mapData[activeTab] || [];
          const cols = rows.length ? Object.keys(rows[0]).filter((k) => k !== 'created_at') : [];
          return rows.length === 0 ? (
            <p className="text-xs text-gray-500">Belum ada catatan pada bagian ini. Klik tombol "+ Tambah Catatan Baru" di atas.</p>
          ) : (
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-green-50 text-[#2D5A27] uppercase">
                <tr>{cols.map((c) => <th key={c} className="p-3 border">{c}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>{cols.map((c) => <td key={c} className="p-3 border">{String(r[c] ?? '-')}</td>)}</tr>
                ))}
              </tbody>
            </table>
          );
        })()}
      </div>
    </main>
  );
}
