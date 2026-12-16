import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { formatPrice } from '../utils/formatters';

const STEPS = ['pending', 'paid', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        setOrder(res.data.order || res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load order details.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
        <div className="h-10 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-24 animate-pulse rounded-xl bg-slate-200" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto my-16 max-w-md px-4 text-center">
        <p className="text-slate-600">{error || 'Order not found.'}</p>
        <Link
          to="/my-orders"
          className="mt-4 inline-block rounded-lg bg-slate-900 px-5 py-2 text-sm text-white"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  const orderId = order._id || order.id;
  const currentStatus = (order.status || 'pending').toLowerCase();
  const activeStep = STEPS.indexOf(currentStatus);
  const isTerminalNegative = currentStatus === 'cancelled' || currentStatus === 'refunded';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Link to="/my-orders" className="text-sm font-medium text-slate-500 hover:text-slate-900">
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
            Order #{orderId.slice(-8).toUpperCase()}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-3.5 py-1 text-xs font-bold tracking-wider uppercase ${
            isTerminalNegative
              ? 'bg-red-100 text-red-800'
              : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {currentStatus}
        </span>
      </div>

      {/* Status Stepper */}
      {!isTerminalNegative && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="grid grid-cols-4 gap-1 sm:gap-4">
            {STEPS.map((step, index) => {
              const completed = index <= activeStep;
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold sm:h-9 sm:w-9 sm:text-sm ${
                      completed
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {completed ? '✓' : index + 1}
                  </div>
                  <span
                    className={`mt-2 text-[11px] font-medium capitalize sm:text-xs ${
                      completed ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Order Items */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 md:col-span-2">
          <h2 className="mb-4 text-base font-bold text-slate-900">Items in this Order</h2>
          <div className="divide-y divide-slate-100">
            {order.items?.map((item, idx) => {
              const product = item.product || item;
              const unitPrice = item.price ?? product.price ?? 0;

              return (
                <div key={idx} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image || 'https://placehold.co'}
                      alt={product.name}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatPrice(unitPrice)} &times; {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-slate-900">
                    {formatPrice(unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="text-emerald-600">Free</span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900">
              <span>Total Amount</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Sidebar */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">Delivery Address</h2>
            <div className="space-y-1 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">
                {order.shippingAddress?.fullName}
              </p>
              <p>{order.shippingAddress?.street}</p>
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                {order.shippingAddress?.postalCode}
              </p>
              <p className="pt-1 text-xs text-slate-500">
                Phone: {order.shippingAddress?.phone}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 text-base font-bold text-slate-900">Payment Summary</h2>
            <p className="text-sm text-slate-600">
              Method: <span className="font-medium text-slate-900">Razorpay</span>
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Status:{' '}
              <span className="font-medium text-slate-900 capitalize">
                {order.paymentStatus || currentStatus}
              </span>
            </p>
            {order.razorpayPaymentId && (
              <p className="mt-2 rounded bg-slate-50 p-2 font-mono text-xs break-all text-slate-500">
                Txn: {order.razorpayPaymentId}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
