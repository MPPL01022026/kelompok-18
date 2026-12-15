import React from 'react';
import { useWorkshop } from '../context/WorkshopContext';
import {
  IconMenu,
  IconUsers,
  IconLogOut
} from './common/Icons';

export default function Topbar({ onToggleSidebar }) {
  const {
    activeTab,
    currentUser,
    logoutUser,
    openLoginModal
  } = useWorkshop();

  const tabTitles = {
    dashboard: 'Dashboard & Statistik',
    pos: 'Kasir Point of Sale',
    history: 'Riwayat Transaksi',
    inventory: 'Manajemen Stok & Pemasok',
    products: 'Katalog Ban & Oli',
    services: 'Tarif Layanan Servis',
    customers: 'Pelanggan & Kendaraan',
    'service-reminders': 'Riwayat Servis & Oli',
    reports: 'Laporan Penjualan'
  };

  const userInitials = (currentUser?.name || currentUser?.username || 'KB')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="app-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="btn-hamburger"
          onClick={onToggleSidebar}
          aria-label="Buka Menu Navigasi"
        >
          <IconMenu size={19} />
        </button>

        <nav className="topbar-breadcrumb" aria-label="Breadcrumb">
          <span className="breadcrumb-brand">Klinik Ban</span>
          <span className="breadcrumb-separator">/</span>
          <h2 className="breadcrumb-current">
            {tabTitles[activeTab] || 'Sistem Bengkel'}
          </h2>
        </nav>
      </div>

      <div className="topbar-right">
        {currentUser ? (
          <div className="topbar-account">
            <div className="topbar-avatar" aria-hidden="true">
              {userInitials}
            </div>
            <div className="topbar-user-info">
              <span className="topbar-user-name">{currentUser.name || currentUser.username}</span>
              <span className={`topbar-user-role ${(currentUser.role || '').toLowerCase()}`}>
                {currentUser.role === 'ADMIN' ? 'Owner' : currentUser.role}
              </span>
            </div>
            <button
              type="button"
              className="topbar-logout-btn"
              onClick={logoutUser}
              title="Keluar Akun"
              aria-label="Keluar Akun"
            >
              <IconLogOut size={15} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-topbar-login"
            onClick={openLoginModal}
          >
            <IconUsers size={15} />
            <span>Masuk</span>
          </button>
        )}
      </div>
    </header>
  );
}
