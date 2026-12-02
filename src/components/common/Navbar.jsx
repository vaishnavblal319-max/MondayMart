import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useMarket } from '../../context/MarketContext';
import { BrandLogo } from './BrandLogo';
import { formatDateTime } from '../../utils/helpers';
import {
  ShoppingBag,
  Store,
  ShieldCheck,
  LogOut,
  Clock,
  ArrowRightLeft,
  Wifi,
  Menu,
  X,
  Bell,
  CheckCheck,
  ArrowRight,
} from 'lucide-react';

export const Navbar = ({
  onOpenLogin,
  onOpenCustomerRegister,
  onOpenSellerRegister,
  onOpenAdminApproval,
  onOpenCart,
  onOpenOrders,
  onOpenFirebaseSetup,
  currentView,
  setCurrentView,
}) => {
  const {
    currentUser,
    logout,
    pendingSellers,
    adminNotifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();
  const { cart, orders } = useMarket();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [browserNotifPerm, setBrowserNotifPerm] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const notifContainerRef = useRef(null);

  useEffect(() => {
    if (!notifDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setNotifDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifDropdownOpen]);

  const handleRequestBrowserNotifs = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const perm = await Notification.requestPermission();
      setBrowserNotifPerm(perm);
    } catch {
      // Ignore permission request failures
    }
  };

  const handleOpenNotifReview = (notif) => {
    if (notif && !notif.read) {
      markNotificationRead(notif.id);
    }
    setNotifDropdownOpen(false);
    setMobileMenuOpen(false);
    if (onOpenAdminApproval) {
      onOpenAdminApproval();
    } else {
      setCurrentView('admin');
    }
  };

  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'monday-mart-27b80';
  const cartItemCount = Object.values(cart).reduce((sum, q) => sum + q, 0);
  const pendingCount = pendingSellers.filter((s) => s.status === 'pending').length;
  const isAdmin = currentUser?.role === 'admin';
  const badgeCount = unreadNotificationCount > 0 ? unreadNotificationCount : pendingCount;
  const visibleNotifications = [
    ...adminNotifications.filter((n) => n.status === 'pending'),
    ...adminNotifications.filter((n) => n.status !== 'pending').slice(0, 3),
  ];
  const activeCustomerOrders = orders.filter((o) => {
    const isActive = o.status !== 'completed' && o.status !== 'cancelled';
    if (!isActive) return false;
    if (currentUser) {
      return o.customer.email === currentUser.email || o.customer.id === currentUser.id;
    }
    return o.customer.id === 'guest';
  }).length;

  const handleNavAction = (action) => {
    setMobileMenuOpen(false);
    if (action) action();
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        backgroundColor: 'rgba(9, 9, 11, 0.95)',
        backdropFilter: 'blur(18px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.6)',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '74px' }}>
        {/* Brand Logo with IEDC Theme */}
        <div
          onClick={() => handleNavAction(() => setCurrentView('landing'))}
          style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', flexShrink: 0 }}
        >
          <BrandLogo size={38} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: 'clamp(1.08rem, 2.5vw, 1.28rem)', fontWeight: 800, letterSpacing: '-0.025em', color: '#ffffff', fontFamily: 'var(--font-heading)' }}>
                Monday<span style={{ color: '#fff200' }}>Market</span>
              </span>
              <span
                style={{
                  background: 'rgba(255, 242, 0, 0.14)',
                  color: '#fff200',
                  border: '1px solid rgba(255, 242, 0, 0.35)',
                  fontSize: '0.6rem',
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: '6px',
                  letterSpacing: '0.06em',
                }}
              >
                IEDC
              </span>
            </div>
            <p className="hide-sm" style={{ fontSize: '0.68rem', color: '#a1a1aa', fontWeight: 500, lineHeight: 1.15, marginTop: '1px' }}>
              Campus Stalls &amp; Express Pickup
            </p>
          </div>
        </div>

        {/* Center / Navigation Actions (Desktop only) */}
        <div className="hide-mobile" style={{ alignItems: 'center', gap: '0.75rem' }}>
          {/* Cloud Firestore Live Status Badge */}
          <button
            onClick={onOpenFirebaseSetup}
            title={`Connected to Firebase Cloud Firestore (${projectId}) — Click to view database details`}
            style={{
              borderRadius: '9999px',
              padding: '0.4rem 0.85rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              gap: '0.5rem',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              color: '#34d399',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'var(--transition)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.2)';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(16, 185, 129, 0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.12)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#34d399',
                boxShadow: '0 0 8px #34d399',
              }}
            />
            <Wifi size={13} color="#34d399" />
            <span>Cloud Firestore Live</span>
          </button>
        </div>

        {/* Right Side: Notification Bell (Admin), Desktop Controls & Mobile Hamburger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {/* Admin Approval Notification Bell (Visible on Desktop & Mobile) */}
          {isAdmin && (
            <div ref={notifContainerRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setNotifDropdownOpen((prev) => !prev)}
                className="btn btn-secondary btn-sm"
                aria-label="Approval Notifications"
                title="Venture Approval Notifications"
                style={{
                  position: 'relative',
                  padding: '0.45rem 0.65rem',
                  borderColor: badgeCount > 0 ? '#fff200' : 'rgba(255, 255, 255, 0.2)',
                  color: badgeCount > 0 ? '#fff200' : '#ffffff',
                  backgroundColor:
                    unreadNotificationCount > 0
                      ? 'rgba(255, 242, 0, 0.14)'
                      : 'var(--bg-subtle)',
                  boxShadow:
                    unreadNotificationCount > 0
                      ? '0 0 14px rgba(255, 242, 0, 0.35)'
                      : 'none',
                }}
              >
                <Bell size={18} />
                {badgeCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-6px',
                      minWidth: '19px',
                      height: '19px',
                      borderRadius: '9999px',
                      backgroundColor: unreadNotificationCount > 0 ? '#ff3355' : '#fff200',
                      color: unreadNotificationCount > 0 ? '#ffffff' : '#000000',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 5px',
                      border: '2px solid #09090b',
                      boxShadow:
                        unreadNotificationCount > 0
                          ? '0 0 10px rgba(255, 51, 85, 0.7)'
                          : 'none',
                    }}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div
                  style={{
                    position: 'fixed',
                    top: '76px',
                    right: '16px',
                    width: 'min(390px, calc(100vw - 24px))',
                    backgroundColor: '#121218',
                    border: '1.5px solid rgba(255, 242, 0, 0.4)',
                    borderRadius: '18px',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95), 0 0 25px rgba(255, 242, 0, 0.14)',
                    zIndex: 950,
                    overflow: 'hidden',
                    animation: 'slideDown 0.18s ease-out',
                  }}
                >
                  {/* Popover Header */}
                  <div
                    style={{
                      padding: '0.95rem 1.15rem',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                      backgroundColor: '#0d0d12',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Bell size={16} color="#fff200" />
                      <span style={{ fontWeight: 800, fontSize: '0.92rem', color: '#ffffff', fontFamily: 'var(--font-heading)' }}>
                        Approval Notifications
                      </span>
                      {pendingCount > 0 && (
                        <span
                          style={{
                            backgroundColor: '#fff200',
                            color: '#000000',
                            borderRadius: '9999px',
                            padding: '1px 7px',
                            fontSize: '0.7rem',
                            fontWeight: 800,
                          }}
                        >
                          {pendingCount} pending
                        </span>
                      )}
                    </div>

                    {unreadNotificationCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem', color: '#fff200', gap: '0.3rem' }}
                      >
                        <CheckCheck size={13} />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  {/* Desktop Notification Permission Prompt */}
                  {browserNotifPerm === 'default' && (
                    <div
                      style={{
                        padding: '0.6rem 1.15rem',
                        backgroundColor: 'rgba(255, 242, 0, 0.08)',
                        borderBottom: '1px solid rgba(255, 242, 0, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        fontSize: '0.76rem',
                      }}
                    >
                      <span style={{ color: '#e4e4e7' }}>Get instant browser alerts for new applicants</span>
                      <button
                        onClick={handleRequestBrowserNotifs}
                        className="btn btn-primary btn-sm"
                        style={{ padding: '0.25rem 0.65rem', fontSize: '0.72rem' }}
                      >
                        Enable Alerts
                      </button>
                    </div>
                  )}

                  {/* Notifications List */}
                  <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
                    {visibleNotifications.length === 0 ? (
                      <div style={{ padding: '2rem 1.25rem', textAlign: 'center', color: '#71717a' }}>
                        <ShieldCheck size={32} color="#3f3f46" style={{ margin: '0 auto 0.65rem' }} />
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#ffffff' }}>
                          All caught up!
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#a1a1aa', marginTop: '0.2rem' }}>
                          New stall applications will appear here immediately.
                        </div>
                      </div>
                    ) : (
                      visibleNotifications.map((notif) => {
                        const isPending = notif.status === 'pending';
                        const isUnread = isPending && !notif.read;
                        return (
                          <div
                            key={notif.id}
                            onClick={() => handleOpenNotifReview(notif)}
                            style={{
                              padding: '0.9rem 1.15rem',
                              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                              backgroundColor: isUnread ? 'rgba(255, 242, 0, 0.06)' : 'transparent',
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.35rem',
                              transition: 'var(--transition)',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(255, 242, 0, 0.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = isUnread ? 'rgba(255, 242, 0, 0.06)' : 'transparent';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                                {isUnread && (
                                  <span
                                    style={{
                                      width: '8px',
                                      height: '8px',
                                      borderRadius: '50%',
                                      backgroundColor: '#fff200',
                                      boxShadow: '0 0 8px #fff200',
                                      flexShrink: 0,
                                    }}
                                  />
                                )}
                                <span style={{ fontWeight: 700, fontSize: '0.86rem', color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {notif.storeName || notif.title}
                                </span>
                              </div>
                              <span
                                className={
                                  isPending
                                    ? 'badge badge-warning'
                                    : notif.status === 'approved'
                                    ? 'badge badge-success'
                                    : 'badge badge-secondary'
                                }
                                style={{ fontSize: '0.62rem', padding: '0.15rem 0.45rem' }}
                              >
                                {isPending ? 'Pending' : notif.status === 'approved' ? 'Approved' : 'Declined'}
                              </span>
                            </div>

                            <div style={{ fontSize: '0.78rem', color: '#d4d4d8', lineHeight: 1.4 }}>
                              {notif.message}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: '#71717a', marginTop: '0.15rem' }}>
                              <span>{formatDateTime(notif.createdAt)}</span>
                              {isPending && (
                                <span style={{ color: '#fff200', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                  Review &amp; Approve <ArrowRight size={12} />
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Popover Footer */}
                  <div
                    style={{
                      padding: '0.7rem 1.15rem',
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      backgroundColor: '#0d0d12',
                    }}
                  >
                    <button
                      onClick={() => handleOpenNotifReview(null)}
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%', justifyContent: 'center', gap: '0.4rem' }}
                    >
                      <ShieldCheck size={15} />
                      <span>Open Approval Console ({pendingCount} pending)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mobile Cart Quick Icon (Shown for customers/guests or when cart has items) */}
          {(!currentUser || currentUser.role === 'customer' || cartItemCount > 0) && (
            <button
              onClick={onOpenCart}
              className="btn btn-primary btn-sm show-mobile"
              style={{ position: 'relative', padding: '0.45rem 0.75rem', gap: '0.35rem' }}
            >
              <ShoppingBag size={16} />
              {cartItemCount > 0 && (
                <span
                  style={{
                    backgroundColor: '#000000',
                    color: '#fff200',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    padding: '0px 5px',
                    border: '1px solid #fff200',
                  }}
                >
                  {cartItemCount}
                </span>
              )}
            </button>
          )}

          {/* Mobile Hamburger Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn btn-secondary btn-sm show-mobile"
            style={{
              padding: '0.45rem',
              borderColor: mobileMenuOpen ? '#fff200' : 'rgba(255, 255, 255, 0.2)',
              color: mobileMenuOpen ? '#fff200' : '#ffffff',
            }}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Desktop User Status / Action Buttons */}
          <div className="hide-mobile" style={{ alignItems: 'center', gap: '0.75rem' }}>
            {!currentUser ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <button onClick={onOpenLogin} className="btn btn-ghost btn-sm" style={{ color: '#ffffff' }}>
                  Sign In
                </button>
                <button
                  onClick={onOpenSellerRegister}
                  className="btn btn-secondary btn-sm"
                  style={{ borderColor: 'rgba(255, 242, 0, 0.4)', color: '#fff200' }}
                >
                  <Store size={15} />
                  <span>Launch Venture</span>
                </button>
                <button onClick={onOpenCustomerRegister} className="btn btn-primary btn-sm">
                  Register
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {/* Role Specific Actions */}
                {currentUser.role === 'seller' ? (
                  <>
                    {currentView !== 'seller' ? (
                      <button
                        onClick={() => setCurrentView('seller')}
                        className="btn btn-primary btn-sm"
                        title="Return to your Stall Management & Add Items"
                        style={{
                          gap: '0.45rem',
                          boxShadow: '0 0 16px rgba(255, 242, 0, 0.45)',
                          fontWeight: 800,
                        }}
                      >
                        <Store size={15} />
                        <span>Seller Portal (Add Items)</span>
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => setCurrentView('landing')}
                          className="btn btn-ghost btn-sm"
                          title="View Home Page"
                          style={{ gap: '0.35rem', color: '#a1a1aa' }}
                        >
                          <ArrowRightLeft size={14} />
                          <span>Home</span>
                        </button>
                        <button
                          onClick={() => setCurrentView('customer')}
                          className="btn btn-ghost btn-sm"
                          title="Preview Customer Storefront"
                          style={{ gap: '0.35rem', color: '#a1a1aa' }}
                        >
                          <ShoppingBag size={14} />
                          <span>Storefront</span>
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => setCurrentView('seller')}
                      className="badge badge-iedc"
                      style={{
                        padding: '0.4rem 0.85rem',
                        cursor: 'pointer',
                        border: currentView === 'seller' ? '1px solid #fff200' : '1px dashed rgba(255, 242, 0, 0.5)',
                        background: 'none',
                      }}
                      title="Click to open Seller Dashboard"
                    >
                      <Store size={14} />
                      <span>{currentUser.storeName || 'Stall Hub'}</span>
                    </button>
                  </>
                ) : currentUser.role === 'admin' ? (
                  <>
                    <button
                      onClick={() => (onOpenAdminApproval ? onOpenAdminApproval() : setCurrentView('admin'))}
                      className="btn btn-secondary btn-sm"
                      style={{ borderColor: '#fff200', color: '#fff200', background: 'rgba(255, 242, 0, 0.1)' }}
                    >
                      <ShieldCheck size={15} />
                      <span>IEDC Approvals ({pendingCount})</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('customer')}
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#a1a1aa', gap: '0.35rem' }}
                    >
                      <ArrowRightLeft size={14} />
                      <span>Marketplace View</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={onOpenOrders}
                      className="btn btn-secondary btn-sm"
                      style={{ position: 'relative', gap: '0.4rem' }}
                    >
                      <Clock size={16} />
                      <span>My Orders</span>
                      {activeCustomerOrders > 0 && (
                        <span
                          style={{
                            backgroundColor: '#fff200',
                            color: '#000000',
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            borderRadius: '9999px',
                            padding: '1px 6px',
                            boxShadow: '0 0 10px rgba(255, 242, 0, 0.5)',
                          }}
                        >
                          {activeCustomerOrders}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={onOpenCart}
                      className="btn btn-primary btn-sm"
                      style={{ position: 'relative', gap: '0.4rem' }}
                    >
                      <ShoppingBag size={16} />
                      <span>Cart</span>
                      {cartItemCount > 0 && (
                        <span
                          style={{
                            backgroundColor: '#000000',
                            color: '#fff200',
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            borderRadius: '9999px',
                            padding: '1px 7px',
                            border: '1px solid #fff200',
                          }}
                        >
                          {cartItemCount}
                        </span>
                      )}
                    </button>
                  </>
                )}

                {/* User Avatar & Logout */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.25rem' }}>
                  <img
                    src={
                      currentUser.avatar ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.email}`
                    }
                    alt={currentUser.name}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid #fff200',
                      boxShadow: '0 0 10px rgba(255, 242, 0, 0.3)',
                    }}
                  />
                  <button
                    onClick={() => {
                      logout();
                      setCurrentView('landing');
                    }}
                    className="btn btn-ghost btn-sm"
                    title="Sign Out"
                    style={{ padding: '0.4rem', color: '#71717a' }}
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation (Slide-Down Menu for Phones & Tablets) */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-drawer show-mobile"
          style={{
            position: 'absolute',
            top: '74px',
            left: 0,
            right: 0,
            background: 'rgba(17, 17, 22, 0.98)',
            backdropFilter: 'blur(24px)',
            borderBottom: '1.5px solid rgba(255, 242, 0, 0.3)',
            padding: '1.25rem',
            flexDirection: 'column',
            gap: '1rem',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.95)',
            maxHeight: 'calc(100vh - 80px)',
            overflowY: 'auto',
          }}
        >
          {/* User Profile Card if Logged In */}
          {currentUser ? (
            <div
              style={{
                background: '#14141b',
                padding: '1rem',
                borderRadius: '14px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img
                  src={
                    currentUser.avatar ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.email}`
                  }
                  alt={currentUser.name}
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #fff200',
                    boxShadow: '0 0 10px rgba(255, 242, 0, 0.3)',
                  }}
                />
                <div>
                  <div style={{ fontWeight: 800, color: '#ffffff', fontSize: '1rem' }}>
                    {currentUser.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>
                    {currentUser.email}
                  </div>
                </div>
              </div>

              <span className={currentUser.role === 'admin' ? 'badge badge-iedc' : currentUser.role === 'seller' ? 'badge badge-primary' : 'badge badge-secondary'}>
                {currentUser.role.toUpperCase()}
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                onClick={() => handleNavAction(onOpenLogin)}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Sign In
              </button>
              <button
                onClick={() => handleNavAction(onOpenCustomerRegister)}
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Register as Customer
              </button>
              <button
                onClick={() => handleNavAction(onOpenSellerRegister)}
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', borderColor: 'rgba(255, 242, 0, 0.4)', color: '#fff200' }}
              >
                <Store size={16} />
                <span>Launch Student Venture</span>
              </button>
            </div>
          )}

          {/* Quick Navigation Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <button
              onClick={() => handleNavAction(() => setCurrentView('customer'))}
              className="btn btn-ghost"
              style={{ justifyContent: 'flex-start', gap: '0.75rem', color: '#ffffff', padding: '0.75rem' }}
            >
              <ShoppingBag size={18} color="#fff200" />
              <span>Explore Marketplace Menu</span>
            </button>

            {currentUser?.role === 'admin' && (
              <button
                onClick={() => handleNavAction(() => (onOpenAdminApproval ? onOpenAdminApproval() : setCurrentView('admin')))}
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', gap: '0.75rem', color: '#fff200', borderColor: 'rgba(255, 242, 0, 0.4)', padding: '0.75rem' }}
              >
                <ShieldCheck size={18} color="#fff200" />
                <span>IEDC Approvals Console ({pendingCount} pending)</span>
              </button>
            )}

            {currentUser?.role === 'seller' && (
              <button
                onClick={() => handleNavAction(() => setCurrentView('seller'))}
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', gap: '0.75rem', color: '#fff200', borderColor: 'rgba(255, 242, 0, 0.4)', padding: '0.75rem' }}
              >
                <Store size={18} color="#fff200" />
                <span>Seller Dashboard ({currentUser.storeName})</span>
              </button>
            )}

            {/* Customer Orders */}
            <button
              onClick={() => handleNavAction(onOpenOrders)}
              className="btn btn-ghost"
              style={{ justifyContent: 'flex-start', gap: '0.75rem', color: '#ffffff', padding: '0.75rem' }}
            >
              <Clock size={18} color="#fff200" />
              <span>My Orders & Pickup Passes {activeCustomerOrders > 0 && `(${activeCustomerOrders})`}</span>
            </button>
          </div>

          {/* Database Info Pill */}
          <div style={{ paddingTop: '0.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <button
              onClick={() => handleNavAction(onOpenFirebaseSetup)}
              style={{
                width: '100%',
                padding: '0.65rem 1rem',
                borderRadius: '12px',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                background: 'rgba(16, 185, 129, 0.1)',
                color: '#34d399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#34d399' }} />
                <span>Cloud Firestore Live</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>View Collections →</span>
            </button>
          </div>

          {/* Sign Out on Mobile */}
          {currentUser && (
            <button
              onClick={() => {
                logout();
                handleNavAction(() => setCurrentView('landing'));
              }}
              className="btn btn-ghost"
              style={{ justifyContent: 'center', color: '#ff3355', gap: '0.5rem', marginTop: '0.25rem' }}
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
