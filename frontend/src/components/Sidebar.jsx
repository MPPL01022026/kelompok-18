import React from 'react';
import { useWorkshop } from '../context/WorkshopContext';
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
  IconShield,
  IconClose,
  IconLogOut
} from './common/Icons';

export default function Sidebar({ isOpen, onClose, onToggleLanding, showLanding }) {
  const {
    activeTab,
    setActiveTab,
    activeRole,
    setActiveRole,
    lowStockProducts,
    cart,
    currentUser,
    logoutUser
  } = useWorkshop();

  const totalCartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    if (onClose) onClose();
  };

  const navSections = [
    {
      group: 'UTAMA',
      items: [
        { id: 'dashboard', label: 'Dashboard Analitik', icon: <IconLayoutDashboard size={18} /> }
      ]
    },
    {
      group: 'OPERASIONAL KASIR',
      items: [
        {
          id: 'pos',
          label: 'Kasir POS',
          icon: <IconShoppingCart size={18} />,
          badge: totalCartCount > 0 ? totalCartCount : null,
          badgeType: 'primary'
        },
        { id: 'history', label: 'Riwayat & Void Transaksi', icon: <IconReceipt size={18} /> }
      ]
    },
    {
      group: 'INVENTARIS & SUKU CADANG',
      items: [
        {
          id: 'inventory',
          label: 'Stok Masuk & Alert',
          icon: <IconPackagePlus size={18} />,
          badge: lowStockProducts.length > 0 ? `${lowStockProducts.length} Kritis` : null,
          badgeType: 'danger'
        },
        { id: 'products', label: 'Katalog Ban & Oli', icon: <IconBox size={18} /> },
        { id: 'services', label: 'Tarif Layanan Servis', icon: <IconWrench size={18} /> }
      ]
    },
    {
      group: 'PELANGGAN & JADWAL',
      items: [
        { id: 'customers', label: 'Pelanggan & Kendaraan', icon: <IconUsers size={18} /> },
        { id: 'service-reminders', label: 'Reminder Ganti Oli', icon: <IconClock size={18} /> }
      ]
    },
    {
      group: 'LAPORAN & KEUANGAN',
      items: [
        { id: 'reports', label: 'Laporan Penjualan', icon: <IconBarChart size={18} /> }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`app-sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        {/* Sidebar Brand Header */}
        <div className="sidebar-header">
          <div className="sidebar-brand" onClick={() => handleNavClick('dashboard')}>
            <span className="brand-logo-mark">KB</span>
            <div className="brand-text">
              <span className="brand-name">KLINIK BAN</span>
              <span className="brand-tagline">Langsa · Workshop ERP</span>
            </div>
          </div>
          <button type="button" className="btn-close-sidebar" onClick={onClose}>
            <IconClose size={20} />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="sidebar-nav-scroll">
          {navSections.map((section, sIdx) => (
            <div key={sIdx} className="nav-section-group">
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
        </div>

        {/* Sidebar Footer: User / Role Info & Switcher */}
        <div className="sidebar-footer">
          <div className="role-switch-pill">
            <IconShield size={15} />
            <span>Peran:</span>
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value)}
              className="role-dropdown-select"
            >
              <option value="admin">Pemilik (Admin)</option>
              <option value="kasir">Kasir</option>
            </select>
          </div>

          <button
            type="button"
            className="btn-switch-landing-sidebar"
            onClick={() => {
              onToggleLanding();
              if (onClose) onClose();
            }}
          >
            🌐 Lihat Profil Website →
          </button>

          {currentUser && (
            <div className="sidebar-user-card">
              <div className="user-avatar-initials">
                {currentUser.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="user-details">
                <span className="user-display-name">{currentUser.name || currentUser.username}</span>
                <span className="user-role-tag">{currentUser.role}</span>
              </div>
              <button
                type="button"
                className="btn-logout-sidebar"
                onClick={logoutUser}
                title="Keluar (Logout)"
              >
                <IconLogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

