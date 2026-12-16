import React, { useState, useMemo, useEffect } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { getCatalogItemMedia } from '../../utils/catalogMedia';
import {
  IconPackagePlus,
  IconAlertTriangle,
  IconSearch,
  IconPlus,
  IconCheck,
  IconClose,
  IconBox,
  IconClock,
  IconBarChart,
  IconShield,
  IconArrowRight
} from '../common/Icons';

export default function StockManagement() {
  const {
    products,
    stockInHistory,
    addStockIn,
    lowStockProducts
  } = useWorkshop();

  const [activeSubTab, setActiveSubTab] = useState('monitoring'); // 'monitoring' | 'history'
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'low' | 'safe'
  const [alertExpanded, setAlertExpanded] = useState(true);

  const todayIso = () => new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    idProduk: products[0]?.id || '',
    namaProduk: products[0]?.nama || '',
    namaPemasok: '',
    noFaktur: '',
    tanggal: todayIso(),
    jumlahMasuk: 10,
    hargaBeliSatuan: products[0]?.hargaBeli || 0,
    catatan: ''
  });

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  // Keyboard Escape handler for modal
  useEffect(() => {
    if (!modalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen]);

  const openStockInModal = (prefillProduct = null) => {
    const targetProduct = prefillProduct || products[0];
    if (!targetProduct) return;

    setFormData({
      idProduk: targetProduct.id,
      namaProduk: targetProduct.nama,
      namaPemasok: '',
      noFaktur: `INV-SUP-${Date.now().toString().slice(-6)}`,
      tanggal: todayIso(),
      jumlahMasuk: Math.max(10, Number(targetProduct.stokMin || 5) * 2 - Number(targetProduct.stok || 0)),
      hargaBeliSatuan: targetProduct.hargaBeli || 0,
      catatan: ''
    });
    setModalOpen(true);
  };

  const handleProductChange = (e) => {
    const selectedId = e.target.value;
    const prod = products.find((p) => p.id === selectedId);
    if (prod) {
      setFormData((prev) => ({
        ...prev,
        idProduk: prod.id,
        namaProduk: prod.nama,
        hargaBeliSatuan: prod.hargaBeli || 0
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Number(formData.jumlahMasuk);
    if (!formData.idProduk || !formData.namaPemasok.trim() || !Number.isFinite(qty) || qty <= 0) {
      return;
    }

    addStockIn({
      ...formData,
      namaPemasok: formData.namaPemasok.trim(),
      noFaktur: formData.noFaktur.trim(),
      jumlahMasuk: qty,
      hargaBeliSatuan: Number(formData.hargaBeliSatuan) || 0,
      catatan: formData.catatan.trim()
    });
    setModalOpen(false);
  };

  // Categories derived from products
  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.kategori).filter(Boolean)));
    return ['Semua', ...unique];
  }, [products]);

  // Inventory metrics
  const metrics = useMemo(() => {
    const totalInventoryValue = products.reduce(
      (acc, p) => acc + (Number(p.stok) || 0) * (Number(p.hargaBeli) || 0),
      0
    );
    const totalStockUnits = products.reduce((acc, p) => acc + (Number(p.stok) || 0), 0);
    const totalStockInItems = stockInHistory.reduce(
      (acc, s) => acc + (Number(s.jumlahMasuk) || 0),
      0
    );
    const totalSupplierSpend = stockInHistory.reduce(
      (acc, s) => acc + (Number(s.totalBiaya) || 0),
      0
    );
    const safeCount = Math.max(0, products.length - lowStockProducts.length);
    const stockHealthPct =
      products.length > 0 ? Math.round((safeCount / products.length) * 100) : 100;

    return {
      totalInventoryValue,
      totalStockUnits,
      totalStockInItems,
      totalSupplierSpend,
      safeCount,
      stockHealthPct
    };
  }, [products, stockInHistory, lowStockProducts]);

  // Filtered product list for Monitoring tab
  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const isLow = p.stok <= p.stokMin;
      if (statusFilter === 'low' && !isLow) return false;
      if (statusFilter === 'safe' && isLow) return false;
      if (selectedCategory !== 'Semua' && p.kategori !== selectedCategory) return false;

      if (!query) return true;
      const code = (p.code || p.id || '').toLowerCase();
      return (
        code.includes(query) ||
        (p.nama || '').toLowerCase().includes(query) ||
        (p.merk || '').toLowerCase().includes(query) ||
        (p.kategori || '').toLowerCase().includes(query) ||
        (p.spesifikasi || '').toLowerCase().includes(query)
      );
    });
  }, [products, searchTerm, selectedCategory, statusFilter]);

  // Filtered supplier stock-in history
  const filteredHistory = useMemo(() => {
    const query = historySearchTerm.trim().toLowerCase();
    if (!query) return stockInHistory;
    return stockInHistory.filter((item) => {
      return (
        (item.noFaktur || '').toLowerCase().includes(query) ||
        (item.namaPemasok || '').toLowerCase().includes(query) ||
        (item.namaProduk || '').toLowerCase().includes(query) ||
        (item.penerima || '').toLowerCase().includes(query) ||
        (item.catatan || '').toLowerCase().includes(query)
      );
    });
  }, [stockInHistory, historySearchTerm]);

  const filteredHistoryTotal = useMemo(
    () => filteredHistory.reduce((acc, s) => acc + (Number(s.totalBiaya) || 0), 0),
    [filteredHistory]
  );

  // Selected product in modal for stock preview
  const modalSelectedProduct = useMemo(
    () => products.find((p) => p.id === formData.idProduk) || null,
    [products, formData.idProduk]
  );

  const resetMonitoringFilters = () => {
    setSearchTerm('');
    setSelectedCategory('Semua');
    setStatusFilter('all');
  };

  const handleJumpToCriticalTable = () => {
    setActiveSubTab('monitoring');
    setSelectedCategory('Semua');
    setStatusFilter('low');
  };

  return (
    <div className="stk-page">
      {/* Header */}
      <div className="stk-header">
        <div>
          <h1>Manajemen Stok &amp; Penerimaan Pemasok</h1>
          <p>
            Pemantauan stok gudang secara akurat, deteksi ambang batas aman, dan pencatatan penerimaan barang dari distributor resmi.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary stk-primary-cta"
          onClick={() => openStockInModal()}
          disabled={products.length === 0}
        >
          <IconPackagePlus size={18} />
          <span>Catat Stok Masuk Pemasok</span>
        </button>
      </div>

      {/* KPI Cards Row */}
      <div className="stk-kpi-grid">
        <div className={`erp-kpi-card ${lowStockProducts.length > 0 ? 'has-warning' : ''}`}>
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Stok Kritis &amp; Menipis</span>
            <div className={`erp-kpi-icon ${lowStockProducts.length > 0 ? 'rose' : 'emerald'}`}>
              {lowStockProducts.length > 0 ? <IconAlertTriangle size={17} /> : <IconCheck size={17} />}
            </div>
          </div>
          <div className={`erp-kpi-value ${lowStockProducts.length > 0 ? 'text-danger' : 'text-success'}`}>
            {lowStockProducts.length} Produk
          </div>
          <div className="erp-kpi-meta between">
            <span>{lowStockProducts.length > 0 ? 'Di bawah ambang minimum' : 'Semua SKU dalam batas aman'}</span>
            {lowStockProducts.length > 0 && (
              <button type="button" className="erp-link-inline" onClick={handleJumpToCriticalTable}>
                Filter Kritis
              </button>
            )}
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Total Valuasi Stok Gudang</span>
            <div className="erp-kpi-icon indigo">
              <IconBarChart size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">{formatRp(metrics.totalInventoryValue)}</div>
          <div className="erp-kpi-meta">
            <span>{metrics.totalStockUnits} unit tersedia</span>
            <span className="erp-meta-sep">•</span>
            <span>{products.length} SKU aktif</span>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Kesehatan Ketersediaan</span>
            <div className="erp-kpi-icon teal">
              <IconShield size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">{metrics.stockHealthPct}% Aman</div>
          <div className="stk-kpi-progress-wrap">
            <div className="stk-kpi-progress-track">
              <div
                className="stk-kpi-progress-fill"
                style={{ width: `${metrics.stockHealthPct}%` }}
              />
            </div>
            <span className="stk-kpi-progress-label">
              {metrics.safeCount} dari {products.length} SKU memenuhi batas aman
            </span>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Penerimaan Stok Pemasok</span>
            <div className="erp-kpi-icon slate">
              <IconPackagePlus size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">+{metrics.totalStockInItems} Unit</div>
          <div className="erp-kpi-meta">
            <span>{stockInHistory.length} faktur</span>
            <span className="erp-meta-sep">•</span>
            <span>{formatRp(metrics.totalSupplierSpend)}</span>
          </div>
        </div>
      </div>

      {/* Structured Low Stock Attention Panel */}
      {lowStockProducts.length > 0 && (
        <section className="stk-alert-panel" aria-label="Peringatan Stok Kritis">
          <div className="stk-alert-header">
            <div className="stk-alert-title-group">
              <div className="stk-alert-badge-icon">
                <IconAlertTriangle size={18} />
              </div>
              <div>
                <div className="stk-alert-title-row">
                  <h2>Perhatian: {lowStockProducts.length} Produk dengan Stok Kritis</h2>
                  <span className="stk-alert-count-pill">Perlu Restock</span>
                </div>
                <p>
                  Stok produk di bawah ini telah mencapai atau berada di bawah batas minimum gudang. Lakukan pemesanan ke pemasok agar layanan bengkel tetap lancar.
                </p>
              </div>
            </div>

            <div className="stk-alert-header-actions">
              <button
                type="button"
                className="stk-alert-filter-btn"
                onClick={handleJumpToCriticalTable}
              >
                Lihat di Tabel
              </button>
              <button
                type="button"
                className="stk-alert-toggle-btn"
                onClick={() => setAlertExpanded((prev) => !prev)}
              >
                {alertExpanded ? 'Sembunyikan' : `Tampilkan (${lowStockProducts.length})`}
              </button>
            </div>
          </div>

          {alertExpanded && (
            <div className="stk-critical-grid">
              {lowStockProducts.map((p) => {
                const media = getCatalogItemMedia(p, 'produk');
                const minStock = Math.max(1, Number(p.stokMin) || 1);
                const ratioPct = Math.min(100, Math.max(8, Math.round((p.stok / minStock) * 100)));
                const deficit = Math.max(0, minStock - p.stok);
                return (
                  <div key={p.id} className="stk-critical-card">
                    <div className="stk-crit-left">
                      <img
                        src={media.src}
                        alt={p.nama}
                        className="stk-crit-thumb"
                        style={{ objectPosition: media.position }}
                      />
                      <div className="stk-crit-info">
                        <div className="stk-crit-meta">
                          <span className="stk-crit-sku">{p.code || p.id}</span>
                          <span className="stk-crit-cat">{p.merk || p.kategori}</span>
                        </div>
                        <div className="stk-crit-name" title={p.nama}>
                          {p.nama}
                        </div>
                      </div>
                    </div>

                    <div className="stk-crit-right">
                      <div className="stk-crit-level">
                        <div className="stk-crit-nums">
                          <strong>{p.stok} {p.satuan}</strong>
                          <span>/ Min {p.stokMin}</span>
                        </div>
                        <div className="stk-crit-meter">
                          <div className="stk-crit-meter-fill" style={{ width: `${ratioPct}%` }} />
                        </div>
                        <span className="stk-crit-deficit">
                          {deficit > 0 ? `Kurang ${deficit} ${p.satuan}` : 'Tepat di batas min'}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="stk-btn-restock"
                        onClick={() => openStockInModal(p)}
                      >
                        <IconPlus size={14} />
                        <span>Restock</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Main Workspace Card */}
      <div className="stk-workspace-card">
        {/* Controls Header */}
        <div className="stk-controls-header">
          <div className="stk-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'monitoring'}
              className={`stk-tab-btn ${activeSubTab === 'monitoring' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('monitoring')}
            >
              <IconBox size={16} />
              <span>Monitoring Stok &amp; Ambang Batas</span>
              <span className="stk-tab-count">{products.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'history'}
              className={`stk-tab-btn ${activeSubTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('history')}
            >
              <IconClock size={16} />
              <span>Riwayat Penerimaan Pemasok</span>
              <span className="stk-tab-count">{stockInHistory.length}</span>
            </button>
          </div>

          {activeSubTab === 'monitoring' ? (
            <div className="stk-filter-toolbar">
              <div className="search-box stk-search-box">
                <IconSearch size={17} className="search-icon" />
                <input
                  type="text"
                  placeholder="Cari kode SKU, nama ban/oli, merk, atau spesifikasi..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="txh-search-clear"
                    onClick={() => setSearchTerm('')}
                    aria-label="Hapus pencarian"
                  >
                    <IconClose size={14} />
                  </button>
                )}
              </div>

              <div className="stk-filter-pills-group">
                <div className="stk-category-pills">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`stk-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="stk-status-segment">
                  <button
                    type="button"
                    className={`stk-seg-btn ${statusFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('all')}
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    className={`stk-seg-btn ${statusFilter === 'low' ? 'active is-danger' : ''}`}
                    onClick={() => setStatusFilter('low')}
                  >
                    Menipis ({lowStockProducts.length})
                  </button>
                  <button
                    type="button"
                    className={`stk-seg-btn ${statusFilter === 'safe' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('safe')}
                  >
                    Aman ({metrics.safeCount})
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="stk-filter-toolbar">
              <div className="search-box stk-search-box">
                <IconSearch size={17} className="search-icon" />
                <input
                  type="text"
                  placeholder="Cari nomor faktur, nama pemasok, produk, atau penerima..."
                  value={historySearchTerm}
                  onChange={(e) => setHistorySearchTerm(e.target.value)}
                />
                {historySearchTerm && (
                  <button
                    type="button"
                    className="txh-search-clear"
                    onClick={() => setHistorySearchTerm('')}
                    aria-label="Hapus pencarian riwayat"
                  >
                    <IconClose size={14} />
                  </button>
                )}
              </div>

              <div className="stk-history-summary-chip">
                <span>Total Nilai Faktur Ditampilkan:</span>
                <strong>{formatRp(filteredHistoryTotal)}</strong>
              </div>
            </div>
          )}
        </div>

        {/* TAB CONTENT 1: MONITORING STOK */}
        {activeSubTab === 'monitoring' && (
          <div className="stk-table-scroll">
            <table className="stk-table">
              <thead>
                <tr>
                  <th>Produk &amp; SKU</th>
                  <th>Kategori</th>
                  <th>Stok &amp; Batas Minimum</th>
                  <th className="text-right">Harga Beli</th>
                  <th className="text-right">Valuasi Gudang</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="stk-empty-state">
                        <IconBox size={28} />
                        <h3>Tidak Ada Produk Ditemukan</h3>
                        <p>
                          Tidak ada item gudang yang cocok dengan pencarian atau filter status saat ini.
                        </p>
                        <button
                          type="button"
                          className="btn-secondary stk-reset-btn"
                          onClick={resetMonitoringFilters}
                        >
                          Reset Semua Filter
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => {
                    const isLow = p.stok <= p.stokMin;
                    const nearMin = !isLow && p.stok <= p.stokMin + 3;
                    const media = getCatalogItemMedia(p, 'produk');
                    const scaleMax = Math.max(p.stokMin * 2.5, p.stok, 1);
                    const barWidthPct = Math.min(100, Math.max(4, Math.round((p.stok / scaleMax) * 100)));

                    return (
                      <tr key={p.id} className={isLow ? 'stk-row-critical' : ''}>
                        <td>
                          <div className="stk-product-cell">
                            <img
                              src={media.src}
                              alt={p.nama}
                              className="stk-product-thumb"
                              style={{ objectPosition: media.position }}
                            />
                            <div className="stk-product-info">
                              <div className="stk-product-top">
                                <span className="stk-sku-pill">{p.code || p.id}</span>
                                <span className="stk-brand-label">{p.merk}</span>
                              </div>
                              <div className="stk-product-name">{p.nama}</div>
                              {p.spesifikasi && (
                                <div className="stk-product-spec">{p.spesifikasi}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="stk-cat-pill">{p.kategori}</span>
                        </td>
                        <td>
                          <div className="stk-level-cell">
                            <div className="stk-level-nums">
                              <strong className={isLow ? 'is-danger' : nearMin ? 'is-amber' : ''}>
                                {p.stok} {p.satuan}
                              </strong>
                              <span>Min: {p.stokMin} {p.satuan}</span>
                            </div>
                            <div className="stk-level-bar">
                              <div
                                className={`stk-level-fill ${isLow ? 'is-danger' : nearMin ? 'is-amber' : 'is-safe'}`}
                                style={{ width: `${barWidthPct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="text-right stk-num-cell">
                          {formatRp(p.hargaBeli)}
                        </td>
                        <td className="text-right stk-num-cell is-bold">
                          {formatRp(p.stok * p.hargaBeli)}
                        </td>
                        <td>
                          {isLow ? (
                            <span className="stk-status-badge is-critical">
                              <IconAlertTriangle size={13} />
                              <span>Stok Menipis</span>
                            </span>
                          ) : (
                            <span className="stk-status-badge is-safe">
                              <IconCheck size={13} />
                              <span>Aman</span>
                            </span>
                          )}
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            className={`stk-table-action-btn ${isLow ? 'is-urgent' : ''}`}
                            onClick={() => openStockInModal(p)}
                            title="Catat penambahan stok masuk untuk produk ini"
                          >
                            <IconPlus size={14} />
                            <span>Input Stok</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB CONTENT 2: RIWAYAT PENERIMAAN PEMASOK */}
        {activeSubTab === 'history' && (
          <div className="stk-table-scroll">
            <table className="stk-table">
              <thead>
                <tr>
                  <th>Faktur &amp; Tanggal</th>
                  <th>Pemasok &amp; Keterangan</th>
                  <th>Produk Diterima</th>
                  <th>Qty Masuk</th>
                  <th className="text-right">Harga Satuan</th>
                  <th className="text-right">Total Faktur</th>
                  <th>Penerima</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="stk-empty-state">
                        <IconPackagePlus size={28} />
                        <h3>Belum Ada Riwayat yang Cocok</h3>
                        <p>
                          {historySearchTerm
                            ? 'Ubah kata kunci pencarian untuk melihat catatan penerimaan pemasok lainnya.'
                            : 'Catat penerimaan stok pertama dari distributor resmi.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item) => {
                    const matchedProd = products.find((p) => p.id === item.idProduk);
                    const media = getCatalogItemMedia(
                      matchedProd || { nama: item.namaProduk },
                      'produk'
                    );
                    const unit = matchedProd?.satuan || 'unit';

                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="stk-invoice-cell">
                            <span className="stk-sku-pill">{item.noFaktur}</span>
                            <span className="stk-invoice-date">{item.tanggal}</span>
                          </div>
                        </td>
                        <td>
                          <div className="stk-supplier-cell">
                            <div className="stk-supplier-name">{item.namaPemasok}</div>
                            {item.catatan && (
                              <div className="stk-supplier-note">{item.catatan}</div>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="stk-history-prod-cell">
                            <img
                              src={media.src}
                              alt={item.namaProduk}
                              className="stk-history-thumb"
                              style={{ objectPosition: media.position }}
                            />
                            <span className="stk-history-prod-name">{item.namaProduk}</span>
                          </div>
                        </td>
                        <td>
                          <span className="stk-qty-in-pill">
                            +{item.jumlahMasuk} {unit}
                          </span>
                        </td>
                        <td className="text-right stk-num-cell">
                          {formatRp(item.hargaBeliSatuan)}
                        </td>
                        <td className="text-right stk-num-cell is-primary-bold">
                          {formatRp(item.totalBiaya)}
                        </td>
                        <td>
                          <span className="stk-receiver-pill">{item.penerima}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL INPUT STOK MASUK PEMASOK */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal-card stk-modal" role="dialog" aria-modal="true" aria-labelledby="stk-modal-title">
            <div className="modal-header">
              <div>
                <h2 id="stk-modal-title">Pencatatan Stok Masuk Pemasok</h2>
                <p className="stk-modal-sub">
                  Tambahkan pengiriman baru dari distributor untuk memperbarui saldo stok gudang secara langsung.
                </p>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
              >
                <IconClose size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              {modalSelectedProduct && (
                <div className="stk-modal-prod-preview">
                  <img
                    src={getCatalogItemMedia(modalSelectedProduct, 'produk').src}
                    alt={modalSelectedProduct.nama}
                    className="stk-modal-preview-img"
                  />
                  <div className="stk-modal-preview-info">
                    <span className="stk-sku-pill">{modalSelectedProduct.code || modalSelectedProduct.id}</span>
                    <strong>{modalSelectedProduct.nama}</strong>
                    <div className="stk-modal-stock-flow">
                      <span>Stok saat ini: <b>{modalSelectedProduct.stok} {modalSelectedProduct.satuan}</b></span>
                      <IconArrowRight size={13} />
                      <span className="is-after">
                        Setelah masuk: <b>{modalSelectedProduct.stok + Math.max(0, Number(formData.jumlahMasuk) || 0)} {modalSelectedProduct.satuan}</b>
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Pilih Produk Suku Cadang *</label>
                <select
                  value={formData.idProduk}
                  onChange={handleProductChange}
                  required
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.code || p.id}] {p.nama} — Sisa {p.stok} {p.satuan}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Nomor Faktur / Surat Jalan *</label>
                  <input
                    type="text"
                    required
                    placeholder="INV-SUP-2026xxxx"
                    value={formData.noFaktur}
                    onChange={(e) => setFormData({ ...formData, noFaktur: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Tanggal Penerimaan *</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Nama Pemasok / Distributor *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: PT Indotire Sumatra Abadi, PT Maxxis Rubber Indonesia"
                  value={formData.namaPemasok}
                  onChange={(e) => setFormData({ ...formData, namaPemasok: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Jumlah Masuk ({modalSelectedProduct?.satuan || 'unit'}) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.jumlahMasuk}
                    onChange={(e) => setFormData({ ...formData, jumlahMasuk: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Harga Beli Satuan (Rp) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.hargaBeliSatuan}
                    onChange={(e) => setFormData({ ...formData, hargaBeliSatuan: e.target.value })}
                  />
                </div>
              </div>

              <div className="stk-calc-preview">
                <div>
                  <span className="stk-calc-label">Total Estimasi Nilai Pembelian</span>
                  <span className="stk-calc-sub">
                    +{Math.max(0, Number(formData.jumlahMasuk) || 0)} {modalSelectedProduct?.satuan || 'unit'} × {formatRp(formData.hargaBeliSatuan)}
                  </span>
                </div>
                <strong className="stk-calc-total">
                  {formatRp(
                    Math.max(0, Number(formData.jumlahMasuk) || 0) *
                      Math.max(0, Number(formData.hargaBeliSatuan) || 0)
                  )}
                </strong>
              </div>

              <div className="form-group">
                <label>Catatan Pengiriman / Kondisi Kemasan</label>
                <textarea
                  rows="2"
                  placeholder="Kondisi kemasan baik, barang diterima lengkap sesuai surat jalan..."
                  value={formData.catatan}
                  onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  <IconCheck size={18} />
                  <span>Simpan &amp; Tambah ke Stok Gudang</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
