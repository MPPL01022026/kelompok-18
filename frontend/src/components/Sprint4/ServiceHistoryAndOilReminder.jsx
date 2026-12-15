import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { serviceRecordApi } from '../../services/api';
import { getCatalogItemMedia } from '../../utils/catalogMedia';
import {
  IconWrench,
  IconPlus,
  IconSearch,
  IconAlertTriangle,
  IconCheck,
  IconClose,
  IconClock,
  IconPhone,
  IconShield,
  IconArrowRight
} from '../common/Icons';

const formatDateStr = (val) => {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toISOString().split('T')[0];
};

const addDaysIso = (baseDate, offsetDays) => {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export default function ServiceHistoryAndOilReminder() {
  const { customers, isBackendConnected, showToast } = useWorkshop();

  const [activeSubTab, setActiveSubTab] = useState('reminders'); // 'reminders' | 'history'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'JATUH_TEMPO' | 'MENDEKATI_WAKTU' | 'AMAN'
  const [reminders, setReminders] = useState([]);
  const [serviceHistory, setServiceHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [alertExpanded, setAlertExpanded] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    plateNumber: '',
    serviceType: 'Ganti Oli Mesin',
    currentKm: '',
    oilBrand: 'Yamalube Matic Silver 0.8L',
    technician: 'Rizal Syahrul',
    notes: '',
    intervalDays: 45,
    intervalKm: 2000
  });

  const buildLocalFallback = useCallback(() => {
    const today = new Date();
    return [
      {
        id: 'REC-001',
        vehicle: { plateNumber: 'BL 5890 KL', model: 'Honda Vario 160 (Putih)' },
        customer: { name: 'Tgk. Ruslan Efendi', phone: '0812-7788-9900' },
        serviceDate: addDaysIso(today, -49),
        serviceType: 'Ganti Oli Mesin',
        currentKm: 18200,
        nextServiceKm: 20200,
        nextServiceDate: addDaysIso(today, -4),
        oilBrand: 'Castrol Power 1 4T 10W-40',
        technician: 'Ammra Musharra',
        notes: 'Oli mesin hitam saat dikuras.',
        daysRemaining: -4,
        reminderStatus: 'JATUH_TEMPO'
      },
      {
        id: 'REC-002',
        vehicle: { plateNumber: 'BL 3144 AB', model: 'Honda Beat Street (Matte Black)' },
        customer: { name: 'Syarifah Nurul', phone: '0823-9081-2233' },
        serviceDate: addDaysIso(today, -40),
        serviceType: 'Ganti Oli + Tambal Tubeless',
        currentKm: 8100,
        nextServiceKm: 10100,
        nextServiceDate: addDaysIso(today, 5),
        oilBrand: 'Shell Advance AX7 Matic',
        technician: 'Rizal Syahrul',
        notes: 'Ban belakang ditambal tip top.',
        daysRemaining: 5,
        reminderStatus: 'MENDEKATI_WAKTU'
      },
      {
        id: 'REC-003',
        vehicle: { plateNumber: 'BL 1205 QA', model: 'Honda Scoopy Prestige (Green)' },
        customer: { name: 'Ibu Rahmawati', phone: '0811-6800-1234' },
        serviceDate: addDaysIso(today, -21),
        serviceType: 'Servis Ringan & Ganti Oli',
        currentKm: 5600,
        nextServiceKm: 7600,
        nextServiceDate: addDaysIso(today, 24),
        oilBrand: 'Federal Ultratec 20W-50',
        technician: 'Ammra Musharra',
        notes: 'Tekanan nitrogen 30 psi.',
        daysRemaining: 24,
        reminderStatus: 'AMAN'
      },
      {
        id: 'REC-004',
        vehicle: { plateNumber: 'BL 4521 FQ', model: 'Yamaha NMAX 155 (Hitam)' },
        customer: { name: 'Furqan Nul Fatah', phone: '0852-6012-3456' },
        serviceDate: addDaysIso(today, -15),
        serviceType: 'Ganti Oli Mesin & Gardan',
        currentKm: 12450,
        nextServiceKm: 14450,
        nextServiceDate: addDaysIso(today, 30),
        oilBrand: 'Yamalube Matic Silver 0.8L',
        technician: 'Rizal Syahrul',
        notes: 'Filter oli dibersihkan.',
        daysRemaining: 30,
        reminderStatus: 'AMAN'
      }
    ];
  }, []);

  const fetchServiceData = useCallback(async () => {
    if (isBackendConnected) {
      try {
        const [remRes, histRes] = await Promise.all([
          serviceRecordApi.getReminders(),
          serviceRecordApi.getAll()
        ]);
        if (remRes?.data) {
          setReminders(remRes.data);
        }
        if (histRes?.data) {
          setServiceHistory(histRes.data);
        }
        return;
      } catch (e) {
        console.warn('API error, using local fallback:', e);
      }
    }

    const fallback = buildLocalFallback();
    setReminders(fallback);
    setServiceHistory(fallback);
  }, [isBackendConnected, buildLocalFallback]);

  useEffect(() => {
    fetchServiceData();
  }, [fetchServiceData]);

  // Escape key closes modal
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

  // Derived counters
  const stats = useMemo(() => {
    const dueList = reminders.filter((r) => r.reminderStatus === 'JATUH_TEMPO');
    const upcomingList = reminders.filter((r) => r.reminderStatus === 'MENDEKATI_WAKTU');
    const safeList = reminders.filter((r) => r.reminderStatus === 'AMAN');
    const healthPct =
      reminders.length > 0 ? Math.round((safeList.length / reminders.length) * 100) : 100;

    return {
      dueList,
      dueCount: dueList.length,
      upcomingCount: upcomingList.length,
      safeCount: safeList.length,
      healthPct
    };
  }, [reminders]);

  const matchesSearch = useCallback(
    (rec) => {
      const term = searchTerm.trim().toLowerCase();
      if (!term) return true;
      return (
        (rec.vehicle?.plateNumber || '').toLowerCase().includes(term) ||
        (rec.vehicle?.model || '').toLowerCase().includes(term) ||
        (rec.customer?.name || '').toLowerCase().includes(term) ||
        (rec.customer?.phone || '').toLowerCase().includes(term) ||
        (rec.oilBrand || '').toLowerCase().includes(term) ||
        (rec.serviceType || '').toLowerCase().includes(term) ||
        (rec.technician || '').toLowerCase().includes(term)
      );
    },
    [searchTerm]
  );

  const filteredReminders = useMemo(() => {
    return reminders.filter((rec) => {
      if (statusFilter !== 'all' && rec.reminderStatus !== statusFilter) return false;
      return matchesSearch(rec);
    });
  }, [reminders, statusFilter, matchesSearch]);

  const filteredHistory = useMemo(
    () => serviceHistory.filter(matchesSearch),
    [serviceHistory, matchesSearch]
  );

  const openWhatsAppReminder = (rec) => {
    const rawPhone = rec.customer?.phone || '';
    const cleanPhone = rawPhone.replace(/\D/g, '').replace(/^0/, '62');
    const custName = rec.customer?.name || 'Pelanggan';
    const plate = rec.vehicle?.plateNumber || 'kendaraan Anda';
    const oil = rec.oilBrand || 'oli mesin';

    const message = encodeURIComponent(
      `Halo Bapak/Ibu ${custName}, kami dari Bengkel Klinik Ban Langsa ingin menginformasikan bahwa kendaraan dengan plat ${plate} sudah waktunya untuk jadwal ganti ${oil}. Silakan berkunjung ke bengkel kami di Jl. Jend. Ahmad Yani (depan Saqina Swalayan), Langsa untuk perawatan berkala agar performa mesin tetap prima. Terima kasih!`
    );

    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const openRecordModal = (prefillRec = null) => {
    const defaultPlate =
      prefillRec?.vehicle?.plateNumber || customers[0]?.platNomor || 'BL 4521 FQ';
    setFormData({
      plateNumber: defaultPlate,
      serviceType: prefillRec?.serviceType || 'Ganti Oli Mesin',
      currentKm: prefillRec?.nextServiceKm ? String(prefillRec.nextServiceKm) : '',
      oilBrand: prefillRec?.oilBrand || 'Yamalube Matic Silver 0.8L',
      technician: prefillRec?.technician || 'Rizal Syahrul',
      notes: '',
      intervalDays: 45,
      intervalKm: 2000
    });
    setModalOpen(true);
  };

  const handleCustomerPick = (e) => {
    const pickedPlate = e.target.value;
    if (!pickedPlate) return;
    setFormData((prev) => ({
      ...prev,
      plateNumber: pickedPlate.toUpperCase()
    }));
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    const cleanPlate = formData.plateNumber.trim().toUpperCase();
    if (!cleanPlate) return;

    try {
      if (isBackendConnected) {
        await serviceRecordApi.create({ ...formData, plateNumber: cleanPlate });
        showToast(`Servis untuk plat ${cleanPlate} berhasil dicatat.`);
        fetchServiceData();
        setModalOpen(false);
        return;
      }

      // Offline / local fallback state update
      const matchedCust = customers.find(
        (c) => (c.platNomor || '').toUpperCase() === cleanPlate
      );
      const days = Math.max(1, Number(formData.intervalDays) || 45);
      const kmStep = Math.max(100, Number(formData.intervalKm) || 2000);
      const currKm = Number(formData.currentKm) || null;
      const nextKm = currKm ? currKm + kmStep : null;
      const today = new Date();
      const newRec = {
        id: `REC-${Date.now().toString().slice(-4)}`,
        vehicle: {
          plateNumber: cleanPlate,
          model: matchedCust?.kendaraan || 'Kendaraan Pelanggan'
        },
        customer: {
          name: matchedCust?.nama || 'Pelanggan Klinik Ban',
          phone: matchedCust?.noHp || '-'
        },
        serviceDate: addDaysIso(today, 0),
        serviceType: formData.serviceType,
        currentKm: currKm,
        nextServiceKm: nextKm,
        nextServiceDate: addDaysIso(today, days),
        oilBrand: formData.oilBrand.trim() || null,
        technician: formData.technician.trim() || 'Teknisi Klinik Ban',
        notes: formData.notes.trim() || '-',
        daysRemaining: days,
        reminderStatus: days <= 7 ? 'MENDEKATI_WAKTU' : 'AMAN'
      };

      setServiceHistory((prev) => [newRec, ...prev]);
      setReminders((prev) => [
        newRec,
        ...prev.filter((r) => (r.vehicle?.plateNumber || '').toUpperCase() !== cleanPlate)
      ]);
      showToast(`Servis untuk plat ${cleanPlate} berhasil dicatat.`);
      setModalOpen(false);
    } catch (err) {
      showToast(err.message, 'warning');
    }
  };

  const modalVehicleMatch = useMemo(() => {
    const plate = formData.plateNumber.trim().toUpperCase();
    return customers.find((c) => (c.platNomor || '').toUpperCase() === plate) || null;
  }, [customers, formData.plateNumber]);

  const modalNextDatePreview = useMemo(() => {
    const days = Math.max(1, Number(formData.intervalDays) || 45);
    return addDaysIso(new Date(), days);
  }, [formData.intervalDays]);

  const modalNextKmPreview = useMemo(() => {
    const curr = Number(formData.currentKm);
    const step = Number(formData.intervalKm) || 2000;
    if (!curr) return null;
    return curr + step;
  }, [formData.currentKm, formData.intervalKm]);

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  const jumpToStatusFilter = (target) => {
    setActiveSubTab('reminders');
    setStatusFilter(target);
  };

  return (
    <div className="oil-page">
      {/* Header */}
      <div className="oil-header">
        <div>
          <h1>Riwayat Servis &amp; Pengingat Ganti Oli</h1>
          <p>
            Pantau histori perawatan kendaraan pelanggan, target kilometer berikutnya, serta kirim pengingat ganti oli tepat waktu via WhatsApp.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary oil-primary-cta"
          onClick={() => openRecordModal()}
        >
          <IconPlus size={18} />
          <span>Catat Servis / Ganti Oli</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="oil-kpi-grid">
        <div className={`erp-kpi-card ${stats.dueCount > 0 ? 'has-warning' : ''}`}>
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Jatuh Tempo Ganti Oli</span>
            <div className={`erp-kpi-icon ${stats.dueCount > 0 ? 'rose' : 'emerald'}`}>
              {stats.dueCount > 0 ? <IconAlertTriangle size={17} /> : <IconCheck size={17} />}
            </div>
          </div>
          <div className={`erp-kpi-value ${stats.dueCount > 0 ? 'text-danger' : 'text-success'}`}>
            {stats.dueCount} Kendaraan
          </div>
          <div className="erp-kpi-meta between">
            <span>{stats.dueCount > 0 ? 'Melewati tanggal rekomendasi' : 'Semua kendaraan tepat jadwal'}</span>
            {stats.dueCount > 0 && (
              <button
                type="button"
                className="erp-link-inline"
                onClick={() => jumpToStatusFilter('JATUH_TEMPO')}
              >
                Filter
              </button>
            )}
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Mendekati Jadwal (≤ 7 Hari)</span>
            <div className="erp-kpi-icon indigo">
              <IconClock size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">{stats.upcomingCount} Kendaraan</div>
          <div className="erp-kpi-meta between">
            <span>Siap dihubungi via WhatsApp</span>
            {stats.upcomingCount > 0 && (
              <button
                type="button"
                className="erp-link-inline"
                onClick={() => jumpToStatusFilter('MENDEKATI_WAKTU')}
              >
                Filter
              </button>
            )}
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Kepatuhan Servis Berkala</span>
            <div className="erp-kpi-icon teal">
              <IconShield size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">{stats.healthPct}% Aman</div>
          <div className="oil-kpi-progress-wrap">
            <div className="oil-kpi-progress-track">
              <div
                className="oil-kpi-progress-fill"
                style={{ width: `${stats.healthPct}%` }}
              />
            </div>
            <span className="oil-kpi-progress-label">
              {stats.safeCount} dari {reminders.length} unit dalam masa aman
            </span>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Total Catatan Servis</span>
            <div className="erp-kpi-icon slate">
              <IconWrench size={17} />
            </div>
          </div>
          <div className="erp-kpi-value">{serviceHistory.length} Riwayat</div>
          <div className="erp-kpi-meta">
            <span>{reminders.length} unit kendaraan terpantau aktif</span>
          </div>
        </div>
      </div>

      {/* Structured Overdue Vehicle Attention Panel */}
      {stats.dueCount > 0 && (
        <section className="oil-alert-panel" aria-label="Peringatan Jatuh Tempo Ganti Oli">
          <div className="oil-alert-header">
            <div className="oil-alert-title-group">
              <div className="oil-alert-badge-icon">
                <IconAlertTriangle size={18} />
              </div>
              <div>
                <div className="oil-alert-title-row">
                  <h2>Perhatian: {stats.dueCount} Kendaraan Pelanggan Telah Jatuh Tempo Ganti Oli</h2>
                  <span className="oil-alert-count-pill">Prioritas Follow-Up</span>
                </div>
                <p>
                  Kendaraan berikut telah melewati jadwal ganti oli berkala. Hubungi pemilik melalui WhatsApp atau catat servis baru saat pelanggan berkunjung.
                </p>
              </div>
            </div>

            <div className="oil-alert-header-actions">
              <button
                type="button"
                className="oil-alert-filter-btn"
                onClick={() => jumpToStatusFilter('JATUH_TEMPO')}
              >
                Lihat di Tabel
              </button>
              <button
                type="button"
                className="oil-alert-toggle-btn"
                onClick={() => setAlertExpanded((prev) => !prev)}
              >
                {alertExpanded ? 'Sembunyikan' : `Tampilkan (${stats.dueCount})`}
              </button>
            </div>
          </div>

          {alertExpanded && (
            <div className="oil-due-grid">
              {stats.dueList.map((rec) => {
                const daysLate = Math.abs(Number(rec.daysRemaining) || 0);
                return (
                  <div key={rec.id} className="oil-due-card">
                    <div className="oil-due-main">
                      <div className="oil-due-top-row">
                        <span className="oil-plate-pill">{rec.vehicle?.plateNumber || '-'}</span>
                        <span className="oil-overdue-badge">
                          {daysLate === 0 ? 'Jatuh Tempo Hari Ini' : `Terlambat ${daysLate} hari`}
                        </span>
                      </div>

                      <div className="oil-due-cust-row">
                        <strong>{rec.customer?.name || 'Pelanggan'}</strong>
                        <span>{rec.customer?.phone || '-'}</span>
                      </div>

                      <div className="oil-due-meta-row">
                        <span>{rec.vehicle?.model || 'Kendaraan Bermotor'}</span>
                        <span className="oil-dot-sep">•</span>
                        <span>{rec.oilBrand || rec.serviceType}</span>
                        <span className="oil-dot-sep">•</span>
                        <span>Target: {formatDateStr(rec.nextServiceDate)}</span>
                      </div>
                    </div>

                    <div className="oil-due-actions">
                      <button
                        type="button"
                        className="oil-btn-wa"
                        onClick={() => openWhatsAppReminder(rec)}
                        title="Kirim pesan pengingat WhatsApp"
                      >
                        <IconPhone size={13} />
                        <span>Ingatkan WA</span>
                      </button>

                      <button
                        type="button"
                        className="oil-btn-record"
                        onClick={() => openRecordModal(rec)}
                        title="Catat servis ganti oli baru"
                      >
                        <IconPlus size={13} />
                        <span>Catat Servis</span>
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
      <div className="oil-workspace-card">
        <div className="oil-controls-header">
          <div className="oil-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'reminders'}
              className={`oil-tab-btn ${activeSubTab === 'reminders' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('reminders')}
            >
              <IconAlertTriangle size={16} />
              <span>Jadwal Pengingat Ganti Oli</span>
              {stats.dueCount > 0 && <span className="oil-tab-count is-alert">{stats.dueCount}</span>}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'history'}
              className={`oil-tab-btn ${activeSubTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('history')}
            >
              <IconWrench size={16} />
              <span>Riwayat Servis Keseluruhan</span>
              <span className="oil-tab-count">{serviceHistory.length}</span>
            </button>
          </div>

          <div className="oil-filter-toolbar">
            <div className="search-box oil-search-box">
              <IconSearch size={17} className="search-icon" />
              <input
                type="text"
                placeholder="Cari plat nomor (BL...), nama pemilik, model motor, oli, atau teknisi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="oil-search-clear"
                  onClick={() => setSearchTerm('')}
                  aria-label="Hapus pencarian"
                >
                  <IconClose size={14} />
                </button>
              )}
            </div>

            {activeSubTab === 'reminders' ? (
              <div className="oil-status-segment">
                <button
                  type="button"
                  className={`oil-seg-btn ${statusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('all')}
                >
                  Semua ({reminders.length})
                </button>
                <button
                  type="button"
                  className={`oil-seg-btn ${statusFilter === 'JATUH_TEMPO' ? 'active is-danger' : ''}`}
                  onClick={() => setStatusFilter('JATUH_TEMPO')}
                >
                  Jatuh Tempo ({stats.dueCount})
                </button>
                <button
                  type="button"
                  className={`oil-seg-btn ${statusFilter === 'MENDEKATI_WAKTU' ? 'active is-amber' : ''}`}
                  onClick={() => setStatusFilter('MENDEKATI_WAKTU')}
                >
                  Mendekati ({stats.upcomingCount})
                </button>
                <button
                  type="button"
                  className={`oil-seg-btn ${statusFilter === 'AMAN' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('AMAN')}
                >
                  Aman ({stats.safeCount})
                </button>
              </div>
            ) : (
              <div className="oil-history-summary-chip">
                <span>Menampilkan</span>
                <strong>{filteredHistory.length} dari {serviceHistory.length} catatan servis</strong>
              </div>
            )}
          </div>
        </div>

        {/* TAB 1: OIL REMINDERS TABLE */}
        {activeSubTab === 'reminders' && (
          <div className="oil-table-scroll">
            <table className="oil-table">
              <thead>
                <tr>
                  <th>Kendaraan &amp; Pemilik</th>
                  <th>Layanan &amp; Oli Terakhir</th>
                  <th>Odometer &rarr; Target</th>
                  <th>Jadwal Berikutnya</th>
                  <th>Status Reminder</th>
                  <th className="text-right">Tindak Lanjut</th>
                </tr>
              </thead>
              <tbody>
                {filteredReminders.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="oil-empty-state">
                        <IconWrench size={28} />
                        <h3>Tidak Ada Data Pengingat Ditemukan</h3>
                        <p>
                          Ubah kata kunci pencarian atau pilih filter status jadwal yang lain.
                        </p>
                        <button
                          type="button"
                          className="btn-secondary oil-reset-btn"
                          onClick={resetFilters}
                        >
                          Tampilkan Semua Jadwal
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredReminders.map((rec) => {
                    const isOverdue = rec.reminderStatus === 'JATUH_TEMPO';
                    const isNear = rec.reminderStatus === 'MENDEKATI_WAKTU';
                    const days = Number(rec.daysRemaining) || 0;

                    return (
                      <tr key={rec.id} className={isOverdue ? 'oil-row-overdue' : ''}>
                        <td>
                          <div className="oil-veh-cell">
                            <div className="oil-veh-top">
                              <span className="oil-plate-pill">{rec.vehicle?.plateNumber || '-'}</span>
                              <span className="oil-veh-model">{rec.vehicle?.model || 'Sepeda Motor'}</span>
                            </div>
                            <div className="oil-veh-cust">
                              <strong>{rec.customer?.name || '-'}</strong>
                              <span>{rec.customer?.phone || '-'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="oil-service-cell">
                            <div className="oil-oil-name">{rec.oilBrand || rec.serviceType}</div>
                            <div className="oil-service-meta">
                              Tgl: {formatDateStr(rec.serviceDate)} • Teknisi: {rec.technician || 'Bengkel'}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="oil-km-cell">
                            <span>{rec.currentKm ? `${Number(rec.currentKm).toLocaleString('id-ID')} km` : '-'}</span>
                            <IconArrowRight size={12} />
                            <strong>{rec.nextServiceKm ? `${Number(rec.nextServiceKm).toLocaleString('id-ID')} km` : '-'}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="oil-due-cell">
                            <strong className={isOverdue ? 'is-danger' : ''}>
                              {formatDateStr(rec.nextServiceDate)}
                            </strong>
                            <span className={isOverdue ? 'is-danger' : isNear ? 'is-amber' : ''}>
                              {isOverdue
                                ? days === 0
                                  ? 'Jatuh tempo hari ini'
                                  : `Terlambat ${Math.abs(days)} hari`
                                : `Sisa ${days} hari lagi`}
                            </span>
                          </div>
                        </td>
                        <td>
                          {isOverdue ? (
                            <span className="oil-status-badge is-overdue">
                              <IconAlertTriangle size={13} />
                              <span>Jatuh Tempo</span>
                            </span>
                          ) : isNear ? (
                            <span className="oil-status-badge is-upcoming">
                              <IconClock size={13} />
                              <span>Mendekati Waktu</span>
                            </span>
                          ) : (
                            <span className="oil-status-badge is-safe">
                              <IconCheck size={13} />
                              <span>Terjadwal Aman</span>
                            </span>
                          )}
                        </td>
                        <td className="text-right">
                          <div className="oil-row-actions">
                            <button
                              type="button"
                              className="oil-btn-wa"
                              onClick={() => openWhatsAppReminder(rec)}
                              title="Kirim pesan pengingat WhatsApp ke pelanggan"
                            >
                              <IconPhone size={13} />
                              <span>Ingatkan WA</span>
                            </button>
                            <button
                              type="button"
                              className="oil-btn-record"
                              onClick={() => openRecordModal(rec)}
                              title="Catat pengerjaan servis baru"
                            >
                              <IconPlus size={13} />
                              <span>Servis</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: FULL SERVICE LOG */}
        {activeSubTab === 'history' && (
          <div className="oil-table-scroll">
            <table className="oil-table">
              <thead>
                <tr>
                  <th>Tanggal Servis</th>
                  <th>Kendaraan &amp; Pemilik</th>
                  <th>Jenis Servis</th>
                  <th>Oli / Suku Cadang</th>
                  <th className="text-right">Odometer</th>
                  <th>Teknisi &amp; Catatan</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="oil-empty-state">
                        <IconWrench size={28} />
                        <h3>Tidak Ada Catatan Servis Ditemukan</h3>
                        <p>
                          Coba ubah kata kunci pencarian untuk melihat histori pengerjaan kendaraan lainnya.
                        </p>
                        {searchTerm && (
                          <button
                            type="button"
                            className="btn-secondary oil-reset-btn"
                            onClick={() => setSearchTerm('')}
                          >
                            Reset Pencarian
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((s) => (
                    <tr key={s.id}>
                      <td className="oil-date-cell">{formatDateStr(s.serviceDate)}</td>
                      <td>
                        <div className="oil-veh-cell">
                          <div className="oil-veh-top">
                            <span className="oil-plate-pill">{s.vehicle?.plateNumber || '-'}</span>
                            <span className="oil-veh-model">{s.vehicle?.model || 'Sepeda Motor'}</span>
                          </div>
                          <div className="oil-veh-cust">
                            <strong>{s.customer?.name || '-'}</strong>
                            <span>{s.customer?.phone || '-'}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="oil-type-pill">{s.serviceType}</span>
                      </td>
                      <td className="oil-oil-name">{s.oilBrand || '-'}</td>
                      <td className="text-right oil-num-cell">
                        {s.currentKm ? `${Number(s.currentKm).toLocaleString('id-ID')} km` : '-'}
                      </td>
                      <td>
                        <div className="oil-tech-cell">
                          <strong>{s.technician || 'Bengkel'}</strong>
                          <span>{s.notes || 'Tidak ada catatan tambahan'}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL CATAT SERVIS / GANTI OLI */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            className="modal-card oil-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="oil-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="oil-modal-title">Pencatatan Servis &amp; Reminder Ganti Oli</h2>
                <p className="oil-modal-sub">
                  Simpan histori servis pelanggan sekaligus tentukan jadwal pengingat ganti oli berikutnya.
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

            <form onSubmit={handleRecordSubmit} className="modal-form">
              {/* Preview Banner */}
              <div className="oil-modal-preview">
                <img
                  src={getCatalogItemMedia({ nama: formData.serviceType }, 'layanan').src}
                  alt={formData.serviceType}
                  className="oil-modal-preview-img"
                />
                <div className="oil-modal-preview-info">
                  <div className="oil-modal-preview-top">
                    <span className="oil-plate-pill">{formData.plateNumber || 'PLAT NOMOR'}</span>
                    <span className="oil-modal-cust-tag">
                      {modalVehicleMatch
                        ? `${modalVehicleMatch.nama} • ${modalVehicleMatch.kendaraan}`
                        : 'Masukkan plat kendaraan terdaftar'}
                    </span>
                  </div>
                  <div className="oil-modal-next-preview">
                    <span>Jadwal Ganti Oli Berikutnya:</span>
                    <strong>{modalNextDatePreview}</strong>
                    {modalNextKmPreview && (
                      <span>({modalNextKmPreview.toLocaleString('id-ID')} km)</span>
                    )}
                  </div>
                </div>
              </div>

              {customers.length > 0 && (
                <div className="form-group">
                  <label>Pilih Cepat Pelanggan Terdaftar</label>
                  <select
                    value={modalVehicleMatch?.platNomor || ''}
                    onChange={handleCustomerPick}
                  >
                    <option value="">-- Pilih dari daftar kendaraan pelanggan --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.platNomor}>
                        {c.platNomor} — {c.nama} ({c.kendaraan})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-row-2">
                <div className="form-group">
                  <label>Nomor Plat Kendaraan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: BL 4521 FQ"
                    value={formData.plateNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, plateNumber: e.target.value.toUpperCase() })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Jenis Servis / Pengerjaan *</label>
                  <select
                    value={formData.serviceType}
                    onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  >
                    <option value="Ganti Oli Mesin">Ganti Oli Mesin</option>
                    <option value="Ganti Oli Mesin & Gardan">Ganti Oli Mesin &amp; Gardan</option>
                    <option value="Tambal Tip Top (Press Dingin)">Tambal Tip Top (Press Dingin)</option>
                    <option value="Hot Press (Tambal Bakar)">Hot Press (Tambal Bakar)</option>
                    <option value="Ganti Ban Luar">Ganti Ban Luar Baru</option>
                    <option value="Servis Berkala & Nitrogen">Servis Berkala &amp; Nitrogen</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Merk Oli / Item Terpakai</label>
                  <input
                    type="text"
                    placeholder="Yamalube Matic, Castrol, Shell, dll."
                    value={formData.oilBrand}
                    onChange={(e) => setFormData({ ...formData, oilBrand: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Nama Teknisi Pemeriksa</label>
                  <input
                    type="text"
                    placeholder="Rizal / Ammra / Furqan"
                    value={formData.technician}
                    onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Odometer (Km)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="14500"
                    value={formData.currentKm}
                    onChange={(e) => setFormData({ ...formData, currentKm: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Interval (Hari)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.intervalDays}
                    onChange={(e) => setFormData({ ...formData, intervalDays: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Interval (+Km)</label>
                  <input
                    type="number"
                    min="100"
                    value={formData.intervalKm}
                    onChange={(e) => setFormData({ ...formData, intervalKm: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Catatan Teknis / Rekomendasi Mekanik</label>
                <textarea
                  rows="2"
                  placeholder="Kondisi tapak ban mulai tipis, kampas rem belakang dicek pada servis berikutnya..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
                  <span>Simpan &amp; Pasang Reminder</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
