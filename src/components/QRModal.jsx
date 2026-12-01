import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { MessageCircle } from 'lucide-react';

export default function QRModal({ selectedQR, onClose }) {
  if (!selectedQR) return null;
  const { prod, batch } = selectedQR;

  const waNumber = '6285890190402'; // Ganti dengan nomor WhatsApp kamu (awalan 62)
  const waText = encodeURIComponent(
    `Halo Naturnak, saya sudah memindai QR Code pada kemasan *${prod.product_name}* (Batch: ${batch.batch_id || '-'}). Saya ingin pesan ulang (Repeat Order).`
  );

  const isTernak = prod.business_unit === 'Ternak';
  const storageGuide = isTernak
    ? 'Simpan di tempat sejuk/kulkas dengan ujung tumpul di atas; tahan segar hingga 2–3 minggu.'
    : 'Simpan dalam wadah tertutup di kulkas bawah agar segar; bunga jepun kering simpan di tempat kering.';
  const usageTip = isTernak
    ? 'Cocok untuk konsumsi harian keluarga, olahan lauk, atau bahan kue upacara.'
    : 'Siap digunakan langsung untuk sarana mebanten canang/rahinan atau bumbu masak segar.';

  const qrUrl = `${window.location.origin}/?batch=${batch.batch_id || prod.product_id}`;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-xl my-8">
        <span className="bg-green-100 text-[#2D5A27] text-[11px] font-bold px-3 py-1 rounded-full">
          TRANSPARANSI INFORMASI PRODUK NATURNAK
        </span>
        <h3 className="text-lg font-bold text-gray-900 mt-2">{prod.product_name}</h3>
        <p className="text-[11px] text-gray-500">Lokasi Produksi: Desa Sembung, Kec. Mengwi, Kab. Badung</p>

        {prod.photo_url && (
          <img
            src={prod.photo_url}
            alt={prod.product_name}
            className="w-full h-36 object-cover rounded-xl mt-3 border border-green-100"
          />
        )}

        <div className="my-3 p-3 border rounded-xl w-fit mx-auto bg-white">
          <QRCodeSVG value={qrUrl} size={120} fgColor="#2D5A27" />
        </div>

        <div className="text-left bg-green-50 p-3.5 rounded-xl text-xs space-y-1.5 border border-green-100">
          <p><strong>Kode Batch & Asal:</strong> {batch.batch_id || '-'} ({batch.batch_name || 'Pekarangan Naturnak'})</p>
          <p><strong>Mulai Tanam / Pelihara:</strong> {batch.start_date || 'Aktif Terjadwal'}</p>
          <p><strong>Pakan / Perawatan:</strong> {batch.qr_description || 'Perawatan organik & pakan campuran terkontrol'}</p>
          <p><strong>Panduan Simpan:</strong> {storageGuide}</p>
          <p><strong>Saran Pemanfaatan:</strong> {usageTip}</p>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <a
           href={`https://wa.me{waNumber}?text=${waText}`}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 bg-[#25D366] hover:bg-green-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" /> Pesan Ulang Cepat (Repeat Order WA)
          </a>
          <button
            onClick={onClose}
            className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
