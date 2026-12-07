import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

export function KitchenPage() {
  const { siteContent, products } = useApp();
  const [category, setCategory] = useState<'all' | 'Appliances' | 'Cookware' | 'Utensils'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const kitchenProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (p.division !== 'kitchen_home') return false;
      if (category !== 'all' && p.category !== category) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q)
        );
      }
      return true;
    });
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.priceInr - b.priceInr);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.priceInr - a.priceInr);
    return list;
  }, [products, category, search, sortBy]);

  return (
    <div className="bg-[#FAF8F4] text-[#141413]">
      {/* Hero Banner */}
      <section className="relative min-h-[54vh] flex items-end bg-[#0C0C0B] text-[#FAF8F4] overflow-hidden">
        <motion.div
          initial={{ scale: 1.06, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <LuxuryImage
            src={siteContent?.kitchenImageUrl || '/src/assets/images/kitchen_atelier_banner_1796610459475.jpg'}
            alt="Kitchen and Home Architectural Showcase"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/50 to-black/25" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10 py-14 md:py-20"
        >
          <div className="text-xs tracking-wider text-[#D4B475] font-semibold">
            Division 01 · Kitchen & Home
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-3xl text-balance">
            {siteContent?.kitchenBannerTitle || 'Culinary architecture without visual noise.'}
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#E5E0D5] leading-relaxed">
            {siteContent?.kitchenBannerSubtitle}
          </p>
        </motion.div>
      </section>

      {/* Filter Toolbar & Product Grid */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-16">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#E6E0D4]">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] border border-[#E2DBCD]">
            {(['all', 'Appliances', 'Cookware', 'Utensils'] as const).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`relative px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#FAF8F4]' : 'text-[#5C574F] hover:text-[#141413]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="kitchen-tab-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#141413]"
                    />
                  )}
                  <span className="relative z-10">{cat === 'all' ? 'All Kitchen & Home' : cat}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7A746A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search appliances or cookware..."
                className="h-10 pl-9 pr-3 bg-white border border-[#D4CEC2] text-xs w-64 focus:outline-none focus:border-[#B89352]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort kitchen products"
              className="h-10 px-3 bg-white border border-[#D4CEC2] text-xs focus:outline-none focus:border-[#B89352]"
            >
              <option value="featured">Featured Order</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {kitchenProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </section>
    </div>
  );
}
