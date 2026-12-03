import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import {
  IconPackagePlus,
  IconAlertTriangle,
  IconSearch,
  IconPlus,
  IconCheck,
  IconClose,
  IconBox
} from '../common/Icons';

export default function StockManagement() {
  const {
    products,
    stockInHistory,
    addStockIn,
    lowStockProducts,
    activeRole
  } = useWorkshop();

  const [activeSubTab, setActiveSubTab] = useState('monitoring'); // 'monitoring' | 'history'
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State for Stock In
  const [formData, setFormData] = useState({
    idProduk: products[0]?.id || '',
    namaProduk: products[0]?.nama || '',
    namaPemasok: '',
    noFaktur: '',
    jumlahMasuk: 10,
    hargaBeliSatuan: products[0]?.hargaBeli || 0,
    catatan: ''
  });

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  const openStockInModal = (prefillProduct = null) => {
    const targetProduct = prefillProduct || products[0];
    setFormData({
      idProduk: targetProduct.id,
      namaProduk: targetProduct.nama,
      namaPemasok: '',
      noFaktur: `INV-SUP-${Date.now().toString().slice(-6)}`,
      jumlahMasuk: 10,
      hargaBeliSatuan: targetProduct.hargaBeli,
      catatan: ''
    });
    setModalOpen(true);
  };

  const handleProductChange = (e) => {
    const selectedId = e.target.value;
    const prod = products.find((p) => p.id === selectedId);
    if (prod) {
      setFormData({
        ...formData,
        idProduk: prod.id,
        namaProduk: prod.nama,
        hargaBeliSatuan: prod.hargaBeli
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.idProduk || formData.jumlahMasuk <= 0) return;

    addStockIn(formData);
    setModalOpen(false);
  };

  // Inventory valuation
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.stok * p.hargaBeli), 0);
  const totalStockInItems = stockInHistory.reduce((acc, s) => acc + s.jumlahMasuk, 0);

  return (
    <div className="module-container">
      {/* Header */}
      <div className="module-header">
        <div>
          <div className="badge-sprint">Sprint 3 · Modul [3.1 &amp; 3.2]</div>
          <h1 className="module-title">Manajemen Stok &amp; Penerimaan Pemasok</h1>
          <p className="module-desc">
            Pemantauan stok inventaris real-time, deteksi dini stok menipis, serta pencatatan stok masuk dari distributor resmi.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => openStockInModal()}
        >
          <IconPackagePlus size={18} />
          <span>Catat Stok Masuk Supplier</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="stats-row">
        <div className={`stat-card ${lowStockProducts.length > 0 ? 'alert' : ''}`}>
          <div className="stat-card-top-icon">
            <IconAlertTriangle size={24} className="text-red" />
          </div>
          <span className="stat-label">Peringatan Stok Menipis</span>
          <span className="stat-value text-red">{lowStockProducts.length} Produk</span>
          <span className="stat-meta">Di bawah batas aman minimum</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Total Nilai Valuasi Stok</span>
          <span className="stat-value">{formatRp(totalInventoryValue)}</span>
          <span className="stat-meta">Berdasarkan harga modal beli gudang</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Penerimaan Stok Masuk</span>
          <span className="stat-value">{totalStockInItems} Unit</span>
          <span className="stat-meta">{stockInHistory.length} Kali pengiriman supplier tercatat</span>
        </div>
      </div>

      {/* SPRINT 3.2: High-Priority Low Stock Warning Banner */}
      {lowStockProducts.length > 0 && (
        <div className="low-stock-alert-banner">
          <div className="alert-banner-left">
            <div className="alert-icon-circle">
              <IconAlertTriangle size={22} />
            </div>
            <div>
              <h3 className="alert-banner-title">
                Perhatian: Terdapat {lowStockProducts.length} Produk dengan Stok Kritis!
              </h3>
              <p className="alert-banner-desc">
                Stok barang berikut telah mencapai atau di bawah batas minimum pemesanan. Segera buat pesanan ke pemasok untuk menghindari kekosongan saat melayani pelanggan bengkel.
              </p>
            </div>
          </div>

          <div className="low-stock-chips">
            {lowStockProducts.map((p) => (
              <div key={p.id} className="critical-chip">
                <span className="chip-name">{p.nama}</span>
                <span className="chip-stock">Sisa: <strong>{p.stok}</strong> (Min: {p.stokMin})</span>
                <button
                  type="button"
                  className="btn-chip-restock"
                  onClick={() => openStockInModal(p)}
                >
                  + Restock
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="sub-tabs-container">
        <button
          type="button"
          className={`sub-tab-btn ${activeSubTab === 'monitoring' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('monitoring')}
        >
          <IconBox size={18} />
          <span>[3.2] Monitoring Stok &amp; Ambang Batas</span>
        </button>
        <button
          type="button"
          className={`sub-tab-btn ${activeSubTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('history')}
        >
          <IconPackagePlus size={18} />
          <span>[3.1] Riwayat Penerimaan Stok Pemasok</span>
          <span className="tab-pill">{stockInHistory.length}</span>
        </button>
      </div>

      {/* TAB CONTENT: MONITORING STOK */}
      {activeSubTab === 'monitoring' && (
        <div className="table-wrapper">
          <div className="filter-bar no-border">
            <div className="search-box">
              <IconSearch size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Cari stok produk..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Produk &amp; Merk</th>
                <th>Kategori</th>
                <th>Stok Gudang</th>
                <th>Batas Minimum</th>
                <th>Status Ketersediaan</th>
                <th>Valuasi Stok</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products
                .filter(
                  (p) =>
                    p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    p.merk.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((p) => {
                  const isLow = p.stok <= p.stokMin;
                  return (
                    <tr key={p.id} className={isLow ? 'row-warning' : ''}>
                      <td><span className="sku-code">{p.id}</span></td>
                      <td>
                        <div className="font-bold text-navy">{p.nama}</div>
                        <div className="text-muted text-sm">{p.spesifikasi}</div>
                      </td>
                      <td><span className="badge-cat">{p.kategori}</span></td>
                      <td>
                        <span className={`stock-large ${isLow ? 'text-red' : 'text-primary'}`}>
                          {p.stok} {p.satuan}
                        </span>
                      </td>
                      <td className="text-muted">{p.stokMin} {p.satuan}</td>
                      <td>
                        {isLow ? (
                          <span className="badge-status-alert">
                            <IconAlertTriangle size={14} /> Stok Menipis
                          </span>
                        ) : (
                          <span className="badge-status-safe">
                            <IconCheck size={14} /> Aman
                          </span>
                        )}
                      </td>
                      <td className="font-bold">{formatRp(p.stok * p.hargaBeli)}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn-small-restock"
                          onClick={() => openStockInModal(p)}
                          title="Tambah Stok Masuk"
                        >
                          <IconPlus size={14} />
                          <span>Input Stok Masuk</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB CONTENT: RIWAYAT PENERIMAAN STOK PEMASOK */}
      {activeSubTab === 'history' && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>No. Faktur / Surat Jalan</th>
                <th>Tanggal Masuk</th>
                <th>Nama Pemasok / Distributor</th>
                <th>Produk yang Diterima</th>
                <th>Jumlah Masuk</th>
                <th>Harga Beli Satuan</th>
                <th>Total Biaya Faktur</th>
                <th>Penerima</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>
              {stockInHistory.map((item) => (
                <tr key={item.id}>
                  <td><span className="sku-code">{item.noFaktur}</span></td>
                  <td>{item.tanggal}</td>
                  <td className="font-bold text-navy">{item.namaPemasok}</td>
                  <td>{item.namaProduk}</td>
                  <td>
                    <span className="stock-in-pill">+{item.jumlahMasuk} unit</span>
                  </td>
                  <td>{formatRp(item.hargaBeliSatuan)}</td>
                  <td className="font-bold text-primary">{formatRp(item.totalBiaya)}</td>
                  <td><span className="badge-receiver">{item.penerima}</span></td>
                  <td className="text-sm text-muted">{item.catatan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL INPUT STOK MASUK PEMASOK [Sprint 3.1] */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Pencatatan Stok Masuk dari Pemasok</h2>
              <button
                type="button"
                className="btn-close"
                onClick={() => setModalOpen(false)}
              >
                <IconClose size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Pilih Produk yang Masuk *</label>
                <select
                  value={formData.idProduk}
                  onChange={handleProductChange}
                  required
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama} (Stok Saat Ini: {p.stok})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Nomor Faktur / Nota Supplier *</label>
                  <input
                    type="text"
                    required
                    placeholder="INV-SUP-2026xxxx"
                    value={formData.noFaktur}
                    onChange={(e) => setFormData({ ...formData, noFaktur: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Nama Pemasok / Distributor *</label>
                  <input
                    type="text"
                    required
                    placeholder="PT Indotire, PT Maxxis Rubber, dsb."
                    value={formData.namaPemasok}
                    onChange={(e) => setFormData({ ...formData, namaPemasok: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Jumlah Masuk (Unit/Botol) *</label>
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

              {/* Total Kalkulasi Biaya Faktur */}
              <div className="calculation-preview-box">
                <span>Total Estimasi Biaya Pembelian:</span>
                <strong className="text-primary font-bold">
                  {formatRp(Number(formData.jumlahMasuk || 0) * Number(formData.hargaBeliSatuan || 0))}
                </strong>
              </div>

              <div className="form-group">
                <label>Catatan Pengiriman / Kondisi Barang</label>
                <textarea
                  rows="2"
                  placeholder="Kondisi kemasan rapi, pengiriman batch 1..."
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

