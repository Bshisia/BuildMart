'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import PageLayout from '../components/PageLayout';
import ProductCard from '../components/ProductCard';
import { useCart } from '../components/CartContext';

import { featuredProducts, dailyDeals } from '../data';

const staticProducts = [...featuredProducts, ...dailyDeals];

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('buildmart_products');
    const supplierProducts = saved ? (() => { try { return JSON.parse(saved); } catch { return []; } })() : [];
    setProducts([...staticProducts, ...supplierProducts]);
  }, []);

  const filtered = products.filter(p => {
    const q = query.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.alt?.toLowerCase().includes(q)
    );
  });

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-secondary dark:text-white mb-6">
          Search Results for &quot;{query}&quot;
        </h1>
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <i className="fas fa-search text-4xl mb-4"></i>
            <p>No products found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}
