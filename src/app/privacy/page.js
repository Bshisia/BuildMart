'use client';

import PageLayout from '../components/PageLayout';

export default function PrivacyPage() {
  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-secondary mb-6">Privacy Policy</h1>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
          <p className="text-gray-700 dark:text-gray-300 mb-6">
            At BuildMart, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our services.
          </p>
          <p className="text-gray-700 dark:text-gray-300 mb-6">
            Please read this policy carefully. If you do not agree with the terms of this privacy policy, please do not access the site.
          </p>
          <h2 className="text-2xl font-semibold text-secondary mb-4">Information We Collect</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            We may collect personal information such as your name, email address, phone number, and delivery address when you register, place an order, or contact us.
          </p>
          <h2 className="text-2xl font-semibold text-secondary mb-4">How We Use Your Information</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            We use your information to process orders, deliver products, communicate with you, and improve our services.
          </p>
          <h2 className="text-2xl font-semibold text-secondary mb-4">Data Security</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            We implement appropriate security measures to protect your personal information from unauthorized access, alteration, disclosure, or destruction.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}