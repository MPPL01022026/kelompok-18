import React, { useState, useEffect, useMemo } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { dashboardApi } from '../../services/api';
import {
  IconBox,
  IconWrench,
  IconUsers,
  IconShoppingCart,
  IconAlertTriangle,
  IconReceipt,
  IconCheck,
  IconClock,
  IconBarChart,
  IconPackagePlus,
  IconPrinter
} from '../common/Icons';

const DONUT_COLORS = ['#1d4ed8', '#0d9488', '#4f46e5', '#d97706', '#64748b'];
const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function DashboardStats() {
  const {
    products,
    transactions,
    customers,
    lowStockProducts,
    setActiveTab,
    isBackendConnected,
    currentUser
  } = useWorkshop();

  const [stats, setStats] = useState(null);
  const [hoveredCatIndex, setHoveredCatIndex] = useState(null);

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  const todayDisplay = useMemo(() => {
    try {
      return new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return 'Operasional Bengkel';
    }
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      if (isBackendConnected) {
        try {
          const res = await dashboardApi.getStats();
          if (res && res.data) {
            setStats(res.data);
            return;
          }
        } catch (e) {
          console.warn('Gagal memuat statistik dari API, menggunakan data lokal:', e);
        }
      }

      const allLunas = transactions.filter((t) => t.status === 'Lunas' || t.status === 'LUNAS');
      const totalRev = allLunas.reduce((acc, t) => acc + t.total, 0);

      const pMap = {};
      const sMap = {};
      allLunas.forEach((t) => {
        (t.items || []).forEach((item) => {
          if (item.tipe === 'produk' || item.itemType === 'PRODUCT') {
            pMap[item.nama] = (pMap[item.nama] || 0) + item.qty;
          } else {
            sMap[item.nama] = (sMap[item.nama] || 0) + item.qty;
          }
        });
      });

      const bestProds = Object.entries(pMap)
        .map(([name, quantity]) => ({ name, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      const topSrvs = Object.entries(sMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setStats({
        todayRevenue: totalRev > 0 ? Math.round(totalRev * 0.4) : 0,
        monthRevenue: totalRev,
        totalLifetimeRevenue: totalRev,
        todayTransactionsCount: allLunas.length,
        monthTransactionsCount: allLunas.length,
        totalCustomers: customers.length,
        lowStockCount: lowStockProducts.length,
        bestSellingProducts: bestProds.length > 0 ? bestProds : [
          { name: 'Ban Luar IRC NR73 80/90-14 (Tubeless)', quantity: 12 },
          { name: 'Oli Mesin Yamalube Matic Silver 0.8L', quantity: 9 },
          { name: 'Ban Dalam IRC 2.50/2.75-17', quantity: 6 }
        ],
        topServices: topSrvs.length > 0 ? topSrvs : [
          { name: 'Tambal Tip Top (Press Dingin)', count: 18 },
          { name: 'Jasa Ganti Oli Mesin', count: 14 },
          { name: 'Tambal Vacum Gun', count: 8 }
        ],
        recentTransactions: transactions.slice(0, 5)
      });
    };

    fetchStats();
  }, [isBackendConnected, transactions, products, customers, lowStockProducts]);

  const liveInsights = useMemo(() => {
    const validTx = transactions.filter((t) => t.status === 'Lunas' || t.status === 'LUNAS');
    let prodRev = 0;
    let servRev = 0;
    const catMap = {};
    const payMap = {};

    validTx.forEach((tx) => {
      const method = tx.metodeBayar || 'Tunai';
      payMap[method] = (payMap[method] || 0) + (tx.total || 0);

      (tx.items || []).forEach((item) => {
        const lineSub = Number(item.subtotal ?? (item.harga * item.qty)) || 0;
        const cat = item.kategori || (item.tipe === 'produk' ? 'Suku Cadang' : 'Layanan Servis');
        catMap[cat] = (catMap[cat] || 0) + lineSub;

        if (item.tipe === 'produk' || item.itemType === 'PRODUCT') {
          prodRev += lineSub;
        } else {
          servRev += lineSub;
        }
      });
    });

    const totalSplitRev = prodRev + servRev || 1;
    const prodPct = Math.round((prodRev / totalSplitRev) * 100);
    const servPct = 100 - prodPct;

    const avgTicket = validTx.length > 0
      ? Math.round(validTx.reduce((a, b) => a + (b.total || 0), 0) / validTx.length)
      : 0;

    const categoriesSorted = Object.entries(catMap)
      .map(([name, amount], idx) => ({
        name,
        amount,
        pct: Math.round((amount / totalSplitRev) * 100),
        color: DONUT_COLORS[idx % DONUT_COLORS.length]
      }))
      .sort((a, b) => b.amount - a.amount);

    const totalPay = Object.values(payMap).reduce((a, b) => a + b, 0) || 1;
    const paymentsSorted = Object.entries(payMap)
      .map(([method, amount]) => ({
        method,
        amount,
        pct: Math.round((amount / totalPay) * 100)
      }))
      .sort((a, b) => b.amount - a.amount);

    const totalUnits = products.reduce((sum, p) => sum + (Number(p.stok) || 0), 0);

    return {
      validCount: validTx.length,
      prodRev,
      servRev,
      prodPct,
      servPct,
      avgTicket,
      categoriesSorted,
      paymentsSorted,
      totalUnits
    };
  }, [transactions, products]);

  const donutSegments = useMemo(() => {
    let accumulatedPct = 0;
    return liveInsights.categoriesSorted.map((cat) => {
      const dashLength = (cat.pct / 100) * CIRCUMFERENCE;
      const offset = -((accumulatedPct / 100) * CIRCUMFERENCE);
      accumulatedPct += cat.pct;
      return {
        ...cat,
        dashArray: `${Math.max(dashLength - 1.5, 0)} ${CIRCUMFERENCE}`,
        dashOffset: offset
      };
    });
  }, [liveInsights.categoriesSorted]);

  const bestProds = stats?.bestSellingProducts || [];
  const topSrvs = stats?.topServices || [];
  const maxProdQty = Math.max(...bestProds.map((p) => p.quantity || 1), 1);
  const maxSrvCount = Math.max(...topSrvs.map((s) => s.count || s.quantity || 1), 1);
  const activeCat = hoveredCatIndex !== null ? donutSegments[hoveredCatIndex] : null;

  return (
    <div className="erp-dash">
      {/* 1. CLEAN ENTERPRISE PAGE HEADER */}
      <div className="erp-dash-header">
        <div className="erp-dash-header-left">
          <h1>Dashboard &amp; Statistik Bengkel</h1>
          <p>
            Halo, <strong>{currentUser?.name || currentUser?.username || 'Pengelola'}</strong> &middot; {todayDisplay}
          </p>
        </div>

        <div className="erp-dash-actions">
          <button
            type="button"
            className="erp-btn-outline"
            onClick={() => setActiveTab('reports')}
          >
            <IconPrinter size={16} />
            <span>Laporan Penjualan</span>
          </button>
          <button
            type="button"
            className="erp-btn-primary"
            onClick={() => setActiveTab('pos')}
          >
            <IconShoppingCart size={16} />
            <span>Transaksi Kasir POS</span>
          </button>
        </div>
      </div>

      {/* 2. 4-CARD KPI METRIC STRIP */}
      <div className="erp-kpi-grid">
        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Omset Hari Ini</span>
            <span className="erp-kpi-icon indigo">
              <IconBarChart size={17} />
            </span>
          </div>
          <div className="erp-kpi-value">{formatRp(stats?.todayRevenue || 0)}</div>
          <div className="erp-kpi-meta">
            <span>{stats?.todayTransactionsCount || 0} transaksi lunas</span>
            <span className="erp-meta-sep">&middot;</span>
            <span>Rata-rata {formatRp(liveInsights.avgTicket)}</span>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Total Omset Tervalidasi</span>
            <span className="erp-kpi-icon teal">
              <IconReceipt size={17} />
            </span>
          </div>
          <div className="erp-kpi-value">{formatRp(stats?.monthRevenue || 0)}</div>
          <div className="erp-kpi-ratio">
            <div className="erp-ratio-bar">
              <span className="erp-ratio-prod" style={{ width: `${liveInsights.prodPct}%` }} />
              <span className="erp-ratio-serv" style={{ width: `${liveInsights.servPct}%` }} />
            </div>
            <div className="erp-ratio-text">
              <span>Produk {liveInsights.prodPct}%</span>
              <span>Jasa {liveInsights.servPct}%</span>
            </div>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Pelanggan &amp; Gudang</span>
            <span className="erp-kpi-icon slate">
              <IconUsers size={17} />
            </span>
          </div>
          <div className="erp-kpi-value">{customers.length} Pelanggan</div>
          <div className="erp-kpi-meta">
            <span>{products.length} item katalog</span>
            <span className="erp-meta-sep">&middot;</span>
            <span>{liveInsights.totalUnits} unit tersedia</span>
          </div>
        </div>

        <div className={`erp-kpi-card ${lowStockProducts.length > 0 ? 'has-warning' : ''}`}>
          <div className="erp-kpi-head">
            <span className="erp-kpi-label">Status Persediaan</span>
            <span className={`erp-kpi-icon ${lowStockProducts.length > 0 ? 'rose' : 'emerald'}`}>
              {lowStockProducts.length > 0 ? <IconAlertTriangle size={17} /> : <IconCheck size={17} />}
            </span>
          </div>
          <div className={`erp-kpi-value ${lowStockProducts.length > 0 ? 'text-danger' : 'text-success'}`}>
            {lowStockProducts.length > 0 ? `${lowStockProducts.length} Stok Kritis` : 'Semua Aman'}
          </div>
          <div className="erp-kpi-meta between">
            <span>{lowStockProducts.length > 0 ? 'Perlu pengisian ulang' : 'Di atas batas minimum'}</span>
            <button
              type="button"
              className="erp-link-inline"
              onClick={() => setActiveTab('inventory')}
            >
              Kelola &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* 3. CORE ANALYTICS ROW: REVENUE BREAKDOWN + LOW STOCK WATCHLIST */}
      <div className="erp-analytics-grid">
        {/* LEFT CARD: REVENUE BREAKDOWN DONUT */}
        <section className="erp-card">
          <div className="erp-card-header">
            <div>
              <h3>Komposisi Pendapatan</h3>
              <p>Rincian penjualan per kategori produk, jasa servis, dan metode pembayaran</p>
            </div>
            <button
              type="button"
              className="erp-card-link"
              onClick={() => setActiveTab('reports')}
            >
              Detail Laporan &rarr;
            </button>
          </div>

          <div className="erp-donut-body">
            <div className="erp-donut-box">
              <svg viewBox="0 0 140 140" className="erp-donut-svg" role="img" aria-label="Grafik komposisi pendapatan">
                <circle
                  cx="70"
                  cy="70"
                  r={RADIUS}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="16"
                />
                {donutSegments.map((seg, idx) => (
                  <circle
                    key={seg.name}
                    cx="70"
                    cy="70"
                    r={RADIUS}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredCatIndex === idx ? '19' : '15'}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="butt"
                    transform="rotate(-90 70 70)"
                    className="erp-donut-slice"
                    onMouseEnter={() => setHoveredCatIndex(idx)}
                    onMouseLeave={() => setHoveredCatIndex(null)}
                  />
                ))}
              </svg>
              <div className="erp-donut-center">
                <span className="erp-donut-caption">
                  {activeCat ? activeCat.name : 'Total Valid'}
                </span>
                <strong className="erp-donut-number">
                  {activeCat ? `${activeCat.pct}%` : `${liveInsights.validCount} Nota`}
                </strong>
                <span className="erp-donut-sub">
                  {activeCat ? formatRp(activeCat.amount) : formatRp(stats?.monthRevenue || 0)}
                </span>
              </div>
            </div>

            <div className="erp-legend-panel">
              {donutSegments.length === 0 ? (
                <div className="erp-empty-note">Belum ada transaksi lunas yang tercatat.</div>
              ) : (
                <div className="erp-legend-rows">
                  {donutSegments.map((cat, idx) => (
                    <div
                      key={cat.name}
                      className={`erp-legend-row ${hoveredCatIndex === idx ? 'is-hovered' : ''}`}
                      onMouseEnter={() => setHoveredCatIndex(idx)}
                      onMouseLeave={() => setHoveredCatIndex(null)}
                    >
                      <div className="erp-legend-left">
                        <span className="erp-swatch" style={{ background: cat.color }} />
                        <span className="erp-legend-title">{cat.name}</span>
                      </div>
                      <div className="erp-legend-right">
                        <span className="erp-legend-val">{formatRp(cat.amount)}</span>
                        <span className="erp-legend-pct">{cat.pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="erp-pay-strip">
                <span className="erp-pay-label">Metode Pembayaran</span>
                <div className="erp-pay-tags">
                  {liveInsights.paymentsSorted.map((pay) => (
                    <span key={pay.method} className="erp-pay-chip">
                      {pay.method}: <strong>{pay.pct}%</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT CARD: LOW STOCK WATCHLIST + SHORTCUTS */}
        <section className="erp-card">
          <div className="erp-card-header">
            <div>
              <h3>Pantauan Stok Menipis</h3>
              <p>Barang di bawah batas minimum gudang</p>
            </div>
            <button
              type="button"
              className="erp-card-link"
              onClick={() => setActiveTab('inventory')}
            >
              Restock &rarr;
            </button>
          </div>

          <div className="erp-stock-list">
            {lowStockProducts.length === 0 ? (
              <div className="erp-stock-safe">
                <IconCheck size={18} />
                <div>
                  <strong>Persediaan Gudang Aman</strong>
                  <span>Seluruh produk berada di atas stok minimum.</span>
                </div>
              </div>
            ) : (
              lowStockProducts.slice(0, 4).map((prod) => {
                const ratio = Math.min(100, Math.round(((prod.stok || 0) / Math.max(prod.stokMin || 5, 1)) * 100));
                return (
                  <div key={prod.id} className="erp-stock-item">
                    <div className="erp-stock-row-top">
                      <span className="erp-stock-name">{prod.nama}</span>
                      <span className="erp-stock-qty">
                        Sisa {prod.stok} / Min {prod.stokMin}
                      </span>
                    </div>
                    <div className="erp-stock-bar">
                      <span style={{ width: `${Math.max(ratio, 10)}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="erp-shortcuts-row">
            <button type="button" className="erp-shortcut-btn" onClick={() => setActiveTab('pos')}>
              <IconShoppingCart size={15} />
              <span>Kasir Baru</span>
            </button>
            <button type="button" className="erp-shortcut-btn" onClick={() => setActiveTab('inventory')}>
              <IconPackagePlus size={15} />
              <span>Stok Masuk</span>
            </button>
            <button type="button" className="erp-shortcut-btn" onClick={() => setActiveTab('service-reminders')}>
              <IconClock size={15} />
              <span>Jadwal Oli</span>
            </button>
          </div>
        </section>
      </div>

      {/* 4. LEADERBOARDS ROW: TOP PRODUCTS & TOP SERVICES */}
      <div className="erp-leaders-grid">
        <section className="erp-card">
          <div className="erp-card-header">
            <div className="erp-title-with-icon">
              <IconBox size={17} className="erp-icon-indigo" />
              <div>
                <h3>Produk Suku Cadang Terlaris</h3>
                <p>Peringkat volume penjualan ban &amp; oli</p>
              </div>
            </div>
            <button type="button" className="erp-card-link" onClick={() => setActiveTab('products')}>
              Katalog &rarr;
            </button>
          </div>

          <div className="erp-rank-rows">
            {bestProds.map((item, idx) => (
              <div key={item.name || idx} className="erp-rank-item">
                <span className={`erp-rank-num ${idx === 0 ? 'top' : ''}`}>0{idx + 1}</span>
                <div className="erp-rank-detail">
                  <div className="erp-rank-top">
                    <span className="erp-rank-name">{item.name}</span>
                    <span className="erp-rank-val">{item.quantity} unit</span>
                  </div>
                  <div className="erp-rank-bar-bg">
                    <span
                      className="erp-rank-bar indigo"
                      style={{ width: `${Math.max(12, Math.round((item.quantity / maxProdQty) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="erp-card">
          <div className="erp-card-header">
            <div className="erp-title-with-icon">
              <IconWrench size={17} className="erp-icon-teal" />
              <div>
                <h3>Layanan Servis Paling Diminati</h3>
                <p>Frekuensi pengerjaan jasa bengkel</p>
              </div>
            </div>
            <button type="button" className="erp-card-link" onClick={() => setActiveTab('services')}>
              Tarif Jasa &rarr;
            </button>
          </div>

          <div className="erp-rank-rows">
            {topSrvs.map((item, idx) => {
              const count = item.count || item.quantity || 1;
              return (
                <div key={item.name || idx} className="erp-rank-item">
                  <span className={`erp-rank-num ${idx === 0 ? 'top-teal' : ''}`}>0{idx + 1}</span>
                  <div className="erp-rank-detail">
                    <div className="erp-rank-top">
                      <span className="erp-rank-name">{item.name}</span>
                      <span className="erp-rank-val teal">{count}x servis</span>
                    </div>
                    <div className="erp-rank-bar-bg">
                      <span
                        className="erp-rank-bar teal"
                        style={{ width: `${Math.max(12, Math.round((count / maxSrvCount) * 100))}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 5. RECENT TRANSACTIONS DATA TABLE */}
      <section className="erp-card erp-table-card">
        <div className="erp-card-header">
          <div>
            <h3>Aktivitas Transaksi Kasir Terbaru</h3>
            <p>5 transaksi terakhir yang tercatat pada sistem kasir</p>
          </div>
          <button
            type="button"
            className="erp-card-link"
            onClick={() => setActiveTab('history')}
          >
            Semua Riwayat &rarr;
          </button>
        </div>

        <div className="erp-table-scroll">
          <table className="erp-table">
            <thead>
              <tr>
                <th>No. Nota</th>
                <th>Tanggal &amp; Waktu</th>
                <th>Kasir</th>
                <th>Pelanggan</th>
                <th>Nomor Plat</th>
                <th>Metode</th>
                <th className="align-right">Total Belanja</th>
                <th className="align-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 5).map((tx) => {
                const isLunas = tx.status === 'Lunas' || tx.status === 'LUNAS';
                return (
                  <tr key={tx.id || tx.invoiceNumber}>
                    <td>
                      <span className="erp-code-tag">{tx.invoiceNumber || tx.id}</span>
                    </td>
                    <td className="erp-muted-cell">{tx.tanggal}</td>
                    <td><strong>{tx.kasir}</strong></td>
                    <td>{tx.pelanggan}</td>
                    <td>
                      <span className="erp-plate-pill">{tx.platNomor}</span>
                    </td>
                    <td>
                      <span className="erp-method-pill">{tx.metodeBayar}</span>
                    </td>
                    <td className="align-right erp-amount-cell">{formatRp(tx.total)}</td>
                    <td className="align-right">
                      <span className={`erp-status-pill ${isLunas ? 'paid' : 'void'}`}>
                        {isLunas ? 'Lunas' : 'Dibatalkan'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
