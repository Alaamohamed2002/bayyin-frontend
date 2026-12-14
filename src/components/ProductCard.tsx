import type { Product } from "../data/products";
export default function ProductCard({ p }: { p: Product }) {
  const total = p.price + p.shipping;
  return (
    <article className="bg-white rounded-2xl shadow-sm overflow-hidden border border-black/5 flex flex-col">
      <div className="bg-cream h-36 grid place-items-center text-6xl relative">
        {p.emoji}
        {p.stock === 0 && <span className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">نفد</span>}
        {p.stock > 0 && p.stock <= 3 && <span className="absolute top-2 right-2 bg-gold text-bayyin text-xs font-bold px-2 py-1 rounded-full">فاضل {p.stock} قطع بس</span>}
      </div>
      <div className="p-4 flex flex-col gap-1 grow">
        <h3 className="font-bold">{p.name}</h3>
        <p className="text-sm text-black/60">{p.store} · {p.city} · ⭐ {p.rating}</p>
        <p className="text-sm text-black/60">السعر {p.price.toLocaleString("ar-EG")} ج.م + شحن {p.shipping === 0 ? "مجاني" : `${p.shipping} ج.م`}</p>
        <div className="mt-auto pt-2 flex items-center justify-between">
          <span className="text-bayyin font-black text-lg">{total.toLocaleString("ar-EG")} ج.م</span>
          <button disabled={p.stock === 0} className="bg-bayyin text-white font-bold px-4 py-2 rounded-xl disabled:opacity-40 hover:bg-bayyin-light transition">أضف للسلة</button>
        </div>
        <p className="text-xs text-bayyin font-semibold">✓ السعر النهائي شامل الشحن</p>
      </div>
    </article>
  );
}
