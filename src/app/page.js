'use client';
import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Categories from './components/Categories';
import FeaturedProducts from './components/FeaturedProducts';
import DailyDeals from './components/DailyDeals';
import Brands from './components/Brands';
import Footer from './components/Footer';
import CartModal from './components/CartModal';
import { navigationItems, categories, featuredProducts, dailyDeals, brands } from './data';
import { useCart } from './components/CartContext';

export default function Home() {
  const { cart, addToCart, updateQuantity, removeFromCart, isCartOpen, setIsCartOpen } = useCart();
  const [allProducts, setAllProducts] = useState(featuredProducts);

  useEffect(() => {
    const saved = localStorage.getItem('buildmart_products');
    if (saved) {
      try {
        const supplierProducts = JSON.parse(saved);
        setAllProducts([...featuredProducts, ...supplierProducts]);
      } catch {}
    }
  }, []);

  const showNotification = (message) => {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.innerHTML = `<i class="fas fa-check-circle mr-2"></i> ${message}`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    showNotification('Added to cart!');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Header 
        cart={cart} 
        onCartClick={() => setIsCartOpen(true)} 
        navigationItems={navigationItems}
      />
      
      <main className="container mx-auto px-4 py-6">
        <Hero />
        <Categories categories={categories} />
        <FeaturedProducts products={allProducts} onAddToCart={handleAddToCart} />
        <DailyDeals deals={dailyDeals} onAddToCart={handleAddToCart} />
        <Brands brands={brands} />
      </main>

      <Footer />

      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
      />
    </div>
  );
}
