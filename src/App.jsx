import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MarketProvider } from './context/MarketContext';
import { Navbar } from './components/common/Navbar';
import { Toast } from './components/common/Toast';
import { LandingPage } from './components/landing/LandingPage';
import { LoginModal } from './components/landing/LoginModal';
import { CustomerRegisterModal } from './components/landing/CustomerRegisterModal';
import { SellerRegisterModal } from './components/seller-onboarding/SellerRegisterModal';
import { OtpVerificationModal } from './components/seller-onboarding/OtpVerificationModal';
import { AdminApprovalModal } from './components/admin/AdminApprovalModal';
import { AdminApprovalPage } from './components/admin/AdminApprovalPage';
import { AdminPostersModal } from './components/admin/AdminPostersModal';
import { CustomerDashboard } from './components/customer/CustomerDashboard';
import { CartDrawer } from './components/customer/CartDrawer';
import { OrderSuccessModal } from './components/customer/OrderSuccessModal';
import { MyOrdersModal } from './components/customer/MyOrdersModal';
import { SellerDashboard } from './components/seller/SellerDashboard';
import { FirebaseSetupModal } from './components/common/FirebaseSetupModal';

const EMPTY_TOAST = {
  message: '',
  type: 'success',
  duration: 3500,
  actionLabel: '',
  onAction: null,
};

