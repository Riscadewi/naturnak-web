import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Navbar from './components/Navbar';
import PublicCatalog from './components/PublicCatalog';
import AdminDashboard from './components/AdminDashboard';
import QRModal from './components/QRModal';

export default function App() {
  const [view, setView] = useState('public');
  const [loading, setLoading] = useState(true);
  const [selectedQR, setSelectedQR] = useState(null);
  const [data, setData] = useState({
    suppliers: [], expenses: [], batches: [], gardenLogs: [], livestockLogs: [], products: [], orders: []
  });

  async function fetchAllData() {
    setLoading(true);
    const [sup, exp, bat, gar, liv, prd, ord] = await Promise.all([
      supabase.from('suppliers').select('*').order('supplier_id'),
      supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
      supabase.from('batches').select('*').order('batch_id'),
      supabase.from('garden_logs').select('*').order('log_date', { ascending: false }),
      supabase.from('livestock_logs').select('*').order('log_date', { ascending: false }),
      supabase.from('products').select('*').order('product_id'),
      supabase.from('orders').select('*').order('order_date', { ascending: false }),
    ]);

    setData({
      suppliers: sup.data || [],
      expenses: exp.data || [],
      batches: bat.data || [],
      gardenLogs: gar.data || [],
      livestockLogs: liv.data || [],
      products: prd.data || [],
      orders: ord.data || [],
    });
    setLoading(false);
  }

  useEffect(() => { fetchAllData(); }, []);

  async function handlePublicOrder(productId, form) {
    const prod = data.products.find((p) => p.product_id === productId);
    const { error } = await supabase.from('orders').insert([{
      order_id: 'ORD-' + Date.now().toString().slice(-4),
      customer_name: form.name,
      customer_wa: form.wa,
      product_id: productId,
      qty: Number(form.qty),
      order_status: 'Pre-Order',
      delivery_method: form.delivery,
      payment_status: 'Belum Lunas (Piutang)',
    }]);

    if (!error) {
      alert('Pesanan Pre-Order berhasil dicatat! Anda akan diarahkan ke WhatsApp Naturnak untuk konfirmasi.');
      fetchAllData();
      const waAdmin = '6285890190402'; // Ganti dengan nomor WA kamu (awalan 62)
      const text = encodeURIComponent(
        `Halo Naturnak, saya *${form.name}* ingin pesan Pre-Order:\n- Produk: ${prod?.product_name || productId}\n- Jumlah: ${form.qty} ${prod?.unit || ''}\n- Pengambilan: ${form.delivery}`
      );
      window.open(`https://wa.me{waAdmin}?text=${text}`, '_blank');
    } else {
      alert('Gagal menyimpan: ' + error.message);
    }
  }

  async function handleUpdatePayment(orderId, newStatus) {
    await supabase.from('orders').update({ payment_status: newStatus }).eq('order_id', orderId);
    fetchAllData();
  }

  async function handleAddRecord(tab, form) {
    const uid = Date.now().toString().slice(-4);
    const tableMap = {
      suppliers: { table: 'suppliers', payload: { supplier_id: 'SUP-' + uid, sales_channel: 'Offline', quality_rating: 'Recommended', ...form } },
      expenses: { table: 'expenses', payload: { expense_id: 'EXP-' + uid, business_unit: 'Kebun', cost_type: 'Biaya Variabel', ...form, total_cost: Number(form.total_cost) } },
      batches: { table: 'batches', payload: { business_unit: 'Kebun', status: 'Aktif', ...form } },
      garden: { table: 'garden_logs', payload: { log_id: 'GLG-' + uid, ...form, harvest_qty: Number(form.harvest_qty || 0) } },
      livestock: { table: 'livestock_logs', payload: { log_id: 'LLG-' + uid, ...form, external_feed_gram: Number(form.external_feed_gram || 0), harvest_qty: Number(form.harvest_qty || 0) } },
      products: { table: 'products', payload: { product_id: 'PRD-' + uid, business_unit: 'Kebun', packaging_cost: 0, ...form, base_hpp: Number(form.base_hpp), selling_price: Number(form.selling_price) } },
      orders: { table: 'orders', payload: { order_id: 'ORD-' + uid, order_status: 'Langsung', delivery_method: 'Beli Langsung di Rumah', payment_status: 'Lunas', ...form, qty: Number(form.qty || 1) } },
    };

    const target = tableMap[tab];
    if (!target) return;

    const { error } = await supabase.from(target.table).insert([target.payload]);
    if (!error) {
      alert('Data berhasil disimpan ke Supabase!');
      fetchAllData();
    } else {
      alert('Gagal menyimpan data: ' + error.message);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-gray-800">
      <Navbar view={view} setView={setView} />
      {loading ? (
        <div className="text-center py-20 text-sm text-gray-500">Menghubungkan ke Database Supabase Naturnak...</div>
      ) : view === 'public' ? (
        <PublicCatalog {...data} onSelectQR={setSelectedQR} onSubmitOrder={handlePublicOrder} />
      ) : (
        <AdminDashboard data={data} onUpdatePayment={handleUpdatePayment} onAddRecord={handleAddRecord} />
      )}
      <QRModal selectedQR={selectedQR} onClose={() => setSelectedQR(null)} />
    </div>
  );
}
