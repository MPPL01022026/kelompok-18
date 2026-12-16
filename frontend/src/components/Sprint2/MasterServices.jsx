import React, { useState, useMemo, useEffect } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { getCatalogItemMedia } from '../../utils/catalogMedia';
import {
  IconWrench,
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconClose,
  IconClock,
  IconCheck,
  IconAlertTriangle,
  IconBarChart
} from '../common/Icons';

const DEFAULT_CATEGORIES = ['Tambal Ban', 'Ganti Oli', 'Bongkar Pasang', 'Lainnya'];

export default function MasterServices() {
  const { services, addService, updateService, deleteService, activeRole } = useWorkshop();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price-asc' | 'price-desc' | 'duration-asc'

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [deletingService, setDeletingService] = useState(null);

  const [formData, setFormData] = useState({
    nama: '',
    kategori: 'Tambal Ban',
    durasiMenit: '15',
    tarif: '',
    keterangan: ''
  });

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  // Escape key closes active modal cleanly
  useEffect(() => {
    if (!modalOpen && !deletingService) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (deletingService) setDeletingService(null);
        else if (modalOpen) setModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, deletingService]);

  // Dynamic categories & counts
  const categoryOptions = useMemo(() => {
    const counts = { Semua: services.length };
    services.forEach((s) => {
      const cat = s.kategori || 'Lainnya';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [services]);

  // KPI metrics
  const metrics = useMemo(() => {
    if (services.length === 0) {
      return {
        categoryTotal: 0,
        minTarif: 0,
        maxTarif: 0,
        avgTarif: 0,
        avgDuration: 0,
        minDuration: 0,
        maxDuration: 0
      };
    }

    const tarifs = services.map((s) => Number(s.tarif) || 0);
    const durations = services.map((s) => Number(s.durasiMenit) || 0);
    const uniqueCats = new Set(services.map((s) => s.kategori).filter(Boolean));

    return {
      categoryTotal: uniqueCats.size,
      minTarif: Math.min(...tarifs),
      maxTarif: Math.max(...tarifs),
      avgTarif: Math.round(tarifs.reduce((a, b) => a + b, 0) / tarifs.length),
      avgDuration: Math.round(durations.reduce((a, b) => a + b, 0) / durations.length),
      minDuration: Math.min(...durations),
      maxDuration: Math.max(...durations)
    };
  }, [services]);

  // Filtered and sorted service cards
  const filteredServices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = services.filter((s) => {
      if (selectedCategory !== 'Semua' && (s.kategori || 'Lainnya') !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const code = (s.code || s.id || '').toLowerCase();
      return (
        code.includes(q) ||
        (s.nama || '').toLowerCase().includes(q) ||
        (s.keterangan || '').toLowerCase().includes(q) ||
        (s.kategori || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (Number(a.tarif) || 0) - (Number(b.tarif) || 0));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (Number(b.tarif) || 0) - (Number(a.tarif) || 0));
    }
    if (sortBy === 'duration-asc') {
      return [...list].sort((a, b) => (Number(a.durasiMenit) || 0) - (Number(b.durasiMenit) || 0));
    }
    return list;
  }, [services, searchTerm, selectedCategory, sortBy]);

  // Category select choices inside modal (includes custom value if editing legacy row)
  const formCategoryChoices = useMemo(() => {
    const set = new Set([...DEFAULT_CATEGORIES, ...services.map((s) => s.kategori).filter(Boolean)]);
    if (formData.kategori) set.add(formData.kategori);
    return Array.from(set);
  }, [services, formData.kategori]);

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
      nama: srv.nama || '',
      kategori: srv.kategori || 'Tambal Ban',
      durasiMenit: String(srv.durasiMenit ?? 15),
      tarif: String(srv.tarif ?? ''),
      keterangan: srv.keterangan || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nama.trim()) return;

    const payload = {
      ...formData,
      nama: formData.nama.trim(),
      durasiMenit: Math.max(1, Number(formData.durasiMenit) || 15),
      tarif: Math.max(0, Number(formData.tarif) || 0),
      keterangan: formData.keterangan.trim()
    };

    if (editingService) {
      updateService(editingService.id, payload);
    } else {
      addService(payload);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingService) return;
    deleteService(deletingService.id);
    setDeletingService(null);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('Semua');
    setSortBy('default');
  };

  const modalPreviewMedia = useMemo(
    () => getCatalogItemMedia({ nama: formData.nama, kategori: formData.kategori }, 'layanan'),
    [formData.nama, formData.kategori]
  );

  return (
    <div className="srv-page">
      {/* Header */}
      <div className="srv-header">
        <div>
          <h1>Master Data Layanan Servis &amp; Tarif</h1>
          <p>
            Etalase daftar jasa perbaikan ban, ganti oli, dan servis bengkel Klinik Ban Langsa beserta estimasi pengerjaan dan tarif resmi.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary srv-primary-cta"
          onClick={openAddModal}
        >
          <IconPlus size={18} />
          <span>Tambah Layanan Baru</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="srv-kpi-grid">
        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Katalog Layanan Aktif</span>
            <div className="erp-kpi-icon indigo">
              <IconWrench size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">{services.length} Layanan</div>
          <div className="erp-kpi-meta">
            <span>{metrics.categoryTotal} kategori pengerjaan bengkel</span>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Rentang Tarif Jasa</span>
            <div className="erp-kpi-icon teal">
              <IconBarChart size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">
            {services.length > 0
              ? metrics.minTarif === metrics.maxTarif
                ? formatRp(metrics.minTarif)
                : `${formatRp(metrics.minTarif)} – ${formatRp(metrics.maxTarif)}`
              : 'Rp 0'}
          </div>
          <div className="erp-kpi-meta">
            <span>Rata-rata {formatRp(metrics.avgTarif)} per pengerjaan</span>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Estimasi Waktu Pengerjaan</span>
            <div className="erp-kpi-icon slate">
              <IconClock size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">±{metrics.avgDuration} Menit</div>
          <div className="erp-kpi-meta">
            <span>Cepat ±{metrics.minDuration} mnt</span>
            <span className="erp-meta-sep">•</span>
            <span>Maks ±{metrics.maxDuration} mnt</span>
          </div>
        </div>
      </div>

      {/* Etalase Toolbar */}
      <div className="srv-toolbar">
        <div className="srv-toolbar-top">
          <div className="search-box srv-search-box">
            <IconSearch size={17} className="search-icon" />
            <input
              type="text"
              placeholder="Cari layanan (Tip Top, Hot Press, Vacum Gun, Ganti Oli, Nitrogen)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="srv-search-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Hapus pencarian"
              >
                <IconClose size={14} />
              </button>
            )}
          </div>

          <div className="srv-toolbar-right">
            <span className="srv-result-counter">
              <strong>{filteredServices.length}</strong> dari {services.length} layanan
            </span>

            <select
              className="srv-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Urutkan layanan"
            >
              <option value="default">Urutan Standar</option>
              <option value="price-asc">Tarif Terendah</option>
              <option value="price-desc">Tarif Tertinggi</option>
              <option value="duration-asc">Durasi Tercepat</option>
            </select>
          </div>
        </div>

        <div className="srv-category-tabs" role="tablist" aria-label="Kategori Layanan">
          {categoryOptions.map(({ name, count }) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={selectedCategory === name}
              className={`srv-cat-tab ${selectedCategory === name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(name)}
            >
              <span>{name}</span>
              <span className="srv-cat-count">{count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Etalase Showcase Grid */}
      {filteredServices.length === 0 ? (
        <div className="erp-card srv-empty-state">
          <IconWrench size={30} />
          <h3>Tidak Ada Layanan Servis yang Cocok</h3>
          <p>
            Ubah kata kunci pencarian atau tampilkan semua kategori layanan servis.
          </p>
          <button
            type="button"
            className="btn-secondary srv-reset-btn"
            onClick={resetFilters}
          >
            Tampilkan Semua Layanan
          </button>
        </div>
      ) : (
        <div className="srv-etalase-grid">
          {filteredServices.map((srv) => {
            const media = getCatalogItemMedia(srv, 'layanan');
            const displayCode = srv.code || srv.id;

            return (
              <article key={srv.id} className="srv-card">
                {/* Media Showcase */}
                <div className="srv-card-media">
                  <img
                    src={media.src}
                    alt={srv.nama}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: media.position }}
                  />
                  <div className="srv-media-scrim" />
                  <span className="srv-media-cat-badge">{srv.kategori || 'Servis'}</span>
                  <span className="srv-media-dur-pill">
                    <IconClock size={12} />
                    <span>±{srv.durasiMenit} mnt</span>
                  </span>
                  <span className="srv-media-code-tag">{displayCode}</span>
                </div>

                {/* Details */}
                <div className="srv-card-body">
                  <h3 className="srv-card-title" title={srv.nama}>
                    {srv.nama}
                  </h3>
                  <p className="srv-card-desc">
                    {srv.keterangan || 'Layanan pengerjaan mekanik berpengalaman dengan peralatan standar bengkel modern.'}
                  </p>

                  {/* Price & Actions Footer */}
                  <div className="srv-card-footer">
                    <div className="srv-price-block">
                      <span className="srv-rate-label">Tarif Resmi</span>
                      <strong className="srv-rate-value">{formatRp(srv.tarif)}</strong>
                    </div>

                    <div className="srv-card-actions">
                      <button
                        type="button"
                        className="srv-btn-edit"
                        onClick={() => openEditModal(srv)}
                        title="Edit detail & tarif layanan"
                      >
                        <IconEdit size={14} />
                        <span>Edit</span>
                      </button>

                      {activeRole === 'admin' && (
                        <button
                          type="button"
                          className="srv-btn-delete"
                          onClick={() => setDeletingService(srv)}
                          title="Hapus layanan"
                          aria-label={`Hapus ${srv.nama}`}
                        >
                          <IconTrash size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Add / Edit Service */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            className="modal-card srv-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="srv-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="srv-modal-title">
                  {editingService ? 'Edit Layanan & Tarif Servis' : 'Tambah Layanan Servis Baru'}
                </h2>
                <p className="srv-modal-sub">
                  Atur foto tampilan etalase, estimasi waktu pengerjaan, dan harga jasa resmi bengkel.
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
              {/* Live Etalase Card Preview */}
              <div className="srv-modal-preview">
                <img
                  src={modalPreviewMedia.src}
                  alt={formData.nama || 'Pratinjau layanan'}
                  className="srv-modal-preview-img"
                  style={{ objectPosition: modalPreviewMedia.position }}
                />
                <div className="srv-modal-preview-info">
                  <div className="srv-modal-preview-top">
                    <span className="srv-preview-cat">{formData.kategori || 'Servis'}</span>
                    <span className="srv-preview-dur">
                      <IconClock size={11} /> ±{formData.durasiMenit || 15} mnt
                    </span>
                  </div>
                  <strong>{formData.nama || 'Nama Layanan Servis'}</strong>
                  <span className="srv-preview-price">
                    Tarif Etalase: <b>{formatRp(formData.tarif || 0)}</b>
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label>Nama Layanan Servis *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Tambal Tip Top (Press Dingin Dari Dalam)"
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
                    {formCategoryChoices.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Estimasi Pengerjaan (Menit) *</label>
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
                  placeholder="Jelaskan metode pengerjaan, alat/material yang digunakan, serta manfaat untuk pelanggan..."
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
                  <IconCheck size={17} />
                  <span>{editingService ? 'Simpan Perubahan' : 'Tambahkan ke Etalase'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirm Delete Service */}
      {deletingService && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingService(null);
          }}
        >
          <div
            className="modal-card srv-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="srv-del-title"
          >
            <div className="modal-header">
              <div className="srv-del-header-left">
                <span className="srv-del-icon">
                  <IconAlertTriangle size={18} />
                </span>
                <h2 id="srv-del-title">Hapus Layanan Servis?</h2>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setDeletingService(null)}
                aria-label="Tutup konfirmasi"
              >
                <IconClose size={20} />
              </button>
            </div>

            <div className="modal-form">
              <p className="srv-del-text">
                Anda akan menghapus layanan <strong>{deletingService.nama}</strong> ({deletingService.code || deletingService.id}) dengan tarif{' '}
                <strong>{formatRp(deletingService.tarif)}</strong> dari daftar layanan aktif bengkel.
              </p>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setDeletingService(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="srv-btn-confirm-delete"
                  onClick={handleConfirmDelete}
                >
                  <IconTrash size={16} />
                  <span>Ya, Hapus Layanan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