const MainApp = () => {
  const { currentUser, pendingSellers, sellersLoaded } = useAuth();

  // Navigation view: 'landing' | 'customer' | 'seller' | 'admin'
  const [currentView, setCurrentView] = useState(() => {
    try {
      const saved = localStorage.getItem('mm_current_user');
      if (saved) {
        const user = JSON.parse(saved);
        if (user?.role === 'admin') return 'admin';
        if (user?.role === 'seller') return 'seller';
        if (user?.role === 'customer') return 'customer';
      }
    } catch {}
    return 'landing';
  });

  // Modals state
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isCustomerRegisterOpen, setIsCustomerRegisterOpen] = useState(false);
  const [isSellerRegisterOpen, setIsSellerRegisterOpen] = useState(false);
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [isAdminApprovalOpen, setIsAdminApprovalOpen] = useState(false);
  const [isAdminPostersOpen, setIsAdminPostersOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isFirebaseSetupOpen, setIsFirebaseSetupOpen] = useState(false);

  // Temporary seller onboarding registration state
  const [sellerRegData, setSellerRegData] = useState(null);
  const [sellerFormResetKey, setSellerFormResetKey] = useState(0);

  // Newly placed order for celebration modal
  const [recentOrder, setRecentOrder] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState(EMPTY_TOAST);
  const showToast = useCallback((message, type = 'success', options = {}) => {
    setToast({
      message,
      type,
      duration: options.duration || 3500,
      actionLabel: options.actionLabel || '',
      onAction: options.onAction || null,
    });
  }, []);

  // Refs to avoid stale closures or duplicate greeting toasts
  const greetedUserIdRef = useRef(null);
  const adminWatchInitRef = useRef(false);
  const knownPendingIdsRef = useRef(new Set());
  const currentViewRef = useRef(currentView);
  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  useEffect(() => {
    if (!currentUser) {
      greetedUserIdRef.current = null;
      adminWatchInitRef.current = false;
      knownPendingIdsRef.current = new Set();
      setCurrentView('landing');
      return;
    }

    if (greetedUserIdRef.current !== currentUser.id) {
      greetedUserIdRef.current = currentUser.id;
      if (currentUser.role === 'seller') {
        setCurrentView('seller');
        showToast(`Welcome back, ${currentUser.name}! Seller Portal active.`);
      } else if (currentUser.role === 'customer') {
        setCurrentView('customer');
        showToast(`Welcome, ${currentUser.name}! Happy ordering.`);
      } else if (currentUser.role === 'admin') {
        setCurrentView('admin');
      }
    }
  }, [currentUser, showToast]);

  // Real-time & on-login Admin Approval Notification watcher
  useEffect(() => {
    if (currentUser?.role !== 'admin' || !sellersLoaded) return;

    const pendingApps = pendingSellers.filter((s) => s.status === 'pending');

    if (!adminWatchInitRef.current) {
      adminWatchInitRef.current = true;
      knownPendingIdsRef.current = new Set(pendingApps.map((a) => a.id));

      if (pendingApps.length === 1) {
        const latest = pendingApps[0];
        showToast(
          `Approval Notification: "${latest.storeName}" by ${latest.ownerName} is waiting for your review.`,
          'notification',
          {
            duration: 6000,
            actionLabel: currentViewRef.current !== 'admin' ? 'Review' : '',
            onAction: () => setCurrentView('admin'),
          }
        );
      } else if (pendingApps.length > 1) {
        showToast(
          `Approval Notification: ${pendingApps.length} student stall applications are waiting for your review.`,
          'notification',
          {
            duration: 6000,
            actionLabel: currentViewRef.current !== 'admin' ? 'Review' : '',
            onAction: () => setCurrentView('admin'),
          }
        );
      } else {
        showToast('IEDC Venture Approval Console loaded.');
      }
      return;
    }

    const newlyArrived = pendingApps.filter((a) => !knownPendingIdsRef.current.has(a.id));
    knownPendingIdsRef.current = new Set(pendingApps.map((a) => a.id));

    if (newlyArrived.length > 0) {
      const latest = newlyArrived[0];
      const msg =
        newlyArrived.length === 1
          ? `New Approval Request: "${latest.storeName}" by ${latest.ownerName} just applied!`
          : `${newlyArrived.length} new stall applications just arrived for approval!`;

      showToast(msg, 'notification', {
        duration: 6500,
        actionLabel: currentViewRef.current !== 'admin' ? 'Review Now' : '',
        onAction: () => setCurrentView('admin'),
      });

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          const browserNotif = new Notification('MondayMarket — New Approval Request', {
            body:
              newlyArrived.length === 1
                ? `${latest.storeName} by ${latest.ownerName} is awaiting IEDC approval.`
                : `${newlyArrived.length} new stall applications are awaiting IEDC approval.`,
          });
          browserNotif.onclick = () => {
            window.focus();
            setCurrentView('admin');
            browserNotif.close();
          };
        } catch {
          // Ignore browser Notification failures
        }
      }
    }
  }, [currentUser, pendingSellers, sellersLoaded, showToast]);

  // Handlers for Onboarding & Auth
  const handleProceedToOtp = (formData) => {
    setSellerRegData(formData);
    setIsSellerRegisterOpen(false);
    setIsOtpOpen(true);
  };

  const handleApplicationSubmitted = () => {
    setSellerFormResetKey((k) => k + 1);
    showToast('Email verified! Seller application sent to Admin queue.', 'success');
  };

  // Only allow admins to open the approval console
  const handleOpenAdminApproval = () => {
    if (currentUser?.role === 'admin') {
      setCurrentView('admin');
    } else {
      showToast('Admin access only. Please log in as admin.', 'error');
    }
  };

  const handleOrderPlaced = (order) => {
    setRecentOrder(order);
    showToast(`Order #${order.id} placed! QR pass & PIN generated.`, 'success');
  };

  const handleLoginSuccess = (role) => {
    if (role === 'admin') {
      setCurrentView('admin');
    } else if (role === 'seller') {
      setCurrentView('seller');
    } else {
      setCurrentView('customer');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#09090b', color: '#ffffff' }}>
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        duration={toast.duration}
        actionLabel={toast.actionLabel}
        onAction={toast.onAction}
        onClose={() => setToast(EMPTY_TOAST)}
      />

      {/* Main Top Navigation Bar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenCustomerRegister={() => setIsCustomerRegisterOpen(true)}
        onOpenSellerRegister={() => setIsSellerRegisterOpen(true)}
        onOpenAdminApproval={handleOpenAdminApproval}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenFirebaseSetup={() => setIsFirebaseSetupOpen(true)}
      />

      {/* Active View */}
      <main style={{ flex: 1 }}>
        {currentView === 'landing' && (
          <LandingPage
            onExploreMenu={() => setCurrentView('customer')}
            onOpenSellerRegister={() => setIsSellerRegisterOpen(true)}
            onOpenCustomerRegister={() => setIsCustomerRegisterOpen(true)}
            onOpenLogin={() => setIsLoginOpen(true)}
            onOpenAdminPosters={() => setIsAdminPostersOpen(true)}
            onSwitchToSeller={() => setCurrentView('seller')}
          />
        )}

        {currentView === 'customer' && (
          <CustomerDashboard
            onOpenCart={() => setIsCartOpen(true)}
            onOpenOrders={() => setIsOrdersOpen(true)}
          />
        )}

        {currentView === 'seller' && (
          <SellerDashboard
            onSwitchToCustomer={() => setCurrentView('customer')}
            onSwitchToLanding={() => setCurrentView('landing')}
          />
        )}

        {currentView === 'admin' && (
          <AdminApprovalPage
            onSwitchToSeller={() => setCurrentView('seller')}
            onSwitchToCustomer={() => setCurrentView('customer')}
          />
        )}
      </main>

      {/* Modals & Drawers */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onOpenCustomerRegister={() => setIsCustomerRegisterOpen(true)}
        onOpenSellerRegister={() => setIsSellerRegisterOpen(true)}
        onSuccessLogin={handleLoginSuccess}
      />

      <CustomerRegisterModal
        isOpen={isCustomerRegisterOpen}
        onClose={() => setIsCustomerRegisterOpen(false)}
        onOpenLogin={() => setIsLoginOpen(true)}
        onSuccess={() => {
          showToast('Account created! Welcome to MondayMarket.');
          setCurrentView('customer');
        }}
      />

      <SellerRegisterModal
        key={sellerFormResetKey}
        isOpen={isSellerRegisterOpen}
        onClose={() => setIsSellerRegisterOpen(false)}
        onProceedToOtp={handleProceedToOtp}
      />

      <OtpVerificationModal
        isOpen={isOtpOpen}
        onClose={() => setIsOtpOpen(false)}
        sellerData={sellerRegData}
        onApplicationSubmitted={handleApplicationSubmitted}
      />

      <AdminApprovalModal
        isOpen={isAdminApprovalOpen}
        onClose={() => setIsAdminApprovalOpen(false)}
        onSwitchToSeller={() => setCurrentView('seller')}
      />

      <AdminPostersModal
        isOpen={isAdminPostersOpen}
        onClose={() => setIsAdminPostersOpen(false)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />

      <OrderSuccessModal
        isOpen={Boolean(recentOrder)}
        order={recentOrder}
        onClose={() => setRecentOrder(null)}
        onOpenOrders={() => {
          setRecentOrder(null);
          setIsOrdersOpen(true);
        }}
      />

      <MyOrdersModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
      />

      <FirebaseSetupModal
        isOpen={isFirebaseSetupOpen}
        onClose={() => setIsFirebaseSetupOpen(false)}
        onConfigSaved={() => showToast('Firebase Realtime Database connected! Live sync enabled.')}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MarketProvider>
        <MainApp />
      </MarketProvider>
    </AuthProvider>
  );
}
