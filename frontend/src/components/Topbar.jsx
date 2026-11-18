import React from 'react';
import { useWorkshop } from '../context/WorkshopContext';
import {
  IconMenu,
  IconShoppingCart,
  IconAlertTriangle,
  IconUsers,
  IconLogOut
} from './common/Icons';

export default function Topbar({ onToggleSidebar, onToggleLanding, showLanding }) {
  const {
    activeTab,
    setActiveTab,
    lowStockProducts,
    cart,
    isBackendConnected,
    currentUser,
    logoutUser,
    openLoginModal
  } = useWorkshop();

  const totalCartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const tabTitles = {
    dashboard: 'Dashboard & Statistik Bengkel',
    pos: 'Point of Sale (Kasir Kasir)',
    history: 'Riwayat Transaksi & Void',
    inventory: 'Manajemen Stok & Pemasok',
    products: 'Katalog Produk Ban & Oli',
    services: 'Tarif Layanan Servis',
    customers: 'Master Data Pelanggan',
    'service-reminders': 'Riwayat Servis & Reminder Oli',
    reports: 'Laporan Penjualan & Keuangan'
  };

  return (
    <header className="app-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="btn-hamburger"
          onClick={onToggleSidebar}
          title="Buka Menu Navigasi"
        >
          <IconMenu size={20} />
        </button>

        <div className="topbar-breadcrumb">
          <span className="breadcrumb-brand">Klinik Ban Langsa</span>
          <span className="breadcrumb-separator">/</span>
          <h2 className="breadcrumb-current">
            {tabTitles[activeTab] || 'Sistem Bengkel'}
          </h2>
        </div>
      </div>

      <div className="topbar-right">
        {/* Database Online / Standalone Pill */}
        <div
          className={`badge-db-status ${isBackendConnected ? 'online' : 'offline'}`}
          title={isBackendConnected ? 'Database SQLite/PostgreSQL REST API Terhubung Normal' : 'Mode Standalone'}
        >
          <span className="db-dot" />
          <span className="db-text">{isBackendConnected ? 'DB Online' : 'Standalone'}</span>
        </div>

        {/* Low Stock Alert Button */}
        {lowStockProducts.length > 0 && (
          <button
            type="button"
            className="badge-stock-alert"
            onClick={() => setActiveTab('inventory')}
            title="Klik untuk melihat produk dengan stok menipis"
          >
            <IconAlertTriangle size={16} />
            <span>{lowStockProducts.length} Kritis</span>
          </button>
        )}

        {/* Quick Cart Pill */}
        <button
          type="button"
          className={`badge-cart-pill ${totalCartCount > 0 ? 'has-items' : ''}`}
          onClick={() => setActiveTab('pos')}
          title="Lihat Keranjang Kasir"
        >
          <IconShoppingCart size={17} />
          <span>Kasir</span>
          {totalCartCount > 0 && <span className="cart-counter">{totalCartCount}</span>}
        </button>

        {/* User Auth Button / Badge */}
        {currentUser ? (
          <div className="topbar-user-badge">
            <span className="user-name-tag">{currentUser.name || currentUser.username}</span>
            <span className={`user-role-badge ${currentUser.role.toLowerCase()}`}>{currentUser.role}</span>
            <button
              type="button"
              className="btn-topbar-logout"
              onClick={logoutUser}
              title="Logout / Keluar Akun"
            >
              <IconLogOut size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-topbar-login"
            onClick={openLoginModal}
            title="Masuk ke Akun Admin / Kasir"
          >
            <IconUsers size={16} />
            <span>Login Akun</span>
          </button>
        )}
      </div>
    </header>
  );
}
