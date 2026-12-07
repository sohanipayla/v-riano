import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageRoute } from '../types';

const NAV_LINKS: Array<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'kitchen', label: 'Kitchen & Home' },
  { id: 'building', label: 'Building Solutions' },
  { id: 'brands', label: 'Our Brands' },
  { id: 'contact', label: 'Contact Us' },
];

export function Navbar() {
  const {
    siteContent,
    currentPage,
    navigate,
    cart,
    setCartOpen,
    setCatalogueModalOpen,
    user,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isHeroDark = currentPage === 'home';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        isHeroDark
          ? 'bg-[#0C0C0B]/95 border-[#26241F] text-[#FAF8F4]'
          : 'bg-[#FAF8F4]/95 border-[#E6E0D4] text-[#141413]'
      } backdrop-blur-md`}
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-display text-2xl md:text-[26px] font-semibold tracking-[0.18em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B89352]"
        >
          {siteContent?.brandName || 'VÉRIANO'}
        </button>

        {/* Zone 2: Clean single-line navigation links with gliding layoutId underline */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13px] font-medium"
        >
          {NAV_LINKS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#B89352]'
                    : isHeroDark
                    ? 'text-[#E5E0D5] hover:text-[#FAF8F4]'
                    : 'text-[#4E4940] hover:text-[#141413]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#B89352]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setCatalogueModalOpen(true)}
            aria-label="Search full product catalogue"
            className={`inline-flex items-center justify-center w-10 h-10 border transition-colors cursor-pointer ${
              isHeroDark
                ? 'border-[#2D2A24] text-[#FAF8F4] hover:border-[#B89352]'
                : 'border-[#DDD6C8] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <Search className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setCartOpen(true)}
            aria-label={`Shopping bag with ${bagCount} items`}
            className={`inline-flex items-center gap-2 h-10 px-3 border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isHeroDark
                ? 'border-[#2D2A24] text-[#FAF8F4] hover:border-[#B89352]'
                : 'border-[#DDD6C8] text-[#141413] hover:border-[#141413]'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-[#B89352]" />
            <motion.span
              key={bagCount}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
              className="font-mono tabular-nums"
            >
              {bagCount}
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() =>
              navigate(
                user && user.role !== 'customer' ? 'admin' : 'account'
              )
            }
            className="hidden sm:inline-flex items-center gap-2 h-10 px-4 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold hover:bg-[#C9A461] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            <span>
              {user
                ? user.role === 'customer'
                  ? 'My Account'
                  : 'Admin CRM'
                : 'Client & Admin'}
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 border cursor-pointer ${
              isHeroDark
                ? 'border-[#2D2A24] text-[#FAF8F4]'
                : 'border-[#DDD6C8] text-[#141413]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className={`lg:hidden border-t px-4 py-5 space-y-2 ${
              isHeroDark
                ? 'bg-[#0C0C0B] border-[#26241F] text-[#FAF8F4]'
                : 'bg-[#FAF8F4] border-[#E6E0D4] text-[#141413]'
            }`}
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.id);
                  setMobileOpen(false);
                }}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium ${
                  currentPage === item.id ? 'text-[#B89352]' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 border-t border-current/10 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  navigate('account');
                  setMobileOpen(false);
                }}
                className="w-full py-2.5 px-3 text-left text-sm font-medium"
              >
                Customer Account & Orders
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('admin');
                  setMobileOpen(false);
                }}
                className="w-full py-2.5 px-4 bg-[#B89352] text-[#0C0C0B] text-sm font-semibold text-center"
              >
                Enterprise Admin & CRM
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
