import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import {
  IconReceipt,
  IconSearch,
  IconPrinter,
  IconRotateCcw,
  IconAlertTriangle,
  IconClose,
  IconCheck
} from '../common/Icons';

export default function TransactionHistory() {
  const {
    transactions,
    voidTransaction,
    setActiveReceipt,
    activeRole
  } = useWorkshop();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [selectedTxForVoid, setSelectedTxForVoid] = useState(null);
  const [voidReason, setVoidReason] = useState('Salah input oleh kasir');

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  const filteredTransactions = transactions.filter((tx) => {
    const matchesFilter =
      statusFilter === 'Semua' ||
      (statusFilter === 'Lunas' && tx.status === 'Lunas') ||
      (statusFilter === 'Void' && tx.status.includes('Void'));

    const matchesSearch =
      tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.pelanggan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.platNomor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.kasir.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const openVoidModal = (tx) => {
    setSelectedTxForVoid(tx);
    setVoidReason('Salah input kuantitas/item oleh kasir');
    setVoidModalOpen(true);
  };

  const handleConfirmVoid = (e) => {
    e.preventDefault();
    if (!selectedTxForVoid) return;
    voidTransaction(selectedTxForVoid.id, voidReason);
    setVoidModalOpen(false);
  };

  // Quick stats
  const totalRevenue = transactions
    .filter((t) => t.status === 'Lunas')
    .reduce((acc, t) => acc + t.total, 0);

  const totalVoidCount = transactions.filter((t) => t.status.includes('Void')).length;

  return (
    <div className="module-container">
      {/* Header */}
      <div className="module-header">
        <div>
          <div className="badge-sprint">Sprint 3 · Modul [3.5 &amp; 3.6]</div>
          <h1 className="module-title">Riwayat Transaksi Kasir &amp; Fitur Void</h1>
          <p className="module-desc">
            Daftar transaksi penjualan &amp; jasa servis, cetak ulang nota, serta fitur pembatalan (Void) dengan pengembalian stok (rollback) otomatis.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Total Omset Pendapatan Valid</span>
          <span className="stat-value text-primary">{formatRp(totalRevenue)}</span>
          <span className="stat-meta">Hanya transaksi dengan status Lunas</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Transaksi Kasir</span>
          <span className="stat-value">{transactions.length} Struk</span>
          <span className="stat-meta">Seluruh sesi kasir tercatat</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Transaksi Dibatalkan (Void)</span>
          <span className={`stat-value ${totalVoidCount > 0 ? 'text-red' : ''}`}>
            {totalVoidCount} Transaksi
          </span>
          <span className="stat-meta">Stok produk otomatis dikembalikan</span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="filter-bar">
        <div className="search-box">
          <IconSearch size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari ID transaksi (TRX-...), nama pelanggan, plat motor, nama kasir..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="category-pill-group">
          {['Semua', 'Lunas', 'Void'].map((st) => (
            <button
              key={st}
              type="button"
              className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions List / Cards */}
      <div className="tx-list-container">
        {filteredTransactions.length === 0 ? (
          <div className="empty-row p-8 text-center bg-white rounded-lg shadow-sm">
            Tidak ada data transaksi yang sesuai filter.
          </div>
        ) : (
          filteredTransactions.map((tx) => {
            const isVoid = tx.status.includes('Void');

            return (
              <div
                key={tx.id}
                className={`tx-card-item ${isVoid ? 'tx-card-voided' : ''}`}
              >
                {/* Header Row */}
                <div className="tx-card-header">
                  <div className="tx-id-group">
                    <span className="tx-id-badge">{tx.id}</span>
                    <span className="tx-time">{tx.tanggal}</span>
                    <span className="tx-cashier">Kasir: {tx.kasir}</span>
                  </div>

                  <div className="tx-status-group">
                    {isVoid ? (
                      <span className="badge-status-void">
                        <IconRotateCcw size={14} /> Dibatalkan (Void)
                      </span>
                    ) : (
                      <span className="badge-status-safe">
                        <IconCheck size={14} /> Lunas ({tx.metodeBayar})
                      </span>
                    )}
                  </div>
                </div>

                {/* Customer & Vehicle Info */}
                <div className="tx-customer-row">
                  <div className="tx-customer-detail">
                    <span className="text-muted">Pelanggan:</span>{' '}
                    <strong>{tx.pelanggan}</strong>
                    <span className="license-plate ml-2">{tx.platNomor}</span>
                  </div>
                </div>

                {/* Items in Transaction */}
                <div className="tx-items-table">
                  <table className="mini-table">
                    <thead>
                      <tr>
                        <th>Item (Produk / Layanan)</th>
                        <th>Tipe</th>
                        <th>Qty</th>
                        <th>Harga Satuan</th>
                        <th className="text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tx.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="font-semibold">{item.nama}</td>
                          <td>
                            <span className={`badge-mini ${item.tipe === 'produk' ? 'badge-prod' : 'badge-serv'}`}>
                              {item.tipe === 'produk' ? item.kategori : 'Jasa Servis'}
                            </span>
                          </td>
                          <td>{item.qty}</td>
                          <td>{formatRp(item.harga)}</td>
                          <td className="text-right font-bold">{formatRp(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Void Note if voided */}
                {isVoid && tx.voidReason && (
                  <div className="void-reason-box">
                    <IconAlertTriangle size={16} />
                    <span>
                      <strong>Alasan Pembatalan:</strong> {tx.voidReason}{' '}
                      <em>(Stok telah di-rollback ke gudang)</em>
                    </span>
                  </div>
                )}

                {/* Footer and Actions */}
                <div className="tx-card-footer">
                  <div className="tx-amounts">
                    <span className="tx-subtotal-meta">
                      Bayar: {formatRp(tx.jumlahBayar)} · Kembali: {formatRp(tx.kembalian)}
                    </span>
                    <div className="tx-total-amount">
                      <span className="label">Total Akhir:</span>
                      <strong className={`total-val ${isVoid ? 'strikethrough text-muted' : 'text-primary'}`}>
                        {formatRp(tx.total)}
                      </strong>
                    </div>
                  </div>

                  <div className="tx-action-buttons">
                    <button
                      type="button"
                      className="btn-print-receipt"
                      onClick={() => setActiveReceipt(tx)}
                      title="Lihat / Cetak Struk Kasir"
                    >
                      <IconPrinter size={16} />
                      <span>Cetak Struk</span>
                    </button>

                    {!isVoid && (
                      <button
                        type="button"
                        className="btn-void-tx"
                        onClick={() => openVoidModal(tx)}
                        title="Batalkan Transaksi & Kembalikan Stok"
                      >
                        <IconRotateCcw size={16} />
                        <span>Batalkan (Void)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL KONFIRMASI VOID & ROLLBACK STOK [Sprint 3.5] */}
      {voidModalOpen && selectedTxForVoid && (
        <div className="modal-backdrop">
          <div className="modal-card modal-void">
            <div className="modal-header">
              <div className="modal-header-icon-danger">
                <IconAlertTriangle size={24} className="text-red" />
                <h2>Konfirmasi Pembatalan Transaksi (Void)</h2>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setVoidModalOpen(false)}
              >
                <IconClose size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmVoid} className="modal-form">
              <div className="void-warning-notice">
                <p>
                  Anda akan membatalkan transaksi <strong>{selectedTxForVoid.id}</strong> (Pelanggan:{' '}
                  {selectedTxForVoid.pelanggan} - Total: {formatRp(selectedTxForVoid.total)}).
                </p>
                <div className="rollback-explanation">
                  <strong>Simulasi Logika Atomik &amp; Rollback Stok:</strong>
                  <ul>
                    {selectedTxForVoid.items
                      .filter((i) => i.tipe === 'produk')
                      .map((i, idx) => (
                        <li key={idx}>
                          Produk <strong>"{i.nama}"</strong> akan dikembalikan sebanyak{' '}
                          <strong>+{i.qty} unit</strong> ke stok aktif gudang.
                        </li>
                      ))}
                  </ul>
                </div>
              </div>

              <div className="form-group">
                <label>Alasan Pembatalan Transaksi *</label>
                <select
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                  required
                >
                  <option value="Salah input item atau kuantitas oleh kasir">
                    Salah input item atau kuantitas oleh kasir
                  </option>
                  <option value="Pelanggan membatalkan servis/pembelian produk">
                    Pelanggan membatalkan servis/pembelian produk
                  </option>
                  <option value="Perubahan metode pembayaran">
                    Perubahan metode pembayaran
                  </option>
                  <option value="Koreksi harga / diskon">
                    Koreksi harga / diskon
                  </option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setVoidModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-danger-void">
                  <IconRotateCcw size={18} />
                  <span>Konfirmasi Void &amp; Rollback Stok</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

