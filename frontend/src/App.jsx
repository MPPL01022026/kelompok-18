import React, { useState, useEffect } from 'react';
import { WorkshopProvider, useWorkshop } from './context/WorkshopContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LoginModal from './components/common/LoginModal';
import LandingPage from './components/LandingPage/LandingPage';

// Sprint 2 Components
import MasterProducts from './components/Sprint2/MasterProducts';
import MasterServices from './components/Sprint2/MasterServices';
import MasterCustomers from './components/Sprint2/MasterCustomers';

// Sprint 3 Components
import CashierPOS from './components/Sprint3/CashierPOS';
import StockManagement from './components/Sprint3/StockManagement';
import TransactionHistory from './components/Sprint3/TransactionHistory';
import ReceiptModal from './components/Sprint3/ReceiptModal';

// Sprint 4 Components
import DashboardStats from './components/Sprint4/DashboardStats';
import ReportsAndAnalytics from './components/Sprint4/ReportsAndAnalytics';
import ServiceHistoryAndOilReminder from './components/Sprint4/ServiceHistoryAndOilReminder';

import { IconCheck, IconAlertTriangle, IconUsers } from './components/common/Icons';

const logo = "/logo-klinik-ban.png";

function AppContent() {
  const {
    activeTab,
    setActiveTab,
    toast,
    currentUser,
    loginModalOpen,
    closeLoginModal,
    openLoginModal
  } = useWorkshop();

  // Tampilan Default:
  // - Belum Login: Tampilkan Profil Website Bengkel (showLanding = true) tanpa sidebar.
  // - Sudah Login: Masuk langsung ke Sistem Kasir & Bengkel (showLanding = false) dengan sidebar.
  const [showLanding, setShowLanding] = useState(() => !currentUser);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Jika sesi login berakhir/logout, kembalikan ke Profil Website Bengkel
  useEffect(() => {
    if (!currentUser) {
      setShowLanding(true);
    }
  }, [currentUser]);

  // =========================================================================
  // VIEW 1: PROFIL WEBSITE KLINIK BAN LANGSA (LANDING PAGE - TANPA SIDEBAR)
  // =========================================================================
  if (showLanding) {
    return (
      <>
        {/* Floating Toast Notification */}
        {toast && (
          <div className={`app-toast-banner ${toast.type}`}>
            {toast.type === 'warning' ? (
              <IconAlertTriangle size={18} />
            ) : (
              <IconCheck size={18} />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Global Login Modal */}
        <LoginModal
          isOpen={loginModalOpen}
          onClose={closeLoginModal}
          onLoginSuccess={() => setShowLanding(false)}
        />

        {/* Landing Page Lengkap dengan Foto Asli Bengkel, Layanan & Produk */}
        <LandingPage
          onEnterSystem={(targetTab = 'dashboard') => {
            setActiveTab(targetTab);
            setShowLanding(false);
          }}
        />
      </>
    );
  }

  // =========================================================================
  // VIEW 2: SISTEM BENGKEL & KASIR POS (HANYA AKTIF SAAT LOGIN - SIDEBAR MUNCUL)
  // =========================================================================
  return (
    <div className="app-shell">
      {/* Sleek Sidebar Navigation: HANYA MUNCUL SETELAH LOGIN */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onToggleLanding={() => setShowLanding(true)}
        showLanding={false}
      />

      {/* Main App Content Area */}
      <div className="app-main-wrapper">
        {/* Topbar Header */}
        <Topbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onToggleLanding={() => setShowLanding(true)}
          showLanding={false}
        />

        {/* Floating Toast Notification */}
        {toast && (
          <div className={`app-toast-banner ${toast.type}`}>
            {toast.type === 'warning' ? (
              <IconAlertTriangle size={18} />
            ) : (
              <IconCheck size={18} />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Global Login Modal */}
        <LoginModal
          isOpen={loginModalOpen}
          onClose={closeLoginModal}
          onLoginSuccess={() => setShowLanding(false)}
        />

        {/* Modal Cetak Nota / Struk Kasir */}
        <ReceiptModal />

        {/* MAIN BODY SISTEM BENGKEL */}
        <main className="app-page-body">
          {/* SPRINT 4 VIEWS */}
          {activeTab === 'dashboard' && <DashboardStats />}
          {activeTab === 'reports' && <ReportsAndAnalytics />}
          {activeTab === 'service-reminders' && <ServiceHistoryAndOilReminder />}

          {/* SPRINT 3 VIEWS */}
          {activeTab === 'pos' && <CashierPOS />}
          {activeTab === 'inventory' && <StockManagement />}
          {activeTab === 'history' && <TransactionHistory />}

          {/* SPRINT 2 VIEWS */}
          {activeTab === 'products' && <MasterProducts />}
          {activeTab === 'services' && <MasterServices />}
          {activeTab === 'customers' && <MasterCustomers />}
        </main>

        <footer className="site-footer">
          <span>Klinik Ban Langsa · Kelompok 18 (MPPL)</span>
          <span>Sistem Informasi Penjualan, Stok, dan Layanan &copy; {new Date().getFullYear()}</span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <WorkshopProvider>
      <AppContent />
    </WorkshopProvider>
  );
}
