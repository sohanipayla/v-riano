import type { Order } from '../../types';
import { formatInr } from '../../utils/format';

interface AdminOrdersPanelProps {
  orders: Order[];
  onUpdateOrder: (id: string, patch: Partial<Order>) => Promise<void>;
}

export function AdminOrdersPanel({ orders, onUpdateOrder }: AdminOrdersPanelProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold">Orders & Razorpay Payments</h2>
        <p className="text-xs text-[#6D685E] mt-1">
          Verify Razorpay INR transactions, GST invoices, and white-glove dispatch statuses
        </p>
      </div>

      <div className="bg-white border border-[#E6E0D4] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF8F4] border-b border-[#E6E0D4] text-[#5C574F]">
            <tr>
              <th className="py-3 px-4 font-semibold">Order Ref</th>
              <th className="py-3 px-4 font-semibold">Client & City</th>
              <th className="py-3 px-4 font-semibold">Items</th>
              <th className="py-3 px-4 font-semibold">Payment & Razorpay ID</th>
              <th className="py-3 px-4 font-semibold text-right">Total (INR)</th>
              <th className="py-3 px-4 font-semibold">Fulfillment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E0D4]">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-[#FAF8F4]/70">
                <td className="py-3.5 px-4 align-top">
                  <div className="font-mono font-semibold">{order.orderNumber}</div>
                  <div className="text-[11px] text-[#7A746A]">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </div>
                </td>
                <td className="py-3.5 px-4 align-top">
                  <div className="font-medium">{order.customerName}</div>
                  <div className="text-[#6D685E]">
                    {order.city}, {order.state}
                  </div>
                  {order.gstin && (
                    <div className="font-mono text-[11px] text-[#7A746A]">GST: {order.gstin}</div>
                  )}
                </td>
                <td className="py-3.5 px-4 align-top">
                  {order.items.map((item) => (
                    <div key={item.productId} className="text-[#4E4940]">
                      {item.name} × {item.quantity}
                    </div>
                  ))}
                </td>
                <td className="py-3.5 px-4 align-top">
                  <div className="flex items-center gap-2">
                    <span className="uppercase font-medium">{order.paymentMethod}</span>
                    <span aria-hidden="true">·</span>
                    <select
                      value={order.paymentStatus}
                      onChange={(e) =>
                        onUpdateOrder(order.id, {
                          paymentStatus: e.target.value as Order['paymentStatus'],
                        })
                      }
                      className="h-7 px-1.5 bg-[#FAF8F4] border border-[#D4CEC2] text-[11px] capitalize"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>
                  {order.razorpayPaymentId && (
                    <div className="font-mono text-[11px] text-[#7A746A] mt-1">
                      {order.razorpayPaymentId}
                    </div>
                  )}
                </td>
                <td className="py-3.5 px-4 align-top text-right font-mono font-semibold tabular-nums">
                  {formatInr(order.totalInr)}
                </td>
                <td className="py-3.5 px-4 align-top">
                  <select
                    value={order.orderStatus}
                    onChange={(e) =>
                      onUpdateOrder(order.id, {
                        orderStatus: e.target.value as Order['orderStatus'],
                      })
                    }
                    className="h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] text-xs capitalize"
                  >
                    <option value="placed">Placed</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
