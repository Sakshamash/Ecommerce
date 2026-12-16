import { useState, useEffect, useCallback } from 'react';
import { RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatPrice } from '../utils/formatters';

const ORDER_STATUSES = [
  'all',
  'pending',
  'paid',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  paid: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
  refunded: 'bg-slate-200 text-slate-700',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [refundingId, setRefundingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders', {
        params: {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          page,
          limit: 10,
        },
      });
      setOrders(res.data.orders || res.data || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((order) =>
          (order._id || order.id) === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
      toast.success(`Order status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRefund = async (orderId) => {
    if (!window.confirm('Process a full Razorpay refund for this order?')) return;

    setRefundingId(orderId);
    try {
      await api.post(`/admin/orders/${orderId}/refund`);
      setOrders((prev) =>
        prev.map((order) =>
          (order._id || order.id) === orderId
            ? { ...order, status: 'refunded', paymentStatus: 'refunded' }
            : order
        )
      );
      toast.success('Order refunded successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed');
    } finally {
      setRefundingId(null);
    }
  };

  return (
    <div>
      {/* Header & Status Filter */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500">
            Track customer orders, update fulfillment status, and issue refunds.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 capitalize focus:border-slate-900 focus:outline-none"
        >
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === 'all' ? 'All Statuses' : status}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3.5">Order ID</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Refund</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-10 text-center text-slate-500">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-10 text-center text-slate-500">
                  No orders found for this filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const id = order._id || order.id;
                const status = (order.status || 'pending').toLowerCase();
                const isPaid =
                  status === 'paid' ||
                  order.paymentStatus?.toLowerCase() === 'paid';
                const canRefund = isPaid && status !== 'refunded';

                return (
                  <tr key={id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-900">
                      #{id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">
                        {order.user?.name ||
                          order.shippingAddress?.fullName ||
                          'Guest'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.user?.email || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-slate-900">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={status}
                        disabled={updatingId === id || status === 'refunded'}
                        onChange={(e) => handleStatusChange(id, e.target.value)}
                        className={`rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold capitalize focus:border-slate-900 focus:outline-none disabled:opacity-60 ${
                          STATUS_BADGE[status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {ORDER_STATUSES.filter((s) => s !== 'all').map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-white text-slate-900"
                          >
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {canRefund ? (
                        <button
                          type="button"
                          onClick={() => handleRefund(id)}
                          disabled={refundingId === id}
                          className="inline-flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <RotateCcw size={13} />
                          {refundingId === id ? 'Refunding...' : 'Refund'}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page <strong className="text-slate-900">{page}</strong> of{' '}
            <strong className="text-slate-900">{totalPages}</strong>
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
