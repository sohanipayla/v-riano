import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Award, Building2, CheckCircle2, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LuxuryImage } from '../components/LuxuryImage';

const MILESTONES = [
  {
    year: '1998',
    title: 'Milan & Mumbai Foundry Alliance',
    summary:
      'Established our inaugural architectural brassware and dolomite casting studio, introducing vacuum PVD champagne finishes to luxury Indian residences.',
  },
  {
    year: '2009',
    title: 'Stuttgart & Modena Hydro-Engineering',
    summary:
      'Formed long-term OEM partnerships with Kronos Thermik and Lucca Ceramica to deliver DIN-certified concealed manifolds and rimless ceramics.',
  },
  {
    year: '2018',
    title: 'Zurich Culinary Atelier Division',
    summary:
      'Expanded into flush Schott Ceran induction hobs, combi-steam ovens, and tri-ply forged cookware under Aethel Culinary.',
  },
  {
    year: '2026',
    title: '4 Experience Galleries & 340+ Practices',
    summary:
      'Operating live hydraulic wet-testing showrooms across Mumbai, New Delhi, Bengaluru, and Hyderabad with pan-India white-glove logistics.',
  },
];

export function AboutPage() {
  const { siteContent, navigate } = useApp();
  const [activeYear, setActiveYear] = useState(MILESTONES[0].year);

  const activeMilestone = MILESTONES.find((m) => m.year === activeYear) || MILESTONES[0];

  return (
    <div className="bg-[#FAF8F4] text-[#141413]">
      {/* Header Banner */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 pt-16 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <div className="text-xs tracking-wider text-[#B89352] font-semibold">
            Company Profile · Established 1998
          </div>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.06] text-balance">
            Engineering silence, stone, and culinary precision.
          </h1>
          <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#4E4940]">
            {siteContent?.aboutProfile}
          </p>
        </motion.div>
      </section>

      {/* Showroom Hero Frame */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="aspect-[16/9] max-h-[560px] w-full overflow-hidden border border-[#E6E0D4] bg-[#141413]"
        >
          <LuxuryImage
            src={siteContent?.aboutImageUrl || '/src/assets/images/brand_showroom_gallery_1796610459925.jpg'}
            alt="VÉRIANO Flagship Architectural Gallery"
            className="h-full w-full object-cover"
          />
        </motion.div>
      </section>

      {/* Vision & Mission */}
      <section className="bg-[#141413] text-[#FAF8F4] py-20">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="p-8 sm:p-10 border border-[#2A2823] bg-[#191816]"
          >
            <div className="text-xs font-semibold tracking-wider text-[#D4B475]">01 · Vision</div>
            <h2 className="mt-3 font-display text-3xl font-semibold">
              Architectural Permanence
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#D8D3C8]">
              {siteContent?.aboutVision}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="p-8 sm:p-10 border border-[#2A2823] bg-[#191816]"
          >
            <div className="text-xs font-semibold tracking-wider text-[#D4B475]">02 · Mission</div>
            <h2 className="mt-3 font-display text-3xl font-semibold">
              Foundry-to-Site Precision
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#D8D3C8]">
              {siteContent?.aboutMission}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Interactive Heritage Timeline */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 pt-20 pb-10">
        <div className="text-xs tracking-wider text-[#7A746A]">Chronology</div>
        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">
          Heritage & Engineering Milestones
        </h2>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {MILESTONES.map((m) => {
            const active = m.year === activeYear;
            return (
              <button
                key={m.year}
                type="button"
                onClick={() => setActiveYear(m.year)}
                className={`relative p-4 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-[#FAF8F4] border-[#141413]'
                    : 'bg-white text-[#141413] border-[#E6E0D4] hover:border-[#B89352]'
                }`}
              >
                <div className="font-mono text-lg font-semibold text-[#B89352]">{m.year}</div>
                <div className="mt-1 text-xs font-medium truncate">{m.title}</div>
                {active && (
                  <motion.span
                    layoutId="timeline-bar"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B89352]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeMilestone.year}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mt-4 p-8 bg-white border border-[#E6E0D4]"
          >
            <div className="font-mono text-xs text-[#B89352]">{activeMilestone.year}</div>
            <h3 className="mt-1 font-display text-2xl font-semibold">{activeMilestone.title}</h3>
            <p className="mt-2 max-w-2xl text-sm text-[#4E4940] leading-relaxed">
              {activeMilestone.summary}
            </p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Certifications & Reach */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Award,
              title: 'European Standards',
              desc: 'Every valve core and piping coil complies with DIN EN ISO 21003, BS EN 1111, and WRAS potable water safety mandates.',
            },
            {
              icon: Building2,
              title: '4 Experience Galleries',
              desc: 'Live hydraulic wet-testing studios in Mumbai, New Delhi, Bengaluru, and Hyderabad for architects and homeowners.',
            },
            {
              icon: Globe,
              title: 'White-Glove Aftercare',
              desc: 'Dedicated regional engineers handle site pressure calibration, spare Vernet cartridges, and 25-year warranty stewardship.',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="p-7 bg-white border border-[#E6E0D4]"
              >
                <Icon className="w-6 h-6 text-[#B89352]" strokeWidth={1.5} />
                <h3 className="mt-4 font-display text-2xl font-semibold">{card.title}</h3>
                <p className="mt-2 text-sm text-[#5C574F] leading-relaxed">{card.desc}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-14 p-8 sm:p-10 bg-white border border-[#E6E0D4] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6D685E]">
              <CheckCircle2 className="w-4 h-4 text-[#B89352]" />
              <span>Specification & Trade Support</span>
            </div>
            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
              Planning a residential villa or hospitality development?
            </h3>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('contact')}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#141413] text-[#FAF8F4] text-xs font-semibold hover:bg-[#B89352] hover:text-[#0C0C0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Request Architectural Dossier</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </section>
    </div>
  );
}
