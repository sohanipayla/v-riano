import { useState } from 'react';
import { CalendarPlus, MessageCircle, Search, Trash2 } from 'lucide-react';
import type { Lead } from '../../types';
import { buildWhatsAppUrl, formatInr } from '../../utils/format';

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  gstin?: string;
  orderCount: number;
  totalSpendInr: number;
  registered: boolean;
}

interface AdminCrmPanelProps {
  leads: Lead[];
  customers: CustomerRecord[];
  whatsappNumber: string;
  onUpdateLead: (id: string, patch: Partial<Lead>) => Promise<void>;
  onDeleteLead: (id: string) => Promise<void>;
  onCreateFollowUp: (lead: Lead) => Promise<void>;
}

export function AdminCrmPanel({
  leads,
  customers,
  onUpdateLead,
  onDeleteLead,
  onCreateFollowUp,
}: AdminCrmPanelProps) {
  const [subTab, setSubTab] = useState<'leads' | 'customers'>('leads');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filteredLeads = leads.filter((l) => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold">CRM · Leads, Enquiries & Customers</h2>
          <p className="text-xs text-[#6D685E] mt-1">
            Manage inbound tenders, WhatsApp enquiries, and client purchase profiles
          </p>
        </div>

        <div className="flex p-1 bg-[#EFEAE0] border border-[#E2DBCD]">
          <button
            type="button"
            onClick={() => setSubTab('leads')}
            className={`px-4 py-2 text-xs font-medium cursor-pointer ${
              subTab === 'leads' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
            }`}
          >
            Leads & Enquiries ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('customers')}
            className={`px-4 py-2 text-xs font-medium cursor-pointer ${
              subTab === 'customers' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
            }`}
          >
            Customer Directory ({customers.length})
          </button>
        </div>
      </div>

      {subTab === 'leads' ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-[#7A746A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search lead name, company, or email..."
                className="w-full h-10 pl-9 pr-3 bg-white border border-[#D4CEC2] text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 bg-white border border-[#D4CEC2] text-xs"
            >
              <option value="all">All Pipeline Stages</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="proposal">Proposal</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          <div className="bg-white border border-[#E6E0D4] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F4] border-b border-[#E6E0D4] text-[#5C574F]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Contact & Firm</th>
                  <th className="py-3 px-4 font-semibold">Type · Division</th>
                  <th className="py-3 px-4 font-semibold">Brief</th>
                  <th className="py-3 px-4 font-semibold">Stage</th>
                  <th className="py-3 px-4 font-semibold">Assignee</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E0D4]">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#FAF8F4]/70">
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-[#141413]">{lead.name}</div>
                      <div className="text-[#5C574F]">{lead.company}</div>
                      <div className="font-mono text-[11px] text-[#7A746A] mt-0.5">{lead.phone}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="capitalize font-medium">{lead.enquiryType}</div>
                      <div className="text-[#6D685E]">{lead.divisionInterest}</div>
                      <div className="font-mono text-[11px] text-[#B89352]">{lead.budgetRange}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-xs">
                      <p className="text-[#4E4940] line-clamp-2">{lead.message}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          onUpdateLead(lead.id, { status: e.target.value as Lead['status'] })
                        }
                        className="h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] text-xs capitalize"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="proposal">Proposal</option>
                        <option value="won">Won</option>
                        <option value="lost">Lost</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <input
                        defaultValue={lead.assignedTo}
                        onBlur={(e) => {
                          if (e.target.value !== lead.assignedTo) {
                            onUpdateLead(lead.id, { assignedTo: e.target.value });
                          }
                        }}
                        className="h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] text-xs w-36"
                      />
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={buildWhatsAppUrl(
                            lead.phone,
                            `Hello ${lead.name}, following up on your VÉRIANO enquiry (${lead.divisionInterest}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Message on WhatsApp"
                          className="p-2 border border-[#D4CEC2] hover:border-[#B89352] text-[#141413]"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#B89352]" />
                        </a>
                        <button
                          type="button"
                          title="Create Follow-up Task"
                          onClick={() => onCreateFollowUp(lead)}
                          className="p-2 border border-[#D4CEC2] hover:border-[#141413] cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete Lead"
                          onClick={() => onDeleteLead(lead.id)}
                          className="p-2 border border-[#D4CEC2] hover:border-red-600 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="bg-white border border-[#E6E0D4] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F4] border-b border-[#E6E0D4] text-[#5C574F]">
              <tr>
                <th className="py-3 px-4 font-semibold">Client</th>
                <th className="py-3 px-4 font-semibold">Contact</th>
                <th className="py-3 px-4 font-semibold">City / GSTIN</th>
                <th className="py-3 px-4 font-semibold text-right">Orders</th>
                <th className="py-3 px-4 font-semibold text-right">Lifetime Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D4]">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-[11px] text-[#7A746A]">
                      {c.registered ? 'Registered Account' : 'Checkout Client'}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div>{c.email}</div>
                    <div className="font-mono text-[11px] text-[#7A746A]">{c.phone}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div>{c.city}</div>
                    {c.gstin && <div className="font-mono text-[11px] text-[#6D685E]">{c.gstin}</div>}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">{c.orderCount}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums">
                    {formatInr(c.totalSpendInr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
