"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [newItem, setNewItem] = useState({ name: "", price: "", category: "Drinks" });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data } = await supabase.from("products").select("*").order("name");
    if (data) setInventory(data);
  };

  const addProduct = async () => {
    if (!newItem.name || !newItem.price) return alert("Fill all fields");
    const { error } = await supabase.from("products").insert([
      { name: newItem.name, price: Number(newItem.price), category: newItem.category }
    ]);
    if (!error) {
      setNewItem({ name: "", price: "", category: "Drinks" });
      fetchProducts();
    }
  };

  const deleteProduct = async (id: number) => {
    if (!confirm("Delete this item?")) return;
    await supabase.from("products").delete().eq("id", id);
    fetchProducts();
  };

  return (
    <div className="p-8 max-w-2xl mx-auto font-sans">
      <h1 className="text-3xl font-black mb-8">ZYNAVA ADMIN</h1>
      
      {/* ADD NEW PRODUCT FORM */}
      <div className="bg-blue-50 p-6 rounded-3xl mb-10 border-2 border-blue-100">
        <h2 className="font-bold mb-4">Add New Item</h2>
        <div className="flex flex-col gap-3">
          <input placeholder="Name" className="p-3 rounded-xl border" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
          <input placeholder="Price" type="number" className="p-3 rounded-xl border" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} />
          <select className="p-3 rounded-xl border" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
             <option>Drinks</option>
             <option>Snacks</option>
             <option>Water</option>
          </select>
          <button onClick={addProduct} className="bg-blue-600 text-white p-4 rounded-xl font-bold">ADD TO CLOUD</button>
        </div>
      </div>

      {/* LIST WITH DELETE BUTTONS */}
      <div className="space-y-2">
        {inventory.map(item => (
          <div key={item.id} className="flex justify-between items-center p-4 bg-white border rounded-2xl">
            <span>{item.name} - ₦{item.price}</span>
            <button onClick={() => deleteProduct(item.id)} className="text-red-500 font-bold">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
 
