import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import FoodCard from '../components/FoodCard';

export default function Admin() {
  const [foods, setFoods] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', price: '', stars: 5, imageFile: null, image_url: '' });
  
  const [notification, setNotification] = useState({ message: '', type: '', visible: false });
  
  // --- NEW: Custom Confirmation State ---
  const [deleteConfirm, setDeleteConfirm] = useState({ visible: false, id: null, imageUrl: null });

  const showToast = (message, type = 'success') => {
    setNotification({ message, type, visible: true });
    setTimeout(() => setNotification({ message, type, visible: false }), 3000);
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  async function fetchFoods() {
    const { data } = await supabase.from('foods').select('*').order('created_at', { ascending: false });
    setFoods(data || []);
  }

  // --- UPDATED: Open Modal instead of browser confirm ---
  function promptDelete(id, imageUrl) {
    setDeleteConfirm({ visible: true, id, imageUrl });
  }

  // --- UPDATED: Actual deletion logic ---
  async function executeDelete() {
    const { id, imageUrl } = deleteConfirm;
    try {
      const { error: dbError } = await supabase.from('foods').delete().eq('id', id);
      if (dbError) throw dbError;

      if (imageUrl) {
        const fileName = imageUrl.split('/').pop();
        await supabase.storage.from('food-images').remove([fileName]);
      }

      fetchFoods();
      showToast("Item deleted successfully!", "success");
    } catch (error) {
      showToast("Error deleting item: " + error.message, "error");
    } finally {
      // Close the modal
      setDeleteConfirm({ visible: false, id: null, imageUrl: null });
    }
  }

 async function handleSave(e) {
    e.preventDefault();

    // 1. DUPLICATE CHECK (Keep this first)
    const { data: existingItem } = await supabase
      .from('foods')
      .select('id, name')
      .ilike('name', formData.name.trim())
      .maybeSingle();

    if (existingItem && (!editingId || existingItem.id !== editingId)) {
      showToast(`"${formData.name}" is already on the menu!`, "error");
      return;
    }

    // --- NEW: CAPTURE DATA & CLEAR UI IMMEDIATELY ---
    // We save the current state in a constant so the upload process 
    // can still access it after the state changes.
    const dataToProcess = { ...formData };
    const currentEditingId = editingId;

    // Reset the form and editing state in the UI right now
    setEditingId(null);
    setFormData({ name: '', price: '', stars: 5, imageFile: null, image_url: '' });
    // ------------------------------------------------

    let final_image_url = dataToProcess.image_url || ''; 

    // 2. IMAGE UPLOAD (Using captured dataToProcess)
    if (dataToProcess.imageFile) {
      const file = dataToProcess.imageFile;
      const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
      
      const { data, error: uploadError } = await supabase.storage
        .from('food-images')
        .upload(fileName, file);

      if (uploadError) {
        showToast("Image upload failed!", "error");
        return; 
      }

      const { data: publicData } = supabase.storage
        .from('food-images')
        .getPublicUrl(fileName);
        
      final_image_url = publicData.publicUrl;
    }

    // 3. PREPARE PAYLOAD
    const payload = { 
      name: dataToProcess.name.trim(), 
      price: dataToProcess.price, 
      stars: dataToProcess.stars, 
      image_url: final_image_url 
    };

    // 4. DATABASE UPDATE
    try {
      if (currentEditingId) {
        await supabase.from('foods').update(payload).eq('id', currentEditingId);
        showToast("Item updated!", "success");
      } else {
        await supabase.from('foods').insert([payload]);
        showToast("Added to menu!", "success");
      }
    } catch (err) {
      showToast("Save failed!", "error");
    }

    // Refresh the list - inputs are already empty!
    fetchFoods();
  }

  return (
    <div className="p-6 max-w-5xl mx-auto relative">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      {/* 1. FORM SECTION */}
      <form onSubmit={handleSave} className="bg-gray-100 p-6 rounded-2xl mb-10 grid gap-4">
        <h2 className="font-bold text-xl">{editingId ? "Edit Item" : "Add New Item"}</h2>
        <input 
          type="text" placeholder="Food Name" required
          value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
          className="p-3 rounded-lg border"
        />
        <input 
          type="number" placeholder="Price" required
          value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}
          className="p-3 rounded-lg border"
        />
        <select 
          value={formData.stars} onChange={e => setFormData({...formData, stars: parseInt(e.target.value)})}
          className="p-3 rounded-lg border"
        >
          {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
        </select>
        <input 
          type="file" onChange={e => setFormData({...formData, imageFile: e.target.files[0]})}
          className="p-2"
        />
        <button className="bg-orange-600 text-white p-3 rounded-xl font-bold hover:bg-orange-700 transition">
          {editingId ? "Update Item" : "Add to Menu"}
        </button>
      </form>

      {/* 2. LIST SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {foods.map((item) => (
          <div key={item.id} className="relative group">
            <FoodCard 
              item={item} 
              isAdmin={true} 
              onEdit={(item) => {
                setEditingId(item.id);
                setFormData({
                  name: item.name,
                  price: item.price,
                  stars: item.stars,
                  image_url: item.image_url
                });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }} 
            />
            {/* --- UPDATED: Button calls promptDelete --- */}
            <button 
              onClick={() => promptDelete(item.id, item.image_url)}
              className="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-700 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* --- NEW: Custom Delete Modal --- */}
      {deleteConfirm.visible && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-3xl max-w-sm w-full shadow-2xl animate-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Delete Item?</h2>
            <p className="text-gray-600 mb-8">This will permanently remove the item from the cafeteria menu.</p>
            
            <div className="flex gap-4">
              <button 
                onClick={() => setDeleteConfirm({ visible: false, id: null, imageUrl: null })}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button 
                onClick={executeDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 shadow-lg transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mini Popup Notification */}
      {notification.visible && (
        <div className="fixed bottom-10 right-10 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-white font-bold ${
            notification.type === 'error' ? 'bg-red-600' : 'bg-green-600'
          }`}>
            <span>{notification.type === 'error' ? '❌' : '✅'}</span>
            {notification.message}
          </div>
        </div>
      )}
    </div>
  );
}