'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import { useAuth } from './AuthProvider';

export default function Header({ cart, onCartClick, navigationItems }) {
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMenuOpen(false);
      setSearchOpen(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuOpen && event.target.closest('header') === null) {
        setMenuOpen(false);
      }
      if (userMenuOpen && event.target.closest('header') === null) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen, userMenuOpen]);

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-md transition-colors">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-2 border-b dark:border-gray-700">
          <div className="flex items-center space-x-4 shrink-0">
            <Link href="/" className="text-2xl font-bold text-secondary dark:text-white">
              <i className="fas fa-hard-hat text-accent mr-2"></i>
              BuildMart
            </Link>
            <div className="hidden md:flex items-center space-x-2 text-sm">
              <i className="fas fa-map-marker-alt text-primary"></i>
              <span className="dark:text-gray-300">Deliver to: <span className="font-semibold">Nairobi</span></span>
            </div>
          </div>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 mx-6 max-w-xl">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for cement, steel, tools..."
                className="w-full px-4 py-2 pl-10 pr-20 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white px-3 py-1 rounded-md text-sm hover:bg-blue-700">
                Search
              </button>
            </div>
          </form>
          
          <div className="flex items-center space-x-3 shrink-0">
            <ThemeToggle />
            <div className="relative">
              <button onClick={onCartClick} className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
                <i className="fas fa-shopping-cart text-xl text-secondary dark:text-white"></i>
                {cartCount > 0 && (
                  <span className="cart-badge">{cartCount}</span>
                )}
              </button>
            </div>
            <div className="hidden md:flex items-center space-x-2">
              {user ? (
                <div className="relative">
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center space-x-2 hover:text-primary">
                    <i className="fas fa-user-circle text-xl text-gray-600 dark:text-gray-300"></i>
                    <span className="text-sm dark:text-gray-300">{user.name}</span>
                    <i className="fas fa-chevron-down text-xs dark:text-gray-300"></i>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg py-2 z-50">
                      {user.role === 'supplier' ? (
                        <Link href="/supplier" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                          <i className="fas fa-store mr-2"></i>Supplier Dashboard
                        </Link>
                      ) : (
                        <>
                          <Link href="/account" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <i className="fas fa-user mr-2"></i>My Account
                          </Link>
                          <Link href="/orders" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                            <i className="fas fa-box mr-2"></i>My Orders
                          </Link>
                        </>
                      )}
                      <button onClick={() => { logout(); setUserMenuOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <i className="fas fa-sign-out-alt mr-2"></i>Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className="flex items-center space-x-2 hover:text-primary">
                  <i className="fas fa-user-circle text-xl text-gray-600 dark:text-gray-300"></i>
                  <span className="text-sm dark:text-gray-300">Login</span>
                </Link>
              )}
            </div>
            <button className="md:hidden p-2" onClick={() => setSearchOpen(!searchOpen)}>
              <i className="fas fa-search text-xl dark:text-white"></i>
            </button>
            <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
              <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'} text-xl dark:text-white`}></i>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="md:hidden py-3 border-b dark:border-gray-700">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for cement, steel, tools..."
                  className="w-full px-4 py-3 pl-10 pr-20 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white px-3 py-1.5 rounded-md text-sm hover:bg-blue-700">
                  Search
                </button>
              </div>
            </form>
          </div>
        )}

        {menuOpen && (
          <>
            <div className="fixed inset-0 bg-black/50 z-[50] md:hidden" onClick={() => setMenuOpen(false)} />
            <div className="md:hidden py-3 border-t dark:border-gray-700 z-[51] relative">
            <div className="flex items-center space-x-2 text-sm mb-3">
              <i className="fas fa-map-marker-alt text-primary"></i>
              <span className="dark:text-gray-300">Deliver to: <span className="font-semibold">Nairobi</span></span>
            </div>
            <ul className="flex flex-col gap-3 mb-4">
              {navigationItems.map((item, index) => (
                <li key={index}>
                  <Link href={item.href} onClick={() => setMenuOpen(false)} className="flex items-center text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary font-medium">
                    <i className={`${item.icon} mr-2`}></i>
                    {item.label}
                    {item.badge && (
                      <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">{item.badge}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>


            <div className="border-t dark:border-gray-700 pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  {user.role === 'supplier' ? (
                    <Link href="/supplier" onClick={() => setMenuOpen(false)} className="flex items-center text-sm text-gray-700 dark:text-gray-300 hover:text-primary">
                      <i className="fas fa-store mr-2"></i>Supplier Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link href="/account" onClick={() => setMenuOpen(false)} className="flex items-center text-sm text-gray-700 dark:text-gray-300 hover:text-primary">
                        <i className="fas fa-user mr-2"></i>My Account
                      </Link>
                      <Link href="/orders" onClick={() => setMenuOpen(false)} className="flex items-center text-sm text-gray-700 dark:text-gray-300 hover:text-primary">
                        <i className="fas fa-box mr-2"></i>My Orders
                      </Link>
                    </>
                  )}
                  <button onClick={() => { logout(); setMenuOpen(false); }} className="flex items-center text-sm text-gray-700 dark:text-gray-300 hover:text-primary">
                    <i className="fas fa-sign-out-alt mr-2"></i>Logout
                  </button>
                </div>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)} className="flex items-center text-sm text-gray-700 dark:text-gray-300 hover:text-primary">
                  <i className="fas fa-user-circle mr-2 text-xl"></i>Login
                </Link>
              )}
            </div>
          </div>
          </>
        )}

        <nav className="py-2">
          <ul className="hidden md:flex items-center gap-5 overflow-x-auto whitespace-nowrap scrollbar-hide">
            {navigationItems.map((item, index) => (
              <li key={index} className="shrink-0">
                <Link href={item.href} className="flex items-center text-sm text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary font-medium">
                  <i className={`${item.icon} mr-1.5`}></i>
                  {item.label}
                  {item.badge && (
                    <span className="ml-1.5 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{item.badge}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
