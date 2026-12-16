import React, { useState, useMemo, useEffect } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { getCatalogItemMedia } from '../../utils/catalogMedia';
import {
  IconReceipt,
  IconSearch,
  IconPrinter,
  IconRotateCcw,
  IconAlertTriangle,
  IconClose,
  IconCheck,
  IconUsers,
  IconShoppingCart,
  IconClock
} from '../common/Icons';

const VOID_PRESET_REASONS = [
  'Salah input item atau kuantitas oleh kasir',
  'Pelanggan membatalkan servis atau pembelian produk',
  'Perubahan metode pembayaran',
  'Koreksi harga atau diskon transaksi',
  'Alasan lainnya'
];

export default function TransactionHistory() {
  const {
    transactions,
    voidTransaction,
    setActiveReceipt,
    setActiveTab
  } = useWorkshop();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [methodFilter, setMethodFilter] = useState('Semua');
  const [selectedTxKey, setSelectedTxKey] = useState(null);

  // Void Modal State
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [selectedTxForVoid, setSelectedTxForVoid] = useState(null);
  const [voidReasonOption, setVoidReasonOption] = useState(VOID_PRESET_REASONS[0]);
  const [customVoidReason, setCustomVoidReason] = useState('');

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  const getTxKey = (tx) => tx?.invoiceNumber || tx?.id;
  const isTxVoid = (tx) => {
    const st = (tx?.status || '').toLowerCase();
    return st.includes('void') || st.includes('batal');
  };

  // Summary metrics
  const summaryMetrics = useMemo(() => {
    let validRevenue = 0;
    let validCount = 0;
    let voidCount = 0;
    let restoredUnits = 0;

    transactions.forEach((tx) => {
      if (isTxVoid(tx)) {
        voidCount += 1;
        (tx.items || []).forEach((item) => {
          if (item.tipe === 'produk' || item.itemType === 'PRODUCT') {
            restoredUnits += Number(item.qty || item.quantity || 1);
          }
        });
      } else {
        validCount += 1;
        validRevenue += Number(tx.total) || 0;
      }
    });

    return { validRevenue, validCount, voidCount, restoredUnits };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return transactions.filter((tx) => {
      const voided = isTxVoid(tx);
      const matchesStatus =
        statusFilter === 'Semua' ||
        (statusFilter === 'Lunas' && !voided) ||
        (statusFilter === 'Void' && voided);

      const matchesMethod =
        methodFilter === 'Semua' ||
        (tx.metodeBayar || '').toLowerCase().includes(methodFilter.toLowerCase());

      const matchesSearch =
        !q ||
        (tx.id || '').toLowerCase().includes(q) ||
        (tx.invoiceNumber || '').toLowerCase().includes(q) ||
        (tx.pelanggan || '').toLowerCase().includes(q) ||
        (tx.platNomor || '').toLowerCase().includes(q) ||
        (tx.kasir || '').toLowerCase().includes(q);

      return matchesStatus && matchesMethod && matchesSearch;
    });
  }, [transactions, statusFilter, methodFilter, searchTerm]);

  const selectedTx = useMemo(() => {
    if (filteredTransactions.length === 0) return null;
    return (
      filteredTransactions.find((tx) => getTxKey(tx) === selectedTxKey) ||
      filteredTransactions[0]
    );
  }, [filteredTransactions, selectedTxKey]);

  useEffect(() => {
    if (!voidModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setVoidModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [voidModalOpen]);

  const openVoidModal = (tx) => {
    setSelectedTxForVoid(tx);
    setVoidReasonOption(VOID_PRESET_REASONS[0]);
    setCustomVoidReason('');
    setVoidModalOpen(true);
  };

  const handleConfirmVoid = (e) => {
    e.preventDefault();
    if (!selectedTxForVoid) return;
    const finalReason =
      voidReasonOption === 'Alasan lainnya'
        ? customVoidReason.trim() || 'Pembatalan transaksi kasir'
        : voidReasonOption;

    voidTransaction(selectedTxForVoid.id, finalReason);
    setVoidModalOpen(false);
  };

  return (
    <div className="txh-page">
      {/* 1. CLEAN ENTERPRISE PAGE HEADER */}
      <div className="txh-header">
        <div>
          <h1>Riwayat Transaksi &amp; Fitur Void</h1>
          <p>
            Pantau catatan nota penjualan kasir, cetak ulang struk resmi, dan kelola pembatalan transaksi beserta pengembalian stok otomatis.
          </p>
        </div>
        <button
          type="button"
          className="erp-btn-primary"
          onClick={() => setActiveTab('pos')}
        >
          <IconShoppingCart size={16} />
          <span>Transaksi Kasir Baru</span>
        </button>
      </div>

      {/* 2. KPI SUMMARY STRIP */}
      <div className="txh-kpi-row">
        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Omset Pendapatan Valid</span>
            <span className="erp-kpi-icon indigo">
              <IconReceipt size={17} />
            </span>
          </div>
          <div className="erp-kpi-value">{formatRp(summaryMetrics.validRevenue)}</div>
          <div className="erp-kpi-meta">
            <span>{summaryMetrics.validCount} transaksi berstatus Lunas</span>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Total Nota Tercatat</span>
            <span className="erp-kpi-icon teal">
              <IconClock size={17} />
            </span>
          </div>
          <div className="erp-kpi-value">{transactions.length} Nota</div>
          <div className="erp-kpi-meta">
            <span>{summaryMetrics.validCount} valid</span>
            <span className="erp-meta-sep">&middot;</span>
            <span>{summaryMetrics.voidCount} dibatalkan</span>
          </div>
        </div>

        <div className={`erp-kpi-card ${summaryMetrics.voidCount > 0 ? 'has-warning' : ''}`}>
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Pembatalan &amp; Stok Kembali</span>
            <span className={`erp-kpi-icon ${summaryMetrics.voidCount > 0 ? 'rose' : 'emerald'}`}>
              <IconRotateCcw size={17} />
            </span>
          </div>
          <div className={`erp-kpi-value ${summaryMetrics.voidCount > 0 ? 'text-danger' : 'text-success'}`}>
            {summaryMetrics.voidCount} Void ({summaryMetrics.restoredUnits} unit)
          </div>
          <div className="erp-kpi-meta">
            <span>Stok barang void otomatis kembali ke gudang</span>
          </div>
        </div>
      </div>

      {/* 3. FILTER & SEARCH TOOLBAR */}
      <div className="txh-toolbar">
        <div className="search-box txh-search-box">
          <IconSearch size={17} className="search-icon" />
          <input
            type="text"
            placeholder="Cari nomor nota (TRX-...), nama pelanggan, plat nomor, atau nama kasir..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="pos-search-clear"
              onClick={() => setSearchTerm('')}
              aria-label="Hapus pencarian"
            >
              <IconClose size={14} />
            </button>
          )}
        </div>

        <div className="txh-filters-right">
          <div className="txh-status-tabs" role="tablist" aria-label="Filter status transaksi">
            {[
              { id: 'Semua', label: `Semua (${transactions.length})` },
              { id: 'Lunas', label: `Lunas (${summaryMetrics.validCount})` },
              { id: 'Void', label: `Void (${summaryMetrics.voidCount})` }
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === st.id}
                className={`txh-tab-btn ${statusFilter === st.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <select
            className="txh-method-select"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            aria-label="Filter metode pembayaran"
          >
            <option value="Semua">Semua Metode</option>
            <option value="Tunai">Tunai</option>
            <option value="QRIS">QRIS</option>
            <option value="Transfer">Transfer Bank</option>
          </select>
        </div>
      </div>

      {/* 4. MASTER-DETAIL LEDGER + INSPECTOR WORKSPACE */}
      {filteredTransactions.length === 0 ? (
        <div className="erp-card txh-empty-state">
          <IconReceipt size={34} />
          <h3>Belum ada transaksi yang sesuai</h3>
          <p>Ubah kata kunci pencarian atau pilih filter status lainnya.</p>
          {(searchTerm || statusFilter !== 'Semua' || methodFilter !== 'Semua') && (
            <button
              type="button"
              className="erp-btn-outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('Semua');
                setMethodFilter('Semua');
              }}
            >
              Reset Semua Filter
            </button>
          )}
        </div>
      ) : (
        <div className="txh-workspace-grid">
          {/* LEFT: CLEAN TRANSACTION LEDGER TABLE */}
          <div className="erp-card txh-ledger-card">
            <div className="txh-ledger-head">
              <div>
                <h3>Daftar Nota Transaksi</h3>
                <span>Menampilkan {filteredTransactions.length} transaksi &middot; Klik baris untuk detail</span>
              </div>
            </div>

            <div className="txh-table-wrap">
              <table className="txh-ledger-table">
                <thead>
                  <tr>
                    <th>No. Nota &amp; Waktu</th>
                    <th>Pelanggan &amp; Plat</th>
                    <th>Kasir &amp; Metode</th>
                    <th className="align-right">Total</th>
                    <th className="align-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((tx) => {
                    const key = getTxKey(tx);
                    const isVoid = isTxVoid(tx);
                    const isSelected = getTxKey(selectedTx) === key;
                    const itemCount = (tx.items || []).reduce((acc, i) => acc + (i.qty || 1), 0);

                    return (
                      <tr
                        key={key}
                        className={`txh-ledger-row ${isSelected ? 'is-selected' : ''} ${
                          isVoid ? 'is-void' : ''
                        }`}
                        onClick={() => setSelectedTxKey(key)}
                      >
                        <td>
                          <div className="txh-cell-stack">
                            <span className="erp-code-tag">{key}</span>
                            <span className="txh-sub-meta">{tx.tanggal}</span>
                          </div>
                        </td>
                        <td>
                          <div className="txh-cell-stack">
                            <strong className="txh-cust-name">{tx.pelanggan}</strong>
                            <div className="txh-inline-meta">
                              <span className="erp-plate-pill">{tx.platNomor}</span>
                              <span className="txh-sub-meta">&middot; {itemCount} item</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="txh-cell-stack">
                            <span className="txh-cashier-name">{tx.kasir}</span>
                            <span className="erp-method-pill">{tx.metodeBayar}</span>
                          </div>
                        </td>
                        <td className="align-right">
                          <span className={`txh-row-total ${isVoid ? 'is-void-strike' : ''}`}>
                            {formatRp(tx.total)}
                          </span>
                        </td>
                        <td className="align-right">
                          <span className={`erp-status-pill ${isVoid ? 'void' : 'paid'}`}>
                            {isVoid ? 'Void' : 'Lunas'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT: STICKY DETAIL & AUDIT INSPECTOR */}
          {selectedTx && (
            <aside className="erp-card txh-inspector-card">
              {(() => {
                const isVoid = isTxVoid(selectedTx);
                const txKey = getTxKey(selectedTx);
                return (
                  <>
                    <div className="txh-inspector-top">
                      <div>
                        <span className="txh-insp-kicker">DETAIL NOTA TRANSAKSI</span>
                        <h3 className="txh-insp-id">{txKey}</h3>
                        <span className="txh-insp-time">
                          {selectedTx.tanggal} &middot; Kasir: <strong>{selectedTx.kasir}</strong>
                        </span>
                      </div>
                      <span className={`txh-insp-status ${isVoid ? 'void' : 'paid'}`}>
                        {isVoid ? <IconRotateCcw size={13} /> : <IconCheck size={13} />}
                        <span>{isVoid ? 'Dibatalkan (Void)' : `Lunas · ${selectedTx.metodeBayar}`}</span>
                      </span>
                    </div>

                    {/* Void Notice Box if Voided */}
                    {isVoid && (
                      <div className="txh-void-banner">
                        <IconAlertTriangle size={17} />
                        <div>
                          <strong>Transaksi Telah Dibatalkan (Void)</strong>
                          <span>
                            {selectedTx.voidReason || 'Dibatalkan oleh petugas'} &middot; Stok produk sudah dikembalikan ke gudang.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Customer Block */}
                    <div className="txh-insp-customer">
                      <div className="txh-insp-cust-icon">
                        <IconUsers size={16} />
                      </div>
                      <div className="txh-insp-cust-info">
                        <strong>{selectedTx.pelanggan}</strong>
                        <span>{selectedTx.tipePelanggan || 'Pelanggan Bengkel'}</span>
                      </div>
                      <span className="erp-plate-pill">{selectedTx.platNomor}</span>
                    </div>

                    {/* Items Breakdown with Mini Thumbnails */}
                    <div className="txh-insp-items-section">
                      <span className="txh-section-sublabel">
                        Rincian Produk &amp; Jasa ({(selectedTx.items || []).length} jenis)
                      </span>
                      <div className="txh-insp-items-list">
                        {(selectedTx.items || []).map((item, idx) => {
                          const itemType = item.tipe === 'produk' || item.itemType === 'PRODUCT' ? 'produk' : 'layanan';
                          const thumb = getCatalogItemMedia(item, itemType);
                          const qty = item.qty || item.quantity || 1;
                          const price = item.harga ?? item.price ?? 0;
                          const subtotal = item.subtotal ?? qty * price;
                          return (
                            <div key={idx} className="txh-insp-item-row">
                              <img
                                src={thumb.src}
                                alt={item.nama}
                                className="txh-item-thumb"
                                style={{ objectPosition: thumb.position }}
                              />
                              <div className="txh-item-meta">
                                <span className="txh-item-title">{item.nama}</span>
                                <span className="txh-item-sub">
                                  {qty} &times; {formatRp(price)} &middot;{' '}
                                  {itemType === 'produk' ? item.kategori || 'Produk' : 'Jasa Servis'}
                                </span>
                              </div>
                              <strong className="txh-item-subtot">{formatRp(subtotal)}</strong>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Payment Totals Breakdown */}
                    <div className="txh-insp-summary">
                      <div className="txh-sum-line">
                        <span>Subtotal</span>
                        <span>{formatRp(selectedTx.subtotal ?? selectedTx.total)}</span>
                      </div>
                      {Number(selectedTx.diskon) > 0 && (
                        <div className="txh-sum-line discount">
                          <span>Diskon / Potongan</span>
                          <span>-{formatRp(selectedTx.diskon)}</span>
                        </div>
                      )}
                      <div className="txh-sum-line">
                        <span>Dibayar ({selectedTx.metodeBayar})</span>
                        <span>{formatRp(selectedTx.jumlahBayar ?? selectedTx.total)}</span>
                      </div>
                      <div className="txh-sum-line">
                        <span>Kembalian</span>
                        <span>{formatRp(selectedTx.kembalian ?? 0)}</span>
                      </div>
                      <div className="txh-sum-total">
                        <span>Total Akhir</span>
                        <strong className={isVoid ? 'is-void-strike' : ''}>
                          {formatRp(selectedTx.total)}
                        </strong>
                      </div>
                    </div>

                    {/* Sticky Actions */}
                    <div className="txh-insp-actions">
                      <button
                        type="button"
                        className="erp-btn-outline txh-btn-flex"
                        onClick={() => setActiveReceipt(selectedTx)}
                      >
                        <IconPrinter size={16} />
                        <span>Lihat &amp; Cetak Struk</span>
                      </button>

                      {!isVoid && (
                        <button
                          type="button"
                          className="txh-btn-void"
                          onClick={() => openVoidModal(selectedTx)}
                        >
                          <IconRotateCcw size={16} />
                          <span>Batalkan (Void)</span>
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </aside>
          )}
        </div>
      )}

      {/* MODAL KONFIRMASI VOID & PENGEMBALIAN STOK */}
      {voidModalOpen && selectedTxForVoid && (
        <div
          className="modal-backdrop"
          onClick={() => setVoidModalOpen(false)}
        >
          <div className="modal-card modal-void" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-icon-danger">
                <span className="txh-void-icon-badge">
                  <IconAlertTriangle size={18} />
                </span>
                <h2>Batalkan Transaksi (Void)</h2>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setVoidModalOpen(false)}
                aria-label="Tutup"
              >
                <IconClose size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmVoid} className="modal-form">
              <div className="void-warning-notice">
                <p>
                  Transaksi <strong>{getTxKey(selectedTxForVoid)}</strong> atas nama{' '}
                  <strong>{selectedTxForVoid.pelanggan}</strong> senilai{' '}
                  <strong>{formatRp(selectedTxForVoid.total)}</strong> akan dibatalkan dan tidak dihitung sebagai omset.
                </p>

                <div className="rollback-explanation">
                  <strong>Rincian Pengembalian Stok Gudang:</strong>
                  {selectedTxForVoid.items.some((i) => i.tipe === 'produk' || i.itemType === 'PRODUCT') ? (
                    <ul>
                      {selectedTxForVoid.items
                        .filter((i) => i.tipe === 'produk' || i.itemType === 'PRODUCT')
                        .map((i, idx) => (
                          <li key={idx}>
                            <strong>{i.nama}</strong> akan dikembalikan sebesar{' '}
                            <strong>+{i.qty || i.quantity || 1} unit</strong> ke stok aktif.
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <p className="txh-no-stock-note">
                      Transaksi ini hanya berisi jasa servis sehingga tidak memengaruhi stok barang gudang.
                    </p>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="void-reason-select">Alasan Pembatalan Transaksi *</label>
                <select
                  id="void-reason-select"
                  value={voidReasonOption}
                  onChange={(e) => setVoidReasonOption(e.target.value)}
                  required
                >
                  {VOID_PRESET_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              {voidReasonOption === 'Alasan lainnya' && (
                <div className="form-group">
                  <label htmlFor="void-custom-reason">Keterangan Tambahan *</label>
                  <input
                    id="void-custom-reason"
                    type="text"
                    required
                    placeholder="Tuliskan alasan pembatalan secara singkat..."
                    value={customVoidReason}
                    onChange={(e) => setCustomVoidReason(e.target.value)}
                  />
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setVoidModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-danger-void">
                  <IconRotateCcw size={16} />
                  <span>Konfirmasi Void &amp; Kembalikan Stok</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
