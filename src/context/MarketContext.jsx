import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { generateOrderId, generateRandomPin } from '../utils/helpers';
import { initialBanners } from '../data/initialBanners';
import {
  loadJsonStorage,
  saveJsonStorage,
  sortByDateDesc,
  mergeRemoteAndLocal,
  broadcastSync,
  saveSyncedRecord,
} from '../utils/syncStorage';
import {
  db,
  productsCol,
  ordersCol,
  doc,
  deleteDoc,
  onSnapshot,
} from '../firebase';

const MarketContext = createContext();

const MM_PRODUCTS_KEY = 'mm_products';
const MM_ORDERS_KEY = 'mm_orders';
const MM_DELETED_PRODUCTS_KEY = 'mm_deleted_products';
const MM_BANNERS_KEY = 'mm_banners';
const MM_CART_KEY = 'mm_cart';
const MARKET_SYNC_CHANNEL = 'mondaymart_market_sync';
const DEFAULT_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80';

export const MarketProvider = ({ children }) => {
  const [products, setProducts] = useState(() =>
    sortByDateDesc(loadJsonStorage(MM_PRODUCTS_KEY, []), 'createdAt')
  );
  const [orders, setOrders] = useState(() =>
    sortByDateDesc(loadJsonStorage(MM_ORDERS_KEY, []), 'createdAt')
  );
  const [banners, setBanners] = useState(() => loadJsonStorage(MM_BANNERS_KEY, initialBanners));
  const [cart, setCart] = useState(() => loadJsonStorage(MM_CART_KEY, {}));

  const deletedProductIdsRef = useRef(
    new Set(loadJsonStorage(MM_DELETED_PRODUCTS_KEY, []))
  );

  // ─── Real-time Firestore listeners ───────────────────────────────────────────
  useEffect(() => {
    const unsubProducts = onSnapshot(
      productsCol(),
      (snap) => {
        const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const remoteIds = new Set(remote.map((item) => item.id));
        // Prune deleted IDs once confirmed absent on remote
        let pruned = false;
        for (const delId of Array.from(deletedProductIdsRef.current)) {
          if (!remoteIds.has(delId)) {
            deletedProductIdsRef.current.delete(delId);
            pruned = true;
          }
        }
        if (pruned) {
          saveJsonStorage(MM_DELETED_PRODUCTS_KEY, Array.from(deletedProductIdsRef.current));
        }

        setProducts((prev) => {
          const merged = sortByDateDesc(
            mergeRemoteAndLocal(remote, prev, deletedProductIdsRef.current),
            'createdAt'
          );
          saveJsonStorage(MM_PRODUCTS_KEY, merged);
          return merged;
        });
      },
      (err) => console.warn('Products listener:', err)
    );

    const unsubOrders = onSnapshot(
      ordersCol(),
      (snap) => {
        const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOrders((prev) => {
          const merged = sortByDateDesc(mergeRemoteAndLocal(remote, prev), 'createdAt');
          saveJsonStorage(MM_ORDERS_KEY, merged);
          return merged;
        });
      },
      (err) => console.warn('Orders listener:', err)
    );

    return () => {
      unsubProducts();
      unsubOrders();
    };
  }, []);

  // ─── Cross-tab instant local sync (offline/fallback resilience) ──────────────
  useEffect(() => {
    const syncFromStorage = () => {
      deletedProductIdsRef.current = new Set(loadJsonStorage(MM_DELETED_PRODUCTS_KEY, []));
      setProducts((prev) =>
        sortByDateDesc(
          mergeRemoteAndLocal(prev, loadJsonStorage(MM_PRODUCTS_KEY, []), deletedProductIdsRef.current),
          'createdAt'
        )
      );
      setOrders((prev) =>
        sortByDateDesc(
          mergeRemoteAndLocal(prev, loadJsonStorage(MM_ORDERS_KEY, [])),
          'createdAt'
        )
      );
    };

    const handleStorage = (e) => {
      if (
        e.key === MM_PRODUCTS_KEY ||
        e.key === MM_ORDERS_KEY ||
        e.key === MM_DELETED_PRODUCTS_KEY
      ) {
        syncFromStorage();
      }
    };

    window.addEventListener('storage', handleStorage);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(MARKET_SYNC_CHANNEL);
        channel.onmessage = () => syncFromStorage();
      } catch {
        channel = null;
      }
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      if (channel) channel.close();
    };
  }, []);

  // ─── Cart & Banners stay client-side ─────────────────────────────────────────
  useEffect(() => { saveJsonStorage(MM_BANNERS_KEY, banners); }, [banners]);
  useEffect(() => { saveJsonStorage(MM_CART_KEY, cart); }, [cart]);

  // ─── Banners (Admin Managed) ─────────────────────────────────────────────────
  const addBanner = (bannerData) => {
    const id = `banner-${Date.now()}`;
    const newBanner = {
      id,
      title: bannerData.title?.trim() || 'Campus Notice',
      tagline: bannerData.tagline?.trim() || '',
      badge: bannerData.badge?.trim() || '📢 ANNOUNCEMENT',
      imageUrl: bannerData.imageUrl?.trim() || '',
      accentColor: '#fff200',
      createdAt: new Date().toISOString(),
    };
    setBanners((prev) => [newBanner, ...prev]);
    return newBanner;
  };

  const deleteBanner = (bannerId) => {
    setBanners((prev) => prev.filter((b) => b.id !== bannerId));
  };

  const updateBanner = (bannerId, updates) => {
    setBanners((prev) =>
      prev.map((b) => (b.id === bannerId ? { ...b, ...updates } : b))
    );
  };

  // ─── Cart ─────────────────────────────────────────────────────────────────────
  const addToCart = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    setCart((prev) => {
      const qty = prev[productId] || 0;
      if (qty >= product.quantity) return prev;
      return { ...prev, [productId]: qty + 1 };
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => {
      const qty = prev[productId] || 0;
      if (qty <= 1) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: qty - 1 };
    });
  };

  const clearCart = () => setCart({});

  // ─── Products ─────────────────────────────────────────────────────────────────
  const addProduct = async (productData) => {
    const id = `prod-${Date.now()}`;
    const newProduct = {
      id,
      name:        (productData.name || '').trim(),
      category:    productData.category || 'Meals',
      price:       Math.max(0, Number(productData.price) || 0),
      quantity:    Math.max(0, Number(productData.quantity) || 0),
      description: (productData.description || '').trim(),
      isVeg:       Boolean(productData.isVeg),
      rating:      0,
      image:       (productData.image || '').trim() || DEFAULT_PRODUCT_IMAGE,
      sellerStore: (productData.sellerStore || '').trim(),
      sellerEmail: (productData.sellerEmail || '').trim().toLowerCase(),
      createdAt:   new Date().toISOString(),
    };

    await saveSyncedRecord({
      db,
      colName: 'products',
      record: newProduct,
      setter: setProducts,
      storageKey: MM_PRODUCTS_KEY,
      channelName: MARKET_SYNC_CHANNEL,
      syncType: 'products',
      sortField: 'createdAt',
    });

    return newProduct;
  };

  const updateProduct = async (id, updates) => {
    const existing = products.find((p) => p.id === id);
    const updatedRecord = {
      ...(existing || { id }),
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };

    await saveSyncedRecord({
      db,
      colName: 'products',
      record: updatedRecord,
      setter: setProducts,
      storageKey: MM_PRODUCTS_KEY,
      channelName: MARKET_SYNC_CHANNEL,
      syncType: 'products',
      sortField: 'createdAt',
    });
  };

  const deleteProduct = async (id) => {
    setCart((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });

    deletedProductIdsRef.current.add(id);
    saveJsonStorage(MM_DELETED_PRODUCTS_KEY, Array.from(deletedProductIdsRef.current));

    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveJsonStorage(MM_PRODUCTS_KEY, next);
      return next;
    });
    broadcastSync(MARKET_SYNC_CHANNEL, 'products');

    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (err) {
      console.warn('deleteProduct:', err);
    }
  };

  // ─── Orders ───────────────────────────────────────────────────────────────────
  const placeOrder = async ({ customer, deliveryAddress, notes = '' }) => {
    const orderItems = Object.entries(cart)
      .map(([productId, quantity]) => {
        const product = products.find((p) => p.id === productId);
        return product ? { product, quantity, unitPrice: product.price } : null;
      })
      .filter(Boolean);

    if (orderItems.length === 0) return null;

    const subtotal     = orderItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const taxes        = Math.round(subtotal * 0.05);
    const deliveryFee  = subtotal > 499 ? 0 : 35;
    const packagingFee = 15;
    const totalAmount  = subtotal + taxes + deliveryFee + packagingFee;
    const orderId      = generateOrderId();
    const pin          = generateRandomPin();

    const newOrder = {
      id: orderId,
      customer: {
        id:    customer?.id    || 'guest',
        name:  customer?.name  || 'Customer',
        email: customer?.email || '',
        phone: customer?.phone || '',
      },
      items: orderItems,
      subtotal,
      taxes,
      deliveryFee,
      packagingFee,
      totalAmount,
      pin,
      status: 'pending',
      deliveryAddress: deliveryAddress || 'Counter Pickup',
      notes,
      createdAt: new Date().toISOString(),
      qrPayload: JSON.stringify({
        orderId,
        pin,
        total:        totalAmount,
        customerName: customer?.name || 'Customer',
        timestamp:    Date.now(),
      }),
    };

    clearCart();

    await saveSyncedRecord({
      db,
      colName: 'orders',
      record: newOrder,
      setter: setOrders,
      storageKey: MM_ORDERS_KEY,
      channelName: MARKET_SYNC_CHANNEL,
      syncType: 'orders',
      sortField: 'createdAt',
    });

    // Deduct stock
    for (const item of orderItems) {
      const prod = products.find((p) => p.id === item.product.id);
      if (prod) {
        await updateProduct(item.product.id, {
          quantity: Math.max(0, prod.quantity - item.quantity),
        });
      }
    }

    return newOrder;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const existing = orders.find((o) => o.id === orderId);
    const updatedOrder = {
      ...(existing || { id: orderId }),
      id: orderId,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    await saveSyncedRecord({
      db,
      colName: 'orders',
      record: updatedOrder,
      setter: setOrders,
      storageKey: MM_ORDERS_KEY,
      channelName: MARKET_SYNC_CHANNEL,
      syncType: 'orders',
      sortField: 'createdAt',
    });
  };

  const verifyOrderPin = async (orderId, enteredPin) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };
    if (String(order.pin).trim() !== String(enteredPin).trim()) {
      return { success: false, error: 'Incorrect PIN! Ask the customer to recheck.' };
    }

    const verifiedAt = new Date().toISOString();
    await saveSyncedRecord({
      db,
      colName: 'orders',
      record: { ...order, status: 'completed', verifiedAt, updatedAt: verifiedAt },
      setter: setOrders,
      storageKey: MM_ORDERS_KEY,
      channelName: MARKET_SYNC_CHANNEL,
      syncType: 'orders',
      sortField: 'createdAt',
    });

    return { success: true };
  };

  return (
    <MarketContext.Provider
      value={{
        products,
        banners,
        orders,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        addProduct,
        updateProduct,
        deleteProduct,
        addBanner,
        deleteBanner,
        updateBanner,
        placeOrder,
        updateOrderStatus,
        verifyOrderPin,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => useContext(MarketContext);
