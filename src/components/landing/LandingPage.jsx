import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  QrCode,
  Zap,
  ShoppingBag,
  CheckCircle2,
  Rocket,
  Award,
  Store,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles,
  Plus,
  Minus,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useMarket } from '../../context/MarketContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';
import { PromotionalBannerCarousel } from './PromotionalBannerCarousel';
import { BrandLogo } from '../common/BrandLogo';

export const LandingPage = ({
  onExploreMenu,
  onOpenSellerRegister,
  onOpenCustomerRegister: _onOpenCustomerRegister,
  onOpenLogin,
  onOpenAdminPosters,
  onSwitchToSeller,
}) => {
  const { products, cart, addToCart, removeFromCart } = useMarket();
  const { currentUser } = useAuth();

  // Full Menu toggle state
  const [showFullMenu, setShowFullMenu] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  // Shortlisted items (top 4 featured specials)
  const shortlistedItems = useMemo(() => {
    return products.slice(0, 4);
  }, [products]);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set(['All']);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  // Filtered products when "Show Full Menu" is expanded
  const fullFilteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sellerStore?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVeg = vegOnly ? item.isVeg : true;
      return matchesCategory && matchesSearch && matchesVeg;
    });
  }, [products, selectedCategory, searchQuery, vegOnly]);

  const displayedMenuItems = showFullMenu ? fullFilteredProducts : shortlistedItems;

  return (
    <div style={{ paddingBottom: '2.5rem' }}>
      {/* ──────────────────────────────────────────────────────────────────────────
          1. HERO TOP & CAMPUS BANNER CAROUSEL
          ────────────────────────────────────────────────────────────────────────── */}
      <section
        className="bg-grid-soft"
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: 'clamp(1.75rem, 4.5vw, 3.25rem) 0 clamp(2.25rem, 4.5vw, 3.5rem)',
        }}
      >
        {/* Soft radial spotlight behind top hero */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 75% 55% at 50% 0%, rgba(255, 242, 0, 0.1) 0%, rgba(9, 9, 11, 0.85) 65%, #09090b 100%)',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          {/* Hero Header Row */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1.25rem',
              marginBottom: 'clamp(1.5rem, 3.5vw, 2.25rem)',
            }}
          >
            <div>
              <div
                className="badge"
                style={{
                  background: 'rgba(255, 242, 0, 0.1)',
                  color: '#fff200',
                  border: '1px solid rgba(255, 242, 0, 0.35)',
                  padding: '0.35rem 0.8rem',
                  fontSize: '0.7rem',
                  marginBottom: '0.85rem',
                  gap: '0.45rem',
                }}
              >
                <span className="live-dot" />
                <span>IEDC CAMPUS MARKET</span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(1.7rem, 3.8vw, 2.75rem)',
                  fontWeight: 800,
                  lineHeight: 1.14,
                  color: '#ffffff',
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '-0.03em',
                }}
              >
                Campus Bites.{' '}
                <span className="gradient-highlight">
                  Zero Queues.
                </span>
              </h1>

              <p
                style={{
                  color: '#a1a1aa',
                  fontSize: 'clamp(0.9rem, 1.35vw, 1.02rem)',
                  marginTop: '0.55rem',
                  maxWidth: '480px',
                  lineHeight: 1.55,
                }}
              >
                Pre-order from student stalls and collect fast with your 4-digit PIN.
              </p>
            </div>

            {/* Primary CTA Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={onExploreMenu}
                className="btn btn-primary"
                style={{ gap: '0.45rem', padding: '0.7rem 1.25rem' }}
              >
                <ShoppingBag size={16} />
                <span>Browse Menu</span>
              </button>

              {currentUser?.role === 'seller' ? (
                <button
                  onClick={onSwitchToSeller}
                  className="btn btn-secondary"
                  style={{ gap: '0.45rem', borderColor: 'rgba(255, 242, 0, 0.45)', color: '#fff200' }}
                >
                  <Store size={16} />
                  <span>Seller Portal</span>
                </button>
              ) : (
                <button
                  onClick={onOpenSellerRegister}
                  className="btn btn-secondary"
                  style={{ borderColor: 'rgba(255, 242, 0, 0.4)', color: '#fff200' }}
                >
                  <Rocket size={16} />
                  <span>Open Stall</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Visual Feature Pills */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.65rem',
              marginBottom: 'clamp(1.35rem, 3vw, 2rem)',
            }}
          >
            {[
              { icon: Store, label: 'Student Stalls', color: '#fff200' },
              { icon: QrCode, label: 'Instant QR Pass', color: '#34d399' },
              { icon: Clock, label: 'Skip Line Pickup', color: '#22d3ee' },
            ].map((pill) => {
              const Icon = pill.icon;
              return (
                <div
                  key={pill.label}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.42rem 0.85rem',
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(24, 24, 34, 0.85)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: '#e4e4e7',
                  }}
                >
                  <Icon size={14} color={pill.color} />
                  <span>{pill.label}</span>
                </div>
              );
            })}
          </div>

          {/* Swipeable Hero Posters / Brochures Carousel */}
          <PromotionalBannerCarousel
            onOpenAdminPosters={onOpenAdminPosters}
          />
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. FEATURED MENU SECTION
          ────────────────────────────────────────────────────────────────────────── */}
      <section
        id="shortlisted-menu-section"
        style={{
          padding: 'clamp(2.75rem, 6vw, 4.5rem) 0',
          backgroundColor: '#0c0c11',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div className="container">
          {/* Section Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: 'clamp(1.75rem, 3.5vw, 2.5rem)',
              flexWrap: 'wrap',
              gap: '1.25rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                <span
                  className="badge"
                  style={{
                    backgroundColor: 'rgba(255, 242, 0, 0.15)',
                    color: '#fff200',
                    border: '1px solid rgba(255, 242, 0, 0.35)',
                    fontSize: '0.68rem',
                  }}
                >
                  <Sparkles size={12} />
                  <span>FEATURED PICKS</span>
                </span>
                <span style={{ fontSize: '0.78rem', color: '#a1a1aa' }}>
                  {showFullMenu ? `${fullFilteredProducts.length} items` : 'Top 4'}
                </span>
              </div>
              <h2
                style={{
                  fontSize: 'clamp(1.4rem, 2.8vw, 2.15rem)',
                  fontWeight: 800,
                  color: '#ffffff',
                  fontFamily: 'var(--font-heading)',
                }}
              >
                {showFullMenu ? 'Full Menu' : 'Popular Picks'}
              </h2>
              <p style={{ color: '#a1a1aa', fontSize: 'clamp(0.86rem, 1.25vw, 0.96rem)', marginTop: '0.3rem' }}>
                {showFullMenu
                  ? 'All snacks, meals & drinks from campus stalls.'
                  : 'Top student stall specials ready for pickup.'}
              </p>
            </div>

            {/* Toggle Buttons */}
            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowFullMenu(!showFullMenu)}
                className="btn btn-primary btn-sm"
                style={{
                  gap: '0.4rem',
                  padding: '0.6rem 1.1rem',
                  borderRadius: '10px',
                  boxShadow: '0 0 18px rgba(255, 242, 0, 0.28)',
                }}
              >
                {showFullMenu ? (
                  <>
                    <span>Show Less</span>
                    <ChevronUp size={16} />
                  </>
                ) : (
                  <>
                    <span>Full Menu</span>
                    <ChevronDown size={16} />
                  </>
                )}
              </button>

              <button
                onClick={onExploreMenu}
                className="btn btn-secondary btn-sm"
                style={{
                  padding: '0.6rem 1.05rem',
                  borderRadius: '10px',
                  borderColor: 'rgba(255, 255, 255, 0.16)',
                  gap: '0.4rem',
                }}
              >
                <span>Order All</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Expanded Full Menu Filters */}
          {showFullMenu && (
            <div
              style={{
                backgroundColor: '#13131b',
                borderRadius: '18px',
                padding: '1.25rem',
                marginBottom: '2rem',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                animation: 'slideUp 0.25s ease-out',
              }}
            >
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 'min(100%, 220px)' }}>
                  <Search
                    size={17}
                    color="#fff200"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    placeholder="Search dishes or stalls..."
                    className="form-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: '2.5rem' }}
                  />
                </div>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    userSelect: 'none',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: vegOnly ? '#10b981' : '#a1a1aa',
                    padding: '0.6rem 0.95rem',
                    backgroundColor: vegOnly ? 'rgba(16, 185, 129, 0.15)' : '#181822',
                    borderRadius: '10px',
                    border: vegOnly ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.12)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={vegOnly}
                    onChange={(e) => setVegOnly(e.target.checked)}
                    style={{ accentColor: '#10b981' }}
                  />
                  <span>Veg Only</span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '0.38rem 0.9rem',
                      borderRadius: '9999px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'var(--transition)',
                      border: selectedCategory === cat ? '1px solid #fff200' : '1px solid rgba(255, 255, 255, 0.12)',
                      backgroundColor: selectedCategory === cat ? '#fff200' : '#181824',
                      color: selectedCategory === cat ? '#000000' : '#d4d4d8',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Product Grid or Polished Empty State */}
          {displayedMenuItems.length === 0 ? (
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(255, 242, 0, 0.05) 0%, #121219 100%)',
                border: '1px dashed rgba(255, 242, 0, 0.28)',
                borderRadius: '22px',
                padding: 'clamp(2.25rem, 5vw, 3.5rem) 1.5rem',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  backgroundColor: 'rgba(255, 242, 0, 0.12)',
                  border: '1px solid rgba(255, 242, 0, 0.3)',
                  color: '#fff200',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem',
                }}
              >
                <Store size={26} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.35rem' }}>
                {showFullMenu ? 'No matching items' : 'Stalls are setting up'}
              </h3>
              <p style={{ color: '#a1a1aa', fontSize: '0.88rem', maxWidth: '360px', margin: '0 auto 1.35rem' }}>
                {showFullMenu
                  ? 'Try another keyword or clear your filters.'
                  : 'Fresh campus bites appear here as soon as sellers list items.'}
              </p>
              {!showFullMenu && (
                <button
                  onClick={currentUser?.role === 'seller' ? onSwitchToSeller : onOpenSellerRegister}
                  className="btn btn-secondary btn-sm"
                  style={{ borderColor: 'rgba(255, 242, 0, 0.35)', color: '#fff200' }}
                >
                  <Rocket size={15} />
                  <span>{currentUser?.role === 'seller' ? 'Add First Item' : 'Launch a Stall'}</span>
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 255px), 1fr))',
                gap: 'clamp(1.15rem, 2.5vw, 1.75rem)',
              }}
            >
              {displayedMenuItems.map((item) => {
                const qtyInCart = cart[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    style={{
                      background: 'linear-gradient(180deg, #16161f 0%, #101016 100%)',
                      borderRadius: '20px',
                      overflow: 'hidden',
                      boxShadow: 'var(--shadow-md)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'var(--transition)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#fff200';
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 14px 36px rgba(0,0,0,0.8), 0 0 22px rgba(255, 242, 0, 0.18)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                    }}
                  >
                    {/* Image */}
                    <div style={{ position: 'relative', height: '195px' }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
                        <span className={item.isVeg ? 'badge badge-veg' : 'badge badge-non-veg'}>
                          {item.isVeg ? '● VEG' : '▲ NON-VEG'}
                        </span>
                      </div>
                      <div style={{ position: 'absolute', bottom: '12px', right: '12px' }}>
                        <span
                          className="badge"
                          style={{
                            background: 'rgba(9, 9, 11, 0.9)',
                            color: '#fff200',
                            border: '1px solid rgba(255, 242, 0, 0.4)',
                            backdropFilter: 'blur(6px)',
                          }}
                        >
                          ★ {item.rating || 'New'}
                        </span>
                      </div>
                      <div style={{ position: 'absolute', bottom: '12px', left: '12px' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            backgroundColor: 'rgba(9, 9, 11, 0.88)',
                            color: '#e4e4e7',
                            padding: '3px 9px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                          }}
                        >
                          {item.sellerStore || 'Campus Stall'}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div style={{ padding: '1.35rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <h4 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#ffffff' }}>
                        {item.name}
                      </h4>
                      <p style={{ fontSize: '0.84rem', color: '#a1a1aa', marginBottom: '1rem', flex: 1, lineHeight: 1.5 }}>
                        {item.description}
                      </p>

                      {/* Price & Cart Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '0.85rem', borderTop: '1px solid rgba(255, 255, 255, 0.07)' }}>
                        <div>
                          <span style={{ fontSize: '0.68rem', color: '#71717a', textTransform: 'uppercase', display: 'block', letterSpacing: '0.05em' }}>
                            Price
                          </span>
                          <span
                            style={{
                              fontSize: '1.3rem',
                              fontWeight: 800,
                              color: '#fff200',
                              fontFamily: 'var(--font-heading)',
                            }}
                          >
                            {formatCurrency(item.price)}
                          </span>
                        </div>

                        {qtyInCart > 0 ? (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                              backgroundColor: '#181824',
                              borderRadius: '10px',
                              padding: '4px',
                              border: '1px solid #fff200',
                            }}
                          >
                            <button
                              onClick={() => removeFromCart(item.id)}
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '6px',
                                border: 'none',
                                backgroundColor: '#272733',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Minus size={14} />
                            </button>
                            <span style={{ fontWeight: 800, padding: '0 6px', color: '#fff200', fontSize: '0.9rem' }}>
                              {qtyInCart}
                            </span>
                            <button
                              onClick={() => addToCart(item.id)}
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '6px',
                                border: 'none',
                                backgroundColor: '#fff200',
                                color: '#000',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item.id)}
                            className="btn btn-primary btn-sm"
                            style={{ gap: '0.35rem', padding: '0.5rem 0.95rem' }}
                          >
                            <Plus size={15} />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. HERO PITCH & INTERACTIVE DIGITAL ORDER PASS
          ────────────────────────────────────────────────────────────────────────── */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: 'clamp(3rem, 6.5vw, 5.25rem) 0',
          background: 'linear-gradient(180deg, rgba(9, 9, 11, 0) 0%, rgba(255, 242, 0, 0.035) 50%, rgba(9, 9, 11, 0) 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
            gap: 'clamp(2.25rem, 5vw, 4.25rem)',
            alignItems: 'center',
          }}
        >
          {/* Left Column: Pitch */}
          <div>
            <div
              className="badge badge-iedc"
              style={{
                padding: '0.35rem 0.85rem',
                fontSize: '0.7rem',
                marginBottom: '1.15rem',
                gap: '0.4rem',
              }}
            >
              <Zap size={13} color="#fff200" />
              <span>IEDC VENTURE HUB</span>
            </div>

            <h2
              style={{
                fontSize: 'clamp(1.65rem, 4vw, 3rem)',
                lineHeight: 1.15,
                fontWeight: 800,
                color: '#ffffff',
                marginBottom: '1rem',
                fontFamily: 'var(--font-heading)',
                letterSpacing: '-0.025em',
              }}
            >
              Student Stalls.{' '}
              <span className="gradient-highlight">
                Fast Pickup.
              </span>{' '}
              Instant QR &amp; PIN.
            </h2>

            <p
              style={{
                fontSize: 'clamp(0.92rem, 1.4vw, 1.05rem)',
                color: '#a1a1aa',
                lineHeight: 1.6,
                marginBottom: '1.75rem',
                maxWidth: '470px',
              }}
            >
              Powered by <strong>IEDC</strong>. Order from campus stalls in seconds and pick up with your <strong>QR pass &amp; 4-digit PIN</strong>.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
              <button onClick={onExploreMenu} className="btn btn-primary btn-lg" style={{ gap: '0.5rem' }}>
                <ShoppingBag size={18} />
                <span>Explore Stalls</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={onOpenSellerRegister}
                className="btn btn-secondary btn-lg"
                style={{ borderColor: 'rgba(255, 242, 0, 0.4)', color: '#fff200' }}
              >
                <Rocket size={18} />
                <span>Launch Venture</span>
              </button>
            </div>

            {/* Micro proof badges */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1.15rem',
                marginTop: '2rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', color: '#d4d4d8' }}>
                <CheckCircle2 size={16} color="#10b981" />
                <span>Verified Stalls</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', color: '#d4d4d8' }}>
                <QrCode size={16} color="#fff200" />
                <span>PIN Pickup</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', color: '#d4d4d8' }}>
                <Award size={16} color="#06b6d4" />
                <span>Student-Run</span>
              </div>
            </div>
          </div>

          {/* Right Column: Ticket-Style Interactive Order Pass */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            {/* Soft neon aura behind ticket */}
            <div
              style={{
                position: 'absolute',
                width: '280px',
                height: '280px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255, 242, 0, 0.18) 0%, rgba(16, 185, 129, 0.08) 50%, transparent 75%)',
                filter: 'blur(35px)',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
              }}
            />

            <div
              style={{
                position: 'relative',
                background: 'linear-gradient(165deg, #161620 0%, #0f0f15 100%)',
                borderRadius: '24px',
                padding: 'clamp(1.25rem, 3.5vw, 1.65rem)',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 242, 0, 0.28)',
                maxWidth: '400px',
                width: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="badge badge-success" style={{ fontSize: '0.68rem' }}>
                  <span className="live-dot" style={{ width: '6px', height: '6px' }} />
                  LIVE ORDER PASS
                </span>
                <span style={{ fontSize: '0.8rem', color: '#fff200', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>#MM-84</span>
              </div>

              <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', height: '175px', marginBottom: '1.25rem' }}>
                <img
                  src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
                  alt="Truffle Smash Burger"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.92), transparent)',
                    padding: '0.9rem',
                    color: '#ffffff',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Truffle Smash Burger</div>
                  <div style={{ fontSize: '0.78rem', color: '#fff200', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '2px' }}>
                    <span>The Burger Guild</span> • <span style={{ color: '#a1a1aa' }}>Stall #04</span>
                  </div>
                </div>
              </div>

              {/* Perforated Ticket Divider */}
              <div style={{ position: 'relative', margin: '1rem 0', display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '100%', borderTop: '2px dashed rgba(255, 255, 255, 0.14)' }} />
              </div>

              {/* Dynamic QR Pass Simulation */}
              <div
                style={{
                  background: '#09090d',
                  border: '1.5px solid rgba(255, 242, 0, 0.35)',
                  borderRadius: '16px',
                  padding: '1.15rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                    Pickup PIN
                  </div>
                  <div className="pin-pill" style={{ fontSize: '1.35rem', padding: '0.35rem 1rem', color: '#fff200', borderColor: '#fff200' }}>
                    7492
                  </div>
                </div>

                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '14px',
                    backgroundColor: 'rgba(255, 242, 0, 0.1)',
                    border: '1px solid rgba(255, 242, 0, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff200',
                    flexShrink: 0,
                  }}
                >
                  <QrCode size={30} />
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.9rem' }}>
                <ShieldCheck size={14} />
                <span>Ready for instant stall verification</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. HOW IT WORKS SECTION
          ────────────────────────────────────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(3rem, 6.5vw, 5rem) 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '540px', margin: '0 auto clamp(2rem, 4.5vw, 3.25rem)' }}>
            <span className="badge badge-iedc" style={{ marginBottom: '0.75rem' }}>HOW IT WORKS</span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3.2vw, 2.25rem)', fontWeight: 800, color: '#ffffff' }}>
              How MondayMarket Works
            </h2>
            <p style={{ color: '#a1a1aa', marginTop: '0.5rem', fontSize: 'clamp(0.88rem, 1.3vw, 1rem)' }}>
              Quick pickup for students. Easy order control for stalls.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 'clamp(1.25rem, 3vw, 2rem)',
            }}
          >
            {/* Customer Column */}
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(255, 242, 0, 0.05) 0%, #121218 28%)',
                borderRadius: '22px',
                padding: 'clamp(1.5rem, 4vw, 2.35rem)',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid rgba(255, 242, 0, 0.2)',
                borderTop: '3px solid #fff200',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.65rem' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: 'rgba(255, 242, 0, 0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff200',
                    border: '1px solid rgba(255, 242, 0, 0.35)',
                    flexShrink: 0,
                  }}
                >
                  <ShoppingBag size={21} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff' }}>For Students</h3>
                  <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '2px' }}>Order fast, skip the line</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                {[
                  { num: '1', title: 'Browse Stalls', desc: 'Check live menus, prices, and stock.' },
                  { num: '2', title: 'Get QR & PIN', desc: 'Instant pass generated at checkout.' },
                  { num: '3', title: 'Quick Pickup', desc: 'Show your QR or PIN at the stall.' },
                ].map((step, i) => (
                  <div key={step.num} style={{ display: 'flex', gap: '0.9rem', position: 'relative' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span
                        style={{
                          background: '#fff200',
                          color: '#000000',
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          flexShrink: 0,
                          boxShadow: '0 0 12px rgba(255, 242, 0, 0.35)',
                        }}
                      >
                        {step.num}
                      </span>
                      {i < 2 && (
                        <div style={{ width: '2px', flex: 1, minHeight: '16px', backgroundColor: 'rgba(255, 242, 0, 0.2)', marginTop: '4px' }} />
                      )}
                    </div>
                    <div style={{ paddingBottom: i < 2 ? '0.25rem' : 0 }}>
                      <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#ffffff' }}>{step.title}</h4>
                      <p style={{ fontSize: '0.84rem', color: '#a1a1aa', marginTop: '0.2rem', lineHeight: 1.45 }}>{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Seller Column */}
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(52, 211, 153, 0.06) 0%, #121218 28%)',
                borderRadius: '22px',
                padding: 'clamp(1.5rem, 4vw, 2.35rem)',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid rgba(52, 211, 153, 0.22)',
                borderTop: '3px solid #34d399',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.65rem' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: 'rgba(52, 211, 153, 0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#34d399',
                    border: '1px solid rgba(52, 211, 153, 0.38)',
                    flexShrink: 0,
                  }}
                >
                  <Store size={21} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff' }}>For Stall Founders</h3>
                  <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '2px' }}>Sell on @mondaymart.in</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                {[
                  { num: '1', title: 'Apply & Verify', desc: 'Submit stall details and verify via OTP.' },
                  { num: '2', title: 'IEDC Approval', desc: 'Get your official seller credentials.' },
                  { num: '3', title: 'Fulfill Orders', desc: 'Verify customer PINs and track sales live.' },
                ].map((step, i) => (
                  <div key={step.num} style={{ display: 'flex', gap: '0.9rem', position: 'relative' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span
                        style={{
                          background: '#34d399',
                          color: '#000000',
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          flexShrink: 0,
                          boxShadow: '0 0 12px rgba(52, 211, 153, 0.3)',
                        }}
                      >
                        {step.num}
                      </span>
                      {i < 2 && (
                        <div style={{ width: '2px', flex: 1, minHeight: '16px', backgroundColor: 'rgba(52, 211, 153, 0.22)', marginTop: '4px' }} />
                      )}
                    </div>
                    <div style={{ paddingBottom: i < 2 ? '0.25rem' : 0 }}>
                      <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#ffffff' }}>{step.title}</h4>
                      <p style={{ fontSize: '0.84rem', color: '#a1a1aa', marginTop: '0.2rem', lineHeight: 1.45 }}>{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. SELLER CALLOUT BANNER
          ────────────────────────────────────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(1.5rem, 4vw, 2.75rem) 0 clamp(2.5rem, 5vw, 4rem)' }}>
        <div className="container">
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              background: 'linear-gradient(135deg, #16161f 0%, #09090d 100%)',
              borderRadius: '24px',
              padding: 'clamp(1.75rem, 5vw, 3.25rem) clamp(1.35rem, 4.5vw, 3rem)',
              color: '#ffffff',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'clamp(1.5rem, 3.5vw, 2.5rem)',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.9), 0 0 35px rgba(255, 242, 0, 0.1)',
              border: '1px solid rgba(255, 242, 0, 0.35)',
            }}
          >
            {/* Subtle corner glow */}
            <div
              style={{
                position: 'absolute',
                top: '-60px',
                right: '-60px',
                width: '220px',
                height: '220px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255, 242, 0, 0.18) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ maxWidth: '540px', position: 'relative', zIndex: 1 }}>
              <span className="badge badge-iedc" style={{ marginBottom: '0.85rem' }}>
                FOR STUDENT FOUNDERS
              </span>
              <h2 style={{ fontSize: 'clamp(1.4rem, 3vw, 2.1rem)', fontWeight: 800, color: '#ffffff', marginBottom: '0.6rem' }}>
                Launch Your Campus Stall
              </h2>
              <p style={{ color: '#a1a1aa', fontSize: 'clamp(0.88rem, 1.3vw, 1rem)', lineHeight: 1.6 }}>
                Apply in minutes, get IEDC approval, and manage live orders with PIN verification.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
              {currentUser?.role === 'seller' ? (
                <button
                  onClick={onSwitchToSeller}
                  className="btn btn-primary btn-lg"
                  style={{ gap: '0.5rem', boxShadow: '0 0 25px rgba(255, 242, 0, 0.4)', fontWeight: 800 }}
                >
                  <Store size={20} />
                  <span>Go to {currentUser.storeName || 'My Stall'}</span>
                </button>
              ) : (
                <>
                  <button onClick={onOpenSellerRegister} className="btn btn-primary btn-lg">
                    <Rocket size={18} />
                    <span>Register Venture</span>
                  </button>
                  <button onClick={onOpenLogin} className="btn btn-secondary btn-lg" style={{ background: '#181822', color: '#fff', borderColor: 'rgba(255, 255, 255, 0.2)' }}>
                    <span>Seller Login</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer style={{ paddingTop: '1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.85rem',
            color: '#71717a',
            fontSize: '0.8rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <BrandLogo size={24} />
            <span style={{ color: '#d4d4d8', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              Monday<span style={{ color: '#fff200' }}>Market</span>
            </span>
            <span>× IEDC</span>
          </div>
          <span>Campus Stalls &amp; PIN Pickup Platform</span>
        </div>
      </footer>
    </div>
  );
};
