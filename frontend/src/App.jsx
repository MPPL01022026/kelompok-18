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

import ToastNotification from './components/common/ToastNotification';

function AppContent() {
  const {
    activeTab,
    setActiveTab,
    toast,
    showToast,
    dismissToast,
    currentUser,
    loginModalOpen,
    closeLoginModal
  } = useWorkshop();

  // Tampilan Default:
  // - Belum Login: Tampilkan Profil Website Bengkel (showLanding = true) tanpa sidebar.
  // - Sudah Login: Masuk langsung ke Sistem Kasir & Bengkel (showLanding = false) dengan sidebar.
  const [showLanding, setShowLanding] = useState(() => !currentUser);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLoginSuccess = (loggedInUser) => {
    setActiveTab('dashboard');
    setShowLanding(false);

    const user = loggedInUser || currentUser;
    if (user) {
      showToast({
        type: 'auth-success',
        title: `Selamat Datang, ${user.name || user.username}!`,
        message: '',
        badge: '',
        duration: 4500
      });
    }
  };

  // Jika sesi login berakhir/logout, kembalikan ke Profil Website Bengkel
  useEffect(() => {
    if (!currentUser) {
      setShowLanding(true);
    }
  }, [currentUser]);

  // Sembunyikan scrollbar khusus pada tampilan sistem agar lebih luas & clean (kecuali tabel)
  useEffect(() => {
    const isInSystem = !showLanding;
    document.documentElement.classList.toggle('system-scroll-hidden', isInSystem);
    document.body.classList.toggle('system-scroll-hidden', isInSystem);
    return () => {
      document.documentElement.classList.remove('system-scroll-hidden');
      document.body.classList.remove('system-scroll-hidden');
    };
  }, [showLanding]);

  // =========================================================================
  // VIEW 1: PROFIL WEBSITE KLINIK BAN LANGSA (LANDING PAGE - TANPA SIDEBAR)
  // =========================================================================
  if (showLanding) {
    return (
      <>
        {/* Floating Branded Notification */}
        <ToastNotification toast={toast} onDismiss={dismissToast} inSystem={false} />

        {/* Global Login Modal */}
        <LoginModal
          isOpen={loginModalOpen}
          onClose={closeLoginModal}
          onLoginSuccess={handleLoginSuccess}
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

        {/* Floating Branded Notification */}
        <ToastNotification toast={toast} onDismiss={dismissToast} inSystem={true} />

        {/* Global Login Modal */}
        <LoginModal
          isOpen={loginModalOpen}
          onClose={closeLoginModal}
          onLoginSuccess={handleLoginSuccess}
        />

        {/* Modal Cetak Nota / Struk Kasir */}
        <ReceiptModal />

        {/* MAIN BODY SISTEM BENGKEL */}
        <main className="app-page-body">
          {/* ANALITIK & LAPORAN */}
          {activeTab === 'dashboard' && <DashboardStats />}
          {activeTab === 'reports' && <ReportsAndAnalytics />}
          {activeTab === 'service-reminders' && <ServiceHistoryAndOilReminder />}

          {/* KASIR & INVENTARIS */}
          {activeTab === 'pos' && <CashierPOS />}
          {activeTab === 'inventory' && <StockManagement />}
          {activeTab === 'history' && <TransactionHistory />}

          {/* MASTER DATA */}
          {activeTab === 'products' && <MasterProducts />}
          {activeTab === 'services' && <MasterServices />}
          {activeTab === 'customers' && <MasterCustomers />}
        </main>

        <footer className="site-footer">
          <span>Klinik Ban Langsa · Sistem Manajemen Operasional Bengkel</span>
          <span>Manajemen Penjualan, Inventaris &amp; Layanan Resmi &copy; {new Date().getFullYear()}</span>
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
