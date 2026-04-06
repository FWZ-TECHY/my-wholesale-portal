"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase"; // Ensure this file exists in /lib/supabase.ts

export default function Home() {
  // --- 1. CLOUD STATE ---
  const [inventory, setInventory] = useState<any[]>([]); // This starts empty and fills from Supabase
  const [loading, setLoading] = useState(true);

  // --- 2. THE FETCHER ---
  useEffect(() => {
    const fetchZynavaProducts = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        console.error("Error fetching from Zynava:", error);
      } else if (data) {
        setInventory(data);
      }
      setLoading(false);
    };

    fetchZynavaProducts();
  }, []);

  // --- EXISTING UI STATE ---
  const [customer, setCustomer] = useState({ name: "", address: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<any[]>([]);
  const [showOrderSummary, setShowOrderSummary] = useState(false);

  // Categories list - You can also fetch these dynamically later
  const categories = ["All", "Drinks", "Snacks", "Water"];

  // --- UPDATED LOGIC FOR CATEGORIES ---
  const filteredProducts = inventory.filter((item) => {
    // 1. Matches the search text
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Matches the category button
    // We convert both to lowercase so "Drinks" matches "DRINKS"
    const itemCat = (item.category || "Drinks").toLowerCase();
    const activeCat = activeCategory.toLowerCase();

    const matchesCategory = activeCat === "all" || itemCat === activeCat;

    return matchesSearch && matchesCategory;
  });



  const updateQuantity = (item: any, val: string) => {
    const qty = parseInt(val);
    if (!qty || qty <= 0) {
      setCart(cart.filter((c) => c.id !== item.id));
      return;
    }
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      setCart(cart.map((c) => (c.id === item.id ? { ...c, qty } : c)));
    } else {
      setCart([...cart, { ...item, qty }]);
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  const clearCart = () => setCart([]);
  const deleteFromCart = (id: number) => setCart(cart.filter(c => c.id !== id));

  const sendToWhatsApp = () => {
    const orderDetails = cart.map(item => `• ${item.qty} x ${item.name} (₦${item.price.toLocaleString()})`).join('\n');
    const message = `*NEW ORDER - ZYNAVA*\n\n*Customer:* ${customer.name}\n*Address:* ${customer.address}\n\n*Items:*\n${orderDetails}\n\n*Total: ₦${cartTotal.toLocaleString()}*`;
    window.open(`https://wa.me/2348123000419?text=${encodeURIComponent(message)}`); // Put your WhatsApp number here
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-40">
      <div className="max-w-7x1 mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">
             <h1 className="text-5xl font-black text-slate-900 tracking-tighter">ZYNAVA<span className="text-blue-600">.</span></h1>
             
             <div className="flex flex-col gap-2 w-full sm:w-auto">
                <input 
                  placeholder="Distributor Name"
                  className="p-4 rounded-2xl bg-gray-100 border-2 border-gray-300 text-black placeholder-gray-500 w-full outline-none focus:border-blue-500"
                  value={customer.name}
                  onChange={(e) => setCustomer({...customer, name: e.target.value})}
                />
 
                <input 
                  placeholder="Delivery Address"
                  className="p-4 rounded-2xl bg-gray-100 border-2 border-gray-300 text-black placeholder-gray-500 w-full outline-none focus:border-blue-500"
                  value={customer.address}
                  onChange={(e) => setCustomer({...customer, address: e.target.value})}
                />
             </div>
          </div>

          <input
            type="text"
            placeholder="Quick search products..."
            className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2 rounded-2xl text-xs font-black transition-all ${
                  activeCategory === cat ? "bg-blue-600 text-white shadow-lg" : "bg-white text-slate-400"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        {loading ? (
          <div className="text-center py-20 font-bold text-slate-400">Connecting to Zynava Cloud...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((item) => {
              const cartItem = cart.find(c => c.id === item.id);
              return (
                <div key={item.id} className="bg-white p-6 rounded-[2rem] border border-slate-200">
                  <div className="flex justify-between items-start">
                     <h2 className="font-bold text-slate-800">{item.name}</h2>
                     <span className="text-[10px] text-blue-500 font-bold">₦{Number(item.price).toLocaleString()}</span>
                  </div>
                  <div className="mt-4">
                    <input 
                      type="number"
                      placeholder="Qty"
                      className="w-full p-3 rounded-x1 bg-white border-slate-300 text-slate-900 font-bold placeholder-slate-400 outline-none focus:border-blue-500"
                      value={cartItem ? cartItem.qty : ""}
                      onChange={(e) => updateQuantity(item, e.target.value)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FOOTER CART */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-lg z-50">
          {showOrderSummary && (
            <div className="bg-slate-900 text-white rounded-t-[2.5rem] p-6 mb-[-1.5rem] pb-10 border border-white/10 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <p className="text-xs font-bold text-slate-400 tracking-widest">ORDER REVIEW</p>
                <button onClick={clearCart} className="text-red-400 text-[10px] font-bold underline">CANCEL ALL</button>
              </div>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <span><b className="text-blue-400">{item.qty}</b> × {item.name}</span>
                    <button onClick={() => deleteFromCart(item.id)} className="text-red-400 ml-4">✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-slate-900 text-white p-4 rounded-[2.5rem] flex items-center justify-between border border-white/20 shadow-2xl relative z-10">
            <button onClick={() => setShowOrderSummary(!showOrderSummary)} className="flex-1 px-4 text-left">
              <p className="text-2xl font-black">₦{cartTotal.toLocaleString()}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase">{customer.name || "Enter Name Above"}</p>
            </button>
            <button 
              onClick={sendToWhatsApp}
              disabled={!customer.name}
              className={`px-8 py-4 rounded-[1.8rem] font-black text-sm transition-all ${
                customer.name ? "bg-green-500 text-white" : "bg-slate-700 text-slate-500 cursor-not-allowed"
              }`}
            >
              ORDER NOW 🟢
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
 
