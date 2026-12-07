import { Download } from 'lucide-react';
import type { Lead, Order } from '../../types';
import { downloadCsv, formatInr } from '../../utils/format';

export interface OverviewData {
  kpis: {
    totalRevenueInr: number;
    totalOrders: number;
    activeLeads: number;
    conversionRate: number;
    activeDistributors: number;
    lowStockCount: number;
  };
  divisionSales: Record<string, number>;
  monthlyTrend: Array<{ month: string; revenueInr: number; orders: number }>;
  leadFunnel: Record<string, number>;
}

interface AdminAnalyticsProps {
  overview: OverviewData | null;
  orders: Order[];
  leads: Lead[];
}

export function AdminAnalytics({ overview, orders, leads }: AdminAnalyticsProps) {
  if (!overview) {
    return (
      <div className="p-8 bg-white border border-[#E6E0D4] text-sm text-[#6D685E]">
        Loading revenue telemetry...
      </div>
    );
  }

  const maxRev = Math.max(...overview.monthlyTrend.map((m) => m.revenueInr), 1);
  const totalDivSales = Object.values(overview.divisionSales).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="space-y-8">
      {/* Header & CSV Exports */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold">Sales Analytics & Reports</h2>
          <p className="text-xs text-[#6D685E] mt-1">
            Live INR revenue, division contribution, and CRM pipeline velocity
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'veriano-orders.csv',
                orders.map((o) => ({
                  OrderNumber: o.orderNumber,
                  Date: o.createdAt,
                  Customer: o.customerName,
                  City: o.city,
                  SubtotalINR: o.subtotalInr,
                  GstINR: o.gstInr,
                  TotalINR: o.totalInr,
                  PaymentMethod: o.paymentMethod,
                  PaymentStatus: o.paymentStatus,
                  OrderStatus: o.orderStatus,
                }))
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D4CEC2] text-xs font-medium hover:border-[#141413] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Orders CSV</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'veriano-leads.csv',
                leads.map((l) => ({
                  ID: l.id,
                  Name: l.name,
                  Company: l.company,
                  Email: l.email,
                  Phone: l.phone,
                  Type: l.enquiryType,
                  Division: l.divisionInterest,
                  Budget: l.budgetRange,
                  Status: l.status,
                  AssignedTo: l.assignedTo,
                }))
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D4CEC2] text-xs font-medium hover:border-[#141413] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Leads CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#E6E0D4]">
          <div className="text-xs text-[#6D685E]">Gross Revenue (INR)</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {formatInr(overview.kpis.totalRevenueInr)}
          </div>
          <div className="mt-1 text-[11px] text-[#7A746A] tabular-nums">
            Across {overview.kpis.totalOrders} orders
          </div>
        </div>

        <div className="p-5 bg-white border border-[#E6E0D4]">
          <div className="text-xs text-[#6D685E]">Active CRM Pipeline</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {overview.kpis.activeLeads}
          </div>
          <div className="mt-1 text-[11px] text-[#7A746A] tabular-nums">
            {overview.kpis.conversionRate}% historical close rate
          </div>
        </div>

        <div className="p-5 bg-white border border-[#E6E0D4]">
          <div className="text-xs text-[#6D685E]">Active Distributors</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {overview.kpis.activeDistributors}
          </div>
          <div className="mt-1 text-[11px] text-[#7A746A]">
            Flagship & Regional Galleries
          </div>
        </div>

        <div className="p-5 bg-white border border-[#E6E0D4]">
          <div className="text-xs text-[#6D685E]">Low-Stock SKUs (≤10)</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {overview.kpis.lowStockCount}
          </div>
          <div className="mt-1 text-[11px] text-[#7A746A]">
            Requires foundry replenishment
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue SVG Bar Chart */}
        <div className="lg:col-span-7 bg-white border border-[#E6E0D4] p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display text-xl font-semibold">Monthly Revenue Trajectory</h3>
              <div className="text-xs text-[#6D685E]">H2 2026 Verified Billing (INR)</div>
            </div>
          </div>

          <div className="h-56 flex items-end gap-4 pt-6 border-b border-[#E6E0D4]">
            {overview.monthlyTrend.map((point) => {
              const pct = Math.max(8, Math.round((point.revenueInr / maxRev) * 100));
              return (
                <div key={point.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="font-mono text-[10px] text-[#5C574F] tabular-nums">
                    ₹{(point.revenueInr / 100000).toFixed(1)}L
                  </div>
                  <div
                    className="w-full max-w-[44px] bg-[#141413] hover:bg-[#B89352] transition-colors"
                    style={{ height: `${pct}%` }}
                    title={`${point.month}: ${formatInr(point.revenueInr)} (${point.orders} orders)`}
                  />
                  <div className="text-xs font-medium text-[#4E4940] pb-2">{point.month}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Division Sales & Lead Funnel */}
        <div className="lg:col-span-5 bg-white border border-[#E6E0D4] p-6 space-y-6">
          <div>
            <h3 className="font-display text-xl font-semibold">Revenue by Division</h3>
            <div className="mt-4 space-y-3">
              {Object.entries(overview.divisionSales).map(([divName, amount]) => {
                const pct = Math.round((amount / totalDivSales) * 100);
                return (
                  <div key={divName}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium">{divName}</span>
                      <span className="font-mono tabular-nums">
                        {formatInr(amount)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-[#EFEAE0] overflow-hidden">
                      <div className="h-full bg-[#B89352]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-[#E6E0D4]">
            <h3 className="font-display text-xl font-semibold">Lead Pipeline Stages</h3>
            <div className="mt-3 grid grid-cols-5 gap-2 text-center">
              {Object.entries(overview.leadFunnel).map(([stage, count]) => (
                <div key={stage} className="p-2.5 bg-[#FAF8F4] border border-[#E6E0D4]">
                  <div className="font-mono text-lg font-semibold tabular-nums">{count}</div>
                  <div className="text-[11px] text-[#6D685E] capitalize">{stage}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
