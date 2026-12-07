import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  Brand,
  CartItem,
  Category,
  PageRoute,
  Product,
  SiteContent,
  User,
} from '../types';

interface RazorpayClientConfig {
  liveConfigured: boolean;
  keyId: string | null;
}

interface AppContextValue {
  loading: boolean;
  siteContent: SiteContent | null;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  razorpay: RazorpayClientConfig;
  currentPage: PageRoute;
  navigate: (page: PageRoute) => void;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  catalogueModalOpen: boolean;
  setCatalogueModalOpen: (open: boolean) => void;
  user: User | null;
  authToken: string | null;
  setAuthSession: (user: User | null, token: string | null) => void;
  logout: () => void;
  refreshBootstrap: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [razorpay, setRazorpay] = useState<RazorpayClientConfig>({
    liveConfigured: false,
    keyId: null,
  });

  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [catalogueModalOpen, setCatalogueModalOpen] = useState(false);

  // Auth session strictly held in React memory (never localStorage)
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Failed to load storefront data');
      const data = await res.json();
      setSiteContent(data.siteContent);
      setProducts(data.products);
      setCategories(data.categories);
      setBrands(data.brands);
      if (data.razorpay) setRazorpay(data.razorpay);
    } catch (err) {
      console.error('Bootstrap error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  const navigate = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    setCatalogueModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((i) =>
            i.product.id === product.id ? { ...i, quantity: nextQty } : i
          );
        }
        return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
      });
      showToast(`Added ${product.name} to bag`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.stock, quantity) }
          : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const setAuthSession = useCallback((nextUser: User | null, nextToken: string | null) => {
    setUser(nextUser);
    setAuthToken(nextToken);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setAuthToken(null);
    showToast('Signed out');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        loading,
        siteContent,
        products,
        categories,
        brands,
        razorpay,
        currentPage,
        navigate,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartOpen,
        setCartOpen,
        selectedProduct,
        setSelectedProduct,
        catalogueModalOpen,
        setCatalogueModalOpen,
        user,
        authToken,
        setAuthSession,
        logout,
        refreshBootstrap,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
