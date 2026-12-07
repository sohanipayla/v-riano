import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CatalogueModal } from './components/CatalogueModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { KitchenPage } from './pages/KitchenPage';
import { BuildingPage } from './pages/BuildingPage';
import { BrandsPage } from './pages/BrandsPage';
import { ContactPage } from './pages/ContactPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function Shell() {
  const { loading, currentPage, toast } = useApp();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0C0C0B] text-[#FAF8F4] flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, letterSpacing: '0.35em' }}
          animate={{ opacity: 1, letterSpacing: '0.22em' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-3xl sm:text-4xl font-semibold"
        >
          VÉRIANO
        </motion.div>
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 h-[1px] w-28 bg-[#B89352] origin-center"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#141413]">
      <Navbar />

      {/* Subtle architectural scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-16 md:top-20 left-0 right-0 h-[1.5px] bg-[#B89352] origin-left z-30 pointer-events-none"
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentPage === 'home' && <HomePage />}
            {currentPage === 'about' && <AboutPage />}
            {currentPage === 'kitchen' && <KitchenPage />}
            {currentPage === 'building' && <BuildingPage />}
            {currentPage === 'brands' && <BrandsPage />}
            {currentPage === 'contact' && <ContactPage />}
            {currentPage === 'account' && <AccountPage />}
            {currentPage === 'admin' && <AdminDashboardPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      {currentPage !== 'admin' && <Footer />}

      <CartDrawer />
      <ProductDetailModal />
      <CatalogueModal />

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 bg-[#141413] text-[#FAF8F4] border border-[#B89352] px-5 py-3 text-xs font-medium shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <Shell />
      </AppProvider>
    </MotionConfig>
  );
}
