import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';
import { formatInr } from '../utils/format';

interface FinishMaterial {
  id: string;
  name: string;
  origin: string;
  spec: string;
  description: string;
  swatchClass: string;
  productSlug: string;
  imageUrl: string;
}

const ARCHITECTURAL_FINISHES: FinishMaterial[] = [
  {
    id: 'champagne-pvd',
    name: 'Brushed Champagne PVD',
    origin: 'Stuttgart Vacuum Coating',
    spec: '0.8 Micron · 1,200hr Salt-Spray',
    description:
      'Physical vapour deposition over solid lead-free CW617N brass, creating a warm satin champagne tone impervious to coastal humidity.',
    swatchClass: 'from-[#DFC28B] via-[#B89352] to-[#7D602E]',
    productSlug: 'aurelia-wall-mounted-bath-mixer',
    imageUrl: '/src/assets/images/hero_luxury_bathroom_1796610459924.jpg',
  },
  {
    id: 'travertine-ivory',
    name: 'Matte Dolomite Ivory',
    origin: 'Modena Casting Foundry',
    spec: '1,280°C Kiln · Zero Porosity',
    description:
      'Mineral stone composite and ultra-slim 4mm fireclay ceramics offering tactile warmth and effortless antibacterial maintenance.',
    swatchClass: 'from-[#FAF8F4] via-[#E8E0D0] to-[#CFC4B0]',
    productSlug: 'modena-vessel-basin-tall-mixer',
    imageUrl: '/src/assets/images/sanitaryware_vessel_basin_1796610460010.jpg',
  },
  {
    id: 'obsidian-ceran',
    name: 'Obsidian Matte Glass',
    origin: 'Zurich Culinary Lab',
    spec: '7.4 kW Dual-Bridge · Micro-Etched',
    description:
      'Frameless micro-etched black ceramic glass engineered to sit flush within stone kitchen islands while resisting cookware abrasion.',
    swatchClass: 'from-[#2A2927] via-[#141413] to-[#080807]',
    productSlug: 'aethel-90cm-flush-induction-hob',
    imageUrl: '/src/assets/images/kitchen_induction_cooktop_1796610459910.jpg',
  },
  {
    id: 'forged-brass',
    name: 'Machined 316L & Brass',
    origin: 'Munich Fluid Engineering',
    spec: '16 Bar Tested · DIN EN ISO 21003',
    description:
      'Laser-welded acoustic PEX-AL-PEX conduits and forged thermostatic cores engineered for silent pressure balance behind stone walls.',
    swatchClass: 'from-[#C8B288] via-[#8F8778] to-[#3B3935]',
    productSlug: 'kronos-3-way-thermostatic-manifold',
    imageUrl: '/src/assets/images/building_brass_manifolds_1796610460308.jpg',
  },
];

