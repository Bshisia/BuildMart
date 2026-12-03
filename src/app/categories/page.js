'use client';

import PageLayout from '../components/PageLayout';
import { categories } from '../data';

export default function CategoriesPage() {
  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">All Categories</h1>
        <p className="text-gray-600">Browse our complete range of construction materials</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((category) => (
          <a
            key={category.slug || category.name}
            href={category.href}
            className="group block bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition"
          >
            <div className={`h-48 ${category.color} flex items-center justify-center group-hover:scale-95 transition`}>
              <i className={`${category.icon} text-4xl text-gray-700 dark:text-gray-800 group-hover:text-secondary transition`}></i>
            </div>
            <div className="p-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{category.name}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{category.count}</p>
            </div>
          </a>
        ))}
      </div>
    </PageLayout>
  );
}
