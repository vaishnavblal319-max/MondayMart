import React, { useState, useRef } from 'react';
import { X, Plus, Package, AlertCircle, Upload, Loader2 } from 'lucide-react';
import { useMarket } from '../../context/MarketContext';
import { useAuth } from '../../context/AuthContext';
import {
  MAX_UPLOAD_BYTES,
  MAX_STORED_DATA_URL_CHARS,
  compressImageToDataUrl,
} from '../../utils/imageHelpers';

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80';

const INITIAL_FORM = {
  name: '',
  category: 'Fast Food',
  price: '',
  quantity: '10',
  description: '',
  isVeg: true,
  image: DEFAULT_IMAGE,
};

export const AddProductModal = ({ isOpen, onClose, onProductAdded }) => {
  const { addProduct } = useMarket();
  const { currentUser } = useAuth();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  if (!isOpen) return null;

  const presetImages = [
    { label: 'Burger', url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
    { label: 'Pizza', url: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=800&q=80' },
    { label: 'Biryani', url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80' },
    { label: 'Salad / Bowl', url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80' },
    { label: 'Croissant / Bakery', url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80' },
    { label: 'Coffee', url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80' },
    { label: 'Dessert', url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80' },
  ];

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('Image exceeds 5MB limit. Please select a smaller file.');
      return;
    }

    setIsProcessingImage(true);
    try {
      const processedUrl = await compressImageToDataUrl(file);
      if (processedUrl.length > MAX_STORED_DATA_URL_CHARS * 1.5) {
        setError('Image is too large even after compression. Please use a smaller image or preset.');
        return;
      }
      setFormData((prev) => ({ ...prev, image: processedUrl }));
    } catch {
      setError('Could not process this image file. Please try another JPG/PNG or preset.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanName = formData.name.trim();
    const numericPrice = Number(formData.price);
    const numericQty = Number(formData.quantity);

    if (!cleanName) {
      setError('Please enter an item name.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid price greater than 0.');
      return;
    }
    if (!Number.isFinite(numericQty) || numericQty < 0) {
      setError('Please enter a valid stock quantity (0 or more).');
      return;
    }
    if (isProcessingImage || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const created = await addProduct({
        ...formData,
        name: cleanName,
        price: numericPrice,
        quantity: numericQty,
        image: (formData.image || '').trim() || DEFAULT_IMAGE,
        sellerStore: currentUser?.storeName || '',
        sellerEmail: currentUser?.email || '',
      });
      setFormData(INITIAL_FORM);
      if (onProductAdded) onProductAdded(created);
      onClose();
    } catch (err) {
      console.error('Error adding product:', err);
      setError('Could not add item. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255, 242, 0, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff200', border: '1px solid rgba(255, 242, 0, 0.3)' }}>
              <Package size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-heading)' }}>Add New Stall Item</h3>
              <p style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>Configure rate, category, and available campus stock</p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: '0.35rem', color: '#a1a1aa' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'rgba(255, 51, 85, 0.15)',
                border: '1px solid rgba(255, 51, 85, 0.4)',
                color: '#ff3355',
                padding: '0.75rem',
                borderRadius: '10px',
                fontSize: '0.85rem',
                marginBottom: '1rem',
                fontWeight: 600,
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '1.25rem' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Item Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Peri Peri Crispy Paneer Wrap"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="Fast Food">Fast Food</option>
                <option value="Pizzas">Pizzas</option>
                <option value="Meals">Meals &amp; Biryani</option>
                <option value="Bakery">Bakery</option>
                <option value="Beverages">Beverages</option>
                <option value="Healthy Bowls">Healthy Bowls</option>
                <option value="Desserts">Desserts</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Dietary Preference</label>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.3rem' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    cursor: 'pointer',
                    padding: '0.55rem 0.95rem',
                    borderRadius: '8px',
                    border: formData.isVeg ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.1)',
                    background: formData.isVeg ? 'rgba(16, 185, 129, 0.15)' : '#181824',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: formData.isVeg ? '#34d399' : '#a1a1aa',
                  }}
                >
                  <input
                    type="radio"
                    name="diet"
                    checked={formData.isVeg}
                    onChange={() => setFormData({ ...formData, isVeg: true })}
                    style={{ display: 'none' }}
                  />
                  <span>● Pure Veg</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    cursor: 'pointer',
                    padding: '0.55rem 0.95rem',
                    borderRadius: '8px',
                    border: !formData.isVeg ? '2px solid #ff3355' : '1px solid rgba(255, 255, 255, 0.1)',
                    background: !formData.isVeg ? 'rgba(255, 51, 85, 0.15)' : '#181824',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: !formData.isVeg ? '#ff3355' : '#a1a1aa',
                  }}
                >
                  <input
                    type="radio"
                    name="diet"
                    checked={!formData.isVeg}
                    onChange={() => setFormData({ ...formData, isVeg: false })}
                    style={{ display: 'none' }}
                  />
                  <span>▲ Non-Veg</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Rate / Price (₹ INR)</label>
              <input
                type="number"
                min="1"
                step="any"
                className="form-input"
                placeholder="120"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Available Quantity (Stock)</label>
              <input
                type="number"
                min="0"
                step="1"
                className="form-input"
                placeholder="15"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '0.5rem' }}>
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="Freshly prepared by student kitchen..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Image Selection Presets + Device Upload */}
          <div className="form-group" style={{ marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Product Image</label>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingImage}
                  className="btn btn-secondary btn-sm"
                  style={{ gap: '0.35rem', fontSize: '0.76rem', padding: '0.3rem 0.7rem' }}
                >
                  <Upload size={13} color="#fff200" />
                  <span>{isProcessingImage ? 'Optimizing…' : 'Upload Photo'}</span>
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', marginTop: '0.45rem' }}>
              {presetImages.map((img) => (
                <div
                  key={img.label}
                  onClick={() => setFormData({ ...formData, image: img.url })}
                  style={{
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: formData.image === img.url ? '3px solid #fff200' : '2px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: formData.image === img.url ? '0 0 12px rgba(255, 242, 0, 0.5)' : 'none',
                    cursor: 'pointer',
                    width: '64px',
                    height: '64px',
                    flexShrink: 0,
                    position: 'relative',
                    transition: 'var(--transition)',
                  }}
                >
                  <img src={img.url} alt={img.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
            <input
              type="text"
              className="form-input"
              style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}
              placeholder="Or paste custom image URL (optional)"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isProcessingImage}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.9rem', marginTop: '1rem' }}
          >
            {isSubmitting ? <Loader2 size={18} className="spin" /> : <Plus size={18} />}
            <span>{isSubmitting ? 'Publishing Item…' : 'Publish Item to Campus Menu'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