export function HomePage() {
  const { siteContent, products, brands, navigate, setCatalogueModalOpen, setSelectedProduct } = useApp();
  const [activeTab, setActiveTab] = useState<'all' | 'sanitaryware' | 'kitchen_home' | 'building_solutions'>('all');
  const [activeFinishId, setActiveFinishId] = useState<string>(ARCHITECTURAL_FINISHES[0].id);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const heroImgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.2]);

  const featuredProducts = useMemo(() => {
    const base = products.filter((p) => {
      if (activeTab === 'all') return p.featured;
      return p.division === activeTab;
    });
    return base.slice(0, 6);
  }, [products, activeTab]);

  const activeFinish = useMemo(
    () => ARCHITECTURAL_FINISHES.find((f) => f.id === activeFinishId) || ARCHITECTURAL_FINISHES[0],
    [activeFinishId]
  );

  const matchedFinishProduct = useMemo(
    () => products.find((p) => p.slug === activeFinish.productSlug) || products[0],
    [products, activeFinish]
  );

  return (
    <div className="bg-[#FAF8F4] text-[#141413]">
      {/* 1. Cinematic Parallax Full-Screen Architectural Hero */}
      <section
        ref={heroRef}
        className="relative min-h-[88vh] flex items-end bg-[#0C0C0B] text-[#FAF8F4] overflow-hidden"
      >
        <motion.div
          style={{ y: heroImgY, scale: heroImgScale }}
          initial={{ opacity: 0.75 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 will-change-transform"
        >
          <LuxuryImage
            src={siteContent?.heroImageUrl || '/src/assets/images/hero_luxury_bathroom_1796610459924.jpg'}
            alt="VÉRIANO architectural master bath interior"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/45 to-black/25" />
        </motion.div>

        <motion.div
          style={{ opacity: heroTextOpacity }}
          className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10 py-16 md:py-24 flex flex-col md:flex-row md:items-end justify-between gap-8"
        >
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm tracking-[0.14em] text-[#D4B475] font-medium"
            >
              {siteContent?.heroEyebrow ||
                'Architectural Sanitaryware · Culinary Systems · Building Solutions'}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[1.04] tracking-tight text-balance"
            >
              {siteContent?.heroHeadline || 'Sculptural serenity for landmark spaces.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#E5E0D5]"
            >
              {siteContent?.heroSubheadline ||
                'From cast dolomite stone vessels and PVD champagne-brass manifolds to flush Swiss induction ateliers—crafted for residences and hospitality across India.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setCatalogueModalOpen(true)}
                className="inline-flex items-center gap-2.5 h-12 px-7 bg-[#B89352] text-[#0C0C0B] text-sm font-semibold hover:bg-[#C9A461] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{siteContent?.heroCtaLabel || 'Explore Catalogue'}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('contact')}
                className="inline-flex items-center gap-2 h-12 px-6 border border-[#FAF8F4]/35 text-[#FAF8F4] text-sm font-medium hover:border-[#D4B475] hover:text-[#D4B475] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Project & Trade Concierge</span>
              </motion.button>
            </motion.div>
          </div>

          <motion.a
            href="#finish-atelier"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="hidden lg:inline-flex items-center gap-2 text-xs text-[#D4B475] hover:text-white transition-colors shrink-0 pb-1"
          >
            <span>Materiality Atelier</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-4 h-4" />
            </motion.span>
          </motion.a>
        </motion.div>
      </section>

      {/* Claim-to-Proof Architectural Standards Strip */}
      <section className="bg-[#141413] text-[#FAF8F4] border-b border-[#26241F]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { metric: '25 Years', desc: 'Structural warranty on PEX-AL-PEX & 316L piping' },
            { metric: '1,280°C', desc: 'Kiln-fired zero-porosity fine fireclay ceramics' },
            { metric: '340+ Studios', desc: 'Architectural practices specifying VÉRIANO across India' },
            { metric: 'CW617N', desc: 'Lead-free forged brass & vacuum PVD champagne finish' },
          ].map((item, idx) => (
            <motion.div
              key={item.metric}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="font-mono text-2xl sm:text-3xl font-medium text-[#D4B475] tabular-nums">
                {item.metric}
              </div>
              <div className="mt-1 text-xs text-[#B5B0A4]">{item.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Material & Finish Atelier */}
      <section id="finish-atelier" className="bg-[#0C0C0B] text-[#FAF8F4] py-20 lg:py-24 border-b border-[#26241F]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="text-xs tracking-wider text-[#D4B475]">Tactile Materiality</div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                  Surface & Alloy Atelier
                </h2>
                <p className="mt-3 text-sm text-[#B5B0A4] leading-relaxed">
                  Select a signature surface finish to inspect its metallurgical composition, foundry provenance, and paired architectural fixture.
                </p>
              </div>

              <div className="space-y-2.5">
                {ARCHITECTURAL_FINISHES.map((finish) => {
                  const selected = finish.id === activeFinish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => setActiveFinishId(finish.id)}
                      className={`relative w-full p-4 border text-left transition-colors flex items-center gap-4 cursor-pointer ${
                        selected
                          ? 'bg-[#191815] border-[#B89352] text-[#FAF8F4]'
                          : 'bg-[#121210] border-[#26241F] text-[#B5B0A4] hover:border-[#4A453B]'
                      }`}
                    >
                      <span
                        className={`w-9 h-9 shrink-0 bg-gradient-to-br ${finish.swatchClass} border border-white/15`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#FAF8F4]">{finish.name}</div>
                        <div className="text-xs text-[#A8A295]">{finish.origin} · {finish.spec}</div>
                      </div>
                      {selected && (
                        <motion.span
                          layoutId="atelier-active-arrow"
                          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                          className="text-[#D4B475]"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </motion.span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFinish.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-[#161614] border border-[#2A2823] overflow-hidden"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#0C0C0B] relative">
                    <LuxuryImage
                      src={activeFinish.imageUrl}
                      alt={activeFinish.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161614] via-transparent to-black/20" />
                  </div>
                  <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="max-w-lg">
                      <div className="font-mono text-xs text-[#D4B475]">{activeFinish.spec}</div>
                      <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold">
                        {activeFinish.name}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#C8C3B8] leading-relaxed">
                        {activeFinish.description}
                      </p>
                    </div>
                    {matchedFinishProduct && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedProduct(matchedFinishProduct)}
                        className="px-5 py-3 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold hover:bg-[#C9A461] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Inspect Fixture · {formatInr(matchedFinishProduct.priceInr)}
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Architectural Collection */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="text-xs tracking-wider text-[#7A746A]">Curated Specification</div>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight">
              Featured Collections
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] border border-[#E2DBCD]">
            {[
              { id: 'all', label: 'Featured' },
              { id: 'sanitaryware', label: 'Sanitaryware' },
              { id: 'kitchen_home', label: 'Kitchen & Home' },
              { id: 'building_solutions', label: 'Building Solutions' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#FAF8F4]' : 'text-[#5C574F] hover:text-[#141413]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="featured-tab-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#141413]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setCatalogueModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#141413] text-xs font-semibold hover:bg-[#141413] hover:text-[#FAF8F4] transition-colors cursor-pointer"
          >
            <span>Open Complete Searchable Catalogue ({products.length} Products)</span>
            <ArrowUpRight className="w-4 h-4" />
          </motion.button>
        </div>
      </section>

      {/* 3. Three Architectural Divisions */}
      <section className="bg-[#141413] text-[#FAF8F4] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl mb-12"
          >
            <div className="text-xs tracking-wider text-[#D4B475]">Integrated Divisions</div>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-balance">
              Three disciplines under one architectural roof.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Kitchen & Home Large Panel */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 group relative overflow-hidden border border-[#2A2823] bg-[#0C0C0B] flex flex-col justify-end min-h-[420px]"
            >
              <LuxuryImage
                src={siteContent?.kitchenImageUrl || '/src/assets/images/kitchen_atelier_banner_1796610459475.jpg'}
                alt="Kitchen and Home Architectural Appliances"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/45 to-transparent" />
              <div className="relative z-10 p-8 sm:p-10">
                <div className="text-xs text-[#D4B475]">01 · Kitchen & Home</div>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Appliances, Forged Cookware & Culinary Utensils
                </h3>
                <p className="mt-2 max-w-lg text-sm text-[#D8D3C8]">
                  Flush Schott Ceran induction hobs, Swiss steam ovens, and tri-ply vessels engineered for minimalist kitchens.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('kitchen')}
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#D4B475] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Explore Kitchen & Home</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>

            {/* Right Column Stack */}
            <div className="lg:col-span-5 flex flex-col gap-6 lg:gap-8">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 group relative overflow-hidden border border-[#2A2823] bg-[#0C0C0B] flex flex-col justify-end min-h-[240px]"
              >
                <LuxuryImage
                  src={siteContent?.buildingImageUrl || '/src/assets/images/building_brass_manifolds_1796610460308.jpg'}
                  alt="Building Solutions Pipes, Manifolds and Mixers"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/55 to-transparent" />
                <div className="relative z-10 p-7">
                  <div className="text-xs text-[#D4B475]">02 · Building Solutions</div>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold">
                    Pipes, Tubes, Mixers & Sanitaryware
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate('building')}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#D4B475] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Explore Building Solutions</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 group relative overflow-hidden border border-[#2A2823] bg-[#0C0C0B] flex flex-col justify-end min-h-[240px]"
              >
                <LuxuryImage
                  src={siteContent?.showroomImageUrl || '/src/assets/images/brand_showroom_gallery_1796610459925.jpg'}
                  alt="VÉRIANO Brand Showrooms"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/55 to-transparent" />
                <div className="relative z-10 p-7">
                  <div className="text-xs text-[#D4B475]">03 · Partner Houses</div>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold">
                    European & Atelier Brand Collections
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate('brands')}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#D4B475] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Discover Our Brands</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Partner Houses Strip */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E0D4]">
          <div>
            <div className="text-xs tracking-wider text-[#7A746A]">Global Alliances</div>
            <h2 className="mt-1 font-display text-3xl font-semibold">Partner Houses</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('brands')}
            className="text-xs font-semibold text-[#141413] hover:text-[#B89352] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Brand Dossiers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {brands.map((brand, idx) => (
            <motion.button
              key={brand.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -3 }}
              onClick={() => navigate('brands')}
              className="p-5 bg-white border border-[#E6E0D4] text-left hover:border-[#B89352] transition-colors cursor-pointer"
            >
              <div className="font-mono text-xs text-[#B89352]">{brand.logoInitials}</div>
              <div className="mt-2 font-display text-xl font-semibold text-[#141413]">
                {brand.name}
              </div>
              <div className="mt-1 text-xs text-[#6D685E]">{brand.origin}</div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
}
