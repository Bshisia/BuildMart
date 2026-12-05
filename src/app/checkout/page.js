'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PageLayout from '../components/PageLayout';
import { useCart } from '../components/CartContext';
import { useAuth } from '../components/AuthProvider';

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { user, loading } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?redirect=/checkout');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  if (loading || !user) return null;

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);

    const newOrder = {
      id: 'ORD-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      customer: name,
      email,
      phone,
      address,
      city,
      items: itemCount,
      total: cartTotal,
      status: 'pending',
      date: new Date().toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' }),
      paymentMethod,
      products: cart.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })),
    };

    const orders = JSON.parse(localStorage.getItem('buildmart_orders') || '[]');
    orders.push(newOrder);
    localStorage.setItem('buildmart_orders', JSON.stringify(orders));

    setOrderId(newOrder.id);
    setSuccess(true);
    clearCart();
    setSubmitting(false);
  };

  if (success) {
    return (
      <PageLayout>
        <div className="max-w-2xl mx-auto mt-10 text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-12">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-check text-4xl text-green-600 dark:text-green-400"></i>
            </div>
            <h1 className="text-3xl font-bold text-secondary dark:text-white mb-4">Order Placed Successfully!</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              Your order <span className="font-semibold text-secondary dark:text-white">{orderId}</span> has been confirmed.
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
              We&apos;ll send you a confirmation email and SMS with tracking details.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/orders" className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                View My Orders
              </Link>
              <Link href="/" className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (cart.length === 0) {
    return (
      <PageLayout>
        <div className="max-w-2xl mx-auto mt-10 text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-12">
            <i className="fas fa-shopping-cart text-6xl text-gray-300 dark:text-gray-600 mb-6"></i>
            <h1 className="text-3xl font-bold text-secondary dark:text-white mb-4">Your Cart is Empty</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Add some products to your cart before checking out.
            </p>
            <Link href="/" className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
              Start Shopping
            </Link>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">Checkout</h1>
        <p className="text-gray-600 dark:text-gray-400">Complete your order</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-bold text-secondary dark:text-white mb-6">Shipping Details</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    placeholder="your@email.com"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    placeholder="+254 700 000 000"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">City / Town</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    placeholder="Nairobi"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Delivery Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Street address, building, apartment number..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Payment Method</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { value: 'mpesa', label: 'M-Pesa', icon: 'fas fa-mobile-alt' },
                    { value: 'card', label: 'Card', icon: 'fas fa-credit-card' },
                    { value: 'cod', label: 'Cash on Delivery', icon: 'fas fa-money-bill-wave' },
                  ].map((pm) => (
                    <label
                      key={pm.value}
                      className={`cursor-pointer rounded-lg border p-4 flex flex-col items-center text-center transition ${
                        paymentMethod === pm.value
                          ? 'bg-primary/10 dark:bg-primary/20 border-primary'
                          : 'border-gray-300 dark:border-gray-600 dark:bg-gray-800 hover:border-primary hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={pm.value}
                        checked={paymentMethod === pm.value}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="hidden"
                      />
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${paymentMethod === pm.value ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
                        <i className={pm.icon}></i>
                      </div>
                      <div className="font-medium text-gray-800 dark:text-white text-sm">{pm.label}</div>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Processing...
                  </>
                ) : (
                  <>
                    <i className="fas fa-lock"></i>
                    Place Order — KES {cartTotal.toLocaleString()}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 sticky top-24">
            <h2 className="text-xl font-bold text-secondary dark:text-white mb-4">Order Summary</h2>
            <div className="space-y-3 mb-6">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-600 dark:text-gray-400">{item.quantity}x</span>
                    <span className="text-gray-800 dark:text-white truncate max-w-[150px]">{item.name}</span>
                  </div>
                  <span className="font-medium text-gray-800 dark:text-white">KES {(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                <span className="text-gray-800 dark:text-white">KES {cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Delivery</span>
                <span className="text-green-600 dark:text-green-400">{cartTotal >= 50000 ? 'Free' : 'KES 500'}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-secondary dark:text-white">Total</span>
                <span className="text-secondary dark:text-white">KES {(cartTotal + (cartTotal >= 50000 ? 0 : 500)).toLocaleString()}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
              <i className="fas fa-lock mr-1"></i>
              Secure checkout
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
