import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/formatters';

export function ProductCard({ product }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs transition hover:shadow-md">
      <img
        src={product.image || 'https://placehold.co'}
        alt={product.name}
        className="h-48 w-full object-cover"
      />
      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-medium tracking-wider text-slate-400 uppercase">
          {product.category?.name ||  'Uncategorized'}
        </span>
        <h3 className="mt-1 line-clamp-1 text-lg font-semibold text-slate-900">
          {product.name}
        </h3>
        <p className="mt-2 text-lg font-bold text-slate-900">
          {formatPrice(product.price)}
        </p>
        <Link
          to={`/products/${product._id || product.id}`}
          className="mt-4 block rounded-md bg-slate-900 py-2 text-center text-sm font-medium text-white hover:bg-slate-800"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="h-48 w-full bg-slate-200" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 rounded bg-slate-200" />
        <div className="h-5 w-3/4 rounded bg-slate-200" />
        <div className="h-5 w-1/4 rounded bg-slate-200" />
        <div className="mt-4 h-9 w-full rounded bg-slate-200" />
      </div>
    </div>
  );
}
