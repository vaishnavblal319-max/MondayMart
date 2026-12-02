import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { generateSellerEmail } from '../utils/helpers';
import {
  loadJsonStorage,
  saveJsonStorage,
  stripLocalMeta,
  sortByDateDesc,
  mergeRemoteAndLocal,
  saveSyncedRecord,
} from '../utils/syncStorage';
import {
  DEFAULT_ADMIN_NOTIFICATION_EMAIL,
  isAdminEmailTemplateConfigured,
  sendAdminApplicationEmail,
} from '../utils/emailService';
import {
  db,
  usersCol,
  sellersCol,
  notificationsCol,
  doc,
  setDoc,
  getDocs,
  onSnapshot,
  query,
  where,
} from '../firebase';

const AuthContext = createContext();

const MM_USERS_KEY = 'mm_users';
const MM_SELLERS_KEY = 'mm_pending_sellers';
const MM_NOTIFICATIONS_KEY = 'mm_admin_notifications';
const MM_ADMIN_EMAIL_KEY = 'mm_admin_notify_email';
const MM_CURRENT_USER_KEY = 'mm_current_user';
const SYNC_CHANNEL_NAME = 'mondaymart_auth_sync';

// Single unique Admin / IEDC account (overridable via .env)
const ADMIN_LOGIN_EMAIL = (
  import.meta.env.VITE_ADMIN_LOGIN_EMAIL || 'iedc.chief@mondaymart.in'
)
  .trim()
  .toLowerCase();
const ADMIN_LOGIN_PASSWORD = (
  import.meta.env.VITE_ADMIN_LOGIN_PASSWORD || 'MondayMart@2026'
).trim();

const ADMIN_ACCOUNTS = {
  [ADMIN_LOGIN_EMAIL]: {
    id: 'user-admin-chief',
    name: 'IEDC Admin',
    defaultPass: ADMIN_LOGIN_PASSWORD,
  },
};

