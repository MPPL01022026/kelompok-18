import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import {
  IconWrench,
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconClose
} from '../common/Icons';

export default function MasterServices() {
  const { services, addService, updateService, deleteService, activeRole } = useWorkshop();

  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [formData, setFormData] = useState({
    nama: '',
    kategori: 'Tambal Ban',
    durasiMenit: '15',
    tarif: '',
    keterangan: ''
  });

  const filteredServices = services.filter((s) => {
    return (
      s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.keterangan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.kategori.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const openAddModal = () => {
    setEditingService(null);
    setFormData({
      nama: '',
      kategori: 'Tambal Ban',
      durasiMenit: '15',
      tarif: '',
      keterangan: ''
    });
    setModalOpen(true);
  };

  const openEditModal = (srv) => {
    setEditingService(srv);
    setFormData({
      nama: srv.nama,
      kategori: srv.kategori,
      durasiMenit: srv.durasiMenit,
      tarif: srv.tarif,
      keterangan: srv.keterangan
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nama.trim()) return;

    if (editingService) {
      updateService(editingService.id, formData);
    } else {
      addService(formData);
    }
    setModalOpen(false);
  };

  const handleDelete = (id, nama) => {
    if (window.confirm(`Yakin ingin menghapus layanan "${nama}"?`)) {
      deleteService(id);
    }
  };

  const formatRp = (num) => {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  };

  return (
    <div className="module-container">
      {/* Header */}
      <div className="module-header">
        <div>
          <div className="badge-sprint">Sprint 2 · Modul [2.7]</div>
          <h1 className="module-title">Master Data Layanan Servis &amp; Tarif</h1>
          <p className="module-desc">
            Konfigurasi tarif jasa pengerjaan teknisi bengkel Klinik Ban Langsa (Tambal Tip Top, Hot Press, Vacum Gun, Tambal Dalam, Ganti Oli).
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={openAddModal}
        >
          <IconPlus size={18} />
          <span>Tambah Layanan Baru</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <IconSearch size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari layanan servis (misal: Tip Top, Hot Press, Ganti Oli)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Grid of Service Cards */}
      <div className="services-grid">
        {filteredServices.map((srv) => (
          <div key={srv.id} className="service-card">
            <div className="service-card-header">
              <span className="sku-code">{srv.id}</span>
              <span className="service-duration">⏱ ±{srv.durasiMenit} menit</span>
            </div>

            <h3 className="service-name">{srv.nama}</h3>
            <p className="service-desc">{srv.keterangan}</p>

            <div className="service-card-footer">
              <div>
                <span className="rate-label">Tarif Jasa</span>
                <div className="rate-val text-primary">{formatRp(srv.tarif)}</div>
              </div>

              <div className="action-btn-group">
                <button
                  type="button"
                  className="btn-icon edit"
                  onClick={() => openEditModal(srv)}
                  title="Edit Layanan"
                >
                  <IconEdit size={16} />
                </button>
                {activeRole === 'admin' && (
                  <button
                    type="button"
                    className="btn-icon delete"
                    onClick={() => handleDelete(srv.id, srv.nama)}
                    title="Hapus Layanan"
                  >
                    <IconTrash size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add / Edit Service */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>{editingService ? 'Edit Layanan Servis' : 'Tambah Layanan Servis Baru'}</h2>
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
                <label>Nama Layanan Servis *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Tambal Tip Top (Press Dingin)"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Kategori Layanan *</label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                  >
                    <option value="Tambal Ban">Tambal Ban</option>
                    <option value="Ganti Oli">Ganti Oli</option>
                    <option value="Bongkar Pasang">Bongkar Pasang</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Estimasi Pengerjaan (Menit)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Contoh: 15"
                    value={formData.durasiMenit}
                    onChange={(e) => setFormData({ ...formData, durasiMenit: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Tarif / Ongkos Jasa (Rp) *</label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="Contoh: 35000"
                  value={formData.tarif}
                  onChange={(e) => setFormData({ ...formData, tarif: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Deskripsi &amp; Keunggulan Layanan</label>
                <textarea
                  rows="3"
                  placeholder="Keterangan proses pengerjaan, material yang dipakai, dsb."
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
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
                  {editingService ? 'Simpan Perubahan' : 'Tambah Layanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

