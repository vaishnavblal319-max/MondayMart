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
  Flame,
  Plus,
  Minus,
} from 'lucide-react';
import { useMarket } from '../../context/MarketContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';
import { PromotionalBannerCarousel } from './PromotionalBannerCarousel';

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

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* ──────────────────────────────────────────────────────────────────────────
          1. FIRST SECTION: HEADER & SWIPEABLE POSTERS
          ────────────────────────────────────────────────────────────────────────── */}
      <section
        style={{
          padding: 'clamp(1.25rem, 3vw, 2.25rem) 0 0.75rem',
          background: 'linear-gradient(180deg, rgba(255, 242, 0, 0.05) 0%, rgba(9, 9, 11, 0) 100%)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '0.85rem',
              marginBottom: '1.25rem',
            }}
          >
            <div>
              <div
                className="badge badge-iedc"
                style={{
                  padding: '0.32rem 0.75rem',
                  fontSize: '0.7rem',
                  marginBottom: '0.5rem',
                  gap: '0.4rem',
                }}
              >
                <Flame size={13} color="#fff200" />
                <span>IEDC CAMPUS MARKET</span>
              </div>
              <h1
                style={{
                  fontSize: 'clamp(1.45rem, 3.4vw, 2.45rem)',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: '#ffffff',
                  fontFamily: 'var(--font-heading)',
                }}
              >
                Campus Bites.{' '}
                <span className="text-neon" style={{ color: '#fff200' }}>
                  Zero Queues.
                </span>
              </h1>
              <p style={{ color: '#a1a1aa', fontSize: 'clamp(0.86rem, 1.3vw, 0.98rem)', marginTop: '0.3rem', maxWidth: '500px' }}>
                Order from student stalls and pick up fast with a 4-digit PIN.
              </p>
            </div>

            {/* Quick action buttons */}
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button onClick={onExploreMenu} className="btn btn-secondary btn-sm" style={{ gap: '0.4rem' }}>
                <ShoppingBag size={15} />
                <span>View Menu</span>
              </button>
              {currentUser?.role === 'seller' ? (
                <button
                  onClick={onSwitchToSeller}
                  className="btn btn-primary btn-sm"
                  style={{ gap: '0.4rem', boxShadow: '0 0 16px rgba(255, 242, 0, 0.45)', fontWeight: 800 }}
                >
                  <Store size={15} />
                  <span>Seller Portal</span>
                </button>
              ) : (
                <button
                  onClick={onOpenSellerRegister}
                  className="btn btn-secondary btn-sm"
                  style={{ borderColor: 'rgba(255, 242, 0, 0.4)', color: '#fff200' }}
                >
                  <Rocket size={15} />
                  <span>Open Stall</span>
                </button>
              )}
            </div>
          </div>

          {/* Swipeable Hero Posters / Brochures Carousel */}
          <PromotionalBannerCarousel
            onOpenAdminPosters={onOpenAdminPosters}
          />
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. SECOND SECTION: SHORTLISTED MENU & OPTION TO SHOW FULL MENU
          ────────────────────────────────────────────────────────────────────────── */}
      <section
        id="shortlisted-menu-section"
        style={{
          padding: 'clamp(1.75rem, 4vw, 2.5rem) 0 clamp(2.5rem, 5vw, 3.75rem)',
          backgroundColor: '#0c0c10',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div className="container">
          {/* Section Header with "Full Menu" Toggle */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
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
                  fontSize: 'clamp(1.35rem, 2.6vw, 2rem)',
                  fontWeight: 800,
                  color: '#ffffff',
                  fontFamily: 'var(--font-heading)',
                }}
              >
                {showFullMenu ? 'Full Menu' : 'Popular Picks'}
              </h2>
              <p style={{ color: '#a1a1aa', fontSize: 'clamp(0.84rem, 1.2vw, 0.92rem)', marginTop: '0.2rem' }}>
                {showFullMenu
                  ? 'All snacks, meals & drinks from campus stalls.'
                  : 'Top student stall specials ready for pickup.'}
              </p>
            </div>

            {/* Toggle Button for Full Menu */}
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowFullMenu(!showFullMenu)}
                className="btn btn-primary btn-sm"
                style={{
                  gap: '0.4rem',
                  padding: '0.55rem 1rem',
                  borderRadius: '10px',
                  boxShadow: '0 0 18px rgba(255, 242, 0, 0.3)',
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
                  padding: '0.55rem 0.95rem',
                  borderRadius: '10px',
                  borderColor: 'rgba(255, 255, 255, 0.15)',
                  gap: '0.4rem',
                }}
              >
                <span>Order All</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Expanded Full Menu Filters (Shown only when showFullMenu is TRUE) */}
          {showFullMenu && (
            <div
              style={{
                backgroundColor: '#121217',
                borderRadius: '16px',
                padding: '1rem',
                marginBottom: '1.5rem',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
                animation: 'slideUp 0.25s ease-out',
              }}
            >
              {/* Search + Veg Toggle */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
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
                    padding: '0.55rem 0.9rem',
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

              {/* Category Pills */}
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '0.35rem 0.85rem',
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

          {/* Cards Grid: Shortlisted or Full */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))',
              gap: '1.25rem',
            }}
          >
            {/* When showFullMenu is FALSE: Render the 4 Shortlisted Items */}
            {!showFullMenu ? (
              shortlistedItems.length === 0 ? (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#a1a1aa' }}>
                  No items listed yet. Student vendors are setting up!
                </div>
              ) : (
                shortlistedItems.map((item) => {
                  const qtyInCart = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: '#121217',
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
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 12px 35px rgba(0,0,0,0.8), 0 0 20px rgba(255, 242, 0, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                      }}
                    >
                      {/* Image */}
                      <div style={{ position: 'relative', height: '185px' }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
                          <span className={item.isVeg ? 'badge badge-veg' : 'badge badge-non-veg'}>
                            {item.isVeg ? '● VEG' : '▲ NON-VEG'}
                          </span>
                        </div>
                        <div style={{ position: 'absolute', bottom: '10px', right: '10px' }}>
                          <span
                            className="badge"
                            style={{
                              background: '#000000',
                              color: '#fff200',
                              border: '1px solid rgba(255, 242, 0, 0.4)',
                              backdropFilter: 'blur(6px)',
                            }}
                          >
                            ★ {item.rating}
                          </span>
                        </div>
                        <div style={{ position: 'absolute', bottom: '10px', left: '10px' }}>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              backgroundColor: 'rgba(9, 9, 11, 0.85)',
                              color: '#d4d4d8',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                            }}
                          >
                            {item.sellerStore || 'Campus Stall'}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem', color: '#ffffff' }}>
                          {item.name}
                        </h4>
                        <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginBottom: '1.25rem', flex: 1, lineHeight: 1.5 }}>
                          {item.description}
                        </p>

                        {/* Price & Cart Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                          <div>
                            <span style={{ fontSize: '0.72rem', color: '#71717a', textTransform: 'uppercase', display: 'block' }}>
                              Price
                            </span>
                            <span
                              style={{
                                fontSize: '1.35rem',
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
                                padding: '3px',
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
                              style={{ gap: '0.35rem' }}
                            >
                              <Plus size={15} />
                              <span>Add to Order</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              /* When showFullMenu is TRUE: Render all filtered items */
              fullFilteredProducts.length === 0 ? (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3.5rem', color: '#a1a1aa' }}>
                  No campus specials found matching your filters.
                </div>
              ) : (
                fullFilteredProducts.map((item) => {
                  const qtyInCart = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: '#121217',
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
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 12px 35px rgba(0,0,0,0.8), 0 0 20px rgba(255, 242, 0, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                      }}
                    >
                      {/* Image */}
                      <div style={{ position: 'relative', height: '185px' }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
                          <span className={item.isVeg ? 'badge badge-veg' : 'badge badge-non-veg'}>
                            {item.isVeg ? '● VEG' : '▲ NON-VEG'}
                          </span>
                        </div>
                        <div style={{ position: 'absolute', bottom: '10px', right: '10px' }}>
                          <span
                            className="badge"
                            style={{
                              background: '#000000',
                              color: '#fff200',
                              border: '1px solid rgba(255, 242, 0, 0.4)',
                              backdropFilter: 'blur(6px)',
                            }}
                          >
                            ★ {item.rating}
                          </span>
                        </div>
                        <div style={{ position: 'absolute', bottom: '10px', left: '10px' }}>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              backgroundColor: 'rgba(9, 9, 11, 0.85)',
                              color: '#d4d4d8',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                            }}
                          >
                            {item.sellerStore || 'Campus Stall'}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem', color: '#ffffff' }}>
                          {item.name}
                        </h4>
                        <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginBottom: '1.25rem', flex: 1, lineHeight: 1.5 }}>
                          {item.description}
                        </p>

                        {/* Price & Cart Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                          <div>
                            <span style={{ fontSize: '0.72rem', color: '#71717a', textTransform: 'uppercase', display: 'block' }}>
                              Price
                            </span>
                            <span
                              style={{
                                fontSize: '1.35rem',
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
                                padding: '3px',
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
                              style={{ gap: '0.35rem' }}
                            >
                              <Plus size={15} />
                              <span>Add to Order</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            )}
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. THIRD SECTION: HERO PITCH & QR PICKUP PREVIEW
          ────────────────────────────────────────────────────────────────────────── */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: 'clamp(2.25rem, 5vw, 4rem) 0',
          background: 'linear-gradient(180deg, rgba(9, 9, 11, 0) 0%, rgba(255, 242, 0, 0.04) 50%, rgba(9, 9, 11, 0) 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 'clamp(1.75rem, 4vw, 3.25rem)', alignItems: 'center' }}>
          {/* Left Column: Pitch */}
          <div>
            <div
              className="badge badge-iedc"
              style={{
                padding: '0.35rem 0.8rem',
                fontSize: '0.7rem',
                marginBottom: '1rem',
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
                marginBottom: '0.9rem',
                fontFamily: 'var(--font-heading)',
              }}
            >
              Student Stalls.{' '}
              <span className="text-neon" style={{ color: '#fff200' }}>
                Fast Pickup.
              </span>{' '}
              Instant QR &amp; PIN.
            </h2>

            <p
              style={{
                fontSize: 'clamp(0.9rem, 1.4vw, 1.05rem)',
                color: '#a1a1aa',
                lineHeight: 1.55,
                marginBottom: '1.5rem',
                maxWidth: '480px',
              }}
            >
              Powered by <strong>IEDC</strong>. Order from campus stalls in seconds and pick up with your <strong>QR pass &amp; 4-digit PIN</strong>.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#d4d4d8' }}>
                <CheckCircle2 size={16} color="#10b981" />
                <span>Verified Stalls</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#d4d4d8' }}>
                <QrCode size={16} color="#fff200" />
                <span>PIN Pickup</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#d4d4d8' }}>
                <Award size={16} color="#06b6d4" />
                <span>Student-Run</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Visual Showcase with PIN & QR */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                background: '#121217',
                borderRadius: '20px',
                padding: 'clamp(1rem, 3vw, 1.4rem)',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 25px rgba(255, 242, 0, 0.15)',
                border: '1px solid rgba(255, 242, 0, 0.3)',
                maxWidth: '390px',
                width: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="badge badge-success" style={{ fontSize: '0.68rem' }}>● LIVE ORDER PASS</span>
                <span style={{ fontSize: '0.78rem', color: '#fff200', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>#MM-IEDC84</span>
              </div>

              <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', height: '165px', marginBottom: '1rem' }}>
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
                    padding: '0.75rem',
                    color: '#ffffff',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Truffle Smash Burger</div>
                  <div style={{ fontSize: '0.76rem', color: '#fff200', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>The Burger Guild</span> • <span style={{ color: '#a1a1aa' }}>Stall #04</span>
                  </div>
                </div>
              </div>

              {/* Dynamic QR Pass Simulation */}
              <div
                style={{
                  background: '#09090b',
                  border: '2px dashed rgba(255, 242, 0, 0.4)',
                  borderRadius: '14px',
                  padding: '1rem',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Pickup PIN
                </div>
                <div style={{ margin: '0.55rem 0' }}>
                  <div className="pin-pill" style={{ fontSize: '1.3rem', padding: '0.35rem 1.05rem', color: '#fff200', borderColor: '#fff200' }}>
                    7492
                  </div>
                </div>
                <div style={{ fontSize: '0.74rem', color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
                  <CheckCircle2 size={13} />
                  <span>Instant QR &amp; PIN on checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. HOW IT WORKS SECTION
          ────────────────────────────────────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(2.5rem, 5vw, 4.25rem) 0 clamp(2rem, 4vw, 3rem)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '540px', margin: '0 auto clamp(1.75rem, 4vw, 2.75rem)' }}>
            <span className="badge badge-iedc" style={{ marginBottom: '0.6rem' }}>HOW IT WORKS</span>
            <h2 style={{ fontSize: 'clamp(1.45rem, 3.2vw, 2.15rem)', fontWeight: 800, color: '#ffffff' }}>
              How MondayMarket Works
            </h2>
            <p style={{ color: '#a1a1aa', marginTop: '0.4rem', fontSize: 'clamp(0.86rem, 1.3vw, 0.98rem)' }}>
              Quick pickup for students. Easy order control for stalls.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: '1.25rem' }}>
            {/* Customer Column */}
            <div
              style={{
                background: '#121217',
                borderRadius: '18px',
                padding: 'clamp(1.25rem, 3.5vw, 2rem)',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'var(--transition)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 242, 0, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff200',
                    border: '1px solid rgba(255, 242, 0, 0.3)',
                    flexShrink: 0,
                  }}
                >
                  <ShoppingBag size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>For Students</h3>
                  <p style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Order fast, skip the line</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.05rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ background: '#fff200', color: '#000000', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.76rem', fontWeight: 800, flexShrink: 0 }}>
                    1
                  </span>
                  <div>
                    <h4 style={{ fontSize: '0.94rem', fontWeight: 600, color: '#ffffff' }}>Browse Stalls</h4>
                    <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '0.15rem' }}>Check live menus, prices, and stock.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ background: '#fff200', color: '#000000', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.76rem', fontWeight: 800, flexShrink: 0 }}>
                    2
                  </span>
                  <div>
                    <h4 style={{ fontSize: '0.94rem', fontWeight: 600, color: '#ffffff' }}>Get QR &amp; PIN</h4>
                    <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '0.15rem' }}>Instant pass generated at checkout.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ background: '#fff200', color: '#000000', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.76rem', fontWeight: 800, flexShrink: 0 }}>
                    3
                  </span>
                  <div>
                    <h4 style={{ fontSize: '0.94rem', fontWeight: 600, color: '#ffffff' }}>Quick Pickup</h4>
                    <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '0.15rem' }}>Show your QR or PIN at the stall.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Seller Column */}
            <div
              style={{
                background: '#121217',
                borderRadius: '18px',
                padding: 'clamp(1.25rem, 3.5vw, 2rem)',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid rgba(255, 242, 0, 0.25)',
                transition: 'var(--transition)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 242, 0, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff200',
                    border: '1px solid #fff200',
                    flexShrink: 0,
                  }}
                >
                  <Store size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>For Stall Founders</h3>
                  <p style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Sell on @mondaymart.in</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.05rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ background: '#ffffff', color: '#000000', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.76rem', fontWeight: 800, flexShrink: 0 }}>
                    1
                  </span>
                  <div>
                    <h4 style={{ fontSize: '0.94rem', fontWeight: 600, color: '#ffffff' }}>Apply &amp; Verify</h4>
                    <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '0.15rem' }}>Submit stall details and verify via OTP.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ background: '#ffffff', color: '#000000', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.76rem', fontWeight: 800, flexShrink: 0 }}>
                    2
                  </span>
                  <div>
                    <h4 style={{ fontSize: '0.94rem', fontWeight: 600, color: '#ffffff' }}>IEDC Approval</h4>
                    <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '0.15rem' }}>Get your official seller credentials.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ background: '#ffffff', color: '#000000', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.76rem', fontWeight: 800, flexShrink: 0 }}>
                    3
                  </span>
                  <div>
                    <h4 style={{ fontSize: '0.94rem', fontWeight: 600, color: '#ffffff' }}>Fulfill Orders</h4>
                    <p style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '0.15rem' }}>Verify customer PINs and track sales live.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. SELLER CALLOUT BANNER
          ────────────────────────────────────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(1.75rem, 4vw, 3rem) 0 1rem' }}>
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, #111116 0%, #000000 100%)',
              borderRadius: '20px',
              padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1.25rem, 4vw, 2.5rem)',
              color: '#ffffff',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.9), 0 0 35px rgba(255, 242, 0, 0.12)',
              border: '1px solid rgba(255, 242, 0, 0.4)',
            }}
          >
            <div style={{ maxWidth: '560px' }}>
              <span className="badge badge-iedc" style={{ marginBottom: '0.75rem' }}>
                FOR STUDENT FOUNDERS
              </span>
              <h2 style={{ fontSize: 'clamp(1.35rem, 3vw, 2rem)', fontWeight: 800, color: '#ffffff', marginBottom: '0.6rem' }}>
                Launch Your Campus Stall
              </h2>
              <p style={{ color: '#a1a1aa', fontSize: 'clamp(0.88rem, 1.3vw, 1rem)', lineHeight: 1.55 }}>
                Apply in minutes, get IEDC approval, and manage live orders with PIN verification.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {currentUser?.role === 'seller' ? (
                <button
                  onClick={onSwitchToSeller}
                  className="btn btn-primary btn-lg"
                  style={{ gap: '0.5rem', boxShadow: '0 0 25px rgba(255, 242, 0, 0.45)', fontWeight: 800 }}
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
    </div>
  );
};
