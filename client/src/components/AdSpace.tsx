import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Ad {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
}

// Sample non-intrusive, pregnancy/wellness related ads
const ADS: Ad[] = [
  {
    id: 'prenatal-vitamins',
    title: 'Prenatal Vitamins',
    description: 'Essential nutrients for healthy pregnancy',
    category: 'Wellness',
    icon: '💊',
  },
  {
    id: 'pregnancy-pillow',
    title: 'Pregnancy Pillow',
    description: 'Comfortable support for better sleep',
    category: 'Comfort',
    icon: '🛏️',
  },
  {
    id: 'maternity-wear',
    title: 'Maternity Wear',
    description: 'Comfortable clothing for every stage',
    category: 'Fashion',
    icon: '👶',
  },
  {
    id: 'labor-gown',
    title: 'Labor Gown',
    description: 'Easy-access gown for hospital stay',
    category: 'Preparation',
    icon: '👗',
  },
  {
    id: 'baby-monitor',
    title: 'Baby Monitor',
    description: 'Peace of mind with HD video monitoring',
    category: 'Parenting',
    icon: '📹',
  },
  {
    id: 'postpartum-recovery',
    title: 'Recovery Essentials',
    description: 'Support products for postpartum healing',
    category: 'Recovery',
    icon: '🌿',
  },
  {
    id: 'nursing-pillow',
    title: 'Nursing Pillow',
    description: 'Ergonomic support for comfortable feeding',
    category: 'Parenting',
    icon: '🤱',
  },
  {
    id: 'baby-carrier',
    title: 'Baby Carrier',
    description: 'Hands-free carrying for active parents',
    category: 'Parenting',
    icon: '👜',
  },
];

export function AdSpace() {
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Rotate ads every 8 seconds
    const interval = setInterval(() => {
      setCurrentAdIndex(prev => (prev + 1) % ADS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  if (!isVisible) {
    return null;
  }

  const ad = ADS[currentAdIndex];

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200/50 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3 flex-1">
          <div className="text-3xl flex-shrink-0">{ad.icon}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-800 text-sm">{ad.title}</h3>
              <span className="text-xs bg-amber-200/60 text-amber-900 px-2 py-0.5 rounded-full font-medium">
                {ad.category}
              </span>
            </div>
            <p className="text-xs text-gray-600 line-clamp-2">{ad.description}</p>
          </div>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="flex-shrink-0 p-1 hover:bg-amber-200/30 rounded-lg transition-colors text-gray-500 hover:text-gray-700"
          title="Dismiss ad"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Ad rotation indicators */}
      <div className="flex gap-1 mt-3">
        {ADS.map((_, index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index === currentAdIndex ? 'bg-amber-500' : 'bg-amber-200/40'
            }`}
          />
        ))}
      </div>

      <p className="text-xs text-gray-500 mt-2 text-center">
        Ads support free contraction timing • Rotates every 8 seconds
      </p>
    </div>
  );
}
