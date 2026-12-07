import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Brand, Distributor } from '../../types';
import { formatInr } from '../../utils/format';

interface AdminDistributorsPanelProps {
  distributors: Distributor[];
  brands: Brand[];
  onCreateDistributor: (payload: Partial<Distributor>) => Promise<void>;
  onUpdateDistributor: (id: string, patch: Partial<Distributor>) => Promise<void>;
  onCreateBrand: (payload: Partial<Brand>) => Promise<void>;
  onUpdateBrand: (id: string, patch: Partial<Brand>) => Promise<void>;
}

export function AdminDistributorsPanel({
  distributors,
  brands,
  onCreateDistributor,
  onUpdateDistributor,
  onCreateBrand,
  onUpdateBrand,
}: AdminDistributorsPanelProps) {
  const [subTab, setSubTab] = useState<'distributors' | 'brands'>('distributors');
  const [showAddDist, setShowAddDist] = useState(false);
  const [showAddBrand, setShowAddBrand] = useState(false);

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('West India');
  const [tier, setTier] = useState<Distributor['tier']>('Regional');

  const [brandName, setBrandName] = useState('');
  const [origin, setOrigin] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [brandTier, setBrandTier] = useState<Brand['tier']>('Strategic Partner');

  const handleAddDist = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateDistributor({
      companyName,
      contactPerson,
      email,
      phone,
      city,
      region,
      tier,
      status: 'active',
    });
    setCompanyName('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setCity('');
    setShowAddDist(false);
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateBrand({
      name: brandName,
      origin,
      specialty,
      tier: brandTier,
      partnershipStatus: 'active',
      featured: true,
    });
    setBrandName('');
    setOrigin('');
    setSpecialty('');
    setShowAddBrand(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold">
            Distributors & Brand Partnerships
          </h2>
          <p className="text-xs text-[#6D685E] mt-1">
            Authorize regional galleries, showroom tiers, and European brand alliances
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-[#EFEAE0] border border-[#E2DBCD]">
            <button
              type="button"
              onClick={() => setSubTab('distributors')}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${
                subTab === 'distributors' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
              }`}
            >
              Distributors ({distributors.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('brands')}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${
                subTab === 'brands' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
              }`}
            >
              Partner Brands ({brands.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              subTab === 'distributors'
                ? setShowAddDist((v) => !v)
                : setShowAddBrand((v) => !v)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{subTab === 'distributors' ? 'Add Distributor' : 'Add Brand'}</span>
          </button>
        </div>
      </div>

      {subTab === 'distributors' && (
        <>
          {showAddDist && (
            <form
              onSubmit={handleAddDist}
              className="bg-white border border-[#E6E0D4] p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company / Showroom Name *"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <input
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Director / Contact Person *"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Business Email *"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <div className="flex gap-2">
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="flex-1 h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                >
                  <option>West India</option>
                  <option>North India</option>
                  <option>South India</option>
                  <option>East India</option>
                </select>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as Distributor['tier'])}
                  className="flex-1 h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                >
                  <option value="Flagship">Flagship</option>
                  <option value="Regional">Regional</option>
                  <option value="Authorized">Authorized</option>
                </select>
              </div>
              <div className="md:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddDist(false)}
                  className="px-4 py-2 border border-[#D4CEC2] text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#141413] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Distributor
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#E6E0D4] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F4] border-b border-[#E6E0D4] text-[#5C574F]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Showroom / Company</th>
                  <th className="py-3 px-4 font-semibold">Region & City</th>
                  <th className="py-3 px-4 font-semibold">Tier</th>
                  <th className="py-3 px-4 font-semibold text-right">Annual Commitment</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E0D4]">
                {distributors.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{d.companyName}</div>
                      <div className="text-[#6D685E]">
                        {d.contactPerson} · {d.phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div>{d.city}</div>
                      <div className="text-[#6D685E]">{d.region}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={d.tier}
                        onChange={(e) =>
                          onUpdateDistributor(d.id, {
                            tier: e.target.value as Distributor['tier'],
                          })
                        }
                        className="h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                      >
                        <option value="Flagship">Flagship</option>
                        <option value="Regional">Regional</option>
                        <option value="Authorized">Authorized</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      {formatInr(d.annualCommitmentInr)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={d.status}
                        onChange={(e) =>
                          onUpdateDistributor(d.id, {
                            status: e.target.value as Distributor['status'],
                          })
                        }
                        className="h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] text-xs capitalize"
                      >
                        <option value="pending">Pending</option>
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {subTab === 'brands' && (
        <>
          {showAddBrand && (
            <form
              onSubmit={handleAddBrand}
              className="bg-white border border-[#E6E0D4] p-6 grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <input
                required
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Brand Name *"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <input
                required
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Origin (e.g. Milan, Italy)"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <input
                required
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Specialty"
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
              <select
                value={brandTier}
                onChange={(e) => setBrandTier(e.target.value as Brand['tier'])}
                className="h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              >
                <option value="Flagship House">Flagship House</option>
                <option value="Strategic Partner">Strategic Partner</option>
                <option value="OEM Specialist">OEM Specialist</option>
              </select>
              <div className="md:col-span-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddBrand(false)}
                  className="px-4 py-2 border border-[#D4CEC2] text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#141413] text-white text-xs font-semibold cursor-pointer"
                >
                  Add Brand Partner
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {brands.map((b) => (
              <div key={b.id} className="bg-white border border-[#E6E0D4] p-5 flex justify-between gap-4">
                <div>
                  <div className="font-mono text-xs text-[#B89352]">
                    {b.logoInitials} · {b.origin}
                  </div>
                  <div className="mt-1 font-display text-xl font-semibold">{b.name}</div>
                  <div className="text-xs text-[#6D685E] mt-0.5">{b.specialty}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <select
                    value={b.partnershipStatus}
                    onChange={(e) =>
                      onUpdateBrand(b.id, {
                        partnershipStatus: e.target.value as Brand['partnershipStatus'],
                      })
                    }
                    className="h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] text-xs capitalize"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onUpdateBrand(b.id, { featured: !b.featured })}
                    className="text-[11px] underline text-[#5C574F] cursor-pointer"
                  >
                    {b.featured ? 'Featured on Home' : 'Set Featured'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
