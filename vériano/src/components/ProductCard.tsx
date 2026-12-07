import { motion } from 'motion/react';
import { ArrowUpRight, Plus } from 'lucide-react';
import type { Product } from '../types';
import { useApp } from '../context/AppContext';
import { formatInr } from '../utils/format';
import { LuxuryImage } from './LuxuryImage';

interface ProductCardProps {
  product: Product;
  darkSurface?: boolean;
  index?: number;
}

export function ProductCard({ product, darkSurface = false, index = 0 }: ProductCardProps) {
  const { setSelectedProduct, addToCart } = useApp();

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -3 }}
      className={`group relative flex flex-col border transition-shadow duration-300 ${
        darkSurface
          ? 'bg-[#161614] border-[#2A2823] text-[#FAF8F4] hover:border-[#B89352]/60 hover:shadow-[0_14px_34px_rgba(0,0,0,0.45)]'
          : 'bg-white border-[#E6E0D4] text-[#141413] hover:border-[#B89352]/60 hover:shadow-[0_14px_34px_rgba(20,20,19,0.08)]'
      }`}
    >
      <button
        type="button"
        onClick={() => setSelectedProduct(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#141413] text-left focus-visible:outline-2 focus-visible:outline-[#B89352] cursor-pointer"
      >
        <LuxuryImage
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        {/* Subtle champagne hairline sweep on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B89352] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left ease-out"
        />
        <span className="sr-only">Inspect {product.name}</span>
      </button>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div
            className={`flex items-center gap-2 text-xs tracking-wide ${
              darkSurface ? 'text-[#A8A295]' : 'text-[#6D685E]'
            }`}
          >
            <span>{product.brandName}</span>
            <span aria-hidden="true">·</span>
            <span>{product.category}</span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedProduct(product)}
            className="mt-2 block text-left focus-visible:outline-2 focus-visible:outline-[#B89352] cursor-pointer"
          >
            <h3 className="font-display text-xl font-semibold leading-snug tracking-tight group-hover:text-[#B89352] transition-colors duration-200">
              {product.name}
            </h3>
          </button>

          <p
            className={`mt-1.5 text-xs leading-relaxed ${
              darkSurface ? 'text-[#B5B0A4]' : 'text-[#5C574F]'
            }`}
          >
            {product.finish} · {product.warrantyYears}-Yr Warranty
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-current/10 flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-sm font-medium tabular-nums">
              {formatInr(product.priceInr)}
            </div>
            {product.mrpInr > product.priceInr && (
              <div
                className={`font-mono text-[11px] line-through tabular-nums ${
                  darkSurface ? 'text-[#7B766C]' : 'text-[#8C867B]'
                }`}
              >
                {formatInr(product.mrpInr)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setSelectedProduct(product)}
              className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                darkSurface
                  ? 'border-[#32302A] text-[#FAF8F4] hover:border-[#B89352]'
                  : 'border-[#DCD5C7] text-[#141413] hover:border-[#141413]'
              }`}
            >
              <span>Specs</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#B89352] text-[#0C0C0B] hover:bg-[#C9A461] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{product.stock > 0 ? 'Add' : 'Sold Out'}</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
