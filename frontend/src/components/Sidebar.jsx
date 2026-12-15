import React from 'react';
import { useWorkshop } from '../context/WorkshopContext';
import { assetUrl } from '../utils/assetUrl';
import {
  IconLayoutDashboard,
  IconShoppingCart,
  IconReceipt,
  IconPackagePlus,
  IconBox,
  IconWrench,
  IconUsers,
  IconClock,
  IconBarChart,
  IconClose,
  IconLogOut
} from './common/Icons';

const LOGO_URL = assetUrl('/logo-klinik-ban.png');

export default function Sidebar({ isOpen, onClose, showLanding }) {
  const {
    activeTab,
    setActiveTab,
    lowStockProducts,
    cart,
    currentUser,
    logoutUser
  } = useWorkshop();

  const totalCartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const userInitials = (currentUser?.name || currentUser?.username || 'KB')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    if (onClose) onClose();
  };

  const navSections = [
    {
      group: 'UTAMA',
      items: [
        { id: 'dashboard', label: 'Dashboard Analitik', icon: <IconLayoutDashboard size={17} /> }
      ]
    },
    {
      group: 'OPERASIONAL KASIR',
      items: [
        {
          id: 'pos',
          label: 'Kasir POS',
          icon: <IconShoppingCart size={17} />,
          badge: totalCartCount > 0 ? totalCartCount : null,
          badgeType: 'primary'
        },
        { id: 'history', label: 'Riwayat & Void Transaksi', icon: <IconReceipt size={17} /> }
      ]
    },
    {
      group: 'INVENTARIS & SUKU CADANG',
      items: [
        {
          id: 'inventory',
          label: 'Stok Masuk & Alert',
          icon: <IconPackagePlus size={17} />,
          badge: lowStockProducts.length > 0 ? `${lowStockProducts.length} Kritis` : null,
          badgeType: 'danger'
        },
        { id: 'products', label: 'Katalog Ban & Oli', icon: <IconBox size={17} /> },
        { id: 'services', label: 'Tarif Layanan Servis', icon: <IconWrench size={17} /> }
      ]
    },
    {
      group: 'PELANGGAN & JADWAL',
      items: [
        { id: 'customers', label: 'Pelanggan & Kendaraan', icon: <IconUsers size={17} /> },
        { id: 'service-reminders', label: 'Reminder Ganti Oli', icon: <IconClock size={17} /> }
      ]
    },
    {
      group: 'LAPORAN & KEUANGAN',
      items: [
        { id: 'reports', label: 'Laporan Penjualan', icon: <IconBarChart size={17} /> }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`app-sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Menu Navigasi Utama">
        {/* Sidebar Brand Header (height matches Topbar 60px) */}
        <div className="sidebar-header">
          <button
            type="button"
            className="sidebar-brand"
            onClick={() => handleNavClick('dashboard')}
          >
            <img
              src={LOGO_URL}
              alt="Logo Klinik Ban Langsa"
              className="brand-logo-img"
            />
            <div className="brand-text">
              <span className="brand-name">Klinik Ban</span>
              <span className="brand-tagline">Langsa • Panel Usaha</span>
            </div>
          </button>

          <button
            type="button"
            className="btn-close-sidebar"
            onClick={onClose}
            aria-label="Tutup Menu Navigasi"
          >
            <IconClose size={19} />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="sidebar-nav-scroll">
          {navSections.map((section) => (
            <div key={section.group} className="nav-section-group">
              <div className="nav-section-title">{section.group}</div>
              <div className="nav-items-list">
                {section.items.map((item) => {
                  const isActive = !showLanding && activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item-btn ${isActive ? 'active' : ''}`}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      <span className="nav-label">{item.label}</span>
                      {item.badge && (
                        <span className={`nav-badge ${item.badgeType}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        {currentUser && (
          <div className="sidebar-footer">
            <div className="sidebar-user-card">
              <div className="user-avatar-initials" aria-hidden="true">
                {userInitials}
              </div>
              <div className="user-details">
                <span className="user-display-name" title={currentUser.name || currentUser.username}>
                  {currentUser.name || currentUser.username}
                </span>
                <span className="user-role-tag">
                  {currentUser.role === 'ADMIN' ? 'Owner / Admin' : currentUser.role}
                </span>
              </div>
              <button
                type="button"
                className="btn-logout-sidebar"
                onClick={logoutUser}
                title="Keluar (Logout)"
                aria-label="Keluar (Logout)"
              >
                <IconLogOut size={15} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
