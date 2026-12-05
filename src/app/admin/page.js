'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PageLayout from '../components/PageLayout';
import { useAuth } from '../components/AuthProvider';

function seedOrders() {
  const existing = localStorage.getItem('buildmart_orders');
  if (!existing) {
    localStorage.setItem('buildmart_orders', JSON.stringify([]));
  }
}

export default function AdminPage() {
  const { user, logout, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user || !isAdmin()) {
      router.push('/login');
    }
    seedOrders();
  }, [user, isAdmin, router]);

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
    seedOrders();
    const saved = localStorage.getItem('buildmart_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return [];
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: '', image: ''
  });
  const [showAddProduct, setShowAddProduct] = useState(false);

  useEffect(() => {
    localStorage.setItem('buildmart_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('buildmart_orders', JSON.stringify(orders));
  }, [orders]);

  if (!user || !isAdmin()) {
    return null;
  }

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed' || o.status === 'packed' || o.status === 'in_transit' || o.status === 'out_for_delivery').length;
  const lowStock = products.filter(p => p.unitsLeft !== undefined && p.unitsLeft <= 5).length;

  const handleAddProduct = (e) => {
    e.preventDefault();
    const newProduct = {
      id: Date.now(),
      name: productForm.name,
      price: parseFloat(productForm.price),
      originalPrice: productForm.originalPrice ? parseFloat(productForm.originalPrice) : undefined,
      discount: productForm.discount ? parseInt(productForm.discount) : undefined,
      rating: 5,
      reviews: 0,
      image: productForm.image || '',
      alt: productForm.name,
      brand: productForm.brand,
      delivery: productForm.delivery,
      category: productForm.category,
    };
    setProducts([...products, newProduct]);
    setShowAddProduct(false);
    setProductForm({ name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: '', image: '' });
  };

  const handleUpdateProduct = (e) => {
    e.preventDefault();
    setProducts(products.map(p => p.id === editingProduct.id ? { ...editingProduct, ...productForm, price: parseFloat(productForm.price) } : p));
    setEditingProduct(null);
    setProductForm({ name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: '', image: '' });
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
      image: product.image || '',
    });
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setProductForm({ name: '', price: '', originalPrice: '', discount: '', brand: '', delivery: '', category: '', image: '' });
  };

  const statuses = ['pending', 'confirmed', 'packed', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled'];
  const statusLabels = {
    pending: 'Pending', confirmed: 'Confirmed', packed: 'Packed', in_transit: 'In Transit',
    out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled',
  };

  return (
    <PageLayout>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-secondary mb-1">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Manage products, orders, and store operations
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full text-xs font-semibold">
              Admin: {user.name}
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
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Products</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{products.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Orders</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">KES {totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Active Orders</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{pendingOrders}</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        {['dashboard', 'products', 'orders'].map((tab) => (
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
            {tab === 'products' && <i className="fas fa-box mr-2"></i>}Products
            {tab === 'orders' && <i className="fas fa-shopping-cart mr-2"></i>}Orders
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-xl font-bold text-secondary dark:text-white mb-4">Recent Orders</h2>
              {orders.length === 0 ? (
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
                        <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...orders].reverse().slice(0, 10).map((order) => (
                        <tr key={order.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                          <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{order.id}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.customer || 'Customer'}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">KES {(order.total || 0).toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                              className="text-xs bg-transparent border-none text-gray-600 dark:text-gray-300 focus:ring-0 cursor-pointer"
                            >
                              {statuses.map((s) => (
                                <option key={s} value={s}>{statusLabels[s]}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.date || 'N/A'}</td>
                          <td className="px-4 py-3">
                            {order.status !== 'delivered' && order.status !== 'cancelled' ? (
                              <button onClick={() => handleUpdateOrderStatus(order.id, 'delivered')} className="text-xs text-primary hover:text-primary/80 underline">
                                Mark Delivered
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-xl font-bold text-secondary dark:text-white mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <button onClick={() => setShowAddProduct(true)} className="w-full px-4 py-3 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center justify-center space-x-2">
                  <i className="fas fa-plus-circle"></i>
                  Add Product
                </button>
                <button className="w-full px-4 py-3 bg-white text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center justify-center space-x-2">
                  <i className="fas fa-users"></i>
                  Manage Users
                </button>
                <button className="w-full px-4 py-3 bg-white text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center justify-center space-x-2">
                  <i className="fas fa-file-invoice"></i>
                  Export Orders
                </button>
              </div>
            </div>
            {lowStock > 0 && (
              <div className="mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500 rounded-xl p-4">
                <h3 className="text-sm font-bold text-red-700 dark:text-red-400 mb-2">⚠ Low Stock Alert</h3>
                <p className="text-xs text-red-600 dark:text-red-400">
                  {lowStock} product(s) have 5 or fewer units left.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-secondary dark:text-white">Manage Products</h2>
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
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Stock</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                      <td className="px-4 py-3">
                        <img src={product.image} alt={product.alt} className="w-12 h-12 object-cover rounded" />
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{product.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{product.brand}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 capitalize">{product.category}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">KES {product.price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm">
                        {product.unitsLeft !== undefined ? (
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${product.unitsLeft <= 5 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>
                            {product.unitsLeft} units
                          </span>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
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
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Order #</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Customer</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Items</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                </tr>
              </thead>
              <tbody>
                {[...orders].reverse().map((order) => (
                  <tr key={order.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{order.id}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.customer || 'Customer'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.items || 0}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">KES {(order.total || 0).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="text-xs bg-transparent border-none text-gray-600 dark:text-gray-300 focus:ring-0 cursor-pointer"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{statusLabels[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.date || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <>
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="https://picsum.photos/300/300?random=xxx"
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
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
      </>
    </PageLayout>
  );
}
