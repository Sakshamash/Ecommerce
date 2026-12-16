import { Link, useParams } from 'react-router-dom';

export default function OrderSuccess() {
  const { orderId } = useParams();

  return (
    <div className="mx-auto my-16 max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
        &#10003;
      </div>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Payment Successful!</h1>
      <p className="mt-2 text-sm text-slate-600">
        Thank you for your purchase. Your order has been confirmed.
      </p>
      {orderId && (
        <p className="mt-3 rounded-md bg-slate-100 px-3 py-2 font-mono text-xs text-slate-700">
          Order ID: {orderId}
        </p>
      )}
      <div className="mt-8 flex justify-center gap-4">
        <Link
          to="/dashboard"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View Orders
        </Link>
        <Link
          to="/products"
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
