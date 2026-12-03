import React, { useState, useEffect } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { reportApi } from '../../services/api';
import {
  IconReceipt,
  IconPrinter,
  IconBox,
  IconWrench,
  IconCheck,
  IconBarChart
} from '../common/Icons';

const logo = "/logo-klinik-ban.png";

export default function ReportsAndAnalytics() {
  const { transactions, isBackendConnected, currentUser } = useWorkshop();

  const [dateFilter, setDateFilter] = useState('Bulan Ini'); // 'Hari Ini' | '7 Hari' | 'Bulan Ini' | 'Semua'
  const [activeReportTab, setActiveReportTab] = useState('all'); // 'all' | 'products' | 'services' | 'payments'
  const [reportData, setReportData] = useState(null);

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  const fetchReports = async () => {
    if (isBackendConnected) {
      try {
        const res = await reportApi.getFinancial();
        if (res && res.data) {
          setReportData(res.data);
          return;
        }
      } catch (e) {
        console.warn('API error, using local transaction calculation:', e);
      }
    }

    // Perhitungan kalkulasi lokal dari transaksi aktif
    const validTx = transactions.filter((t) => t.status === 'Lunas' || t.status === 'LUNAS');

    let totalGrossRevenue = 0;
    let totalDiscount = 0;
    let totalNetRevenue = 0;
    let totalProductRevenue = 0;
    let totalServiceRevenue = 0;
    let totalProductCost = 0;

    const prodMap = {};
    const srvMap = {};
    const payMap = { Tunai: 0, QRIS: 0, 'Transfer Bank': 0 };

    validTx.forEach((tx) => {
      totalGrossRevenue += tx.subtotal || tx.total;
      totalDiscount += tx.diskon || 0;
      totalNetRevenue += tx.total;

      const m = tx.metodeBayar || 'Tunai';
      payMap[m] = (payMap[m] || 0) + tx.total;

      (tx.items || []).forEach((item) => {
        if (item.tipe === 'produk' || item.itemType === 'PRODUCT') {
          totalProductRevenue += item.subtotal;
          const estCost = Math.round(item.harga * 0.75); // Estimasi HPP modal 75%
          const hpp = estCost * item.qty;
          totalProductCost += hpp;

          if (!prodMap[item.nama]) {
            prodMap[item.nama] = {
              name: item.nama,
              category: item.kategori,
              quantity: 0,
              sellingPrice: item.harga,
              costPrice: estCost,
              totalRevenue: 0,
              totalCost: 0,
              grossProfit: 0
            };
          }
          prodMap[item.nama].quantity += item.qty;
          prodMap[item.nama].totalRevenue += item.subtotal;
          prodMap[item.nama].totalCost += hpp;
          prodMap[item.nama].grossProfit += (item.subtotal - hpp);
        } else {
          totalServiceRevenue += item.subtotal;
          if (!srvMap[item.nama]) {
            srvMap[item.nama] = {
              name: item.nama,
              category: item.kategori,
              count: 0,
              price: item.harga,
              totalRevenue: 0
            };
          }
          srvMap[item.nama].count += item.qty;
          srvMap[item.nama].totalRevenue += item.subtotal;
        }
      });
    });

    setReportData({
      summary: {
        totalTransactionsCount: validTx.length,
        totalNetRevenue,
        totalProductRevenue,
        totalProductCost,
        grossProfitProducts: totalProductRevenue - totalProductCost,
        totalServiceRevenue,
        totalOperatingProfit: (totalProductRevenue - totalProductCost) + totalServiceRevenue - totalDiscount,
        averageBasketSize: validTx.length > 0 ? Math.round(totalNetRevenue / validTx.length) : 0
      },
      productReport: Object.values(prodMap).sort((a, b) => b.totalRevenue - a.totalRevenue),
      serviceReport: Object.values(srvMap).sort((a, b) => b.totalRevenue - a.totalRevenue),
      paymentMethods: payMap
    });
  };

  useEffect(() => {
    fetchReports();
  }, [isBackendConnected, transactions]);

  const handlePrintReport = () => {
    window.print();
  };

  const summary = reportData?.summary || {};
  const products = reportData?.productReport || [];
  const services = reportData?.serviceReport || [];
  const payments = reportData?.paymentMethods || {};

  const totalProductQty = products.reduce((acc, curr) => acc + curr.quantity, 0);
  const totalProductRev = products.reduce((acc, curr) => acc + curr.totalRevenue, 0);
  const totalProductCostSum = products.reduce((acc, curr) => acc + curr.totalCost, 0);
  const totalProductProfit = products.reduce((acc, curr) => acc + curr.grossProfit, 0);

  const totalServiceCount = services.reduce((acc, curr) => acc + curr.count, 0);
  const totalServiceRev = services.reduce((acc, curr) => acc + curr.totalRevenue, 0);

  return (
    <div className="module-container" id="printable-report">
      {/* ========================================================= */}
      {/* 1. KOP SURAT LAPORAN RESMI (HANYA MUNCUL PADA SAAT DICETAK) */}
      {/* ========================================================= */}
      <div className="print-report-header print-only">
        <div className="print-kop-surat">
          <img src={logo} alt="Logo Klinik Ban Langsa" className="print-kop-logo" />
          <div className="print-kop-text">
            <h1>KLINIK BAN LANGSA</h1>
            <p className="print-subtitle-main">SPESIALIS PENJUALAN BAN, OLI &amp; PERAWATAN SEPEDA MOTOR</p>
            <p className="print-address-main">
              Jl. Jenderal Ahmad Yani No. 88, Kota Langsa, Aceh 24416 · Telp: (0641) 22890 · WhatsApp: 0852-6012-3456
            </p>
          </div>
        </div>

        <div className="print-doc-meta">
          <div>
            <strong>DOKUMEN:</strong> LAPORAN REKAPITULASI PENJUALAN &amp; KEUANGAN
          </div>
          <div>
            <strong>PERIODE DATA:</strong> {dateFilter.toUpperCase()}
          </div>
          <div>
            <strong>TANGGAL CETAK:</strong> {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          <div>
            <strong>PETUGAS CETAK:</strong> {currentUser?.name || currentUser?.username || 'Admin Bengkel'} ({currentUser?.role || 'ADMIN'})
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. HEADER INTERAKTIF PADA LAYAR (DISEMBUNYIKAN SAAT PRINT) */}
      {/* ========================================================= */}
      <div className="module-header no-print">
        <div>
          <div className="badge-sprint">Sprint 4 · Modul [4.4]</div>
          <h1 className="module-title">Laporan Penjualan &amp; Pendapatan Jasa</h1>
          <p className="module-desc">
            Rekapitulasi keuangan komprehensif: penjualan ban dan oli, margin laba kotor suku cadang, rekap pendapatan teknisi, serta rekap metode pembayaran kasir.
          </p>
        </div>

        <div className="header-actions-row">
          <button
            type="button"
            className="btn-primary"
            onClick={handlePrintReport}
            title="Cetak atau Ekspor Laporan Resmi ke format PDF"
          >
            <IconPrinter size={18} />
            <span>Cetak / Ekspor Laporan (PDF)</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. FINANCIAL SUMMARY CARDS (TAMPIL DI LAYAR & HASIL PRINT) */}
      {/* ========================================================= */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Total Omset Penjualan Bersih</span>
          <span className="stat-value text-primary">{formatRp(summary.totalNetRevenue || 0)}</span>
          <span className="stat-meta">{summary.totalTransactionsCount || 0} Transaksi Lunas</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Omset Penjualan Produk (Ban &amp; Oli)</span>
          <span className="stat-value text-navy">{formatRp(summary.totalProductRevenue || 0)}</span>
          <span className="stat-meta">HPP Modal: {formatRp(summary.totalProductCost || 0)}</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Pendapatan Jasa Servis Teknisi</span>
          <span className="stat-value" style={{ color: '#059669' }}>
            {formatRp(summary.totalServiceRevenue || 0)}
          </span>
          <span className="stat-meta">100% Margin Jasa Kerja</span>
        </div>

        <div className="stat-card" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          <span className="stat-label">Estimasi Keuntungan Kotor</span>
          <span className="stat-value font-bold" style={{ color: '#15803d' }}>
            {formatRp(summary.totalOperatingProfit || 0)}
          </span>
          <span className="stat-meta">Laba Produk + Pendapatan Jasa</span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. SUB TABS (TAMPIL PADA LAYAR UNTUK MEMILIH TAMPILAN)   */}
      {/* ========================================================= */}
      <div className="sub-tabs-container no-print">
        <button
          type="button"
          className={`sub-tab-btn ${activeReportTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('all')}
        >
          <IconBarChart size={17} />
          <span>📑 Laporan Komprehensif (Lengkap)</span>
        </button>
        <button
          type="button"
          className={`sub-tab-btn ${activeReportTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('products')}
        >
          <IconBox size={17} />
          <span>📦 Rekap Penjualan Produk &amp; Margin</span>
        </button>
        <button
          type="button"
          className={`sub-tab-btn ${activeReportTab === 'services' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('services')}
        >
          <IconWrench size={17} />
          <span>🔧 Rekap Pendapatan Servis</span>
        </button>
        <button
          type="button"
          className={`sub-tab-btn ${activeReportTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('payments')}
        >
          <IconReceipt size={17} />
          <span>💳 Rekap Metode Pembayaran</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* 5. TAB / SEKSI 1: PENJUALAN PRODUK SUKU CADANG (BAN & OLI) */}
      {/* ========================================================= */}
      {(activeReportTab === 'all' || activeReportTab === 'products') && (
        <div style={{ marginBottom: '24px' }}>
          <h3 className="print-report-section-title" style={{ fontSize: '15px', fontWeight: 800, margin: '14px 0 10px', color: '#032b69' }}>
            1. Rekapitulasi Penjualan Produk Suku Cadang (Ban &amp; Oli)
          </h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Produk Suku Cadang</th>
                  <th>Kategori</th>
                  <th>Terjual</th>
                  <th>Harga Jual</th>
                  <th>HPP Modal</th>
                  <th>Total Omset</th>
                  <th>Total Modal</th>
                  <th>Laba Kotor</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="empty-row text-center">Belum ada data penjualan produk untuk periode ini.</td>
                  </tr>
                ) : (
                  products.map((p, idx) => (
                    <tr key={idx}>
                      <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                      <td><strong>{p.name}</strong></td>
                      <td><span className="badge-cat">{p.category}</span></td>
                      <td className="font-bold text-navy" style={{ textAlign: 'center' }}>{p.quantity} unit</td>
                      <td>{formatRp(p.sellingPrice)}</td>
                      <td className="text-muted">{formatRp(p.costPrice)}</td>
                      <td className="font-bold text-primary">{formatRp(p.totalRevenue)}</td>
                      <td className="text-muted">{formatRp(p.totalCost)}</td>
                      <td>
                        <span className="badge-margin">+{formatRp(p.grossProfit)}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {products.length > 0 && (
                <tfoot>
                  <tr style={{ background: '#f8fafc', fontWeight: 800 }}>
                    <td colSpan="3" style={{ textAlign: 'right' }}>TOTAL PRODUK:</td>
                    <td style={{ textAlign: 'center', color: '#032b69' }}>{totalProductQty} unit</td>
                    <td>-</td>
                    <td>-</td>
                    <td style={{ color: '#0284c7' }}>{formatRp(totalProductRev)}</td>
                    <td style={{ color: '#64748b' }}>{formatRp(totalProductCostSum)}</td>
                    <td style={{ color: '#16a34a' }}>+{formatRp(totalProductProfit)}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. TAB / SEKSI 2: PENDAPATAN JASA SERVIS BENGKEL          */}
      {/* ========================================================= */}
      {(activeReportTab === 'all' || activeReportTab === 'services') && (
        <div style={{ marginBottom: '24px' }}>
          <h3 className="print-report-section-title" style={{ fontSize: '15px', fontWeight: 800, margin: '14px 0 10px', color: '#032b69' }}>
            2. Rekapitulasi Pendapatan Jasa Servis &amp; Pasang
          </h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Jenis Layanan Servis</th>
                  <th>Kategori</th>
                  <th>Frekuensi Dikerjakan</th>
                  <th>Tarif Rata-Rata</th>
                  <th>Total Pendapatan Jasa</th>
                  <th>Kontribusi %</th>
                </tr>
              </thead>
              <tbody>
                {services.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-row text-center">Belum ada layanan servis yang tercatat.</td>
                  </tr>
                ) : (
                  services.map((s, idx) => {
                    const totalSrvRevSafe = summary.totalServiceRevenue || 1;
                    const pct = Math.round((s.totalRevenue / totalSrvRevSafe) * 100);
                    return (
                      <tr key={idx}>
                        <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                        <td><strong>{s.name}</strong></td>
                        <td><span className="badge-cat">{s.category}</span></td>
                        <td className="font-bold text-navy" style={{ textAlign: 'center' }}>{s.count} kali pengerjaan</td>
                        <td>{formatRp(s.price)}</td>
                        <td className="font-bold text-primary">{formatRp(s.totalRevenue)}</td>
                        <td>
                          <span className="badge-cat" style={{ background: '#ecfdf5', color: '#059669', fontWeight: 800 }}>
                            {pct}%
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {services.length > 0 && (
                <tfoot>
                  <tr style={{ background: '#f8fafc', fontWeight: 800 }}>
                    <td colSpan="3" style={{ textAlign: 'right' }}>TOTAL SERVIS:</td>
                    <td style={{ textAlign: 'center', color: '#032b69' }}>{totalServiceCount} pengerjaan</td>
                    <td>-</td>
                    <td style={{ color: '#0284c7' }}>{formatRp(totalServiceRev)}</td>
                    <td style={{ color: '#059669' }}>100%</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 7. TAB / SEKSI 3: REKAP KANAL / METODE PEMBAYARAN KASIR   */}
      {/* ========================================================= */}
      {(activeReportTab === 'all' || activeReportTab === 'payments') && (
        <div style={{ marginBottom: '24px' }}>
          <h3 className="print-report-section-title" style={{ fontSize: '15px', fontWeight: 800, margin: '14px 0 10px', color: '#032b69' }}>
            3. Rekapitulasi Penerimaan Kas Berdasarkan Kanal Pembayaran
          </h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Kanal / Metode Pembayaran</th>
                  <th>Total Penerimaan Dana</th>
                  <th>Persentase Volume (%)</th>
                  <th>Status Verifikasi</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(payments).map(([method, amount], idx) => {
                  const totalNetSafe = summary.totalNetRevenue || 1;
                  const pct = Math.round((amount / totalNetSafe) * 100);
                  return (
                    <tr key={idx}>
                      <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                      <td>
                        <strong className="text-navy" style={{ fontSize: '14px' }}>
                          {method.toUpperCase()}
                        </strong>
                      </td>
                      <td className="font-bold text-primary" style={{ fontSize: '15px' }}>
                        {formatRp(amount)}
                      </td>
                      <td>
                        <span className="badge-cat" style={{ fontSize: '12px', fontWeight: 800 }}>
                          {pct}% dari total transaksi
                        </span>
                      </td>
                      <td>
                        <span className="badge-status-safe">
                          <IconCheck size={14} /> Terverifikasi Kasir
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 8. LEMBAR PENGESAHAN / TANDA TANGAN (HANYA PADA CETAK/PDF) */}
      {/* ========================================================= */}
      <div className="print-signatures-row print-only">
        <div className="print-sig-col">
          <div>Kota Langsa, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div>Dibuat &amp; Diverifikasi Oleh,</div>
          <div className="print-sig-space" />
          <div className="print-sig-name">{currentUser?.name || 'Ammra Musharra'}</div>
          <div className="print-sig-role">{currentUser?.role === 'ADMIN' ? 'Petugas Administrasi' : 'Kasir Operasional'}</div>
        </div>

        <div className="print-sig-col">
          <div>Mengetahui &amp; Menyetujui,</div>
          <div>Pemilik / Pimpinan Bengkel</div>
          <div className="print-sig-space" />
          <div className="print-sig-name">Furqan Nul Fatah</div>
          <div className="print-sig-role">Owner Klinik Ban Langsa</div>
        </div>
      </div>
    </div>
  );
}
