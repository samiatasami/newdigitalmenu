import { useState } from 'react';
import { Star } from 'lucide-react';

export default function FoodCard({ item, isAdmin, onEdit }) {
  const [isImageLoading, setIsImageLoading] = useState(true);

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 transition-all hover:shadow-xl relative h-full flex flex-col">
      
      {/* 1. Image Container - Fixed height, fully visible image */}
      <div className="relative h-48 w-full bg-white flex items-center justify-center border-b border-gray-50">
        
        {isImageLoading && item.image_url && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
            <span className="text-gray-500 font-medium animate-pulse">
              Loading image...
            </span>
          </div>
        )}

        {item.image_url ? (
          <img 
            src={item.image_url} 
            alt={item.name}
            /* CHANGED: object-contain ensures the whole image is visible */
            className={`w-full h-full object-contain p-2 transition-opacity duration-500 ${
              isImageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onLoad={() => setIsImageLoading(false)}
            onError={() => setIsImageLoading(false)}
          />
        ) : (
          <div className="text-gray-400 italic">No image provided</div>
        )}
      </div>

      {/* 2. Content Section */}
      <div className="p-4 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-bold text-lg text-gray-800 leading-tight">{item.name}</h3>
            <span className="text-orange-600 font-bold whitespace-nowrap">{item.price} ETB</span>
          </div>
          
          <div className="flex mt-2">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={16} 
                fill={i < item.stars ? "#fbbf24" : "none"} 
                color={i < item.stars ? "#fbbf24" : "#d1d5db"} 
              />
            ))}
          </div>
        </div>

        {isAdmin && (
          <button 
            onClick={() => onEdit(item)}
            className="mt-4 w-full bg-gray-800 text-white py-2 rounded-lg text-sm font-semibold hover:bg-black transition-all"
          >
            Edit Details
          </button>
        )}
      </div>
    </div>
  );
}