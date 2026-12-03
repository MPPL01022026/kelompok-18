import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import {
  IconBox,
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconAlertTriangle,
  IconClose,
  IconCheck
} from '../common/Icons';

export default function MasterProducts() {
  const { products, addProduct, updateProduct, deleteProduct, activeRole } = useWorkshop();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    nama: '',
    kategori: 'Ban Luar',
    merk: '',
    spesifikasi: '',
    hargaBeli: '',
    hargaJual: '',
    stok: '',
    stokMin: '5',
    satuan: 'pcs'
  });

  const categories = ['Semua', 'Ban Luar', 'Ban Dalam', 'Oli'];

  // Filtered products
  const filteredProducts = products.filter((p) => {
    const matchCategory = selectedCategory === 'Semua' || p.kategori === selectedCategory;
    const matchSearch =
      p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.merk.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      nama: '',
      kategori: 'Ban Luar',
      merk: '',
      spesifikasi: '',
      hargaBeli: '',
      hargaJual: '',
      stok: '',
      stokMin: '5',
      satuan: 'pcs'
    });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      nama: product.nama,
      kategori: product.kategori,
      merk: product.merk,
      spesifikasi: product.spesifikasi,
      hargaBeli: product.hargaBeli,
      hargaJual: product.hargaJual,
      stok: product.stok,
      stokMin: product.stokMin,
      satuan: product.satuan || 'pcs'
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nama.trim()) return;

    if (editingProduct) {
      updateProduct(editingProduct.id, formData);
    } else {
      addProduct(formData);
    }
    setModalOpen(false);
  };

  const handleDelete = (id, nama) => {
    if (window.confirm(`Yakin ingin menghapus produk "${nama}"?`)) {
      deleteProduct(id);
    }
  };

  // Helper format rupiah
  const formatRp = (num) => {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  };

  const totalStockCount = products.reduce((acc, p) => acc + p.stok, 0);
  const lowStockCount = products.filter((p) => p.stok <= p.stokMin).length;

  return (
    <div className="module-container">
      {/* Header & Meta */}
      <div className="module-header">
        <div>
          <div className="badge-sprint">Sprint 2 · Modul [2.6]</div>
          <h1 className="module-title">Master Data Produk Bengkel</h1>
          <p className="module-desc">
            Manajemen katalog persediaan produk suku cadang (Ban Luar, Ban Dalam, dan Oli) Klinik Ban Langsa.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={openAddModal}
        >
          <IconPlus size={18} />
          <span>Tambah Produk Baru</span>
        </button>
      </div>

      {/* Summary Stats Cards */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Total Jenis Produk</span>
          <span className="stat-value">{products.length} SKU</span>
          <span className="stat-meta">Aktif dalam katalog</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Unit Fisik Stok</span>
          <span className="stat-value">{totalStockCount} Unit</span>
          <span className="stat-meta">Seluruh gudang &amp; etalase</span>
        </div>
        <div className="stat-card alert">
          <span className="stat-label">Produk Kritis (&le; Batas Min)</span>
          <span className="stat-value text-red">{lowStockCount} SKU</span>
          <span className="stat-meta">Segera lakukan order ke supplier</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <IconSearch size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, merk, kode SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="category-pill-group">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama Produk &amp; Spesifikasi</th>
              <th>Kategori</th>
              <th>Merk</th>
              <th>Harga Modal (Beli)</th>
              <th>Harga Jual (Kasir)</th>
              <th>Margin</th>
              <th>Stok Gudang</th>
              <th>Status Stok</th>
              <th className="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="10" className="empty-row">
                  Tidak ada produk yang cocok dengan pencarian / filter ini.
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => {
                const isLow = p.stok <= p.stokMin;
                const margin = p.hargaJual - p.hargaBeli;
                const marginPct = p.hargaBeli > 0 ? Math.round((margin / p.hargaBeli) * 100) : 0;

                return (
                  <tr key={p.id} className={isLow ? 'row-warning' : ''}>
                    <td><span className="sku-code">{p.id}</span></td>
                    <td>
                      <div className="product-title">{p.nama}</div>
                      <div className="product-sub">{p.spesifikasi}</div>
                    </td>
                    <td><span className={`badge-cat cat-${p.kategori.toLowerCase().replace(/\s+/g, '-')}`}>{p.kategori}</span></td>
                    <td><strong>{p.merk}</strong></td>
                    <td className="text-muted">{formatRp(p.hargaBeli)}</td>
                    <td className="text-primary font-bold">{formatRp(p.hargaJual)}</td>
                    <td>
                      <span className="badge-margin">+{formatRp(margin)} ({marginPct}%)</span>
                    </td>
                    <td>
                      <span className="stock-count font-bold">{p.stok} {p.satuan}</span>
                      <span className="stock-min text-muted"> (Min: {p.stokMin})</span>
                    </td>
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
                    <td className="text-right">
                      <div className="action-btn-group">
                        <button
                          type="button"
                          className="btn-icon edit"
                          onClick={() => openEditModal(p)}
                          title="Edit Produk"
                        >
                          <IconEdit size={16} />
                        </button>
                        {activeRole === 'admin' && (
                          <button
                            type="button"
                            className="btn-icon delete"
                            onClick={() => handleDelete(p.id, p.nama)}
                            title="Hapus Produk"
                          >
                            <IconTrash size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Data Produk' : 'Tambah Produk Baru'}</h2>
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
                <label>Nama Produk Lengkap *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ban Luar IRC NR73 80/90-14 Tubeless"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Kategori Produk *</label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                  >
                    <option value="Ban Luar">Ban Luar</option>
                    <option value="Ban Dalam">Ban Dalam</option>
                    <option value="Oli">Oli</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Merk / Brand *</label>
                  <input
                    type="text"
                    required
                    placeholder="IRC, Maxxis, Yamalube, dsb."
                    value={formData.merk}
                    onChange={(e) => setFormData({ ...formData, merk: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Spesifikasi / Ukuran Ban / Tipe Oli</label>
                <input
                  type="text"
                  placeholder="Contoh: 80/90-14 Tubeless Matic atau 10W-40 Synthetic 800ml"
                  value={formData.spesifikasi}
                  onChange={(e) => setFormData({ ...formData, spesifikasi: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Harga Beli / Modal (Rp) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Contoh: 150000"
                    value={formData.hargaBeli}
                    onChange={(e) => setFormData({ ...formData, hargaBeli: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Harga Jual Kasir (Rp) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Contoh: 195000"
                    value={formData.hargaJual}
                    onChange={(e) => setFormData({ ...formData, hargaJual: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Stok Awal Fisik *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="10"
                    value={formData.stok}
                    onChange={(e) => setFormData({ ...formData, stok: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Batas Minimum Stok *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="5"
                    value={formData.stokMin}
                    onChange={(e) => setFormData({ ...formData, stokMin: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Satuan</label>
                  <select
                    value={formData.satuan}
                    onChange={(e) => setFormData({ ...formData, satuan: e.target.value })}
                  >
                    <option value="pcs">pcs</option>
                    <option value="botol">botol</option>
                    <option value="set">set</option>
                  </select>
                </div>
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
                  {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

