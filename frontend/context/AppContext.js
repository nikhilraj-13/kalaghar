import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setUnauthorizedHandler } from '../services/api';

const SESSION_KEY = 'kalaghar_session_v1';
const SAVED_KEY = 'kalaghar_saved_v1';
const ADDRESS_KEY = 'kalaghar_address_v1';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [savedAddress, setSavedAddress] = useState(null);
  const [switchingRole, setSwitchingRole] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [rawSession, rawSaved, rawAddr] = await Promise.all([
          AsyncStorage.getItem(SESSION_KEY),
          AsyncStorage.getItem(SAVED_KEY),
          AsyncStorage.getItem(ADDRESS_KEY),
        ]);
        if (active && rawSession) {
          const parsed = JSON.parse(rawSession);
          if (parsed?.token && parsed?.user?.id) {
            setSession(parsed);
          }
        }
        if (active && rawSaved) {
          const parsedSaved = JSON.parse(rawSaved);
          if (Array.isArray(parsedSaved)) setSavedIds(parsedSaved);
        }
        if (active && rawAddr) {
          setSavedAddress(JSON.parse(rawAddr));
        }
      } catch {
        // Ignore corrupted storage
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (nextSession) => {
    setCart([]);
    setSession(nextSession);
    try {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    } catch {
      // Non-fatal storage write failure
    }
  }, []);

  const updateSession = useCallback(async (nextSession) => {
    setSession(nextSession);
    try {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    } catch {
      // Non-fatal storage write failure
    }
  }, []);

  const logout = useCallback(async () => {
    setCart([]);
    setSession(null);
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch {
      // Non-fatal storage clear failure
    }
  }, []);

  const switchRole = useCallback(
    async (targetRole) => {
      if (!session?.token || switchingRole) return;
      const nextRole =
        targetRole || (session.user?.role === 'seller' ? 'buyer' : 'seller');
      setSwitchingRole(true);
      try {
        const data = await api('/api/auth/role', {
          method: 'POST',
          body: { role: nextRole },
          token: session.token,
        });
        const nextSession = { token: data.token, user: data.user };
        setSession(nextSession);
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      } finally {
        setSwitchingRole(false);
      }
    },
    [session, switchingRole]
  );

  const toggleSaved = useCallback((productId) => {
    setSavedIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const saveAddress = useCallback((addr) => {
    setSavedAddress(addr);
    AsyncStorage.setItem(ADDRESS_KEY, JSON.stringify(addr)).catch(() => {});
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const addToCart = useCallback(
    (product, qty = 1) => {
      if (!product || product.stock <= 0) {
        return { ok: false, error: 'This item is currently sold out.' };
      }
      const existing = cart.find((c) => c.product._id === product._id);
      const nextQty = (existing ? existing.qty : 0) + qty;
      if (nextQty > product.stock) {
        return {
          ok: false,
          error: `Only ${product.stock} left in stock.`,
        };
      }
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.product._id === product._id);
        if (idx === -1) {
          return [...prev, { product, qty }];
        }
        return prev.map((c, i) =>
          i === idx ? { product, qty: c.qty + qty } : c
        );
      });
      return { ok: true };
    },
    [cart]
  );

  const setQty = useCallback(
    (productId, nextQty) => {
      if (nextQty <= 0) {
        setCart((prev) => prev.filter((c) => c.product._id !== productId));
        return { ok: true };
      }
      const target = cart.find((c) => c.product._id === productId);
      if (!target) return { ok: false, error: 'Item not in cart.' };
      if (nextQty > target.product.stock) {
        return {
          ok: false,
          error: `Only ${target.product.stock} available in stock.`,
        };
      }
      setCart((prev) =>
        prev.map((c) =>
          c.product._id === productId ? { ...c, qty: nextQty } : c
        )
      );
      return { ok: true };
    },
    [cart]
  );

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((c) => c.product._id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.qty, 0),
    [cart]
  );

  const shipping = useMemo(() => {
    if (cart.length === 0) return 0;
    return subtotal >= 999 ? 0 : 60;
  }, [cart.length, subtotal]);

  const count = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      session,
      ready,
      login,
      updateSession,
      logout,
      switchRole,
      switchingRole,
      savedIds,
      toggleSaved,
      savedAddress,
      saveAddress,
      cart,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      subtotal,
      shipping,
      total: subtotal + shipping,
      count,
    }),
    [
      session,
      ready,
      login,
      updateSession,
      logout,
      switchRole,
      switchingRole,
      savedIds,
      toggleSaved,
      savedAddress,
      saveAddress,
      cart,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      subtotal,
      shipping,
      count,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
