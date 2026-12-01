export const formatRp = (num) => 'Rp' + Number(num || 0).toLocaleString('id-ID');

export function getAvailableStock(prod, gardenLogs, livestockLogs, orders) {
  const inGarden = gardenLogs
    .filter((g) => g.batch_id === prod.source_batch_id)
    .reduce((s, x) => s + Number(x.harvest_qty || 0), 0);
  const inLivestock = livestockLogs
    .filter((l) => l.batch_id === prod.source_batch_id)
    .reduce((s, x) => s + Number(x.harvest_qty || 0), 0);
  const outOrders = orders
    .filter((o) => o.product_id === prod.product_id && o.order_status !== 'Batal')
    .reduce((s, x) => s + Number(x.qty || 0), 0);
  return Math.max(0, inGarden + inLivestock - outOrders);
}

export function calculateFinancials(expenses, products, orders) {
  // 1. Modal Peralatan, Kandang & Bibit (Investasi Aset Tetap = Rp1.600.000)
  const fixedAssetCost = expenses
    .filter((e) => e.cost_type === 'Investasi Aset' || e.cost_type === 'Biaya Tetap')
    .reduce((s, e) => s + Number(e.total_cost || 0), 0);

  // 2. Biaya Rutin Listrik, Air & Kuota per Bulan (Overhead = Rp64.000)
  const monthlyOverhead = expenses
    .filter((e) => e.cost_type === 'Overhead Bulanan')
    .reduce((s, e) => s + Number(e.total_cost || 0), 0);

  // 3. Biaya Belanja Pakan, Bibit Ulang & Kemasan (Biaya Variabel)
  const varCost = expenses
    .filter((e) => e.cost_type === 'Biaya Variabel')
    .reduce((s, e) => s + Number(e.total_cost || 0), 0);

  let omzetLunas = 0,
    piutangPO = 0,
    labaKotor = 0,
    bebanSusutKonsumsi = 0;

  orders.forEach((o) => {
    if (o.order_status === 'Batal') return;
    const p = products.find((x) => x.product_id === o.product_id);
    if (!p) return;
    const totalHpp = (Number(p.base_hpp) + Number(p.packaging_cost || 0)) * Number(o.qty);
    const rev = Number(p.selling_price) * Number(o.qty);

    if (o.payment_status === 'Lunas') {
      omzetLunas += rev;
      labaKotor += rev - totalHpp;
    } else if (o.payment_status?.includes('Piutang') || o.payment_status === 'DP') {
      piutangPO += rev;
      labaKotor += rev - totalHpp;
    } else {
      bebanSusutKonsumsi += totalHpp;
    }
  });

  const labaOperasional = labaKotor - bebanSusutKonsumsi - monthlyOverhead;

  // Rasio Margin Kontribusi (default simulasi proposal 42,75% jika belum ada penjualan)
  const totalOmzetAktif = omzetLunas + piutangPO;
  const cmr = totalOmzetAktif > 0 ? labaKotor / totalOmzetAktif : 0.4275;

  // Target Minimal Jual Bulanan (BEP Operasional) & Total Balik Modal Aset (BEP Investasi)
  const bepOperasionalRp = cmr > 0 ? Math.round(monthlyOverhead / cmr) : 0;
  const bepInvestasiRp = cmr > 0 ? Math.round(fixedAssetCost / cmr) : 0;

  // Estimasi Lama Balik Modal (Payback Period dalam bulan)
  const basisLabaBulanan = labaOperasional > 0 ? labaOperasional : 290000;
  const paybackAsetBulan = fixedAssetCost > 0 ? (fixedAssetCost / basisLabaBulanan).toFixed(2) : '0';

  return {
    fixedAssetCost,
    monthlyOverhead,
    varCost,
    omzetLunas,
    piutangPO,
    labaKotor,
    bebanSusutKonsumsi,
    labaOperasional,
    bepOperasionalRp,
    bepInvestasiRp,
    paybackAsetBulan,
  };
}
