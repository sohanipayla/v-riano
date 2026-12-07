import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Building,
  CheckSquare,
  Globe,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingCart,
  UserCog,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  AdminPermission,
  Brand,
  Category,
  Distributor,
  FollowUpTask,
  Lead,
  Order,
  Product,
  SiteContent,
  User,
} from '../types';
import { AdminAnalytics, type OverviewData } from '../components/admin/AdminAnalytics';
import { AdminCatalogPanel } from '../components/admin/AdminCatalogPanel';
import { AdminCrmPanel, type CustomerRecord } from '../components/admin/AdminCrmPanel';
import { AdminDistributorsPanel } from '../components/admin/AdminDistributorsPanel';
import { AdminOrdersPanel } from '../components/admin/AdminOrdersPanel';
import { AdminSettingsPanel } from '../components/admin/AdminSettingsPanel';
import { AdminTasksPanel } from '../components/admin/AdminTasksPanel';

type AdminTab =
  | 'analytics'
  | 'crm'
  | 'orders'
  | 'catalog'
  | 'distributors'
  | 'tasks'
  | 'employees'
  | 'cms';

const TAB_ITEMS: Array<{ id: AdminTab; label: string; perm: AdminPermission; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'analytics', label: 'Analytics & Reports', perm: 'analytics', icon: BarChart3 },
  { id: 'crm', label: 'CRM & Customers', perm: 'crm', icon: Users },
  { id: 'orders', label: 'Orders & Payments', perm: 'orders', icon: ShoppingCart },
  { id: 'catalog', label: 'Products & Categories', perm: 'catalog', icon: Package },
  { id: 'distributors', label: 'Distributors & Brands', perm: 'distributors', icon: Building },
  { id: 'tasks', label: 'Follow-Up Tasks', perm: 'tasks', icon: CheckSquare },
  { id: 'employees', label: 'Roles & Employees', perm: 'employees', icon: UserCog },
  { id: 'cms', label: 'Website CMS', perm: 'cms', icon: Globe },
];

