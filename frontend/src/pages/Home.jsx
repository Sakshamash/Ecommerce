import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts } from '../services/productService';
import { ProductCard, ProductSkeleton } from '../components/ProductCard';

const CATEGORIES = ['Electronics', 'Clothing', 'Home & Kitchen', 'Books'];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const res = await fetchProducts({ limit: 4, sort: 'newest' });
        setFeatured(res.data.products || []);
      } catch (err) {
        console.error('Failed to load featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    loadFeatured();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Hero Banner */}
      <section className="mb-12 rounded-2xl bg-slate-900 px-6 py-16 text-center text-white">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          Everything You Need, Delivered
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-300">
          Browse curated collections across electronics, apparel, home essentials, and more.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
        >
          Shop All Products
        </Link>
      </section>

      {/* Categories */}
      <section className="mb-12">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Shop by Category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/products?category=${encodeURIComponent(cat)}`}
              className="rounded-xl border border-slate-200 bg-white p-6 text-center font-semibold text-slate-800 shadow-xs transition hover:border-slate-900"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">New Arrivals</h2>
          <Link to="/products" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            View all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
            : featured.map((product) => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
        </div>
      </section>
    </div>
  );
}
