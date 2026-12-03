import React from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { IconPrinter, IconClose, IconCheck } from '../common/Icons';

export default function ReceiptModal() {
  const { activeReceipt, setActiveReceipt } = useWorkshop();

  React.useEffect(() => {
    if (activeReceipt) {
      document.body.classList.add('has-receipt-open');
    } else {
      document.body.classList.remove('has-receipt-open');
    }
    return () => {
      document.body.classList.remove('has-receipt-open');
    };
  }, [activeReceipt]);

  if (!activeReceipt) return null;

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop receipt-backdrop">
      <div className="modal-card receipt-modal-card">
        <div className="receipt-modal-actions-top no-print">
          <button
            type="button"
            className="btn-print-action"
            onClick={handlePrint}
          >
            <IconPrinter size={18} />
            <span>Cetak Struk Sekarang (Print)</span>
          </button>
          <button
            type="button"
            className="btn-close-receipt"
            onClick={() => setActiveReceipt(null)}
          >
            <IconClose size={20} />
          </button>
        </div>

        {/* PRINTABLE RECEIPT CONTAINER */}
        <div className="printable-receipt" id="printable-area">
          <div className="receipt-header">
            <h1 className="receipt-shop-name">KLINIK BAN LANGSA</h1>
            <p className="receipt-shop-sub">Tires Shop &amp; Repair Specialist</p>
            <p className="receipt-shop-address">
              Jl. Jend. Ahmad Yani, Kota Langsa, Aceh
              <br />
              WhatsApp / Telp: 0852-6012-3456
            </p>
            <div className="receipt-divider-dash" />
          </div>

          <div className="receipt-meta">
            <div className="receipt-meta-row">
              <span>No. Nota:</span>
              <strong>{activeReceipt.id}</strong>
            </div>
            <div className="receipt-meta-row">
              <span>Tanggal:</span>
              <span>{activeReceipt.tanggal}</span>
            </div>
            <div className="receipt-meta-row">
              <span>Kasir:</span>
              <span>{activeReceipt.kasir}</span>
            </div>
            <div className="receipt-meta-row">
              <span>Pelanggan:</span>
              <span>{activeReceipt.pelanggan}</span>
            </div>
            <div className="receipt-meta-row">
              <span>No. Plat:</span>
              <strong>{activeReceipt.platNomor}</strong>
            </div>
            <div className="receipt-divider-dash" />
          </div>

          <table className="receipt-items-table">
            <thead>
              <tr>
                <th className="text-left">Item</th>
                <th className="text-center">Qty</th>
                <th className="text-right">Harga</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {activeReceipt.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="receipt-item-name">
                    <div>{item.nama}</div>
                    <small className="receipt-type-tag">
                      {item.tipe === 'produk' ? item.kategori : 'Jasa Servis'}
                    </small>
                  </td>
                  <td className="text-center align-top">{item.qty}</td>
                  <td className="text-right align-top">{formatRp(item.harga)}</td>
                  <td className="text-right align-top font-bold">{formatRp(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="receipt-divider-dash" />

          <div className="receipt-totals">
            <div className="receipt-total-row">
              <span>Subtotal:</span>
              <span>{formatRp(activeReceipt.subtotal)}</span>
            </div>
            {activeReceipt.diskon > 0 && (
              <div className="receipt-total-row text-discount">
                <span>Diskon:</span>
                <span>-{formatRp(activeReceipt.diskon)}</span>
              </div>
            )}
            <div className="receipt-total-row receipt-grand-total">
              <span>TOTAL:</span>
              <span>{formatRp(activeReceipt.total)}</span>
            </div>
            <div className="receipt-total-row">
              <span>Bayar ({activeReceipt.metodeBayar}):</span>
              <span>{formatRp(activeReceipt.jumlahBayar)}</span>
            </div>
            <div className="receipt-total-row">
              <span>Kembalian:</span>
              <span>{formatRp(activeReceipt.kembalian)}</span>
            </div>
          </div>

          <div className="receipt-divider-dash" />

          <div className="receipt-footer">
            <p className="footer-greeting">TERIMA KASIH ATAS KUNJUNGAN ANDA</p>
            <p className="footer-notes">
              Barang yang sudah dibeli tidak dapat ditukar kembali kecuali ada perjanjian.
              <br />
              Garansi servis pengerjaan berlaku 3 hari sejak tanggal nota.
            </p>
            <p className="footer-brand">
              *** Klinik Ban Langsa · Fast &amp; Reliable ***
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

