'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import PageLayout from '../components/PageLayout';
import { useAuth } from '../components/AuthProvider';
import { createClient } from '@/lib/supabase';

export default function SuperAdminPage() {
  const { user, logout, isSuperAdmin } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('suppliers');
  const [suppliers, setSuppliers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    if (!user || !isSuperAdmin()) router.push('/login');
  }, [user, isSuperAdmin, router]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, approved, created_at')
        .in('role', ['supplier', 'admin']);

      if (error) throw error;

      setSuppliers(data.filter(u => u.role === 'supplier'));
      setAdmins(data.filter(u => u.role === 'admin'));
    } catch {
      // Fallback to localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      setSuppliers(users.filter(u => u.role === 'supplier'));
      setAdmins(users.filter(u => u.role === 'admin'));
    }

    // Orders always from localStorage for now
    const saved = localStorage.getItem('buildmart_orders');
    if (saved) {
      try { setOrders(JSON.parse(saved)); } catch {}
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user && isSuperAdmin()) fetchData();
  }, [user, isSuperAdmin, fetchData]);

  if (!user || !isSuperAdmin()) return null;

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingSuppliers = suppliers.filter(s => !s.approved).length;

  const handleApprove = async (supplier) => {
    setActionLoading(supplier.id || supplier.email);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .update({ approved: true })
        .eq('id', supplier.id);

      if (error) throw error;
      setSuppliers(prev => prev.map(s => s.id === supplier.id ? { ...s, approved: true } : s));
      showToast(`${supplier.full_name || supplier.name} approved`);
    } catch {
      // Fallback localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const updated = users.map(u => u.email === supplier.email ? { ...u, approved: true } : u);
      localStorage.setItem('users', JSON.stringify(updated));
      setSuppliers(prev => prev.map(s => s.email === supplier.email ? { ...s, approved: true } : s));
      showToast(`${supplier.full_name || supplier.name} approved`);
    }
    setActionLoading(null);
  };

  const handleReject = async (supplier) => {
    if (!window.confirm(`Reject ${supplier.full_name || supplier.name}? This will remove their account.`)) return;
    setActionLoading(supplier.id || supplier.email);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', supplier.id);

      if (error) throw error;
      setSuppliers(prev => prev.filter(s => s.id !== supplier.id));
      showToast(`${supplier.full_name || supplier.name} rejected`, 'error');
    } catch {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const updated = users.filter(u => u.email !== supplier.email);
      localStorage.setItem('users', JSON.stringify(updated));
      setSuppliers(prev => prev.filter(s => s.email !== supplier.email));
      showToast(`${supplier.full_name || supplier.name} rejected`, 'error');
    }
    setActionLoading(null);
  };

  const handleAddAdmin = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === newAdmin.email)) {
      showToast('Email already exists', 'error');
      return;
    }
    const adminUser = { name: newAdmin.name, email: newAdmin.email, password: newAdmin.password, role: 'admin', approved: true };
    users.push(adminUser);
    localStorage.setItem('users', JSON.stringify(users));
    setAdmins(prev => [...prev, adminUser]);
    setShowAddAdmin(false);
    setNewAdmin({ name: '', email: '', password: '' });
    showToast('Admin created');
  };

  const handleDeleteAdmin = (admin) => {
    if (!window.confirm('Delete this admin?')) return;
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    localStorage.setItem('users', JSON.stringify(users.filter(u => u.email !== admin.email)));
    setAdmins(prev => prev.filter(a => a.email !== admin.email));
    showToast('Admin deleted', 'error');
  };

  const inputCls = 'w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary';
  const thCls = 'px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase';
  const tdCls = 'px-4 py-3 text-sm';

  return (
    <PageLayout>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[200] px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all ${toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-secondary mb-1">Super Admin</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage suppliers, admins and orders</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1 rounded-full text-xs font-semibold">
            {user.name}
          </span>
          <button onClick={logout} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">
            <i className="fas fa-sign-out-alt mr-1"></i>Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Suppliers', value: suppliers.length, icon: 'fa-truck', color: 'text-blue-500' },
          { label: 'Pending Approval', value: pendingSuppliers, icon: 'fa-clock', color: 'text-amber-500' },
          { label: 'Total Orders', value: orders.length, icon: 'fa-shopping-cart', color: 'text-green-500' },
          { label: 'Revenue', value: `KES ${totalRevenue.toLocaleString()}`, icon: 'fa-coins', color: 'text-purple-500' },
        ].map(stat => (
          <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.label}</p>
              <i className={`fas ${stat.icon} ${stat.color}`}></i>
            </div>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6 overflow-x-auto">
        {[
          { key: 'suppliers', label: 'Suppliers', icon: 'fa-truck', badge: pendingSuppliers },
          { key: 'admins', label: 'Admins', icon: 'fa-user-shield' },
          { key: 'orders', label: 'Orders', icon: 'fa-shopping-cart' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`relative flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <i className={`fas ${tab.icon}`}></i>
            {tab.label}
            {tab.badge > 0 && (
              <span className="bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Suppliers Tab */}
      {activeTab === 'suppliers' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="font-bold text-gray-800 dark:text-white">Supplier Accounts</h2>
            <button onClick={fetchData} className="text-sm text-primary hover:underline flex items-center gap-1">
              <i className="fas fa-sync-alt text-xs"></i> Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-400">
              <i className="fas fa-spinner fa-spin text-2xl mb-2"></i>
              <p className="text-sm">Loading suppliers...</p>
            </div>
          ) : suppliers.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <i className="fas fa-truck text-3xl mb-3"></i>
              <p className="text-sm">No suppliers registered yet</p>
            </div>
          ) : (
            <>
              {/* Pending section */}
              {suppliers.some(s => !s.approved) && (
                <div className="px-6 py-3 bg-amber-50 dark:bg-amber-900/10 border-b border-amber-200 dark:border-amber-800">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                    <i className="fas fa-clock mr-1"></i>Pending Approval ({suppliers.filter(s => !s.approved).length})
                  </p>
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                      <th className={thCls}>Supplier</th>
                      <th className={thCls}>Email</th>
                      <th className={thCls}>Joined</th>
                      <th className={thCls}>Status</th>
                      <th className={thCls}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Pending first */}
                    {[...suppliers].sort((a, b) => (a.approved ? 1 : -1)).map(supplier => {
                      const key = supplier.id || supplier.email;
                      const isLoading = actionLoading === key;
                      const name = supplier.full_name || supplier.name || 'Unknown';
                      const joined = supplier.created_at ? new Date(supplier.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';
                      return (
                        <tr key={key} className={`border-b border-gray-200 dark:border-gray-700 transition ${!supplier.approved ? 'bg-amber-50/40 dark:bg-amber-900/5' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                          <td className={`${tdCls} font-medium text-gray-800 dark:text-white`}>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                                {name[0].toUpperCase()}
                              </div>
                              {name}
                            </div>
                          </td>
                          <td className={`${tdCls} text-gray-600 dark:text-gray-300`}>{supplier.email}</td>
                          <td className={`${tdCls} text-gray-500 dark:text-gray-400`}>{joined}</td>
                          <td className={tdCls}>
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${supplier.approved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                              {supplier.approved ? '✓ Approved' : '⏳ Pending'}
                            </span>
                          </td>
                          <td className={tdCls}>
                            <div className="flex items-center gap-2">
                              {!supplier.approved && (
                                <button
                                  onClick={() => handleApprove(supplier)}
                                  disabled={isLoading}
                                  className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                                >
                                  {isLoading ? <i className="fas fa-spinner fa-spin"></i> : '✓ Approve'}
                                </button>
                              )}
                              <button
                                onClick={() => handleReject(supplier)}
                                disabled={isLoading}
                                className="px-3 py-1.5 bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400 text-xs font-medium rounded-lg hover:bg-red-200 dark:hover:bg-red-900/40 transition disabled:opacity-50"
                              >
                                {isLoading ? <i className="fas fa-spinner fa-spin"></i> : 'Reject'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Admins Tab */}
      {activeTab === 'admins' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-800 dark:text-white">Admin Accounts</h2>
            <button onClick={() => setShowAddAdmin(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              <i className="fas fa-plus mr-1"></i>Add Admin
            </button>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <th className={thCls}>Name</th>
                    <th className={thCls}>Email</th>
                    <th className={thCls}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map(admin => (
                    <tr key={admin.email} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className={`${tdCls} font-medium text-gray-800 dark:text-white`}>{admin.full_name || admin.name}</td>
                      <td className={`${tdCls} text-gray-600 dark:text-gray-300`}>{admin.email}</td>
                      <td className={tdCls}>
                        <button onClick={() => handleDeleteAdmin(admin)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
                      </td>
                    </tr>
                  ))}
                  {admins.length === 0 && (
                    <tr><td colSpan="3" className="px-4 py-8 text-center text-gray-400 text-sm">No admins yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className={thCls}>Order #</th>
                  <th className={thCls}>Customer</th>
                  <th className={thCls}>Total</th>
                  <th className={thCls}>Status</th>
                  <th className={thCls}>Date</th>
                </tr>
              </thead>
              <tbody>
                {[...orders].reverse().map(order => (
                  <tr key={order.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className={`${tdCls} font-medium text-gray-800 dark:text-white`}>{order.id}</td>
                    <td className={`${tdCls} text-gray-600 dark:text-gray-300`}>{order.customer || 'Customer'}</td>
                    <td className={`${tdCls} font-medium text-gray-800 dark:text-white`}>KES {(order.total || 0).toLocaleString()}</td>
                    <td className={`${tdCls} capitalize text-gray-600 dark:text-gray-300`}>{order.status}</td>
                    <td className={`${tdCls} text-gray-500 dark:text-gray-400`}>{order.date || 'N/A'}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-400 text-sm">No orders yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Admin Modal */}
      {showAddAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowAddAdmin(false)}>
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowAddAdmin(false)} />
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-md w-full relative z-10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800 dark:text-white">Add New Admin</h2>
              <button onClick={() => setShowAddAdmin(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-white">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input type="text" value={newAdmin.name} onChange={e => setNewAdmin({ ...newAdmin, name: e.target.value })} className={inputCls} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input type="email" value={newAdmin.email} onChange={e => setNewAdmin({ ...newAdmin, email: e.target.value })} className={inputCls} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input type="password" value={newAdmin.password} onChange={e => setNewAdmin({ ...newAdmin, password: e.target.value })} className={inputCls} required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddAdmin(false)} className="flex-1 py-2.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition">Create Admin</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
