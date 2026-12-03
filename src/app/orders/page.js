'use client';

import Link from 'next/link';
import PageLayout from '../components/PageLayout';
import { useAuth } from '../components/AuthProvider';

export default function OrdersPage() {
  const { user } = useAuth();

  const orders = user
    ? [
        {
          id: 'ORD-001',
          date: '2024-01-15',
          status: 'delivered',
          total: 4250,
          items: 3,
        },
        {
          id: 'ORD-002',
          date: '2024-01-10',
          status: 'pending',
          total: 850,
          items: 1,
        },
      ]
    : [];

  if (!user) {
    return (
      <PageLayout>
        <div className="max-w-md mx-auto mt-10 text-center">
          <h2 className="text-2xl font-bold text-secondary mb-4">Please login to view your orders</h2>
          <Link href="/login" className="text-primary hover:underline">Login</Link>
        </div>
      </PageLayout>
    );
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    packed: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
    in_transit: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    out_for_delivery: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
    delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">My Orders</h1>
        <p className="text-gray-600">Track your order history and status</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-8 text-center inline-block">
            <i className="fas fa-box-open text-4xl text-gray-400 mb-4"></i>
            <p className="text-gray-600 dark:text-gray-400">No orders yet</p>
            <Link href="/" className="text-primary hover:underline mt-2 inline-block">Start Shopping</Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <th className="px-4 py-3 text-gray-600 dark:text-gray-300 font-medium">Order #</th>
                <th className="px-4 py-3 text-gray-600 dark:text-gray-300 font-medium">Date</th>
                <th className="px-4 py-3 text-gray-600 dark:text-gray-300 font-medium">Items</th>
                <th className="px-4 py-3 text-gray-600 dark:text-gray-300 font-medium">Total</th>
                <th className="px-4 py-3 text-gray-600 dark:text-gray-300 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{order.id}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{order.date}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{order.items}</td>
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">KES {order.total.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[order.status] || statusColors.pending}`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageLayout>
  );
}
