'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PageLayout from '../components/PageLayout';
import { useAuth } from '../components/AuthProvider';
import { uploadProductImage } from '@/lib/supabase';

function ImageUploadField({ images, onChange }) {
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const canAdd = images.length < 4;

  const addFile = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4 - images.length);
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    setUploadError('');
    try {
      const urls = await Promise.all(files.map(uploadProductImage));
      onChange([...images, ...urls].slice(0, 4));
    } catch (err) {
      setUploadError('Upload failed: ' + (err.message || 'check bucket permissions'));
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url || !canAdd) return;
    onChange([...images, url]);
    setUrlInput('');
  };

  const remove = (i) => onChange(images.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Images <span className="text-xs text-gray-400">({images.length}/4)</span>
      </label>

      {images.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-3">
          {images.map((src, i) => (
            <div key={i} className="relative">
              <img src={src} alt={`img${i}`} className="w-20 h-20 object-cover rounded-lg border dark:border-gray-600" />
              <button type="button" onClick={() => remove(i)}
                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600">
                ×
              </button>
              {i === 0 && <span className="absolute bottom-0 left-0 right-0 text-center text-[10px] bg-black/50 text-white rounded-b-lg">Main</span>}
            </div>
          ))}
        </div>
      )}

      {canAdd && (
        <>
          <label className={`flex items-center gap-2 cursor-pointer w-full px-3 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:border-primary transition mb-2 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
            <i className="fas fa-upload"></i>
            {uploading ? 'Uploading...' : 'Upload image(s)'}
            <input type="file" accept="image/*" multiple onChange={addFile} className="hidden" disabled={uploading} />
          </label>
          {uploadError && <p className="text-xs text-red-500 mb-2">{uploadError}</p>}
          <div className="flex gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUrl())}
              placeholder="Or paste image URL and press Add"
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
            <button type="button" onClick={addUrl}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition">
              Add
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function SupplierPage() {
  const { user, logout, isSupplier } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user || !isSupplier()) {
      router.push('/login');
    }
  }, [user, isSupplier, router]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('buildmart_products');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return [];
  });
  const [orders, setOrders] = useState(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('buildmart_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return [];
  });

  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: 'cement', images: []
  });
  const [showAddProduct, setShowAddProduct] = useState(false);

  useEffect(() => {
    localStorage.setItem('buildmart_products', JSON.stringify(products));
    window.dispatchEvent(new Event('buildmart_products_updated'));
  }, [products]);

  if (!user || !isSupplier()) {
    return null;
  }

  const myProducts = products.filter(p => p.supplier === user.email);
  const myProductIds = new Set(myProducts.map(p => p.id));
  const myOrders = orders.filter(o => (o.products || []).some(item => myProductIds.has(item.id)));
  const myRevenue = myOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const handleAddProduct = (e) => {
    e.preventDefault();
    const images = productForm.images.length ? productForm.images : ['https://picsum.photos/300/300?random=new'];
    const newProduct = {
      id: Date.now(),
      name: productForm.name,
      price: parseFloat(productForm.price),
      originalPrice: productForm.originalPrice ? parseFloat(productForm.originalPrice) : undefined,
      discount: productForm.discount ? parseInt(productForm.discount) : undefined,
      rating: 5,
      reviews: 0,
      images,
      image: images[0],
      alt: productForm.name,
      brand: productForm.brand,
      delivery: productForm.delivery,
      category: productForm.category,
      supplier: user.email,
    };
    setProducts([...products, newProduct]);
    setShowAddProduct(false);
    setProductForm({ name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: 'cement', images: [] });
  };

  const handleUpdateProduct = (e) => {
    e.preventDefault();
    const images = productForm.images.length ? productForm.images : ['https://picsum.photos/300/300?random=new'];
    setProducts(products.map(p => p.id === editingProduct.id ? { ...editingProduct, ...productForm, images, image: images[0], price: parseFloat(productForm.price), supplier: user.email } : p));
    setEditingProduct(null);
    setProductForm({ name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: 'cement', images: [] });
  };

  const handleDeleteProduct = (id) => {
    if (window.confirm('Delete this product?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: product.price.toString(),
      originalPrice: product.originalPrice ? product.originalPrice.toString() : '',
      discount: product.discount ? product.discount.toString() : '',
      brand: product.brand || '',
      delivery: product.delivery || '',
      category: product.category || '',
      images: product.images || (product.image ? [product.image] : []),
    });
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setProductForm({ name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: 'cement', images: [] });
  };

  return (
    <PageLayout>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-secondary mb-1">Supplier Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Manage your materials and view your sales
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-3 py-1 rounded-full text-xs font-semibold">
              Supplier: {user.name}
            </span>
            <button onClick={logout} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition flex items-center space-x-1">
              <i className="fas fa-sign-out-alt"></i>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">My Products</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{myProducts.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">My Orders</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{myOrders.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">My Revenue</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">KES {myRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Approved</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{user.approved ? 'Yes' : 'Pending'}</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        {['dashboard', 'products'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {tab === 'dashboard' && <i className="fas fa-chart-pie mr-2"></i>}Dashboard
            {tab === 'products' && <i className="fas fa-box mr-2"></i>}My Products
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-bold text-secondary dark:text-white mb-4">Recent Orders</h2>
          {myOrders.length === 0 ? (
            <div className="text-center py-10">
              <i className="fas fa-inbox text-4xl text-gray-400 mb-3"></i>
              <p className="text-gray-500 dark:text-gray-400">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Order #</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Customer</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {[...myOrders].reverse().slice(0, 10).map((order) => (
                    <tr key={order.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{order.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.customer || 'Customer'}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">KES {(order.total || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 capitalize">{order.status}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.date || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-secondary dark:text-white">My Products</h2>
            <button onClick={() => setShowAddProduct(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center space-x-1">
              <i className="fas fa-plus"></i>
              Add Product
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Image</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Name</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Brand</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Price</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myProducts.map((product) => (
                    <tr key={product.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                      <td className="px-4 py-3">
                        <img src={product.image} alt={product.alt} className="w-12 h-12 object-cover rounded" />
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{product.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{product.brand}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 capitalize">{product.category}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">KES {product.price.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleEditProduct(product)} className="text-sm text-primary hover:text-primary/80 mr-3">
                          Edit
                        </button>
                        <button onClick={() => handleDeleteProduct(product.id)} className="text-sm text-red-600 hover:text-red-800">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {myProducts.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No products yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={(e) => { if (e.target === e.currentTarget) setShowAddProduct(false); }}>
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={(e) => { if (e.target === e.currentTarget) setShowAddProduct(false); }} />
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-md w-full mx-4 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-secondary dark:text-white">Add New Product</h2>
              <button onClick={() => setShowAddProduct(false)} className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (KES)</label>
                  <input
                    type="number"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Original Price</label>
                  <input
                    type="number"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discount %</label>
                  <input
                    type="number"
                    value={productForm.discount}
                    onChange={(e) => setProductForm({ ...productForm, discount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="cement">Cement & Aggregates</option>
                  <option value="steel">Steel & Reinforcement</option>
                  <option value="tools">Tools & Equipment</option>
                  <option value="paints">Paints & Finishes</option>
                  <option value="plumbing">Plumbing</option>
                  <option value="electrical">Electrical</option>
                  <option value="tiles">Tiles & Flooring</option>
                  <option value="doors">Doors & Windows</option>
                  <option value="roofing">Roofing</option>
                  <option value="safety">Safety Gear</option>
                  <option value="hardware">Hardware</option>
                  <option value="adhesives">Adhesives</option>
                  <option value="deals">Daily Deals</option>
                </select>
              </div>
              <ImageUploadField
                images={productForm.images}
                onChange={(images) => setProductForm({ ...productForm, images })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Delivery</label>
                <input
                  type="text"
                  value={productForm.delivery}
                  onChange={(e) => setProductForm({ ...productForm, delivery: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Free delivery"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowAddProduct(false)} className="flex-1 py-2.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition">
                  Create Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={(e) => { if (e.target === e.currentTarget) cancelEdit(); }}>
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={(e) => { if (e.target === e.currentTarget) cancelEdit(); }} />
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-md w-full mx-4 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-secondary dark:text-white">Edit Product</h2>
              <button onClick={cancelEdit} className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (KES)</label>
                  <input
                    type="number"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Original Price</label>
                  <input
                    type="number"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discount %</label>
                  <input
                    type="number"
                    value={productForm.discount}
                    onChange={(e) => setProductForm({ ...productForm, discount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="cement">Cement & Aggregates</option>
                  <option value="steel">Steel & Reinforcement</option>
                  <option value="tools">Tools & Equipment</option>
                  <option value="paints">Paints & Finishes</option>
                  <option value="plumbing">Plumbing</option>
                  <option value="electrical">Electrical</option>
                  <option value="tiles">Tiles & Flooring</option>
                  <option value="doors">Doors & Windows</option>
                  <option value="roofing">Roofing</option>
                  <option value="safety">Safety Gear</option>
                  <option value="hardware">Hardware</option>
                  <option value="adhesives">Adhesives</option>
                  <option value="deals">Daily Deals</option>
                </select>
              </div>
              <ImageUploadField
                images={productForm.images}
                onChange={(images) => setProductForm({ ...productForm, images })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Delivery</label>
                <input
                  type="text"
                  value={productForm.delivery}
                  onChange={(e) => setProductForm({ ...productForm, delivery: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={cancelEdit} className="flex-1 py-2.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
