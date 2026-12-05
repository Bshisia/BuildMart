'use client';

import { useCart } from '../components/CartContext';
import { useSupplierProducts } from '../components/useSupplierProducts';
import PageLayout from '../components/PageLayout';
import ProductCard from '../components/ProductCard';

export default function RoofingPage() {
  const { addToCart } = useCart();
  const products = useSupplierProducts('roofing', []);

  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">Roofing Materials</h1>
        <p className="text-gray-600">Roofing sheets, tiles, gutters, and accessories</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
        ))}
      </div>
    </PageLayout>
  );
}
