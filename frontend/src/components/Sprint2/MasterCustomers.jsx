import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import {
  IconUsers,
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconClose,
  IconShoppingCart
} from '../common/Icons';

export default function MasterCustomers() {
  const {
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    setSelectedCustomer,
    setActiveTab,
    activeRole
  } = useWorkshop();

  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  const [formData, setFormData] = useState({
    nama: '',
    noHp: '',
    alamat: '',
    platNomor: '',
    kendaraan: '',
    tipeKendaraan: 'Motor'
  });

  const filteredCustomers = customers.filter((c) => {
    return (
      c.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.platNomor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.kendaraan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.noHp.includes(searchTerm)
    );
  });

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormData({
      nama: '',
      noHp: '',
      alamat: '',
      platNomor: '',
      kendaraan: '',
      tipeKendaraan: 'Motor'
    });
    setModalOpen(true);
  };

  const openEditModal = (cust) => {
    setEditingCustomer(cust);
    setFormData({
      nama: cust.nama,
      noHp: cust.noHp,
      alamat: cust.alamat,
      platNomor: cust.platNomor,
      kendaraan: cust.kendaraan,
      tipeKendaraan: cust.tipeKendaraan
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nama.trim() || !formData.platNomor.trim()) return;

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, formData);
    } else {
      addCustomer(formData);
    }
    setModalOpen(false);
  };

  const handleDelete = (id, nama) => {
    if (window.confirm(`Yakin ingin menghapus data pelanggan "${nama}"?`)) {
      deleteCustomer(id);
    }
  };

  // Pilih pelanggan dan langsung buka kasir POS
  const handleStartTransaction = (cust) => {
    setSelectedCustomer(cust);
    setActiveTab('pos');
  };

  return (
    <div className="module-container">
      {/* Header */}
      <div className="module-header">
        <div>
          <div className="badge-sprint">Sprint 2 · Modul [2.8]</div>
          <h1 className="module-title">Master Data Pelanggan &amp; Kendaraan</h1>
          <p className="module-desc">
            Basis data riwayat pelanggan setia, nomor kontak WhatsApp, dan plat nomor kendaraan bermotor di Klinik Ban Langsa.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={openAddModal}
        >
          <IconPlus size={18} />
          <span>Tambah Pelanggan Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <IconSearch size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari pelanggan berdasarkan nama, nomor plat (BL...), no HP, merk motor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Pelanggan</th>
              <th>No. WhatsApp / HP</th>
              <th>Plat Nomor</th>
              <th>Model Kendaraan</th>
              <th>Alamat / Wilayah</th>
              <th>Kunjungan</th>
              <th>Servis Terakhir</th>
              <th className="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan="9" className="empty-row">
                  Tidak ada data pelanggan yang cocok dengan pencarian.
                </td>
              </tr>
            ) : (
              filteredCustomers.map((cust) => (
                <tr key={cust.id}>
                  <td><span className="sku-code">{cust.id}</span></td>
                  <td>
                    <div className="font-bold text-navy">{cust.nama}</div>
                  </td>
                  <td>
                    <span className="phone-badge">{cust.noHp}</span>
                  </td>
                  <td>
                    <span className="license-plate">{cust.platNomor}</span>
                  </td>
                  <td>
                    <span className="vehicle-desc">{cust.kendaraan}</span>
                    <span className="vehicle-type-tag">({cust.tipeKendaraan})</span>
                  </td>
                  <td className="text-muted text-sm">{cust.alamat}</td>
                  <td>
                    <span className="visit-badge">{cust.totalKunjungan}x Servis</span>
                  </td>
                  <td className="text-sm">{cust.terakhirServis}</td>
                  <td className="text-right">
                    <div className="action-btn-group">
                      <button
                        type="button"
                        className="btn-small-pos"
                        onClick={() => handleStartTransaction(cust)}
                        title="Buat Transaksi Kasir untuk pelanggan ini"
                      >
                        <IconShoppingCart size={14} />
                        <span>Layani di POS</span>
                      </button>
                      <button
                        type="button"
                        className="btn-icon edit"
                        onClick={() => openEditModal(cust)}
                        title="Edit Data Pelanggan"
                      >
                        <IconEdit size={16} />
                      </button>
                      {activeRole === 'admin' && (
                        <button
                          type="button"
                          className="btn-icon delete"
                          onClick={() => handleDelete(cust.id, cust.nama)}
                          title="Hapus Pelanggan"
                        >
                          <IconTrash size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Add / Edit Customer */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>{editingCustomer ? 'Edit Data Pelanggan' : 'Pendaftaran Pelanggan Baru'}</h2>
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
                <label>Nama Lengkap Pelanggan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bang Furqan Nul Fatah"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Nomor WhatsApp / HP *</label>
                  <input
                    type="tel"
                    required
                    placeholder="0852-xxxx-xxxx"
                    value={formData.noHp}
                    onChange={(e) => setFormData({ ...formData, noHp: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Tipe Kendaraan</label>
                  <select
                    value={formData.tipeKendaraan}
                    onChange={(e) => setFormData({ ...formData, tipeKendaraan: e.target.value })}
                  >
                    <option value="Motor">Sepeda Motor</option>
                    <option value="Mobil">Mobil / Niaga</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Nomor Plat Kendaraan (Aceh/Langsa) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: BL 4521 FQ"
                    value={formData.platNomor}
                    onChange={(e) => setFormData({ ...formData, platNomor: e.target.value.toUpperCase() })}
                  />
                </div>
                <div className="form-group">
                  <label>Model / Seri Kendaraan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Yamaha NMAX 155 (Hitam)"
                    value={formData.kendaraan}
                    onChange={(e) => setFormData({ ...formData, kendaraan: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Alamat / Domisili di Langsa</label>
                <textarea
                  rows="2"
                  placeholder="Gampong Jawa, Meurandeh, Paya Bujok, dsb."
                  value={formData.alamat}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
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
                  {editingCustomer ? 'Simpan Data' : 'Daftarkan Pelanggan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

