import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import type { AdminPermission, SiteContent, User, UserRole } from '../../types';

const ALL_PERMISSIONS: AdminPermission[] = [
  'analytics',
  'crm',
  'orders',
  'catalog',
  'distributors',
  'tasks',
  'employees',
  'cms',
];

const GALLERY_ASSETS = [
  { label: 'Luxury Bath Interior (16:9)', url: '/src/assets/images/hero_luxury_bathroom_1796610459924.jpg' },
  { label: 'Kitchen Atelier Banner (16:9)', url: '/src/assets/images/kitchen_atelier_banner_1796610459475.jpg' },
  { label: 'Showroom Gallery (16:9)', url: '/src/assets/images/brand_showroom_gallery_1796610459925.jpg' },
  { label: 'Brass Manifolds (4:3)', url: '/src/assets/images/building_brass_manifolds_1796610460308.jpg' },
  { label: 'Vessel Basin (4:3)', url: '/src/assets/images/sanitaryware_vessel_basin_1796610460010.jpg' },
  { label: 'Induction Cooktop (4:3)', url: '/src/assets/images/kitchen_induction_cooktop_1796610459910.jpg' },
];

interface AdminSettingsPanelProps {
  mode: 'employees' | 'cms';
  employees: User[];
  siteContent: SiteContent;
  onCreateEmployee: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
    permissions: AdminPermission[];
  }) => Promise<void>;
  onUpdateEmployee: (id: string, patch: Partial<User>) => Promise<void>;
  onSaveSiteContent: (next: Partial<SiteContent>) => Promise<void>;
}