export const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => loadJsonStorage(MM_USERS_KEY, []));
  const [pendingSellers, setPendingSellers] = useState(() =>
    sortByDateDesc(loadJsonStorage(MM_SELLERS_KEY, []), 'submittedAt')
  );
  const [notifications, setNotifications] = useState(() =>
    sortByDateDesc(loadJsonStorage(MM_NOTIFICATIONS_KEY, []), 'createdAt')
  );
  const [sellersLoaded, setSellersLoaded] = useState(false);
  const [adminNotifyEmail, setAdminNotifyEmail] = useState(() => {
    const stored = localStorage.getItem(MM_ADMIN_EMAIL_KEY);
    return stored !== null ? stored : DEFAULT_ADMIN_NOTIFICATION_EMAIL;
  });
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = loadJsonStorage(MM_CURRENT_USER_KEY, null);
    if (saved?.role === 'admin' && saved?.email?.toLowerCase() !== ADMIN_LOGIN_EMAIL) {
      try {
        localStorage.removeItem(MM_CURRENT_USER_KEY);
      } catch {
        // Ignore storage error
      }
      return null;
    }
    return saved;
  });

  // ─── Real-time Firestore listeners ───────────────────────────────────────────
  useEffect(() => {
    const unsubUsers = onSnapshot(
      usersCol(),
      (snap) => {
        const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setUsers((prev) => {
          const merged = mergeRemoteAndLocal(remote, prev);
          saveJsonStorage(MM_USERS_KEY, merged);
          return merged;
        });
      },
      (err) => console.warn('Users listener:', err)
    );

    const unsubSellers = onSnapshot(
      sellersCol(),
      (snap) => {
        const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPendingSellers((prev) => {
          const merged = sortByDateDesc(mergeRemoteAndLocal(remote, prev), 'submittedAt');
          saveJsonStorage(MM_SELLERS_KEY, merged);
          return merged;
        });
        setSellersLoaded(true);
      },
      (err) => {
        console.warn('PendingSellers listener:', err);
        setSellersLoaded(true);
      }
    );

    const unsubNotifications = onSnapshot(
      notificationsCol(),
      (snap) => {
        const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setNotifications((prev) => {
          const merged = sortByDateDesc(mergeRemoteAndLocal(remote, prev), 'createdAt');
          saveJsonStorage(MM_NOTIFICATIONS_KEY, merged);
          return merged;
        });
      },
      (err) => console.warn('Notifications listener:', err)
    );

    const fallbackTimer = setTimeout(() => {
      setSellersLoaded(true);
    }, 1500);

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'adminNotifications'),
      (snap) => {
        if (snap.exists() && typeof snap.data()?.email === 'string') {
          const email = snap.data().email.trim();
          setAdminNotifyEmail(email);
          try {
            localStorage.setItem(MM_ADMIN_EMAIL_KEY, email);
          } catch {
            // Ignore localStorage failures
          }
        }
      },
      (err) => console.warn('Admin notification settings listener:', err)
    );

    return () => {
      clearTimeout(fallbackTimer);
      unsubUsers();
      unsubSellers();
      unsubNotifications();
      unsubSettings();
    };
  }, []);

  // ─── Cross-tab instant local sync (offline/fallback resilience) ──────────────
  useEffect(() => {
    const syncFromStorage = () => {
      setUsers((prev) => mergeRemoteAndLocal(prev, loadJsonStorage(MM_USERS_KEY, [])));
      setPendingSellers((prev) =>
        sortByDateDesc(
          mergeRemoteAndLocal(prev, loadJsonStorage(MM_SELLERS_KEY, [])),
          'submittedAt'
        )
      );
      setNotifications((prev) =>
        sortByDateDesc(
          mergeRemoteAndLocal(prev, loadJsonStorage(MM_NOTIFICATIONS_KEY, [])),
          'createdAt'
        )
      );
      setSellersLoaded(true);
    };

    const handleStorage = (e) => {
      if (
        e.key === MM_USERS_KEY ||
        e.key === MM_SELLERS_KEY ||
        e.key === MM_NOTIFICATIONS_KEY
      ) {
        syncFromStorage();
      }
    };

    window.addEventListener('storage', handleStorage);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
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

  // ─── Persist session to localStorage ─────────────────────────────────────────
  useEffect(() => {
    if (currentUser) {
      saveJsonStorage(MM_CURRENT_USER_KEY, currentUser);
    } else {
      localStorage.removeItem(MM_CURRENT_USER_KEY);
    }
  }, [currentUser]);

  // Keep currentUser synced if user record in Firestore updates (e.g. name or role edit)
  useEffect(() => {
    if (users.length === 0) return;
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const matched = users.find(
        (u) => u.id === prev.id || u.email?.toLowerCase() === prev.email?.toLowerCase()
      );
      if (matched && JSON.stringify(matched) !== JSON.stringify(prev)) {
        return matched;
      }
      return prev;
    });
  }, [users]);

  // ─── Write helpers (Firestore + local optimistic cache) ──────────────────────
  const saveUser = useCallback(
    (user) =>
      saveSyncedRecord({
        db,
        colName: 'users',
        record: user,
        setter: setUsers,
        storageKey: MM_USERS_KEY,
        channelName: SYNC_CHANNEL_NAME,
        syncType: 'users',
      }),
    []
  );

  const saveSeller = useCallback(
    (seller) =>
      saveSyncedRecord({
        db,
        colName: 'pendingSellers',
        record: seller,
        setter: setPendingSellers,
        storageKey: MM_SELLERS_KEY,
        channelName: SYNC_CHANNEL_NAME,
        syncType: 'sellers',
        sortField: 'submittedAt',
      }),
    []
  );

  const saveNotification = useCallback(
    (notification) =>
      saveSyncedRecord({
        db,
        colName: 'notifications',
        record: notification,
        setter: setNotifications,
        storageKey: MM_NOTIFICATIONS_KEY,
        channelName: SYNC_CHANNEL_NAME,
        syncType: 'notifications',
        sortField: 'createdAt',
      }),
    []
  );

  // ─── Helper: Find user in Firestore directly (for freshest console updates) ───
  const findUserByEmail = async (cleanEmail) => {
    try {
      const q = query(usersCol(), where('email', '==', cleanEmail));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return { id: snap.docs[0].id, ...snap.docs[0].data() };
      }
    } catch (err) {
      console.warn('findUserByEmail Firestore query error:', err);
    }

    // Fall back to in-memory / localStorage state
    const fromMemory = users.find((u) => u.email?.toLowerCase() === cleanEmail);
    if (fromMemory) return stripLocalMeta(fromMemory);

    const fromStorage = loadJsonStorage(MM_USERS_KEY, []).find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );
    if (fromStorage) return stripLocalMeta(fromStorage);

    return null;
  };

  // ─── Login ────────────────────────────────────────────────────────────────────
  const login = async (email, password = '') => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanEmail) {
      return { success: false, error: 'Please enter your email address.' };
    }
    if (!cleanPassword) {
      return { success: false, error: 'Please enter your password.' };
    }

    // ── 1. Admin / IEDC Accounts ──
    const adminConfig = ADMIN_ACCOUNTS[cleanEmail];
    if (adminConfig) {
      let adminRecord = await findUserByEmail(cleanEmail);

      if (!adminRecord) {
        if (cleanPassword !== adminConfig.defaultPass) {
          return {
            success: false,
            error: 'Incorrect password for this admin account.',
          };
        }

        adminRecord = {
          id:        adminConfig.id,
          name:      adminConfig.name,
          email:     cleanEmail,
          role:      'admin',
          password:  adminConfig.defaultPass,
          avatar:    `https://api.dicebear.com/7.x/identicon/svg?seed=${cleanEmail}`,
          createdAt: new Date().toISOString(),
        };
        await saveUser(adminRecord);
      } else {
        const expectedPass = adminRecord.password || adminConfig.defaultPass;
        if (cleanPassword !== expectedPass) {
          return { success: false, error: 'Incorrect password for this admin account.' };
        }
      }

      setCurrentUser(adminRecord);
      return { success: true, user: adminRecord, role: 'admin' };
    }

    // ── 2. Seller Login (@mondaymart.in) ──
    if (cleanEmail.endsWith('@mondaymart.in')) {
      const seller = await findUserByEmail(cleanEmail);

      if (!seller || seller.role !== 'seller') {
        return {
          success: false,
          error: 'No approved seller account found with this email. Please apply through seller registration and wait for admin approval.',
        };
      }

      const expectedPass = seller.password || seller.tempPassword;
      if (expectedPass && cleanPassword !== expectedPass) {
        return { success: false, error: 'Incorrect password for this seller account.' };
      }

      setCurrentUser(seller);
      return { success: true, user: seller, role: 'seller' };
    }

    // ── 3. Customer Login (personal email) ──
    const customer = await findUserByEmail(cleanEmail);

    if (!customer) {
      return {
        success: false,
        error: 'No account found with this email in the database. Please click "Register as Customer" to create an account.',
      };
    }

    if (customer.password && cleanPassword !== customer.password) {
      return { success: false, error: 'Incorrect password for this account.' };
    }

    setCurrentUser(customer);
    return { success: true, user: customer, role: customer.role || 'customer' };
  };

  // ─── Register Customer ────────────────────────────────────────────────────────
  const registerCustomer = async ({ name, email, phone, password = '' }) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName  = name.trim();
    const cleanPhone = (phone || '').trim();
    const cleanPass  = password.trim();

    if (!cleanName) {
      return { success: false, error: 'Please enter your full name.' };
    }
    if (!cleanEmail) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!cleanPass) {
      return { success: false, error: 'Please create a password for your account.' };
    }
    if (cleanEmail === ADMIN_LOGIN_EMAIL || cleanEmail.endsWith('@mondaymart.in')) {
      return {
        success: false,
        error: 'This email domain is reserved. Please register with your personal or college email.',
      };
    }

    const existing = await findUserByEmail(cleanEmail);
    if (existing) {
      return {
        success: false,
        error: 'An account with this email already exists. Please sign in with your password.',
      };
    }

    const newCustomer = {
      id:        `user-c-${Date.now()}`,
      name:      cleanName,
      email:     cleanEmail,
      phone:     cleanPhone,
      password:  cleanPass,
      role:      'customer',
      avatar:    `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanName}`,
      createdAt: new Date().toISOString(),
    };

    await saveUser(newCustomer);
    setCurrentUser(newCustomer);
    return { success: true, user: newCustomer, role: 'customer' };
  };

  // ─── Seller Onboarding & Admin Approval Notifications ─────────────────────────
  const submitSellerApplication = async (appData) => {
    const cleanEmail = (appData?.personalEmail || appData?.email || '').trim().toLowerCase();
    const submittedAt = new Date().toISOString();
    const id = `req-${Date.now()}`;
    const newApp = {
      id,
      ownerName:       (appData?.ownerName || 'Student Founder').trim(),
      storeName:       (appData?.storeName || 'Stall Venture').trim(),
      personalEmail:   cleanEmail,
      phone:           (appData?.phone || '').trim(),
      category:        appData?.category || 'General Food & Bakes',
      address:         appData?.address  || 'Campus Stall',
      idPhotoUrl:      appData?.idPhotoUrl || '',
      submittedAt,
      isPhoneVerified: true,
      status:          'pending',
    };

    const newNotification = {
      id:            `notif-${id}`,
      type:          'seller_approval_request',
      requestId:     id,
      title:         'New Venture Approval Request',
      message:       `${newApp.storeName} by ${newApp.ownerName} is waiting for IEDC approval.`,
      storeName:     newApp.storeName,
      ownerName:     newApp.ownerName,
      personalEmail: newApp.personalEmail,
      phone:         newApp.phone,
      category:      newApp.category,
      createdAt:     submittedAt,
      read:          false,
      status:        'pending',
    };

    await saveSeller(newApp);
    await saveNotification(newNotification);

    // Optional EmailJS alert to admin when dedicated template & admin email are configured
    const targetAdminEmail = (adminNotifyEmail || DEFAULT_ADMIN_NOTIFICATION_EMAIL || '').trim();
    if (targetAdminEmail && isAdminEmailTemplateConfigured()) {
      sendAdminApplicationEmail({
        toEmail:       targetAdminEmail,
        storeName:     newApp.storeName,
        ownerName:     newApp.ownerName,
        personalEmail: newApp.personalEmail,
        phone:         newApp.phone,
        category:      newApp.category,
        address:       newApp.address,
        submittedAt,
      }).catch((err) => console.warn('Optional admin email alert error:', err));
    }

    return { success: true, application: newApp, notification: newNotification };
  };

  const approveSeller = async (requestId) => {
    const target = pendingSellers.find((r) => r.id === requestId);
    if (!target) return { success: false, error: 'Request not found' };

    let baseEmail = generateSellerEmail(target.storeName);
    let sellerEmail = baseEmail;

    let counter = 1;
    while (users.some((u) => u.email?.toLowerCase() === sellerEmail.toLowerCase())) {
      counter++;
      const prefix = baseEmail.split('@')[0];
      sellerEmail = `${prefix}${counter}@mondaymart.in`;
    }

    const tempPassword = `seller${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const newSellerUser = {
      id:            `user-s-${Date.now()}`,
      name:          target.ownerName,
      email:         sellerEmail,
      personalEmail: target.personalEmail,
      phone:         target.phone,
      role:          'seller',
      storeName:     target.storeName,
      category:      target.category,
      address:       target.address,
      avatar:        `https://api.dicebear.com/7.x/identicon/svg?seed=${sellerEmail}`,
      tempPassword,
      password:      tempPassword,
      approvedAt:    nowIso,
    };

    await saveUser(newSellerUser);
    await saveSeller({
      ...target,
      status: 'approved',
      assignedEmail: sellerEmail,
      tempPassword,
      approvedAt: nowIso,
      updatedAt: nowIso,
    });

    await saveNotification({
      id: `notif-${requestId}`,
      type: 'seller_approval_request',
      requestId,
      title: 'Venture Approved',
      message: `${target.storeName} (${target.ownerName}) was approved as ${sellerEmail}.`,
      storeName: target.storeName,
      ownerName: target.ownerName,
      personalEmail: target.personalEmail,
      category: target.category,
      createdAt: target.submittedAt || nowIso,
      read: true,
      status: 'approved',
      resolvedAt: nowIso,
      updatedAt: nowIso,
    });

    return { success: true, sellerEmail, tempPassword, sellerUser: newSellerUser };
  };

  const rejectSeller = async (requestId, reason = 'Documentation incomplete') => {
    const target = pendingSellers.find((r) => r.id === requestId);
    if (!target) return { success: false };
    const nowIso = new Date().toISOString();

    await saveSeller({
      ...target,
      status: 'rejected',
      rejectReason: reason,
      updatedAt: nowIso,
    });

    await saveNotification({
      id: `notif-${requestId}`,
      type: 'seller_approval_request',
      requestId,
      title: 'Venture Declined',
      message: `${target.storeName} (${target.ownerName}) was declined.`,
      storeName: target.storeName,
      ownerName: target.ownerName,
      personalEmail: target.personalEmail,
      category: target.category,
      createdAt: target.submittedAt || nowIso,
      read: true,
      status: 'rejected',
      resolvedAt: nowIso,
      updatedAt: nowIso,
    });

    return { success: true };
  };

  // Combine persisted notifications with any pending applications missing a notification record
  const adminNotifications = useMemo(() => {
    const sellerById = new Map(pendingSellers.map((s) => [s.id, s]));
    const byId = new Map();

    for (const notif of notifications) {
      const linkedSeller = notif.requestId ? sellerById.get(notif.requestId) : null;
      const effectiveStatus = linkedSeller?.status || notif.status || 'pending';
      const isResolved = effectiveStatus !== 'pending';
      byId.set(notif.id, {
        ...notif,
        status: effectiveStatus,
        read: isResolved ? true : Boolean(notif.read),
      });
    }

    for (const seller of pendingSellers) {
      if (seller.status !== 'pending') continue;
      const notifId = `notif-${seller.id}`;
      if (!byId.has(notifId)) {
        byId.set(notifId, {
          id: notifId,
          type: 'seller_approval_request',
          requestId: seller.id,
          title: 'New Venture Approval Request',
          message: `${seller.storeName} by ${seller.ownerName} is waiting for IEDC approval.`,
          storeName: seller.storeName,
          ownerName: seller.ownerName,
          personalEmail: seller.personalEmail,
          phone: seller.phone,
          category: seller.category,
          createdAt: seller.submittedAt,
          read: false,
          status: 'pending',
        });
      }
    }

    return sortByDateDesc(Array.from(byId.values()), 'createdAt');
  }, [notifications, pendingSellers]);

  const unreadNotificationCount = useMemo(
    () => adminNotifications.filter((n) => n.status === 'pending' && !n.read).length,
    [adminNotifications]
  );

  const markNotificationRead = useCallback(
    async (notificationId) => {
      const target = adminNotifications.find((n) => n.id === notificationId);
      if (!target || target.read) return;
      const nowIso = new Date().toISOString();
      await saveNotification({
        ...target,
        read: true,
        readAt: nowIso,
        updatedAt: nowIso,
      });
    },
    [adminNotifications, saveNotification]
  );

  const markAllNotificationsRead = useCallback(async () => {
    const unread = adminNotifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    const nowIso = new Date().toISOString();
    await Promise.all(
      unread.map((n) =>
        saveNotification({
          ...n,
          read: true,
          readAt: nowIso,
          updatedAt: nowIso,
        })
      )
    );
  }, [adminNotifications, saveNotification]);

  const updateAdminNotifyEmail = useCallback(async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    setAdminNotifyEmail(cleanEmail);
    try {
      localStorage.setItem(MM_ADMIN_EMAIL_KEY, cleanEmail);
    } catch {
      // Ignore localStorage failures
    }
    try {
      await setDoc(
        doc(db, 'settings', 'adminNotifications'),
        { email: cleanEmail, updatedAt: new Date().toISOString() },
        { merge: true }
      );
      return { success: true };
    } catch (err) {
      console.warn('updateAdminNotifyEmail error:', err);
      return { success: false, localFallback: true };
    }
  }, []);

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(MM_CURRENT_USER_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        pendingSellers,
        sellersLoaded,
        adminNotifications,
        unreadNotificationCount,
        adminNotifyEmail,
        login,
        registerCustomer,
        submitSellerApplication,
        approveSeller,
        rejectSeller,
        markNotificationRead,
        markAllNotificationsRead,
        updateAdminNotifyEmail,
        logout,
        setCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
