import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductCard } from './ProductCard';

export function CatalogueModal() {
  const { catalogueModalOpen, setCatalogueModalOpen, products, categories, brands } = useApp();
  const [search, setSearch] = useState('');
  const [division, setDivision] = useState<string>('all');
  const [category, setCategory] = useState<string>('all');
  const [brandId, setBrandId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (division !== 'all' && p.division !== division) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (brandId !== 'all' && p.brandId !== brandId) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.finish.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, search, division, category, brandId, sortBy]);

  return (
    <AnimatePresence>
      {catalogueModalOpen && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-black/75 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Complete Product Catalogue"
        >
          <div className="bg-[#FAF8F4] text-[#141413] border-b border-[#E6E0D4] px-4 sm:px-8 py-5">
            <div className="mx-auto max-w-[1380px] flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#6D685E]">Complete Architectural Catalogue</div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                  Search & Filter Collections
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCatalogueModalOpen(false)}
                aria-label="Close catalogue"
                className="w-10 h-10 flex items-center justify-center border border-[#D4CEC2] bg-white hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Bar */}
            <div className="mx-auto max-w-[1380px] mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-[#7A746A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU, product, material, finish..."
                  className="w-full h-11 pl-10 pr-4 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                />
              </div>

              <select
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                aria-label="Filter by division"
                className="h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
              >
                <option value="all">All Divisions</option>
                <option value="sanitaryware">Sanitaryware</option>
                <option value="kitchen_home">Kitchen & Home</option>
                <option value="building_solutions">Building Solutions</option>
              </select>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  aria-label="Filter by brand"
                  className="flex-1 h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                >
                  <option value="all">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products"
                  className="h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                >
                  <option value="featured">Featured</option>
                  <option value="price_asc">Price: Low–High</option>
                  <option value="price_desc">Price: High–Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#FAF8F4] px-4 sm:px-8 py-8">
            <div className="mx-auto max-w-[1380px]">
              <div className="flex items-center justify-between mb-6 text-xs text-[#6D685E]">
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Showing <strong className="text-[#141413] tabular-nums">{filtered.length}</strong> architectural products
                </span>
                {(search || division !== 'all' || category !== 'all' || brandId !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setDivision('all');
                      setCategory('all');
                      setBrandId('all');
                    }}
                    className="underline hover:text-[#141413] cursor-pointer"
                  >
                    Reset all filters
                  </button>
                )}
              </div>

              {filtered.length === 0 ? (
                <div className="bg-white border border-[#E6E0D4] p-12 text-center">
                  <p className="font-display text-2xl text-[#141413]">No matching fixtures found</p>
                  <p className="mt-2 text-sm text-[#6D685E]">
                    Adjust your search keywords or division filters to view available inventory.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {filtered.map((product, idx) => (
                    <ProductCard key={product.id} product={product} index={idx} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