export function AdminDashboardPage() {
  const {
    user,
    authToken,
    setAuthSession,
    logout,
    products,
    categories,
    brands,
    siteContent,
    refreshBootstrap,
    showToast,
  } = useApp();

  const [adminStatus, setAdminStatus] = useState<{
    usesEnvPasscode: boolean;
    claimed: boolean;
    adminEmail: string;
  } | null>(null);

  const [loginEmail, setLoginEmail] = useState('admin@veriano-living.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [tasks, setTasks] = useState<FollowUpTask[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);

  useEffect(() => {
    fetch('/api/auth/admin-status')
      .then((r) => r.json())
      .then((d) => {
        setAdminStatus(d);
        if (d.adminEmail) setLoginEmail(d.adminEmail);
      })
      .catch(() => null);
  }, []);

  const hasPerm = useCallback(
    (perm: AdminPermission) => {
      if (!user || user.role === 'customer') return false;
      if (user.role === 'super_admin') return true;
      return user.permissions.includes(perm);
    },
    [user]
  );

  const loadDashboardData = useCallback(async () => {
    if (!authToken || !user || user.role === 'customer') return;
    const headers = { Authorization: `Bearer ${authToken}` };

    const safeGet = async <T,>(url: string, fallback: T): Promise<T> => {
      const res = await fetch(url, { headers });
      if (!res.ok) return fallback;
      return (await res.json()) as T;
    };

    const [ov, ld, cust, ord, dist, tsk, emp] = await Promise.all([
      hasPerm('analytics') ? safeGet('/api/admin/overview', null) : Promise.resolve(null),
      hasPerm('crm') ? safeGet<Lead[]>('/api/admin/leads', []) : Promise.resolve([]),
      hasPerm('crm') ? safeGet<CustomerRecord[]>('/api/admin/customers', []) : Promise.resolve([]),
      hasPerm('orders') ? safeGet<Order[]>('/api/admin/orders', []) : Promise.resolve([]),
      hasPerm('distributors') ? safeGet<Distributor[]>('/api/admin/distributors', []) : Promise.resolve([]),
      hasPerm('tasks') ? safeGet<FollowUpTask[]>('/api/admin/tasks', []) : Promise.resolve([]),
      hasPerm('employees') ? safeGet<User[]>('/api/admin/employees', []) : Promise.resolve([]),
    ]);

    setOverview(ov);
    setLeads(ld);
    setCustomers(cust);
    setOrders(ord);
    setDistributors(dist);
    setTasks(tsk);
    setEmployees(emp);
  }, [authToken, user, hasPerm]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    if (user && user.role !== 'customer') {
      const firstAllowed = TAB_ITEMS.find((t) => hasPerm(t.perm));
      if (firstAllowed && !hasPerm(activeTab)) {
        setActiveTab(firstAllowed.id);
      }
    }
  }, [user, activeTab, hasPerm]);

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/admin-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not claim admin');
      setAuthSession(data.user, data.token);
      setAdminStatus((prev) => (prev ? { ...prev, claimed: true } : prev));
      showToast('Super Admin credentials configured');
    } catch (err: any) {
      setAuthError(err?.message || 'Setup failed');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials');
      setAuthSession(data.user, data.token);
      showToast(`Signed in as ${data.user.name}`);
    } catch (err: any) {
      setAuthError(err?.message || 'Sign in failed');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const authedFetch = async (url: string, method: string, body?: unknown) => {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Action failed');
      throw new Error(data.error || 'Action failed');
    }
    return data;
  };

  // Show Admin Login / First-Run Claim Gate if not staff/admin
  if (!user || user.role === 'customer') {
    const needsClaim = adminStatus && !adminStatus.claimed && !adminStatus.usesEnvPasscode;

    return (
      <div className="bg-[#FAF8F4] text-[#141413] py-16 lg:py-24">
        <div className="mx-auto max-w-lg px-4 sm:px-6">
          <div className="bg-white border border-[#E6E0D4] p-8 sm:p-10">
            <div className="flex items-center gap-2 text-xs text-[#B89352] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Enterprise Management & CRM</span>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold">
              {needsClaim ? 'Initialize Super Admin' : 'Admin & Staff Console'}
            </h1>
            <p className="mt-2 text-xs text-[#6D685E] leading-relaxed">
              {needsClaim
                ? 'First-run security setup: claim the Super Admin credentials for this workspace. Passwords are salted and hashed with scrypt on the server.'
                : 'Sign in with your Super Admin credentials or assigned staff account to access CRM, Razorpay orders, and CMS controls.'}
            </p>

            {authError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {authError}
              </div>
            )}

            <form
              onSubmit={needsClaim ? handleAdminClaim : handleAdminLogin}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-[#4E4940] mb-1">
                  Admin or Staff Email
                </label>
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4E4940] mb-1">
                  {needsClaim ? 'Choose Super Admin Password (min 6 chars)' : 'Passcode / Password'}
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full h-11 bg-[#141413] text-[#FAF8F4] text-sm font-semibold hover:bg-[#B89352] hover:text-[#0C0C0B] transition-colors cursor-pointer"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : needsClaim
                  ? 'Claim Admin Access & Enter CRM'
                  : 'Sign In to Admin CRM'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const visibleTabs = TAB_ITEMS.filter((t) => hasPerm(t.perm));
  const activeTabLabel = TAB_ITEMS.find((t) => t.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="bg-[#FAF8F4] text-[#141413] min-h-[calc(100vh-80px)] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-[260px] bg-[#141413] text-[#FAF8F4] border-b lg:border-b-0 lg:border-r border-[#26241F] shrink-0 flex flex-col justify-between">
        <div className="p-5">
          <div className="text-[11px] tracking-wider text-[#D4B475] font-semibold mb-4">
            Enterprise Console
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B89352] text-[#0C0C0B] font-semibold'
                      : 'text-[#D8D3C8] hover:bg-[#1F1E1B] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-[#26241F] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">{user.name}</div>
            <div className="text-[11px] text-[#A8A295] capitalize truncate">
              {user.role.replace('_', ' ')}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            className="p-2 border border-[#32302A] hover:border-[#B89352] text-[#D8D3C8] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="bg-white border-b border-[#E6E0D4] px-6 py-4 flex items-center justify-between">
          <div className="text-xs text-[#6D685E]">
            <span>VÉRIANO Enterprise</span>
            <span className="mx-2">/</span>
            <span className="text-[#141413] font-medium">{activeTabLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => loadDashboardData()}
            className="px-3 py-1.5 border border-[#D4CEC2] text-xs font-medium hover:border-[#141413] cursor-pointer"
          >
            Refresh Data
          </button>
        </div>

        <div className="p-6 lg:p-8 max-w-[1200px]">
          {activeTab === 'analytics' && (
            <AdminAnalytics overview={overview} orders={orders} leads={leads} />
          )}

          {activeTab === 'crm' && (
            <AdminCrmPanel
              leads={leads}
              customers={customers}
              whatsappNumber={siteContent?.whatsappNumber || '919820012345'}
              onUpdateLead={async (id, patch) => {
                await authedFetch(`/api/admin/leads/${id}`, 'PUT', patch);
                await loadDashboardData();
                showToast('Lead updated');
              }}
              onDeleteLead={async (id) => {
                await authedFetch(`/api/admin/leads/${id}`, 'DELETE');
                await loadDashboardData();
                showToast('Lead removed');
              }}
              onCreateFollowUp={async (lead) => {
                await authedFetch('/api/admin/tasks', 'POST', {
                  title: `Follow up with ${lead.name} (${lead.company})`,
                  description: lead.message.slice(0, 140),
                  relatedLeadId: lead.id,
                  assignedTo: lead.assignedTo === 'Unassigned' ? 'Karan Mehta' : lead.assignedTo,
                  priority: 'high',
                });
                await loadDashboardData();
                showToast('Follow-up task added');
              }}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrdersPanel
              orders={orders}
              onUpdateOrder={async (id, patch) => {
                await authedFetch(`/api/admin/orders/${id}`, 'PUT', patch);
                await loadDashboardData();
                showToast('Order status updated');
              }}
            />
          )}

          {activeTab === 'catalog' && (
            <AdminCatalogPanel
              products={products}
              categories={categories}
              brands={brands}
              onCreateProduct={async (payload) => {
                await authedFetch('/api/admin/products', 'POST', payload);
                await refreshBootstrap();
                await loadDashboardData();
                showToast('Product published to storefront');
              }}
              onUpdateProduct={async (id, patch) => {
                await authedFetch(`/api/admin/products/${id}`, 'PUT', patch);
                await refreshBootstrap();
                await loadDashboardData();
                showToast('Product updated');
              }}
              onDeleteProduct={async (id) => {
                await authedFetch(`/api/admin/products/${id}`, 'DELETE');
                await refreshBootstrap();
                await loadDashboardData();
                showToast('Product deleted');
              }}
              onCreateCategory={async (payload: Partial<Category>) => {
                await authedFetch('/api/admin/categories', 'POST', payload);
                await refreshBootstrap();
                showToast('Category created');
              }}
              onDeleteCategory={async (id) => {
                await authedFetch(`/api/admin/categories/${id}`, 'DELETE');
                await refreshBootstrap();
                showToast('Category removed');
              }}
            />
          )}

          {activeTab === 'distributors' && (
            <AdminDistributorsPanel
              distributors={distributors}
              brands={brands}
              onCreateDistributor={async (payload) => {
                await authedFetch('/api/admin/distributors', 'POST', payload);
                await loadDashboardData();
                showToast('Distributor added');
              }}
              onUpdateDistributor={async (id, patch) => {
                await authedFetch(`/api/admin/distributors/${id}`, 'PUT', patch);
                await loadDashboardData();
                showToast('Distributor updated');
              }}
              onCreateBrand={async (payload: Partial<Brand>) => {
                await authedFetch('/api/admin/brands', 'POST', payload);
                await refreshBootstrap();
                showToast('Partner brand added');
              }}
              onUpdateBrand={async (id, patch) => {
                await authedFetch(`/api/admin/brands/${id}`, 'PUT', patch);
                await refreshBootstrap();
                showToast('Partner brand updated');
              }}
            />
          )}

          {activeTab === 'tasks' && (
            <AdminTasksPanel
              tasks={tasks}
              onCreateTask={async (payload) => {
                await authedFetch('/api/admin/tasks', 'POST', payload);
                await loadDashboardData();
                showToast('Reminder scheduled');
              }}
              onUpdateTask={async (id, patch) => {
                await authedFetch(`/api/admin/tasks/${id}`, 'PUT', patch);
                await loadDashboardData();
              }}
              onDeleteTask={async (id) => {
                await authedFetch(`/api/admin/tasks/${id}`, 'DELETE');
                await loadDashboardData();
                showToast('Task removed');
              }}
            />
          )}

          {activeTab === 'employees' && siteContent && (
            <AdminSettingsPanel
              mode="employees"
              employees={employees}
              siteContent={siteContent}
              onCreateEmployee={async (payload) => {
                await authedFetch('/api/admin/employees', 'POST', payload);
                await loadDashboardData();
                showToast('Employee provisioned');
              }}
              onUpdateEmployee={async (id, patch) => {
                await authedFetch(`/api/admin/employees/${id}`, 'PUT', patch);
                await loadDashboardData();
                showToast('Permissions updated');
              }}
              onSaveSiteContent={async () => {}}
            />
          )}

          {activeTab === 'cms' && siteContent && (
            <AdminSettingsPanel
              mode="cms"
              employees={employees}
              siteContent={siteContent}
              onCreateEmployee={async () => {}}
              onUpdateEmployee={async () => {}}
              onSaveSiteContent={async (next: Partial<SiteContent>) => {
                await authedFetch('/api/admin/site-content', 'PUT', next);
                await refreshBootstrap();
                showToast('Website content published live');
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
