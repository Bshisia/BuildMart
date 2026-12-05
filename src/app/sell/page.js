'use client';

import PageLayout from '../components/PageLayout';
import { useAuth } from '../components/AuthProvider';

export default function SellPage() {
  const { user, isSupplier } = useAuth();

  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">Sell on BuildMart</h1>
        <p className="text-gray-600">Join our network of suppliers and sell your construction materials.</p>
      </div>

      {!user ? (
        <div className="text-center py-10">
          <p className="text-gray-600 dark:text-gray-300 mb-4">Please <a href="/signup" className="text-primary hover:underline font-medium">sign up</a> as a supplier to start selling.</p>
        </div>
      ) : !isSupplier() ? (
        <div className="text-center py-10">
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Your account is registered as a <strong>{user.role}</strong>. Supplier accounts can list products for sale.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 max-w-md mx-auto">
          <h3 className="text-xl font-bold text-secondary mb-4">Supplier Dashboard</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">Welcome, {user.name}! Product listing tools coming soon.</p>
        </div>
      )}
    </PageLayout>
  );
}
