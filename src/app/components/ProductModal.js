'use client';
import { useState, useEffect } from 'react';

const MOCK_REVIEWS = [
  { name: 'James M.', rating: 5, comment: 'Excellent quality, delivered on time. Will order again!', date: '2 days ago' },
  { name: 'Sarah K.', rating: 4, comment: 'Good product, matches the description. Packaging was solid.', date: '1 week ago' },
  { name: 'Peter O.', rating: 5, comment: 'Best price I found in Nairobi. Fast delivery too.', date: '2 weeks ago' },
  { name: 'Grace W.', rating: 3, comment: 'Product is okay but delivery took longer than expected.', date: '3 weeks ago' },
];

function Stars({ rating, size = 'text-sm' }) {
  return (
    <div className={`flex text-amber-500 ${size}`}>
      {[1,2,3,4,5].map(i => (
        <i key={i} className={`${i <= Math.floor(rating) ? 'fas fa-star' : i - 0.5 <= rating ? 'fas fa-star-half-alt' : 'far fa-star'}`}></i>
      ))}
    </div>
  );
}

export default function ProductModal({ product, onClose, onAddToCart }) {
  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Use product.images if available, otherwise generate picsum variants
  const seed = product.image?.match(/random=(\w+)/)?.[1] || product.id;
  const photos = product.images?.length
    ? product.images.slice(0, 4)
    : [
        product.image,
        `https://picsum.photos/600/600?random=${seed}a`,
        `https://picsum.photos/600/600?random=${seed}b`,
        `https://picsum.photos/600/600?random=${seed}c`,
      ];

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) onAddToCart(product);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/60" />
      <div
        className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto z-10"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 z-20 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center">
          <i className="fas fa-times text-gray-600 dark:text-gray-300"></i>
        </button>

        <div className="grid md:grid-cols-2 gap-0">
          {/* Images */}
          <div className="p-4">
            <img src={photos[selectedImg]} alt={product.alt} className="w-full h-72 object-cover rounded-xl mb-3" />
            <div className="flex gap-2">
              {photos.map((src, i) => (
                <button key={i} onClick={() => setSelectedImg(i)}
                  className={`flex-1 rounded-lg overflow-hidden border-2 transition ${selectedImg === i ? 'border-primary' : 'border-transparent'}`}>
                  <img src={src} alt={`View ${i+1}`} className="w-full h-16 object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{product.brand}</p>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{product.name}</h2>

            {product.rating && (
              <div className="flex items-center gap-2 mb-3">
                <Stars rating={product.rating} size="text-base" />
                <span className="text-sm text-gray-500 dark:text-gray-400">({product.reviews} reviews)</span>
              </div>
            )}

            <div className="flex items-baseline gap-3 mb-3">
              <span className="text-2xl font-bold text-secondary dark:text-white">KES {product.price.toLocaleString()}</span>
              {product.originalPrice && (
                <span className="text-sm text-gray-400 line-through">KES {product.originalPrice.toLocaleString()}</span>
              )}
              {product.discount && (
                <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded">{product.discount}% OFF</span>
              )}
            </div>

            {product.delivery && (
              <p className="text-sm text-green-600 dark:text-green-400 mb-4">
                <i className="fas fa-shipping-fast mr-1"></i>{product.delivery}
              </p>
            )}

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              High-quality {product.name} from {product.brand || 'BuildMart'}. Suitable for professional and residential construction projects. All products are quality-checked before dispatch.
            </p>

            {/* Quantity */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm font-medium dark:text-gray-300">Qty:</span>
              <div className="flex items-center border dark:border-gray-600 rounded-lg overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-white">−</button>
                <span className="px-4 py-1 border-x dark:border-gray-600 dark:text-white">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} className="px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-white">+</button>
              </div>
            </div>

            <button onClick={handleAddToCart} className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition mt-auto">
              <i className="fas fa-cart-plus mr-2"></i>Add to Cart
            </button>
          </div>
        </div>

        {/* Reviews */}
        <div className="px-6 pb-6 border-t dark:border-gray-700 mt-2 pt-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Customer Reviews</h3>
          <div className="space-y-4">
            {MOCK_REVIEWS.map((review, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {review.name[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold dark:text-white">{review.name}</span>
                    <Stars rating={review.rating} size="text-xs" />
                    <span className="text-xs text-gray-400">{review.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
