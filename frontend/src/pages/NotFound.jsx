import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto my-20 max-w-md px-4 text-center">
      <p className="text-7xl font-extrabold tracking-tight text-slate-900">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        Sorry, we couldn&apos;t find the page you&apos;re looking for.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Go Home
        </Link>
        <Link
          to="/products"
          className="rounded-lg border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
