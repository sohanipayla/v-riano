import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/format';

export function ContactPage() {
  const { siteContent, showToast } = useApp();
  const [enquiryType, setEnquiryType] = useState<'general' | 'business' | 'distributor'>('general');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [city, setCity] = useState('');
  const [divisionInterest, setDivisionInterest] = useState('Sanitaryware & Bath Architecture');
  const [budgetRange, setBudgetRange] = useState('₹5L – ₹15L');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          company: company || (enquiryType === 'general' ? 'Private Residence' : 'Corporate Entity'),
          city,
          enquiryType,
          divisionInterest,
          budgetRange,
          message,
          source: 'Contact Us Workspace',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry');
      setSubmittedRef(data.lead.id);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');
      showToast('Enquiry logged to our concierge CRM');
    } catch (err: any) {
      setError(err?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    siteContent?.whatsappNumber || '919820012345',
    `Hello VÉRIANO Concierge, I am enquiring regarding ${enquiryType === 'distributor' ? 'Distribution Partnership' : enquiryType === 'business' ? 'Project & Business Specification' : 'Architectural Products'}.`
  );

  return (
    <div className="bg-[#FAF8F4] text-[#141413] py-16 lg:py-24">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mb-12"
        >
          <div className="text-xs tracking-wider text-[#B89352] font-semibold">
            Concierge, Tenders & Partnerships
          </div>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight">
            Connect with VÉRIANO
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#5C574F] leading-relaxed">
            Every general enquiry, architectural BOQ tender, and distribution application is routed directly to our regional specification directors.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7 bg-white border border-[#E6E0D4] p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] border border-[#E2DBCD] mb-8">
              {[
                { id: 'general', label: 'General Enquiry' },
                { id: 'business', label: 'Business & Tenders' },
                { id: 'distributor', label: 'Distribution Partnership' },
              ].map((tab) => {
                const active = enquiryType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setEnquiryType(tab.id as any);
                      setSubmittedRef(null);
                    }}
                    className={`relative flex-1 px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'text-[#FAF8F4]' : 'text-[#5C574F] hover:text-[#141413]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="contact-tab-bg"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 bg-[#141413]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {submittedRef ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 bg-[#FAF8F4] border border-[#E6E0D4] space-y-4"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                  <h2 className="font-display text-2xl font-semibold">Enquiry Logged</h2>
                </div>
                <p className="text-sm text-[#4E4940]">
                  Thank you. Your enquiry has been registered in our CRM under reference{' '}
                  <span className="font-mono font-medium text-[#141413]">{submittedRef}</span>. A regional director will respond within 4 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="px-5 py-2.5 bg-[#141413] text-white text-xs font-semibold cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">Full Name *</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Malhotra"
                      className="w-full h-11 px-3.5 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">Work or Personal Email *</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@studio.in"
                      className="w-full h-11 px-3.5 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">Phone / WhatsApp *</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full h-11 px-3.5 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">
                      {enquiryType === 'distributor' ? 'Showroom / Company Name *' : 'Firm / Residence Name'}
                    </label>
                    <input
                      required={enquiryType !== 'general'}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Architectural Studio / Company"
                      className="w-full h-11 px-3.5 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">Division Interest</label>
                    <select
                      value={divisionInterest}
                      onChange={(e) => setDivisionInterest(e.target.value)}
                      className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    >
                      <option>Sanitaryware & Bath Architecture</option>
                      <option>Kitchen & Home Appliances</option>
                      <option>Building Solutions & Piping</option>
                      <option>Full Portfolio</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">Estimated Volume</label>
                    <select
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    >
                      <option>₹2L – ₹5L</option>
                      <option>₹5L – ₹15L</option>
                      <option>₹15L – ₹50L</option>
                      <option>₹50L+ Commercial / Distributor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">City</label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai / Delhi / Bengaluru"
                      className="w-full h-11 px-3.5 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4E4940] mb-1">
                    Project Brief / Requirements *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share suite count, finish preferences, showroom square footage, or technical queries..."
                    className="w-full p-3.5 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                  />
                </div>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  disabled={submitting}
                  className="w-full h-12 bg-[#141413] text-[#FAF8F4] text-sm font-semibold hover:bg-[#B89352] hover:text-[#0C0C0B] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Submitting to Concierge CRM...' : 'Submit Enquiry'}
                </motion.button>
              </form>
            )}
          </div>

          {/* Right Info & WhatsApp Concierge */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 bg-[#141413] text-[#FAF8F4] border border-[#2A2823]">
              <div className="text-xs font-semibold tracking-wider text-[#D4B475]">
                Instant Architectural Desk
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold">
                WhatsApp Direct Concierge
              </h2>
              <p className="mt-2 text-sm text-[#B5B0A4] leading-relaxed">
                Connect immediately with our specification desk for live inventory checks, CAD drawings, or showroom appointments.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2.5 px-5 py-3 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold hover:bg-[#C9A461] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open WhatsApp Concierge</span>
              </a>
            </div>

            <div className="p-8 bg-white border border-[#E6E0D4] space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#B89352] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Flagship Experience Gallery</div>
                  <div className="mt-1 text-[#5C574F] text-xs leading-relaxed">
                    {siteContent?.hqAddress}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#B89352] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Specification Hotline</div>
                  <div className="mt-1 font-mono text-xs text-[#5C574F]">
                    {siteContent?.contactPhone}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#B89352] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Trade & Tenders Email</div>
                  <div className="mt-1 text-xs text-[#5C574F]">
                    {siteContent?.contactEmail}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
