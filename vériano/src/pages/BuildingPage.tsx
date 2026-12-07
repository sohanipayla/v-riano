import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

export function BuildingPage() {
  const { siteContent, products, navigate } = useApp();
  const [category, setCategory] = useState<'all' | 'Sanitaryware' | 'Mixers' | 'Pipes & Tubes'>('all');
  const [search, setSearch] = useState('');

  const buildingProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (p.division !== 'building_solutions' && p.division !== 'sanitaryware') return false;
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
  }, [products, category, search]);

  return (
    <div className="bg-[#FAF8F4] text-[#141413]">
      {/* Engineering Showcase Banner */}
      <section className="relative min-h-[54vh] flex items-end bg-[#0C0C0B] text-[#FAF8F4] overflow-hidden">
        <motion.div
          initial={{ scale: 1.06, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <LuxuryImage
            src={siteContent?.buildingImageUrl || '/src/assets/images/building_brass_manifolds_1796610460308.jpg'}
            alt="Building Solutions Pipes, Mixers and Sanitaryware"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/55 to-black/25" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10 py-14 md:py-20"
        >
          <div className="text-xs tracking-wider text-[#D4B475] font-semibold">
            Division 02 · Building Solutions & Sanitaryware
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-3xl text-balance">
            {siteContent?.buildingBannerTitle || 'Precision behind every stone plane.'}
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#E5E0D5] leading-relaxed">
            {siteContent?.buildingBannerSubtitle}
          </p>
        </motion.div>
      </section>

      {/* Catalogue Filters */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-16">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#E6E0D4]">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] border border-[#E2DBCD]">
            {(['all', 'Sanitaryware', 'Mixers', 'Pipes & Tubes'] as const).map((cat) => {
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
                      layoutId="building-tab-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#141413]"
                    />
                  )}
                  <span className="relative z-10">
                    {cat === 'all' ? 'All Building & Sanitaryware' : cat}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#7A746A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pipes, mixers, sanitaryware..."
              className="h-10 pl-9 pr-3 bg-white border border-[#D4CEC2] text-xs w-64 focus:outline-none focus:border-[#B89352]"
            />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {buildingProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </section>

      {/* Technical Tolerance Table for Architects & MEP Engineers */}
      <section className="bg-[#141413] text-[#FAF8F4] py-16">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs tracking-wider text-[#D4B475]">MEP Specification Matrix</div>
              <h2 className="mt-1 font-display text-3xl font-semibold">
                Hydraulic & Material Tolerances
              </h2>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold hover:bg-[#C9A461] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Request Project BOQ Quote</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>

          <div className="overflow-x-auto border border-[#2A2823]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1C1B19] text-[#D4B475] border-b border-[#2A2823]">
                <tr>
                  <th className="py-3.5 px-5 font-semibold">System Line</th>
                  <th className="py-3.5 px-5 font-semibold">Alloy / Polymer</th>
                  <th className="py-3.5 px-5 font-semibold">Operating Pressure</th>
                  <th className="py-3.5 px-5 font-semibold">Certification</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Warranty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26241F] text-[#D8D3C8]">
                <tr>
                  <td className="py-3.5 px-5 font-medium text-white">InoxCore PEX-AL-PEX</td>
                  <td className="py-3.5 px-5">PE-Xb / Laser-Welded Al</td>
                  <td className="py-3.5 px-5 font-mono tabular-nums">10 Bar @ 95°C</td>
                  <td className="py-3.5 px-5">DIN EN ISO 21003</td>
                  <td className="py-3.5 px-5 text-right font-mono tabular-nums">25 Years</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-white">Kronos Thermostatic Cores</td>
                  <td className="py-3.5 px-5">Forged CW617N Brass</td>
                  <td className="py-3.5 px-5 font-mono tabular-nums">1.0 – 5.0 Bar</td>
                  <td className="py-3.5 px-5">BS EN 1111 · WRAS</td>
                  <td className="py-3.5 px-5 text-right font-mono tabular-nums">10 Years</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-white">Lucca Vitreous Ceramics</td>
                  <td className="py-3.5 px-5">1,280°C Fine Fireclay</td>
                  <td className="py-3.5 px-5 font-mono tabular-nums">400 kg Wall-Load</td>
                  <td className="py-3.5 px-5">EN 997 Rimless</td>
                  <td className="py-3.5 px-5 text-right font-mono tabular-nums">12 Years</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
