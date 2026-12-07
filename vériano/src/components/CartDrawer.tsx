import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';
import { formatInr } from '../utils/format';
import { LuxuryImage } from './LuxuryImage';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    user,
    authToken,
    siteContent,
    refreshBootstrap,
    showToast,
  } = useApp();

  const [step, setStep] = useState<'bag' | 'checkout' | 'razorpay_sandbox' | 'receipt'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [gstin, setGstin] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [pendingRzpOrderId, setPendingRzpOrderId] = useState('');
  const [sandboxMethod, setSandboxMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setCustomerEmail((prev) => prev || user.email || '');
      setCustomerPhone((prev) => prev || user.phone || '');
      setShippingAddress((prev) => prev || user.address || '');
      setCity((prev) => prev || user.city || '');
      setStateName((prev) => prev || user.state || '');
      setPincode((prev) => prev || user.pincode || '');
      setGstin((prev) => prev || user.gstin || '');
    }
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + item.product.priceInr * item.quantity, 0);
  const gst = Math.round(subtotal * 0.18);
  const freeThreshold = siteContent?.freeShippingThresholdInr ?? 50000;
  const shipping = subtotal === 0 || subtotal >= freeThreshold ? 0 : 1800;
  const total = subtotal + gst + shipping;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          city,
          state: stateName,
          pincode,
          gstin,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Checkout failed');
      }

      if (paymentMethod === 'cod') {
        setConfirmedOrder(data.order);
        clearCart();
        await refreshBootstrap();
        setStep('receipt');
        showToast(`Order ${data.order.orderNumber} confirmed`);
        return;
      }

      const rzpInfo = data.razorpay as {
        mode: 'live' | 'sandbox';
        keyId: string;
        razorpayOrderId: string;
        amountPaise: number;
        currency: string;
      };

      if (rzpInfo.mode === 'live') {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error('Unable to load Razorpay Checkout SDK.');
        }
        const rzp = new window.Razorpay({
          key: rzpInfo.keyId,
          amount: rzpInfo.amountPaise,
          currency: 'INR',
          name: siteContent?.brandName || 'VÉRIANO',
          description: `Order ${data.order.orderNumber}`,
          order_id: rzpInfo.razorpayOrderId,
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: customerPhone,
          },
          theme: { color: '#B89352' },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: data.order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                mode: 'live',
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              setConfirmedOrder(verifyData.order);
              clearCart();
              await refreshBootstrap();
              setStep('receipt');
              showToast('Razorpay payment verified');
            } else {
              setError(verifyData.error || 'Payment verification failed');
            }
          },
        });
        rzp.open();
      } else {
        setPendingOrder(data.order);
        setPendingRzpOrderId(rzpInfo.razorpayOrderId);
        setStep('razorpay_sandbox');
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to process checkout');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxAuthorize = async () => {
    if (!pendingOrder) return;
    setSubmitting(true);
    setError('');
    try {
      const paymentId = `pay_rzp_${sandboxMethod.toLowerCase()}_${Date.now().toString(36)}`;
      const res = await fetch('/api/payments/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: pendingOrder.id,
          razorpayOrderId: pendingRzpOrderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: 'sandbox_verified_payment',
          mode: 'sandbox',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payment verification failed');

      setConfirmedOrder(data.order);
      clearCart();
      await refreshBootstrap();
      setStep('receipt');
      showToast(`Order ${data.order.orderNumber} paid via Razorpay`);
    } catch (err: any) {
      setError(err?.message || 'Payment verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  const closeDrawer = () => {
    setCartOpen(false);
    if (step === 'receipt') {
      setStep('bag');
      setConfirmedOrder(null);
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          onClick={closeDrawer}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FAF8F4] text-[#141413] h-full flex flex-col border-l border-[#E6E0D4] shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-[#E6E0D4] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#B89352]" />
                <div>
                  <h2 className="font-display text-2xl font-semibold leading-none">
                    {step === 'bag' && 'Architectural Bag'}
                    {step === 'checkout' && 'Shipping & Billing'}
                    {step === 'razorpay_sandbox' && 'Razorpay India Checkout'}
                    {step === 'receipt' && 'Order Confirmed'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="w-10 h-10 flex items-center justify-center border border-[#E6E0D4] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {error && (
                <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-xs text-red-800">
                  {error}
                </div>
              )}

              {step === 'bag' && (
                <>
                  {cart.length === 0 ? (
                    <div className="py-20 text-center">
                      <p className="font-display text-2xl text-[#141413]">Your bag is currently empty</p>
                      <p className="mt-2 text-sm text-[#6D685E]">
                        Select fixtures, culinary systems, or manifold assemblies from our divisions.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map(({ product, quantity }) => (
                        <motion.div
                          layout
                          key={product.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="flex gap-4 p-4 bg-white border border-[#E6E0D4]"
                        >
                          <div className="w-24 h-20 bg-[#141413] shrink-0 overflow-hidden">
                            <LuxuryImage
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[11px] text-[#6D685E]">
                              {product.brandName} · {product.sku}
                            </div>
                            <div className="font-display text-lg font-semibold leading-snug truncate">
                              {product.name}
                            </div>
                            <div className="mt-1 font-mono text-xs tabular-nums text-[#4E4940]">
                              {formatInr(product.priceInr)} each
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                              <div className="inline-flex items-center border border-[#D4CEC2]">
                                <button
                                  type="button"
                                  aria-label="Decrease quantity"
                                  onClick={() => updateCartQuantity(product.id, quantity - 1)}
                                  className="w-8 h-8 flex items-center justify-center hover:bg-[#FAF8F4] cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center font-mono text-xs tabular-nums">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Increase quantity"
                                  onClick={() => updateCartQuantity(product.id, quantity + 1)}
                                  className="w-8 h-8 flex items-center justify-center hover:bg-[#FAF8F4] cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="flex items-center gap-3">
                                <span className="font-mono text-sm font-medium tabular-nums">
                                  {formatInr(product.priceInr * quantity)}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Remove ${product.name}`}
                                  onClick={() => removeFromCart(product.id)}
                                  className="text-[#8C867B] hover:text-red-700 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">Full Name *</label>
                      <input
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Aarav Singhania"
                        className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">Phone (India) *</label>
                      <input
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98201 44120"
                        className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">Email Address *</label>
                      <input
                        required
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="client@residence.in"
                        className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">GSTIN (Optional B2B)</label>
                      <input
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value)}
                        placeholder="27AAACS1234F1Z5"
                        className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm font-mono uppercase focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">Delivery Street Address *</label>
                    <input
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Floor, Building, Street / Site Name"
                      className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">City *</label>
                      <input
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Mumbai"
                        className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">State *</label>
                      <input
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        placeholder="Maharashtra"
                        className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">PIN Code *</label>
                      <input
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="400013"
                        className="w-full h-11 px-3 bg-white border border-[#D4CEC2] text-sm font-mono focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E6E0D4]">
                    <div className="text-xs font-semibold text-[#141413] mb-2.5">Payment Method</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('razorpay')}
                        className={`p-3.5 text-left border transition-colors cursor-pointer ${
                          paymentMethod === 'razorpay'
                            ? 'border-[#141413] bg-white'
                            : 'border-[#E6E0D4] bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">Razorpay India (INR)</span>
                          <CreditCard className="w-4 h-4 text-[#B89352]" />
                        </div>
                        <div className="mt-1 text-[11px] text-[#6D685E]">
                          UPI, Cards, NetBanking & Corporate Cards
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-3.5 text-left border transition-colors cursor-pointer ${
                          paymentMethod === 'cod'
                            ? 'border-[#141413] bg-white'
                            : 'border-[#E6E0D4] bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">Cash / Site Delivery</span>
                          <ShieldCheck className="w-4 h-4 text-[#B89352]" />
                        </div>
                        <div className="mt-1 text-[11px] text-[#6D685E]">
                          Pay upon white-glove architectural delivery
                        </div>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {step === 'razorpay_sandbox' && pendingOrder && (
                <div className="bg-white border border-[#E6E0D4] p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-[#E6E0D4] pb-4">
                    <div>
                      <div className="text-xs text-[#6D685E]">Razorpay INR Gateway · Test Mode</div>
                      <div className="font-display text-2xl font-semibold mt-0.5">
                        {formatInr(pendingOrder.totalInr)}
                      </div>
                    </div>
                    <Lock className="w-5 h-5 text-[#B89352]" />
                  </div>

                  <div className="text-xs text-[#5C574F] space-y-1">
                    <div>Order Reference: <span className="font-mono text-[#141413]">{pendingOrder.orderNumber}</span></div>
                    <div>Razorpay Order ID: <span className="font-mono text-[#141413]">{pendingRzpOrderId}</span></div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold mb-2">Select Instrument</div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['UPI', 'Card', 'NetBanking'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setSandboxMethod(m)}
                          className={`py-2.5 text-xs font-medium border cursor-pointer ${
                            sandboxMethod === m
                              ? 'bg-[#141413] text-white border-[#141413]'
                              : 'bg-[#FAF8F4] text-[#141413] border-[#D4CEC2]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSandboxAuthorize}
                    className="w-full h-12 bg-[#B89352] text-[#0C0C0B] text-sm font-semibold hover:bg-[#C9A461] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {submitting
                      ? 'Verifying HMAC Signature...'
                      : `Authorize ${formatInr(pendingOrder.totalInr)} via ${sandboxMethod}`}
                  </button>
                </div>
              )}

              {step === 'receipt' && confirmedOrder && (
                <div className="bg-white border border-[#E6E0D4] p-6 space-y-5">
                  <div className="flex items-start gap-3 pb-4 border-b border-[#E6E0D4]">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-2xl font-semibold">
                        Order {confirmedOrder.orderNumber} Confirmed
                      </h3>
                      <p className="text-xs text-[#5C574F] mt-1">
                        {confirmedOrder.paymentMethod === 'razorpay'
                          ? `Razorpay Payment Verified (${confirmedOrder.razorpayPaymentId})`
                          : 'Confirmed for Cash on Site Delivery'}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs space-y-1.5 text-[#4E4940]">
                    <div><strong className="text-[#141413]">Client:</strong> {confirmedOrder.customerName}</div>
                    <div><strong className="text-[#141413]">Dispatch To:</strong> {confirmedOrder.shippingAddress}, {confirmedOrder.city}, {confirmedOrder.state} — {confirmedOrder.pincode}</div>
                    {confirmedOrder.gstin && (
                      <div><strong className="text-[#141413]">GSTIN:</strong> <span className="font-mono">{confirmedOrder.gstin}</span></div>
                    )}
                  </div>

                  <div className="border-t border-[#E6E0D4] pt-4 space-y-2 text-xs">
                    {confirmedOrder.items.map((item) => (
                      <div key={item.productId} className="flex justify-between gap-4">
                        <span>{item.name} × {item.quantity}</span>
                        <span className="font-mono tabular-nums">{formatInr(item.totalInr)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#E6E0D4] pt-3 space-y-1 text-xs">
                    <div className="flex justify-between text-[#5C574F]">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">{formatInr(confirmedOrder.subtotalInr)}</span>
                    </div>
                    <div className="flex justify-between text-[#5C574F]">
                      <span>GST (18%)</span>
                      <span className="font-mono tabular-nums">{formatInr(confirmedOrder.gstInr)}</span>
                    </div>
                    <div className="flex justify-between text-[#5C574F]">
                      <span>White-Glove Freight</span>
                      <span className="font-mono tabular-nums">
                        {confirmedOrder.shippingInr === 0 ? 'Complimentary' : formatInr(confirmedOrder.shippingInr)}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-sm pt-2 border-t border-[#E6E0D4]">
                      <span>Total Paid</span>
                      <span className="font-mono tabular-nums">{formatInr(confirmedOrder.totalInr)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            {(step === 'bag' || step === 'checkout') && cart.length > 0 && (
              <div className="p-6 bg-white border-t border-[#E6E0D4] space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#5C574F]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatInr(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C574F]">
                    <span>GST (18% Tax Invoice)</span>
                    <span className="font-mono tabular-nums">{formatInr(gst)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C574F]">
                    <span>
                      White-Glove Delivery {subtotal >= freeThreshold ? '(Complimentary)' : ''}
                    </span>
                    <span className="font-mono tabular-nums">
                      {shipping === 0 ? 'Free' : formatInr(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#E6E0D4]">
                    <span>Total (INR)</span>
                    <span className="font-mono tabular-nums">{formatInr(total)}</span>
                  </div>
                </div>

                {step === 'bag' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full h-12 bg-[#141413] text-[#FAF8F4] text-sm font-semibold hover:bg-[#B89352] hover:text-[#0C0C0B] transition-colors cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className="px-5 h-12 border border-[#D4CEC2] text-xs font-medium hover:border-[#141413] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="checkout-form"
                      disabled={submitting}
                      className="flex-1 h-12 bg-[#B89352] text-[#0C0C0B] text-sm font-semibold hover:bg-[#C9A461] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {submitting
                        ? 'Preparing Order...'
                        : paymentMethod === 'razorpay'
                        ? `Pay ${formatInr(total)} with Razorpay`
                        : `Confirm COD Order · ${formatInr(total)}`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
