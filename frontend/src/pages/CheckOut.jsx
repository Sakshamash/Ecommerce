import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../services/api';
import { fetchCart, clearCartState } from '../features/cartSlice';
import { loadRazorpayScript } from '../utils/loadRazorpay';
import { formatPrice } from '../utils/formatters';

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, totalAmount } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const [processing, setProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: user?.name || '',
      phone: '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
    },
  });

  useEffect(() => {
    if (items.length === 0) {
      dispatch(fetchCart());
    }
  }, [dispatch, items.length]);

  const onSubmit = async (addressData) => {
    setProcessing(true);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        toast.error('Failed to load Razorpay checkout. Check your connection.');
        setProcessing(false);
        return;
      }

      const orderRes = await api.post('/orders', { shippingAddress: addressData });
      const dbOrder = orderRes.data.order || orderRes.data;
      const dbOrderId = dbOrder._id || dbOrder.id;

      const rzpRes = await api.post('/payment/create-order', { orderId: dbOrderId });
      const { razorpayOrderId, amount, currency = 'INR', key } = rzpRes.data;

      const options = {
        key: key || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: 'StoreFront',
        description: `Order #${dbOrderId.slice(-8).toUpperCase()}`,
        order_id: razorpayOrderId,
        prefill: {
          name: addressData.fullName,
          email: user?.email || '',
          contact: addressData.phone,
        },
        theme: { color: '#0f172a' },
        handler: async (response) => {
          try {
            await api.post('/payment/verify', {
              orderId: dbOrderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            dispatch(clearCartState());
            toast.success('Payment verified! Order confirmed.');
            navigate(`/order-success/${dbOrderId}`, { replace: true });
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification failed');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            toast('Payment cancelled', { icon: '⚠️' });
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (res) => {
        toast.error(res.error?.description || 'Payment failed');
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to start checkout');
      setProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 text-center text-slate-600">
        Your cart is empty. Add items before checking out.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Checkout</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-2"
        >
          <h2 className="text-lg font-bold text-slate-900">Shipping Details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
              <input
                {...register('fullName', { required: 'Full name is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Phone Number</label>
              <input
                type="tel"
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: { value: /^[0-9]{10}$/, message: 'Enter a valid 10-digit phone number' },
                })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Street Address</label>
            <input
              {...register('street', { required: 'Street address is required' })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.street && (
              <p className="mt-1 text-xs text-red-600">{errors.street.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">City</label>
              <input
                {...register('city', { required: 'City is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">State</label>
              <input
                {...register('state', { required: 'State is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">PIN Code</label>
              <input
                {...register('postalCode', {
                  required: 'PIN code is required',
                  pattern: { value: /^[0-9]{6}$/, message: 'Enter a 6-digit PIN code' },
                })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.postalCode && (
                <p className="mt-1 text-xs text-red-600">{errors.postalCode.message}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="mt-2 w-full rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {processing ? 'Opening Payment...' : `Pay ${formatPrice(totalAmount)}`}
          </button>
        </form>

        {/* Summary */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {items.map((item) => {
              const product = item.product || item;
              return (
                <div
                  key={product._id || product.id || item.productId}
                  className="flex justify-between py-2.5 text-sm"
                >
                  <span className="pr-2 text-slate-600">
                    {product.name} &times; {item.quantity}
                  </span>
                  <span className="shrink-0 font-medium text-slate-900">
                    {formatPrice((product.price || 0) * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
