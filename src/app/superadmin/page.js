'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PageLayout from '../components/PageLayout';
import { useAuth } from '../components/AuthProvider';

export default function SuperAdminPage() {
  const { user, logout, isSuperAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user || !isSuperAdmin()) {
      router.push('/login');
    }
  }, [user, isSuperAdmin, router]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [admins, setAdmins] = useState(() => {
    if (typeof window === 'undefined') return [];
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.filter(u => u.role === 'admin');
  });
  const [suppliers, setSuppliers] = useState(() => {
    if (typeof window === 'undefined') return [];
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.filter(u => u.role === 'supplier');
  });
  const [orders, setOrders] = useState(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('buildmart_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return [];
  });

  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' });
  const [showAddAdmin, setShowAddAdmin] = useState(false);

  useEffect(() => {
    if (!user || !isSuperAdmin()) {
      router.push('/login');
    }
  }, [user, isSuperAdmin, router]);

  if (!user || !isSuperAdmin()) {
    return null;
  }

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed' || o.status === 'packed' || o.status === 'in_transit' || o.status === 'out_for_delivery').length;

  const handleAddAdmin = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === newAdmin.email)) {
      alert('Email already exists');
      return;
    }
    const adminUser = { name: newAdmin.name, email: newAdmin.email, password: newAdmin.password, role: 'admin', approved: true };
    users.push(adminUser);
    localStorage.setItem('users', JSON.stringify(users));
    setAdmins(users.filter(u => u.role === 'admin'));
    setShowAddAdmin(false);
    setNewAdmin({ name: '', email: '', password: '' });
  };

  const handleDeleteAdmin = (email) => {
    if (window.confirm('Delete this admin?')) {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const updated = users.filter(u => u.email !== email);
      localStorage.setItem('users', JSON.stringify(updated));
      setAdmins(updated.filter(u => u.role === 'admin'));
    }
  };

  const handleApproveSupplier = (email) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const updated = users.map(u => u.email === email ? { ...u, approved: true } : u);
    localStorage.setItem('users', JSON.stringify(updated));
    setSuppliers(updated.filter(u => u.role === 'supplier'));
  };

  const handleRejectSupplier = (email) => {
    if (window.confirm('Reject this supplier?')) {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const updated = users.filter(u => u.email !== email);
      localStorage.setItem('users', JSON.stringify(updated));
      setSuppliers(updated.filter(u => u.role === 'supplier'));
    }
  };

  return (
    <PageLayout>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-secondary mb-1">Super Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Manage admins, approve suppliers, and oversee sales
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1 rounded-full text-xs font-semibold">
              Super Admin: {user.name}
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
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Admins</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{admins.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Suppliers</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{suppliers.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Orders</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">KES {totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        {['dashboard', 'admins', 'suppliers', 'orders'].map((tab) => (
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
            {tab === 'admins' && <i className="fas fa-user-shield mr-2"></i>}Admins
            {tab === 'suppliers' && <i className="fas fa-truck mr-2"></i>}Suppliers
            {tab === 'orders' && <i className="fas fa-shopping-cart mr-2"></i>}Orders
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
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
                  </tr>
                </thead>
                <tbody>
                  {[...orders].reverse().slice(0, 10).map((order) => (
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

      {activeTab === 'admins' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-secondary dark:text-white">Manage Admins</h2>
            <button onClick={() => setShowAddAdmin(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center space-x-1">
              <i className="fas fa-plus"></i>
              Add Admin
            </button>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Name</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Email</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Role</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.email} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{admin.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{admin.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 capitalize">{admin.role}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleDeleteAdmin(admin.email)} className="text-sm text-red-600 hover:text-red-800">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {admins.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No admins yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'suppliers' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Name</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Email</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.email} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{supplier.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{supplier.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${supplier.approved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                        {supplier.approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!supplier.approved && (
                        <button onClick={() => handleApproveSupplier(supplier.email)} className="text-sm text-green-600 hover:text-green-800 mr-3">
                          Approve
                        </button>
                      )}
                      <button onClick={() => handleRejectSupplier(supplier.email)} className="text-sm text-red-600 hover:text-red-800">
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {suppliers.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No suppliers yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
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
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 capitalize">{order.status}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{order.date || 'N/A'}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No orders yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={(e) => { if (e.target === e.currentTarget) setShowAddAdmin(false); }}>
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={(e) => { if (e.target === e.currentTarget) setShowAddAdmin(false); }} />
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-md w-full mx-4 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-secondary dark:text-white">Add New Admin</h2>
              <button onClick={() => setShowAddAdmin(false)} className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input
                  type="text"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input
                  type="password"
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowAddAdmin(false)} className="flex-1 py-2.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition">
                  Create Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
