import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Shield, PlusCircle, Tag, Calendar } from 'lucide-react';
import { useMarket } from '../../context/MarketContext';
import { useAuth } from '../../context/AuthContext';

export const PromotionalBannerCarousel = ({ onOpenAdminPosters }) => {
  const { banners } = useMarket();
  const { currentUser } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Swipe detection refs
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const minSwipeDistance = 45;

  const totalBanners = banners?.length || 0;

  // Auto-advance slider every 4.5s
  useEffect(() => {
    if (totalBanners <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalBanners);
    }, 4500);

    return () => clearInterval(interval);
  }, [totalBanners, isPaused]);

  // Touch handlers for mobile swiping
  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > minSwipeDistance) {
      // Swiped left -> next
      handleNext();
    } else if (distance < -minSwipeDistance) {
      // Swiped right -> prev
      handlePrev();
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  const handlePrev = () => {
    if (totalBanners === 0) return;
    setCurrentIndex((prev) => (prev - 1 + totalBanners) % totalBanners);
  };

  const handleNext = () => {
    if (totalBanners === 0) return;
    setCurrentIndex((prev) => (prev + 1) % totalBanners);
  };

  if (!banners || banners.length === 0) {
    return (
      <div
        style={{
          background: '#121217',
          borderRadius: '24px',
          padding: '2.5rem',
          textAlign: 'center',
          border: '1px dashed rgba(255, 242, 0, 0.3)',
          marginBottom: '2rem',
        }}
      >
        <Sparkles size={32} color="#fff200" style={{ margin: '0 auto 0.75rem' }} />
        <h3 style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700 }}>Campus Brochure Showcase</h3>
        <p style={{ color: '#a1a1aa', fontSize: '0.9rem', marginTop: '0.4rem' }}>
          No event brochures or announcements uploaded yet.
        </p>
        {currentUser?.role === 'admin' && (
          <button
            onClick={onOpenAdminPosters}
            className="btn btn-primary btn-sm"
            style={{ marginTop: '1rem', gap: '0.4rem' }}
          >
            <PlusCircle size={16} />
            <span>Upload Brochure from Device (Admin)</span>
          </button>
        )}
      </div>
    );
  }

  const currentBanner = banners[currentIndex] || banners[0];

  return (
    <div
      style={{
        position: 'relative',
        marginBottom: '1.75rem',
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Admin Quick Action Pill (shown only to Admin) */}
      {currentUser?.role === 'admin' && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '0.65rem',
          }}
        >
          <button
            onClick={onOpenAdminPosters}
            className="btn btn-outline-neon btn-sm"
            style={{
              padding: '0.35rem 0.85rem',
              fontSize: '0.8rem',
              borderRadius: '9999px',
              backgroundColor: 'rgba(18, 18, 23, 0.85)',
              backdropFilter: 'blur(8px)',
              gap: '0.4rem',
            }}
          >
            <Shield size={14} color="#fff200" />
            <span>Manage Brochures ({banners.length})</span>
          </button>
        </div>
      )}

      {/* Main Banner Container */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          position: 'relative',
          borderRadius: '20px',
          overflow: 'hidden',
          minHeight: 'clamp(240px, 38vw, 330px)',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.75), 0 0 30px rgba(255, 242, 0, 0.12)',
          border: '1px solid rgba(255, 242, 0, 0.3)',
          display: 'flex',
          alignItems: 'center',
          userSelect: 'none',
        }}
      >
        {/* Background Image with smooth transition */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${currentBanner.imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease',
            transform: 'scale(1.02)',
          }}
        />

        {/* Ambient Dark-to-Transparent Gradient Overlay for Readability */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, rgba(9, 9, 11, 0.94) 0%, rgba(9, 9, 11, 0.84) 55%, rgba(9, 9, 11, 0.5) 100%)',
          }}
        />

        {/* Canary Yellow Glow Accent */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '-10%',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 242, 0, 0.15) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Content Box */}
        <div
          className="carousel-content-box"
          style={{
            position: 'relative',
            zIndex: 10,
            padding: 'clamp(1.25rem, 4vw, 2.5rem) clamp(1.25rem, 5vw, 4.25rem) 3.75rem',
            maxWidth: '640px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
          }}
        >
          {/* Badge & Slide counter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span
              className="badge"
              style={{
                backgroundColor: 'rgba(255, 242, 0, 0.2)',
                color: '#fff200',
                border: '1px solid #fff200',
                padding: '0.3rem 0.7rem',
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.05em',
                boxShadow: '0 0 14px rgba(255, 242, 0, 0.25)',
              }}
            >
              <Tag size={12} />
              {currentBanner.badge || 'CAMPUS NOTICE'}
            </span>

            <span
              style={{
                fontSize: '0.72rem',
                color: '#d4d4d8',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                padding: '0.22rem 0.55rem',
                borderRadius: '9999px',
                fontWeight: 600,
              }}
            >
              {currentIndex + 1} / {totalBanners}
            </span>
          </div>

          {/* Title */}
          <h2
            style={{
              fontSize: 'clamp(1.25rem, 3vw, 2.25rem)',
              lineHeight: 1.18,
              fontWeight: 800,
              color: '#ffffff',
              fontFamily: 'var(--font-heading)',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.7)',
            }}
          >
            {currentBanner.title}
          </h2>

          {/* Tagline / Notice Description */}
          {currentBanner.tagline && (
            <p
              style={{
                fontSize: 'clamp(0.84rem, 1.3vw, 1rem)',
                color: '#e4e4e7',
                lineHeight: 1.45,
                maxWidth: '480px',
              }}
            >
              {currentBanner.tagline}
            </p>
          )}

          {/* Event Schedule Pill */}
          <div style={{ marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 242, 0, 0.12)',
                border: '1px solid rgba(255, 242, 0, 0.35)',
                color: '#fff200',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              <Calendar size={13} />
              <span>Monday Campus Expo</span>
            </div>
          </div>
        </div>

        {/* Left Arrow Button (Desktop) */}
        {totalBanners > 1 && (
          <button
            onClick={handlePrev}
            className="hide-mobile"
            aria-label="Previous Brochure"
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 20,
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(18, 18, 23, 0.75)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 242, 0, 0.4)',
              color: '#fff200',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'var(--transition)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fff200';
              e.currentTarget.style.color = '#000000';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(18, 18, 23, 0.75)';
              e.currentTarget.style.color = '#fff200';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronLeft size={20} />
          </button>
        )}

        {/* Right Arrow Button (Desktop) */}
        {totalBanners > 1 && (
          <button
            onClick={handleNext}
            className="hide-mobile"
            aria-label="Next Brochure"
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 20,
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(18, 18, 23, 0.75)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 242, 0, 0.4)',
              color: '#fff200',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'var(--transition)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fff200';
              e.currentTarget.style.color = '#000000';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(18, 18, 23, 0.75)';
              e.currentTarget.style.color = '#fff200';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            <ChevronRight size={20} />
          </button>
        )}

        {/* Bottom Pagination Bar (with compact mobile arrows + dots) */}
        {totalBanners > 1 && (
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(9, 9, 11, 0.78)',
              padding: '5px 12px',
              borderRadius: '9999px',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <button
              onClick={handlePrev}
              className="show-mobile"
              aria-label="Previous Slide"
              style={{
                background: 'none',
                border: 'none',
                color: '#fff200',
                padding: 0,
                cursor: 'pointer',
                alignItems: 'center',
              }}
            >
              <ChevronLeft size={16} />
            </button>

            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                style={{
                  width: idx === currentIndex ? '20px' : '7px',
                  height: '7px',
                  borderRadius: '9999px',
                  backgroundColor: idx === currentIndex ? '#fff200' : 'rgba(255, 255, 255, 0.3)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: idx === currentIndex ? '0 0 10px rgba(255, 242, 0, 0.7)' : 'none',
                  padding: 0,
                }}
              />
            ))}

            <button
              onClick={handleNext}
              className="show-mobile"
              aria-label="Next Slide"
              style={{
                background: 'none',
                border: 'none',
                color: '#fff200',
                padding: 0,
                cursor: 'pointer',
                alignItems: 'center',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