export function AdminSettingsPanel({
  mode,
  employees,
  siteContent,
  onCreateEmployee,
  onUpdateEmployee,
  onSaveSiteContent,
}: AdminSettingsPanelProps) {
  // Employee state
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState<UserRole>('sales_manager');
  const [empPerms, setEmpPerms] = useState<AdminPermission[]>(['analytics', 'crm', 'tasks']);

  // CMS state
  const [cms, setCms] = useState<SiteContent>(siteContent);
  const [savingCms, setSavingCms] = useState(false);

  const toggleNewPerm = (p: AdminPermission) => {
    setEmpPerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const handleCreateEmp = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateEmployee({
      name: empName,
      email: empEmail,
      phone: empPhone,
      password: empPassword,
      role: empRole,
      permissions: empPerms,
    });
    setEmpName('');
    setEmpEmail('');
    setEmpPhone('');
    setEmpPassword('');
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCms(true);
    try {
      await onSaveSiteContent(cms);
    } finally {
      setSavingCms(false);
    }
  };

  if (mode === 'employees') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-3xl font-semibold">Employees, Roles & Permissions</h2>
          <p className="text-xs text-[#6D685E] mt-1">
            Provision staff accounts with module-level RBAC clearance enforced by the server
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateEmp}
            className="lg:col-span-5 bg-white border border-[#E6E0D4] p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              <UserPlus className="w-4 h-4 text-[#B89352]" />
              <span>Add Team Member</span>
            </div>

            <input
              required
              value={empName}
              onChange={(e) => setEmpName(e.target.value)}
              placeholder="Full Name *"
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            />
            <input
              required
              type="email"
              value={empEmail}
              onChange={(e) => setEmpEmail(e.target.value)}
              placeholder="Corporate Email *"
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={empPhone}
                onChange={(e) => setEmpPhone(e.target.value)}
                placeholder="Phone"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <input
                required
                type="password"
                minLength={6}
                value={empPassword}
                onChange={(e) => setEmpPassword(e.target.value)}
                placeholder="Initial Password *"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Role</label>
              <select
                value={empRole}
                onChange={(e) => setEmpRole(e.target.value as UserRole)}
                className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              >
                <option value="sales_manager">Sales Manager</option>
                <option value="operations">Operations</option>
                <option value="support">Concierge Support</option>
              </select>
            </div>

            <div>
              <div className="text-xs font-medium mb-2">Module Permissions</div>
              <div className="grid grid-cols-2 gap-2">
                {ALL_PERMISSIONS.map((perm) => (
                  <label key={perm} className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={empPerms.includes(perm)}
                      onChange={() => toggleNewPerm(perm)}
                      className="accent-[#B89352]"
                    />
                    <span className="capitalize">{perm}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 bg-[#141413] text-white text-xs font-semibold cursor-pointer"
            >
              Provision Staff Account
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E6E0D4] divide-y divide-[#E6E0D4]">
            {employees.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6D685E]">
                No secondary staff accounts created yet. You are signed in as Super Admin.
              </div>
            ) : (
              employees.map((emp) => (
                <div key={emp.id} className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm">{emp.name}</div>
                      <div className="text-xs text-[#6D685E]">{emp.email}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={emp.role}
                        onChange={(e) =>
                          onUpdateEmployee(emp.id, { role: e.target.value as UserRole })
                        }
                        className="h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                      >
                        <option value="sales_manager">Sales Manager</option>
                        <option value="operations">Operations</option>
                        <option value="support">Support</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onUpdateEmployee(emp.id, { active: !emp.active })}
                        className={`px-2.5 py-1 text-[11px] border cursor-pointer ${
                          emp.active
                            ? 'bg-[#141413] text-white border-[#141413]'
                            : 'bg-[#FAF8F4] text-[#6D685E] border-[#D4CEC2]'
                        }`}
                      >
                        {emp.active ? 'Active' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ALL_PERMISSIONS.map((perm) => {
                      const has = emp.permissions.includes(perm);
                      return (
                        <button
                          key={perm}
                          type="button"
                          onClick={() => {
                            const next = has
                              ? emp.permissions.filter((p) => p !== perm)
                              : [...emp.permissions, perm];
                            onUpdateEmployee(emp.id, { permissions: next });
                          }}
                          className={`px-2.5 py-1 text-[11px] border capitalize cursor-pointer ${
                            has
                              ? 'border-[#B89352] bg-[#FAF8F4] text-[#141413] font-medium'
                              : 'border-[#E6E0D4] text-[#8C867B]'
                          }`}
                        >
                          {perm}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold">Website Content & Image Manager</h2>
        <p className="text-xs text-[#6D685E] mt-1">
          Edit corporate copy, WhatsApp concierge routing, shipping thresholds, and showcase imagery live
        </p>
      </div>

      <form onSubmit={handleSaveCms} className="bg-white border border-[#E6E0D4] p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium mb-1">Brand Wordmark</label>
            <input
              value={cms.brandName}
              onChange={(e) => setCms({ ...cms, brandName: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Hero Eyebrow</label>
            <input
              value={cms.heroEyebrow}
              onChange={(e) => setCms({ ...cms, heroEyebrow: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Hero Headline</label>
            <input
              value={cms.heroHeadline}
              onChange={(e) => setCms({ ...cms, heroHeadline: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Hero Subheadline</label>
            <textarea
              rows={2}
              value={cms.heroSubheadline}
              onChange={(e) => setCms({ ...cms, heroSubheadline: e.target.value })}
              className="w-full p-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Hero Showcase Image</label>
            <select
              value={cms.heroImageUrl}
              onChange={(e) => setCms({ ...cms, heroImageUrl: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            >
              {GALLERY_ASSETS.map((a) => (
                <option key={a.url} value={a.url}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Kitchen Banner Image</label>
            <select
              value={cms.kitchenImageUrl}
              onChange={(e) => setCms({ ...cms, kitchenImageUrl: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            >
              {GALLERY_ASSETS.map((a) => (
                <option key={a.url} value={a.url}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Building Solutions Banner Image</label>
            <select
              value={cms.buildingImageUrl}
              onChange={(e) => setCms({ ...cms, buildingImageUrl: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            >
              {GALLERY_ASSETS.map((a) => (
                <option key={a.url} value={a.url}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Showroom / About Image</label>
            <select
              value={cms.aboutImageUrl}
              onChange={(e) => setCms({ ...cms, aboutImageUrl: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            >
              {GALLERY_ASSETS.map((a) => (
                <option key={a.url} value={a.url}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">About Us — Vision Statement</label>
            <textarea
              rows={2}
              value={cms.aboutVision}
              onChange={(e) => setCms({ ...cms, aboutVision: e.target.value })}
              className="w-full p-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">About Us — Mission Statement</label>
            <textarea
              rows={2}
              value={cms.aboutMission}
              onChange={(e) => setCms({ ...cms, aboutMission: e.target.value })}
              className="w-full p-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">WhatsApp Concierge Digits (with 91)</label>
            <input
              value={cms.whatsappNumber}
              onChange={(e) => setCms({ ...cms, whatsappNumber: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Free Shipping Threshold (INR)</label>
            <input
              type="number"
              value={cms.freeShippingThresholdInr}
              onChange={(e) =>
                setCms({ ...cms, freeShippingThresholdInr: Number(e.target.value) })
              }
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Concierge Email</label>
            <input
              value={cms.contactEmail}
              onChange={(e) => setCms({ ...cms, contactEmail: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">HQ Showroom Address</label>
            <input
              value={cms.hqAddress}
              onChange={(e) => setCms({ ...cms, hqAddress: e.target.value })}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-sm"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E6E0D4] flex justify-end">
          <button
            type="submit"
            disabled={savingCms}
            className="px-6 py-3 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold hover:bg-[#C9A461] transition-colors cursor-pointer"
          >
            {savingCms ? 'Publishing...' : 'Save & Publish Website Content'}
          </button>
        </div>
      </form>
    </div>
  );
}
