'use client';

import PageLayout from '../components/PageLayout';
import DailyDeals from '../components/DailyDeals';
import { useCart } from '../components/CartContext';
import { dailyDeals } from '../data';

export default function DealsPage() {
  const { addToCart } = useCart();

  const handleAddToCart = (deal) => {
    addToCart(deal);
  };

  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">Today&apos;s Hot Deals</h1>
        <p className="text-gray-600">Limited time offers on construction materials and equipment</p>
      </div>

      <DailyDeals deals={dailyDeals} onAddToCart={handleAddToCart} />
    </PageLayout>
  );
}
