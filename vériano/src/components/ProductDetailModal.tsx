import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Minus, Plus, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, formatInr } from '../utils/format';
import { LuxuryImage } from './LuxuryImage';

export function ProductDetailModal() {
  const { selectedProduct, setSelectedProduct, addToCart, setCartOpen, siteContent } = useApp();
  const [qty, setQty] = useState(1);

  const whatsappUrl = selectedProduct
    ? buildWhatsAppUrl(
        siteContent?.whatsappNumber || '919820012345',
        `Hello VÉRIANO Concierge, I would like technical specifications and project pricing for ${selectedProduct.name} (SKU: ${selectedProduct.sku}).`
      )
    : '#';

  return (
    <AnimatePresence>
      {selectedProduct && (
        <motion.div
          key={selectedProduct.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 md:p-8 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
          onClick={() => {
            setSelectedProduct(null);
            setQty(1);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl bg-[#FAF8F4] text-[#141413] border border-[#E6E0D4] shadow-2xl overflow-hidden my-auto"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedProduct(null);
                setQty(1);
              }}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-10 w-10 h-10 flex items-center justify-center bg-white/90 text-[#141413] border border-[#E6E0D4] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 bg-[#141413] min-h-[320px] overflow-hidden">
                <LuxuryImage
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 p-6 md:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D685E]">
                    <span>{selectedProduct.brandName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProduct.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedProduct.sku}</span>
                  </div>

                  <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold leading-tight tracking-tight text-[#141413]">
                    {selectedProduct.name}
                  </h2>

                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="font-mono text-2xl font-medium tabular-nums text-[#141413]">
                      {formatInr(selectedProduct.priceInr)}
                    </span>
                    {selectedProduct.mrpInr > selectedProduct.priceInr && (
                      <span className="font-mono text-sm line-through tabular-nums text-[#8C867B]">
                        {formatInr(selectedProduct.mrpInr)}
                      </span>
                    )}
                    <span className="text-xs text-[#6D685E]">Incl. architectural support · +18% GST at checkout</span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#423E38]">
                    {selectedProduct.description}
                  </p>

                  <div className="mt-6 border-t border-[#E6E0D4] pt-5 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="text-[#7A746A]">Finish</div>
                      <div className="mt-0.5 font-medium text-[#141413]">{selectedProduct.finish}</div>
                    </div>
                    <div>
                      <div className="text-[#7A746A]">Dimensions</div>
                      <div className="mt-0.5 font-medium text-[#141413]">{selectedProduct.dimensions}</div>
                    </div>
                    <div>
                      <div className="text-[#7A746A]">Material</div>
                      <div className="mt-0.5 font-medium text-[#141413]">{selectedProduct.material}</div>
                    </div>
                    <div>
                      <div className="text-[#7A746A]">Availability</div>
                      <div className="mt-0.5 font-medium text-[#141413] tabular-nums">
                        {selectedProduct.stock > 0 ? `${selectedProduct.stock} units ready` : 'Made to order'}
                      </div>
                    </div>
                  </div>

                  {Object.keys(selectedProduct.specs || {}).length > 0 && (
                    <div className="mt-5 border-t border-[#E6E0D4] pt-4">
                      <div className="text-xs font-semibold text-[#141413] mb-2.5">
                        Engineering Specifications
                      </div>
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                        {Object.entries(selectedProduct.specs).map(([key, val]) => (
                          <div key={key} className="flex flex-col">
                            <dt className="text-[#7A746A]">{key}</dt>
                            <dd className="font-medium text-[#141413]">{val}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-5 border-t border-[#E6E0D4] space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center border border-[#D4CEC2] bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-10 h-11 flex items-center justify-center hover:bg-[#FAF8F4] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center font-mono text-sm tabular-nums">{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty((q) => Math.min(Math.max(1, selectedProduct.stock), q + 1))}
                        className="w-10 h-11 flex items-center justify-center hover:bg-[#FAF8F4] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      disabled={selectedProduct.stock <= 0}
                      onClick={() => {
                        addToCart(selectedProduct, qty);
                        setSelectedProduct(null);
                        setCartOpen(true);
                        setQty(1);
                      }}
                      className="flex-1 min-w-[180px] h-11 px-6 bg-[#141413] text-[#FAF8F4] text-sm font-medium hover:bg-[#B89352] hover:text-[#0C0C0B] transition-colors disabled:opacity-40 whitespace-nowrap cursor-pointer"
                    >
                      Add to Bag · {formatInr(selectedProduct.priceInr * qty)}
                    </motion.button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#5C574F]">
                      <ShieldCheck className="w-4 h-4 text-[#B89352]" />
                      {selectedProduct.warrantyYears}-Year Structural & Finish Warranty
                    </span>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141413] hover:text-[#B89352] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#B89352]" />
                      <span>Enquire via WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
