
import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatPrice } from '../utils/formatters';

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Home & Kitchen',
  'Books',
];

const INITIAL_FORM = {
  name: '',
  category: 'Electronics',
  price: '',
  stock: '',
  description: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal and form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  // Image state
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [submitting, setSubmitting] = useState(false);

  // Fetch all products
  const fetchAllProducts = async () => {
    setLoading(true);

    try {
      const res = await api.get('/products', {
        params: { limit: 100 },
      });

      const data = res.data;

      setProducts(
        Array.isArray(data)
          ? data
          : data.products || []
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        'Failed to load products'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllProducts();
  }, []);

  // Clean up image preview URLs
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Open Add Product Modal
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({ ...INITIAL_FORM });
    setImageFile(null);
    setImagePreview('');
    setIsModalOpen(true);
  };

  // Open Edit Product Modal
  const handleOpenEdit = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name || '',
      category: product.category || 'Electronics',
      price: product.price ?? '',
      stock: product.stock ?? 0,
      description: product.description || '',
    });

    setImageFile(null);
    setImagePreview(product.image || '');
    setIsModalOpen(true);
  };

  // Close Modal
  const handleCloseModal = () => {
    if (submitting) return;

    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({ ...INITIAL_FORM });
    setImageFile(null);
    setImagePreview('');
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Handle Add / Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Product name is required');
      return;
    }

    if (
      formData.price === '' ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) < 0
    ) {
      toast.error('Please enter a valid price');
      return;
    }

    if (
      formData.stock === '' ||
      !Number.isInteger(Number(formData.stock)) ||
      Number(formData.stock) < 0
    ) {
      toast.error('Please enter a valid stock quantity');
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();

      payload.append('name', formData.name.trim());
      payload.append('category', formData.category);
      payload.append('price', formData.price);
      payload.append('stock', formData.stock);
      payload.append(
        'description',
        formData.description.trim()
      );

      if (imageFile) {
        payload.append('image', imageFile);
      }

      if (editingProduct) {
        const id = editingProduct._id || editingProduct.id;

        await api.put(`/products/${id}`, payload);

        toast.success('Product updated successfully');
      } else {
        await api.post('/products', payload);

        toast.success('Product added successfully');
      }

      setIsModalOpen(false);
      setEditingProduct(null);
      setFormData({ ...INITIAL_FORM });
      setImageFile(null);
      setImagePreview('');

      await fetchAllProducts();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        'Failed to save product'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Product
  const handleDelete = async (product) => {
    const id = product._id || product.id;

    const confirmed = window.confirm(
      `Delete "${product.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${id}`);

      setProducts((prev) =>
        prev.filter(
          (item) => (item._id || item.id) !== id
        )
      );

      toast.success('Product deleted successfully');
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        'Failed to delete product'
      );
    }
  };

  // Search Products
  const filteredProducts = products.filter((product) =>
    (product.name || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Products
          </h1>

          <p className="text-sm text-slate-500">
            Manage your store inventory, pricing, and images.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 sm:max-w-xs">
        <Search size={16} className="text-slate-400" />

        <input
          type="text"
          placeholder="Filter by product name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-sm focus:outline-none"
        />
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3.5">Product</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Price</th>
              <th className="px-4 py-3.5">Stock</th>
              <th className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan="5"
                  className="py-10 text-center text-slate-500"
                >
                  Loading products...
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="py-10 text-center text-slate-500"
                >
                  {searchTerm
                    ? 'No matching products found.'
                    : 'No products found.'}
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const id = product._id || product.id;
                const stock = Number(product.stock ?? 0);

                return (
                  <tr
                    key={id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* Product */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            product.image ||
                            'https://placehold.co/100x100?text=Product'
                          }
                          alt={product.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {product.name}
                          </p>

                          <p className="truncate text-xs text-slate-400">
                            ID: {String(id).slice(-6).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3 text-slate-600">
                      {product.category}
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {formatPrice(product.price)}
                    </td>

                    {/* Stock */}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          stock === 0
                            ? 'bg-red-100 text-red-700'
                            : stock < 5
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {stock === 0
                          ? 'Out of stock'
                          : `${stock} in stock`}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="mr-2 inline-flex rounded-md p-2 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                        title="Edit product"
                        aria-label="Edit product"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(product)}
                        className="inline-flex rounded-md p-2 text-red-600 hover:bg-red-50"
                        title="Delete product"
                        aria-label="Delete product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseModal();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            {/* Modal Header */}
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingProduct
                  ? 'Edit Product'
                  : 'Add New Product'}
              </h2>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={submitting}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Product Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {/* Image Upload & Preview */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Product Image
                </label>

                <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-slate-300 p-4">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Product preview"
                      className="h-32 w-32 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-32 w-32 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                      <Upload size={32} />
                    </div>
                  )}

                  <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                    <span>
                      {imagePreview
                        ? 'Change Image'
                        : 'Upload Image'}
                    </span>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  <p className="text-xs text-slate-400">
                    PNG, JPG or WEBP (Max 5MB)
                  </p>
                </div>
              </div>

              {/* Product Name */}
              <div>
                <label
                  htmlFor="product-name"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Product Name *
                </label>

                <input
                  id="product-name"
                  type="text"
                  name="name"
                  required
                  maxLength={150}
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="product-category"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Category *
                </label>

                <select
                  id="product-category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div>
                <label
                  htmlFor="product-price"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Price (₹) *
                </label>

                <input
                  id="product-price"
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  required
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="Enter product price"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              {/* Stock */}
              <div>
                <label
                  htmlFor="product-stock"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Stock Quantity *
                </label>

                <input
                  id="product-stock"
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  required
                  value={formData.stock}
                  onChange={handleInputChange}
                  placeholder="Enter available stock"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="product-description"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="product-description"
                  name="description"
                  rows={3}
                  maxLength={2000}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter product description..."
                  className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={submitting}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? 'Saving...'
                    : editingProduct
                      ? 'Update Product'
                      : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
