'use client';

import Header from './Header';
import Footer from './Footer';
import CartModal from './CartModal';
import { useCart } from './CartContext';
import { navigationItems } from '../data';

export default function PageLayout({ children }) {
  const { cart, updateQuantity, removeFromCart, isCartOpen, setIsCartOpen } = useCart();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Header 
        cart={cart} 
        onCartClick={() => setIsCartOpen(true)} 
        navigationItems={navigationItems}
      />
      
      <main className="container mx-auto px-4 py-6">
        {children}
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
