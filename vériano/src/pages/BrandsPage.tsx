import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

export function BrandsPage() {
  const { brands, products, siteContent, navigate } = useApp();
  const [selectedBrandId, setSelectedBrandId] = useState<string>('all');

  const activeBrand = useMemo(
    () => brands.find((b) => b.id === selectedBrandId) || null,
    [brands, selectedBrandId]
  );

  const brandProducts = useMemo(() => {
    if (selectedBrandId === 'all') return products;
    return products.filter((p) => p.brandId === selectedBrandId);
  }, [products, selectedBrandId]);

  return (
    <div className="bg-[#FAF8F4] text-[#141413]">
      {/* Showroom Banner */}
      <section className="relative min-h-[48vh] flex items-end bg-[#0C0C0B] text-[#FAF8F4] overflow-hidden">
        <motion.div
          initial={{ scale: 1.06, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <LuxuryImage
            src={siteContent?.showroomImageUrl || '/src/assets/images/brand_showroom_gallery_1796610459925.jpg'}
            alt="VÉRIANO Brand Partnerships Gallery"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/55 to-black/30" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10 py-14 md:py-20"
        >
          <div className="text-xs tracking-wider text-[#D4B475] font-semibold">
            Curated Alliances · Europe & India
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-3xl text-balance">
            Our Partner Houses & Brand Collections
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#E5E0D5]">
            Select any partner house below to inspect its heritage dossier and live product collection.
          </p>
        </motion.div>
      </section>

      {/* Brand Selector Cards */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h2 className="font-display text-3xl font-semibold">Brand Directory</h2>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#141413] hover:text-[#B89352] cursor-pointer"
          >
            <span>Apply for Brand / Distribution Partnership</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {brands.map((brand, idx) => {
            const selected = selectedBrandId === brand.id;
            const count = products.filter((p) => p.brandId === brand.id).length;
            return (
              <motion.button
                key={brand.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                onClick={() => setSelectedBrandId(selected ? 'all' : brand.id)}
                className={`p-6 text-left border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#141413] text-[#FAF8F4] border-[#141413]'
                    : 'bg-white text-[#141413] border-[#E6E0D4] hover:border-[#B89352]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#B89352]">{brand.logoInitials}</span>
                  <span className={`text-xs ${selected ? 'text-[#A8A295]' : 'text-[#7A746A]'}`}>
                    {brand.tier} · Est. {brand.foundedYear}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold">{brand.name}</h3>
                <div className={`text-xs mt-1 ${selected ? 'text-[#D4B475]' : 'text-[#6D685E]'}`}>
                  {brand.origin} · {count} Products
                </div>
                <p
                  className={`mt-3 text-xs leading-relaxed ${
                    selected ? 'text-[#D8D3C8]' : 'text-[#5C574F]'
                  }`}
                >
                  {brand.description}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Filtered Collection */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedBrandId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="mt-16 pt-12 border-t border-[#E6E0D4]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <div className="text-xs text-[#6D685E]">
                  {activeBrand ? `${activeBrand.origin} · ${activeBrand.specialty}` : 'All Partner Collections'}
                </div>
                <h3 className="mt-1 font-display text-3xl font-semibold">
                  {activeBrand ? `${activeBrand.name} Collection` : 'Complete Partner Showcase'}
                </h3>
              </div>

              {selectedBrandId !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedBrandId('all')}
                  className="px-4 py-2 border border-[#D4CEC2] bg-white text-xs font-medium hover:border-[#141413] cursor-pointer"
                >
                  Show All Brands
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {brandProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
