import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../services/productService';
import { addToCart } from '../features/cartSlice';
import { formatPrice } from '../utils/formatters';
import toast from 'react-hot-toast';
export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await fetchProductById(id);
        setProduct(res.data.product || res.data);
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAdding(true);
    await dispatch(addToCart({ productId: product._id || product.id, quantity }));
    toast.success('Added to cart');
    setAdding(false);
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="h-96 rounded-xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-8 w-3/4 rounded bg-slate-200" />
            <div className="h-6 w-32 rounded bg-slate-200" />
            <div className="h-24 w-full rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-20 text-center text-slate-600">
        Product not found.
      </div>
    );
  }

  const outOfStock = product.stock === 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="grid grid-cols-1 gap-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-2 md:p-10">
        <img
          src={product.image || 'https://placehold.co'}
          alt={product.name}
          className="h-96 w-full rounded-xl object-cover"
        />

        <div className="flex flex-col">
          <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            {product.category?.name || 'Uncategorized'}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{product.name}</h1>
          <p className="mt-4 text-2xl font-bold text-slate-900">
            {formatPrice(product.price)}
          </p>

          <p className="mt-4 leading-relaxed text-slate-600">
            {product.description || 'No description available for this product.'}
          </p>

          <div className="mt-6">
            {outOfStock ? (
              <span className="inline-block rounded bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
                Out of Stock
              </span>
            ) : (
              <span className="inline-block rounded bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
                In Stock {product.stock ? `(${product.stock} available)` : ''}
              </span>
            )}
          </div>

          {!outOfStock && (
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center rounded-lg border border-slate-300">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100"
                >
                  -
                </button>
                <span className="px-4 py-2 font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => (product.stock ? Math.min(product.stock, q + 1) : q + 1))
                  }
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
