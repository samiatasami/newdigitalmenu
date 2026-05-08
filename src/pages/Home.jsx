import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import FoodCard from '../components/FoodCard';
import { Coffee } from 'lucide-react';

export default function Home() {
  const [foods, setFoods] = useState([]);

  useEffect(() => {
    fetchFoods();
  }, []);

  async function fetchFoods() {
    const { data } = await supabase
      .from('foods')
      .select('*')
      .order('created_at', { ascending: false });
    setFoods(data || []);
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Hero Header */}
      <header className="bg-orange-600 text-white py-12 px-6 text-center shadow-lg">
        <div className="flex justify-center mb-4">
          <Coffee size={48} />
        </div>
        <h1 className="text-4xl font-bold italic">Caff-Digital Menu</h1>
        <p className="mt-2 opacity-90">Freshly prepared, just for you.</p>
      </header>

      {/* Menu Grid */}
      <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {foods.length > 0 ? (
          foods.map(item => (
            <FoodCard key={item.id} item={item} isAdmin={false} />
          ))
        ) : (
          <p className="col-span-full text-center text-gray-400 mt-10">
            No items on the menu yet. Check back soon!
          </p>
        )}
      </div>
    </div>
  );
}