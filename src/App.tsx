import { useState } from "react";
import { categories, products } from "./data/products";
import ProductCard from "./components/ProductCard";
export default function App() {
  const [cat, setCat] = useState("الكل");
  const [query, setQuery] = useState("");
  const visible = products.filter(p => (cat === "الكل" || p.category === cat) && p.name.includes(query));
  return (
    <div className="min-h-screen">
      <header className="bg-bayyin text-white sticky top-0 z-10 shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="bg-gold text-bayyin font-black w-10 h-10 grid place-items-center rounded-xl text-xl">ب✓</span>
            <div className="leading-tight">
              <p className="font-black text-2xl">بيّن</p>
              <p className="text-gold text-xs font-bold">السعر واضح من الأول</p>
            </div>
          </div>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن أي منتج..." className="grow bg-white text-black rounded-xl px-4 py-2 outline-none" />
          <button className="font-bold">🛒 السلة</button>
          <button className="bg-gold text-bayyin font-bold px-4 py-2 rounded-xl">بيع على بيّن</button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">
        <section className="bg-bayyin text-white rounded-3xl p-6 mb-6">
          <h1 className="font-black text-3xl mb-2">كل منتج بسعره النهائي، من غير «السعر على الخاص»</h1>
          <p className="text-white/80">السعر اللي شايفه هو اللي هتدفعه، شامل الشحن، والدفع عند الاستلام.</p>
        </section>
        <div className="flex gap-2 flex-wrap mb-6">
          {categories.map(c => (
            <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full font-bold transition ${cat === c ? "bg-bayyin text-white" : "bg-white border border-black/10"}`}>{c}</button>
          ))}
        </div>
        <h2 className="font-black text-2xl mb-4">عروض اليوم</h2>
        {visible.length === 0 ? <p className="text-black/60">مفيش منتجات مطابقة لبحثك.</p> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map(p => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </main>
      <footer className="bg-bayyin text-white/80 text-center py-6 mt-10 font-semibold">بيّن © 2026 — السعر واضح من الأول</footer>
    </div>
  );
}
