import React, { useState, useEffect } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { serviceRecordApi } from '../../services/api';
import {
  IconWrench,
  IconPlus,
  IconSearch,
  IconAlertTriangle,
  IconCheck,
  IconClose,
  IconUsers
} from '../common/Icons';

export default function ServiceHistoryAndOilReminder() {
  const { customers, isBackendConnected, showToast } = useWorkshop();

  const [activeSubTab, setActiveSubTab] = useState('reminders'); // 'reminders' | 'history'
  const [reminders, setReminders] = useState([]);
  const [serviceHistory, setServiceHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Form State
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

  const fetchServiceData = async () => {
    if (isBackendConnected) {
      try {
        const remRes = await serviceRecordApi.getReminders();
        if (remRes && remRes.data) {
          setReminders(remRes.data);
        }

        const histRes = await serviceRecordApi.getAll();
        if (histRes && histRes.data) {
          setServiceHistory(histRes.data);
        }
        return;
      } catch (e) {
        console.warn('API error, using local fallback:', e);
      }
    }

    // Local demonstration fallback data
    const localReminders = [
      {
        id: 'REC-001',
        vehicle: { plateNumber: 'BL 5890 KL', model: 'Honda Vario 160 (Putih)' },
        customer: { name: 'Tgk. Ruslan Efendi', phone: '0812-7788-9900' },
        serviceDate: '2026-10-05',
        serviceType: 'Ganti Oli Mesin',
        currentKm: 18200,
        nextServiceKm: 20200,
        nextServiceDate: '2026-11-15',
        oilBrand: 'Castrol Power 1 4T 10W-40',
        technician: 'Ammra Musharra',
        notes: 'Oli mesin hitam saat dikuras.',
        daysRemaining: -3,
        reminderStatus: 'JATUH_TEMPO'
      },
      {
        id: 'REC-002',
        vehicle: { plateNumber: 'BL 3144 AB', model: 'Honda Beat Street' },
        customer: { name: 'Syarifah Nurul', phone: '0823-9081-2233' },
        serviceDate: '2026-10-20',
        serviceType: 'Ganti Oli + Tambal Tubeless',
        currentKm: 8100,
        nextServiceKm: 10100,
        nextServiceDate: '2026-11-25',
        oilBrand: 'Shell Advance AX7 Matic',
        technician: 'Rizal Syahrul',
        notes: 'Ban belakang ditambal tip top.',
        daysRemaining: 7,
        reminderStatus: 'MENDEKATI_WAKTU'
      },
      {
        id: 'REC-003',
        vehicle: { plateNumber: 'BL 1205 QA', model: 'Honda Scoopy Prestige' },
        customer: { name: 'Ibu Cut Alna Fadila', phone: '0811-6800-1234' },
        serviceDate: '2026-10-29',
        serviceType: 'Servis Ringan & Ganti Oli',
        currentKm: 5600,
        nextServiceKm: 7600,
        nextServiceDate: '2026-12-12',
        oilBrand: 'Federal Ultratec 20W-50',
        technician: 'Ammra Musharra',
        notes: 'Tekanan nitrogen 30 psi.',
        daysRemaining: 24,
        reminderStatus: 'AMAN'
      },
      {
        id: 'REC-004',
        vehicle: { plateNumber: 'BL 4521 FQ', model: 'Yamaha NMAX 155' },
        customer: { name: 'Furqan Nul Fatah', phone: '0852-6012-3456' },
        serviceDate: '2026-10-31',
        serviceType: 'Ganti Oli Mesin & Gardan',
        currentKm: 12450,
        nextServiceKm: 14450,
        nextServiceDate: '2026-12-15',
        oilBrand: 'Yamalube Matic Silver 0.8L',
        technician: 'Rizal Syahrul',
        notes: 'Filter oli dibersihkan.',
        daysRemaining: 27,
        reminderStatus: 'AMAN'
      }
    ];

    setReminders(localReminders);
    setServiceHistory(localReminders);
  };

  useEffect(() => {
    fetchServiceData();
  }, [isBackendConnected]);

  const filteredReminders = reminders.filter((r) => {
    const term = searchTerm.toLowerCase();
    const plate = r.vehicle?.plateNumber?.toLowerCase() || '';
    const name = r.customer?.name?.toLowerCase() || '';
    const model = r.vehicle?.model?.toLowerCase() || '';
    return plate.includes(term) || name.includes(term) || model.includes(term);
  });

  const dueCount = reminders.filter((r) => r.reminderStatus === 'JATUH_TEMPO').length;
  const upcomingCount = reminders.filter((r) => r.reminderStatus === 'MENDEKATI_WAKTU').length;

  const openWhatsAppReminder = (r) => {
    const rawPhone = r.customer?.phone || '';
    const cleanPhone = rawPhone.replace(/\D/g, '').replace(/^0/, '62');
    const custName = r.customer?.name || 'Pelanggan';
    const plate = r.vehicle?.plateNumber || 'kendaraan Anda';
    const oil = r.oilBrand || 'oli mesin';

    const message = encodeURIComponent(
      `Halo Bapak/Ibu ${custName}, kami dari Bengkel Klinik Ban Langsa ingin menginformasikan bahwa kendaraan dengan plat ${plate} sudah waktunya untuk jadwal ganti ${oil}. Silakan berkunjung ke bengkel kami di Jl. A. Yani Langsa untuk perawatan berkala agar performa mesin tetap prima. Terima kasih!`
    );

    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    if (!formData.plateNumber) return;

    try {
      if (isBackendConnected) {
        await serviceRecordApi.create(formData);
      }
      showToast(`Servis untuk plat ${formData.plateNumber} berhasil dicatat.`);
      fetchServiceData();
      setModalOpen(false);
    } catch (err) {
      showToast(err.message, 'warning');
    }
  };

  return (
    <div className="module-container">
      {/* Header */}
      <div className="module-header">
        <div>
          <div className="badge-sprint">Sprint 4 · Modul [4.1]</div>
          <h1 className="module-title">Riwayat Servis &amp; Pengingat Ganti Oli</h1>
          <p className="module-desc">
            Manajemen histori perawatan kendaraan bermotor pelanggan, estimasi kilometer interval, dan jadwal pengingat ganti oli berkala di Klinik Ban Langsa.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setFormData({
              plateNumber: customers[0]?.platNomor || 'BL 4521 FQ',
              serviceType: 'Ganti Oli Mesin',
              currentKm: '',
              oilBrand: 'Yamalube Matic Silver 0.8L',
              technician: 'Rizal Syahrul',
              notes: '',
              intervalDays: 45,
              intervalKm: 2000
            });
            setModalOpen(true);
          }}
        >
          <IconPlus size={18} />
          <span>Catat Servis / Ganti Oli</span>
        </button>
      </div>

      {/* Overview Stats */}
      <div className="stats-row">
        <div className={`stat-card ${dueCount > 0 ? 'alert' : ''}`}>
          <div className="stat-card-top-icon">
            <IconAlertTriangle size={24} className="text-red" />
          </div>
          <span className="stat-label">Jatuh Tempo (Perlu Ganti Segera)</span>
          <span className="stat-value text-red">{dueCount} Kendaraan</span>
          <span className="stat-meta">Sudah melewati tanggal rekomendasi</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Mendekati Waktu (7 Hari)</span>
          <span className="stat-value text-primary">{upcomingCount} Kendaraan</span>
          <span className="stat-meta">Segera kirim pesan pengingat WA</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Total Kendaraan Terpantau</span>
          <span className="stat-value">{reminders.length} Unit</span>
          <span className="stat-meta">Dalam basis data riwayat servis</span>
        </div>
      </div>

      {/* Due Banner Alert if any vehicle is overdue */}
      {dueCount > 0 && (
        <div className="low-stock-alert-banner">
          <div className="alert-banner-left">
            <div className="alert-icon-circle">
              <IconAlertTriangle size={22} />
            </div>
            <div>
              <h3 className="alert-banner-title">
                Perhatian: Terdapat {dueCount} Kendaraan Pelanggan Telah Jatuh Tempo Ganti Oli!
              </h3>
              <p className="alert-banner-desc">
                Pelanggan di bawah ini sudah melewati tanggal jadwal ganti oli. Hubungi pelanggan via WhatsApp dengan tombol di bawah untuk menjadwalkan kunjungan ke Klinik Ban Langsa.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="sub-tabs-container">
        <button
          type="button"
          className={`sub-tab-btn ${activeSubTab === 'reminders' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('reminders')}
        >
          <IconAlertTriangle size={17} />
          <span>Jadwal Pengingat Ganti Oli</span>
          {dueCount > 0 && <span className="tab-pill alert">{dueCount}</span>}
        </button>
        <button
          type="button"
          className={`sub-tab-btn ${activeSubTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('history')}
        >
          <IconWrench size={17} />
          <span>Riwayat Servis Keseluruhan</span>
          <span className="tab-pill">{serviceHistory.length}</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <IconSearch size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari berdasarkan nomor plat (BL...), nama pemilik, atau model motor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* TAB 1: OIL REMINDERS TABLE */}
      {activeSubTab === 'reminders' && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Plat Nomor</th>
                <th>Pemilik &amp; Kontak</th>
                <th>Model Kendaraan</th>
                <th>Servis Terakhir</th>
                <th>Oli / Layanan</th>
                <th>KM Saat Ini &rarr; Target</th>
                <th>Estimasi Jatuh Tempo</th>
                <th>Status Reminder</th>
                <th className="text-right">Aksi Layanan</th>
              </tr>
            </thead>
            <tbody>
              {filteredReminders.map((rec) => {
                const isOverdue = rec.reminderStatus === 'JATUH_TEMPO';
                const isNear = rec.reminderStatus === 'MENDEKATI_WAKTU';

                return (
                  <tr key={rec.id} className={isOverdue ? 'row-warning' : ''}>
                    <td>
                      <span className="license-plate">{rec.vehicle?.plateNumber}</span>
                    </td>
                    <td>
                      <div className="font-bold text-navy">{rec.customer?.name}</div>
                      <div className="phone-badge">{rec.customer?.phone}</div>
                    </td>
                    <td>
                      <span className="vehicle-desc">{rec.vehicle?.model}</span>
                    </td>
                    <td>
                      <span className="text-sm">
                        {rec.serviceDate ? new Date(rec.serviceDate).toISOString().split('T')[0] : '-'}
                      </span>
                    </td>
                    <td>
                      <div className="font-semibold text-primary">{rec.oilBrand || rec.serviceType}</div>
                      <div className="text-sm text-muted">Teknisi: {rec.technician || 'Bengkel'}</div>
                    </td>
                    <td>
                      <div>
                        {rec.currentKm ? `${rec.currentKm.toLocaleString('id-ID')} km` : '-'} &rarr;{' '}
                        <strong>{rec.nextServiceKm ? `${rec.nextServiceKm.toLocaleString('id-ID')} km` : '-'}</strong>
                      </div>
                    </td>
                    <td>
                      <div className="font-bold">
                        {rec.nextServiceDate ? new Date(rec.nextServiceDate).toISOString().split('T')[0] : '-'}
                      </div>
                      <div className="text-sm text-muted">
                        {isOverdue
                          ? `Terlambat ${Math.abs(rec.daysRemaining)} hari`
                          : `Sisa ${rec.daysRemaining} hari`}
                      </div>
                    </td>
                    <td>
                      {isOverdue ? (
                        <span className="badge-status-alert">
                          <IconAlertTriangle size={14} /> Jatuh Tempo
                        </span>
                      ) : isNear ? (
                        <span className="badge-status-alert" style={{ background: '#fef3c7', color: '#b45309' }}>
                          ⏱ Mendekati Waktu
                        </span>
                      ) : (
                        <span className="badge-status-safe">
                          <IconCheck size={14} /> Terjadwal Aman
                        </span>
                      )}
                    </td>
                    <td className="text-right">
                      <div className="action-btn-group">
                        <button
                          type="button"
                          className="btn-small-pos"
                          style={{ background: '#25D366' }}
                          onClick={() => openWhatsAppReminder(rec)}
                          title="Kirim Pesan Pengingat WhatsApp ke Pelanggan"
                        >
                          <span>💬 Ingatkan WA</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: FULL SERVICE LOG */}
      {activeSubTab === 'history' && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tanggal Servis</th>
                <th>Plat Nomor</th>
                <th>Pemilik</th>
                <th>Jenis Servis</th>
                <th>Oli / Suku Cadang</th>
                <th>KM Odometer</th>
                <th>Teknisi</th>
                <th>Catatan Pemeriksaan</th>
              </tr>
            </thead>
            <tbody>
              {serviceHistory.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>
                      {s.serviceDate ? new Date(s.serviceDate).toISOString().split('T')[0] : '-'}
                    </strong>
                  </td>
                  <td><span className="license-plate">{s.vehicle?.plateNumber}</span></td>
                  <td>{s.customer?.name}</td>
                  <td><span className="badge-cat">{s.serviceType}</span></td>
                  <td className="font-semibold text-primary">{s.oilBrand || '-'}</td>
                  <td>{s.currentKm ? `${s.currentKm.toLocaleString('id-ID')} km` : '-'}</td>
                  <td>{s.technician}</td>
                  <td className="text-sm text-muted">{s.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL CATAT SERVIS / GANTI OLI */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Pencatatan Servis &amp; Jadwal Reminder Baru</h2>
              <button
                type="button"
                className="btn-close"
                onClick={() => setModalOpen(false)}
              >
                <IconClose size={20} />
              </button>
            </div>

            <form onSubmit={handleRecordSubmit} className="modal-form">
              <div className="form-group">
                <label>Nomor Plat Kendaraan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: BL 4521 FQ"
                  value={formData.plateNumber}
                  onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value.toUpperCase() })}
                />
              </div>

              <div className="form-row-2">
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
                <div className="form-group">
                  <label>Merk Oli yang Diisi</label>
                  <input
                    type="text"
                    placeholder="Yamalube Matic, Castrol, Shell, dll."
                    value={formData.oilBrand}
                    onChange={(e) => setFormData({ ...formData, oilBrand: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Kilometer Odometer Saat Ini</label>
                  <input
                    type="number"
                    placeholder="Contoh: 14500"
                    value={formData.currentKm}
                    onChange={(e) => setFormData({ ...formData, currentKm: e.target.value })}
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

              <div className="form-row-2">
                <div className="form-group">
                  <label>Interval Jadwal Berikutnya (Hari)</label>
                  <input
                    type="number"
                    value={formData.intervalDays}
                    onChange={(e) => setFormData({ ...formData, intervalDays: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Interval Kilometer (+Km)</label>
                  <input
                    type="number"
                    value={formData.intervalKm}
                    onChange={(e) => setFormData({ ...formData, intervalKm: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Catatan Teknis / Rekomendasi</label>
                <textarea
                  rows="2"
                  placeholder="Kondisi tapak ban mulai gundul, kampas rem belakang perlu dicek pada servis berikutnya..."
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

