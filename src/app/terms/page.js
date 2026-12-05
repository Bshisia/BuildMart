'use client';

import PageLayout from '../components/PageLayout';

export default function TermsPage() {
  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-secondary mb-6">Terms of Service</h1>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
          <p className="text-gray-700 dark:text-gray-300 mb-6">
            Welcome to BuildMart! These Terms of Service govern your use of our website and services. By accessing or using BuildMart, you agree to be bound by these terms.
          </p>
          <p className="text-gray-700 dark:text-gray-300 mb-6">
            If you do not agree with any part of these terms, please do not use our services.
          </p>
          <h2 className="text-2xl font-semibold text-secondary mb-4">Use of the Site</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            You must be at least 18 years old to use our services. You agree to provide accurate and complete information when registering or placing orders.
          </p>
          <h2 className="text-2xl font-semibold text-secondary mb-4">Orders and Payments</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            All orders are subject to availability. Prices are listed in Kenyan Shillings (KES) and are subject to change without notice. Payment is due at the time of order.
          </p>
          <h2 className="text-2xl font-semibold text-secondary mb-4">Delivery</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            Free delivery is available on orders over KES 50,000. Delivery times vary based on location and product availability.
          </p>
          <h2 className="text-2xl font-semibold text-secondary mb-4">Limitation of Liability</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            BuildMart is not liable for any indirect, incidental, or consequential damages arising from your use of our services.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}