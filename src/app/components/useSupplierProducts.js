import { useState, useEffect } from 'react';

export function useSupplierProducts(category, staticProducts) {
  const [products, setProducts] = useState(staticProducts);

  const load = () => {
    const saved = localStorage.getItem('buildmart_products');
    if (saved) {
      try {
        const supplierProducts = JSON.parse(saved).filter(p => p.category === category);
        setProducts([...staticProducts, ...supplierProducts]);
      } catch {}
    } else {
      setProducts(staticProducts);
    }
  };

  useEffect(() => {
    load();
    window.addEventListener('storage', load);
    window.addEventListener('buildmart_products_updated', load);
    return () => {
      window.removeEventListener('storage', load);
      window.removeEventListener('buildmart_products_updated', load);
    };
  }, [category]);

  return products;
}
