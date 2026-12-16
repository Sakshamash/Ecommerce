import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCart,
  updateCartQuantity,
  removeFromCart,
} from '../features/cartSlice';
import { formatPrice } from '../utils/formatters';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, totalAmount, loading } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleQuantityChange = (productId, newQty) => {
    if (newQty < 1) return;
    dispatch(updateCartQuantity({ productId, quantity: newQty }));
  };

  
  if (loading && items.length === 0) {
    return <div className="py-20 text-center text-slate-500">Loading your cart...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto my-16 max-w-lg rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="mt-2 text-sm text-slate-500">
          Looks like you haven&apos;t added anything to your cart yet.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Shopping Cart</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Cart Items List */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const product = item.product || item;
            const productId = product._id || product.id || item.productId;

            return (
              <div
                key={productId}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.image || 'https://placehold.co'}
                    alt={product.name}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                  <div>
                    <Link
                      to={`/products/${productId}`}
                      className="font-semibold text-slate-900 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-sm font-medium text-slate-600">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Quantity Controls */}
                  <div className="flex items-center rounded-md border border-slate-300">
                    <button
                      onClick={() => handleQuantityChange(productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="px-2.5 py-1 text-sm hover:bg-slate-100 disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="px-3 text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(productId, item.quantity + 1)}
                      className="px-2.5 py-1 text-sm hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => dispatch(removeFromCart(productId))}
                    className="text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 space-y-2 border-b border-slate-200 pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Items ({items.reduce((acc, i) => acc + i.quantity, 0)})</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="text-emerald-600">Free</span>
            </div>
          </div>

          <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(totalAmount)}</span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="mt-6 w-full rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
