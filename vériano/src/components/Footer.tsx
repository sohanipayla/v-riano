import { MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/format';

export function Footer() {
  const { siteContent, navigate } = useApp();

  const whatsappUrl = buildWhatsAppUrl(
    siteContent?.whatsappNumber || '919820012345',
    'Hello VÉRIANO Architectural Concierge, I would like assistance with your collections.'
  );

  return (
    <footer className="bg-[#0C0C0B] text-[#FAF8F4] border-t border-[#26241F]">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          <div className="md:col-span-5">
            <div className="font-display text-3xl tracking-[0.18em] font-semibold text-[#FAF8F4]">
              {siteContent?.brandName || 'VÉRIANO'}
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8A295]">
              {siteContent?.aboutProfile ||
                'Architectural sanitaryware, European culinary instruments, and precision building fluid systems engineered for luxury residences and hospitality.'}
            </p>
            <div className="mt-6">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#32302A] text-xs font-medium text-[#D4B475] hover:border-[#B89352] hover:bg-[#161614] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Architectural Concierge</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3 text-sm">
            <div className="text-xs font-semibold tracking-wider text-[#B89352]">Divisions</div>
            <ul className="space-y-2.5 text-[#B5B0A4]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Architectural Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('kitchen')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Kitchen & Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('building')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Building Solutions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('brands')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Our Brands
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3 text-sm">
            <div className="text-xs font-semibold tracking-wider text-[#B89352]">Enterprise</div>
            <ul className="space-y-2.5 text-[#B5B0A4]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Distributors & Tenders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Customer Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Admin & CRM Console
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <div className="text-xs font-semibold tracking-wider text-[#B89352]">Flagship Gallery</div>
            <p className="text-[#B5B0A4] leading-relaxed">
              {siteContent?.hqAddress ||
                'Vérano House, 18 Raghuvanshi Mills Compound, Lower Parel, Mumbai 400013'}
            </p>
            <div className="text-[#FAF8F4] font-mono text-xs pt-1">
              {siteContent?.contactPhone || '+91 22 4890 2200'}
            </div>
            <div className="text-[#A8A295] text-xs">
              {siteContent?.contactEmail || 'concierge@veriano-living.com'}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#26241F] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7B766C]">
          <div>
            © {new Date().getFullYear()} {siteContent?.brandName || 'VÉRIANO'} Living Systems Pvt. Ltd. All rights reserved.
          </div>
          <div className="flex items-center gap-3">
            <span>ISO 9001:2015</span>
            <span aria-hidden="true">·</span>
            <span>WRAS Certified</span>
            <span aria-hidden="true">·</span>
            <span>Razorpay Secured INR Checkout</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
