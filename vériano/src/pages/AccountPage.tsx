import React, { useEffect, useState } from 'react';
import { LogOut, Package, Shield, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';
import { formatInr } from '../utils/format';

export function AccountPage() {
  const { user, authToken, setAuthSession, logout, navigate, showToast } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Profile & orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCompany, setProfileCompany] = useState('');
  const [profileGstin, setProfileGstin] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profileState, setProfileState] = useState('');
  const [profilePincode, setProfilePincode] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileCompany(user.companyName || '');
      setProfileGstin(user.gstin || '');
      setProfileAddress(user.address || '');
      setProfileCity(user.city || '');
      setProfileState(user.state || '');
      setProfilePincode(user.pincode || '');

      if (authToken) {
        fetch('/api/customer/orders', {
          headers: { Authorization: `Bearer ${authToken}` },
        })
          .then((r) => (r.ok ? r.json() : []))
          .then((data) => setOrders(Array.isArray(data) ? data : []))
          .catch(() => setOrders([]));
      }
    }
  }, [user, authToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, phone, password, companyName, gstin };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      setAuthSession(data.user, data.token);
      showToast(mode === 'login' ? 'Welcome back to VÉRIANO' : 'Account created');
    } catch (err: any) {
      setError(err?.message || 'Authentication error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setSavingProfile(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          companyName: profileCompany,
          gstin: profileGstin,
          address: profileAddress,
          city: profileCity,
          state: profileState,
          pincode: profilePincode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update profile');
      setAuthSession(data.user, authToken);
      showToast('Client profile updated');
    } catch (err: any) {
      showToast(err?.message || 'Update failed');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-[#FAF8F4] text-[#141413] py-16 lg:py-24">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="bg-white border border-[#E6E0D4] p-7 sm:p-10">
            <div className="text-xs tracking-wider text-[#B89352] font-semibold">
              Client Portal
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold">
              {mode === 'login' ? 'Client Sign In' : 'Create Client Account'}
            </h1>
            <p className="mt-2 text-xs text-[#6D685E]">
              Manage saved architectural delivery addresses, GSTIN details, and Razorpay order history.
            </p>

            <div className="mt-6 flex p-1 bg-[#EFEAE0] border border-[#E2DBCD]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                  mode === 'login' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-medium cursor-pointer ${
                  mode === 'register' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">Full Name *</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">Phone *</label>
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98200 12345"
                        className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4940] mb-1">Company / Studio</label>
                      <input
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4E4940] mb-1">GSTIN (Optional)</label>
                    <input
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      placeholder="27AAACS1234F1Z5"
                      className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm font-mono uppercase focus:outline-none focus:border-[#B89352]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-[#4E4940] mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4E4940] mb-1">Password *</label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm focus:outline-none focus:border-[#B89352]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#141413] text-[#FAF8F4] text-sm font-semibold hover:bg-[#B89352] hover:text-[#0C0C0B] transition-colors cursor-pointer"
              >
                {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-[#E6E0D4] flex items-center justify-between text-xs">
              <span className="text-[#6D685E]">Staff or Administrator?</span>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#141413] hover:text-[#B89352] cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-[#B89352]" />
                <span>Open Enterprise Admin & CRM</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] text-[#141413] py-14 lg:py-20">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E6E0D4]">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6D685E]">
              <UserCheck className="w-4 h-4 text-[#B89352]" />
              <span>{user.email}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{user.role.replace('_', ' ')}</span>
            </div>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">
              Welcome, {user.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {user.role !== 'customer' && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="px-4 py-2.5 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold cursor-pointer"
              >
                Open Admin CRM
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D4CEC2] bg-white text-xs font-medium hover:border-[#141413] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Profile Editor */}
          <div className="lg:col-span-5 bg-white border border-[#E6E0D4] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold mb-5">Saved Billing & Site Profile</h2>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#4E4940] mb-1">Full Name</label>
                <input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4E4940] mb-1">Phone</label>
                  <input
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4E4940] mb-1">GSTIN</label>
                  <input
                    value={profileGstin}
                    onChange={(e) => setProfileGstin(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm font-mono uppercase"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4E4940] mb-1">Company / Studio</label>
                <input
                  value={profileCompany}
                  onChange={(e) => setProfileCompany(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4E4940] mb-1">Delivery Address</label>
                <input
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  value={profileCity}
                  onChange={(e) => setProfileCity(e.target.value)}
                  placeholder="City"
                  className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                />
                <input
                  value={profileState}
                  onChange={(e) => setProfileState(e.target.value)}
                  placeholder="State"
                  className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                />
                <input
                  value={profilePincode}
                  onChange={(e) => setProfilePincode(e.target.value)}
                  placeholder="PIN"
                  className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full h-11 bg-[#141413] text-[#FAF8F4] text-xs font-semibold hover:bg-[#B89352] hover:text-[#0C0C0B] transition-colors cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>

          {/* Orders History */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#B89352]" />
              <h2 className="font-display text-2xl font-semibold">Order History</h2>
            </div>

            {orders.length === 0 ? (
              <div className="p-10 bg-white border border-[#E6E0D4] text-center">
                <p className="text-sm text-[#6D685E]">You have not placed any orders under this account yet.</p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-white border border-[#E6E0D4] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0D4] pb-3">
                    <div>
                      <div className="font-mono text-sm font-semibold">{order.orderNumber}</div>
                      <div className="text-xs text-[#6D685E]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        · {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-base font-semibold tabular-nums">
                        {formatInr(order.totalInr)}
                      </div>
                      <div className="text-xs font-medium text-[#B89352] capitalize">
                        {order.orderStatus}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex justify-between">
                        <span>{item.name} × {item.quantity}</span>
                        <span className="font-mono tabular-nums">{formatInr(item.totalInr)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
