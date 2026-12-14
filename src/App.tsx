import { useMemo, useState } from "react";
import { Routes, Route, useNavigate, useParams, useLocation } from "react-router-dom";
import { categories, products, type Product } from "./data/products";

interface CartItem { product: Product; qty: number; color: string }
const money = (n: number) => n.toLocaleString("ar-EG") + " ج.م";

function Card({ p, onOpen, onAdd }: { p: Product; onOpen: () => void; onAdd: () => void }) {
  return (
    <article className="bg-white rounded-2xl shadow-sm overflow-hidden border border-black/5 flex flex-col">
      <button onClick={onOpen} className="bg-cream h-36 grid place-items-center text-6xl relative w-full">
        {p.emoji}
        {p.stock === 0 && <span className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">نفد</span>}
        {p.stock > 0 && p.stock <= 3 && <span className="absolute top-2 right-2 bg-gold text-bayyin text-xs font-bold px-2 py-1 rounded-full">فاضل {p.stock} قطع بس</span>}
      </button>
      <div className="p-4 flex flex-col gap-1 grow">
        <button onClick={onOpen} className="font-bold text-right">{p.name}</button>
        <p className="text-sm text-black/60">{p.store} · {p.city} · ⭐ {p.rating}</p>
        <p className="text-sm text-black/60">السعر {money(p.price)} + شحن {p.shipping === 0 ? "مجاني" : money(p.shipping)}</p>
        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <span className="text-bayyin font-black text-lg">{money(p.price + p.shipping)}</span>
          <button disabled={p.stock === 0} onClick={onAdd} className="bg-bayyin text-white font-bold px-4 py-2 rounded-xl disabled:opacity-40">أضف للسلة</button>
        </div>
        <p className="text-xs text-bayyin font-semibold">✓ السعر النهائي شامل الشحن</p>
      </div>
    </article>
  );
}

function Shell() {
  const navigate = useNavigate(); const params = useParams(); const location = useLocation();
  const [cat, setCat] = useState("الكل");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const selected: Product | null = [...JSON.parse(localStorage.getItem("bayyin-products") || "[]"), ...products].find(p => p.id === Number(params.id)) || null;
  const [color, setColor] = useState("");
  const [cart, setCart] = useState<CartItem[]>(() => JSON.parse(localStorage.getItem("bayyin-cart") || "[]"));
  const [orderId, setOrderId] = useState("");
  const [chat, setChat] = useState<{ from: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", city: "أسيوط", address: "" });
  const [custom, setCustom] = useState<Product[]>(() => JSON.parse(localStorage.getItem("bayyin-products") || "[]"));
  const [toast, setToast] = useState("");
  const [user, setUser] = useState(() => localStorage.getItem("bayyin-user") || "");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", role: "عميل" });
  const [orders, setOrders] = useState<any[]>(() => JSON.parse(localStorage.getItem("bayyin-orders") || "[]"));
  const [progress, setProgress] = useState(35);
  const [newP, setNewP] = useState({ name: "", price: "", shipping: "50", stock: "10", category: "إلكترونيات", emoji: "🛍️" });
  const allProducts = [...custom, ...products];

  const saveCart = (c: CartItem[]) => { setCart(c); localStorage.setItem("bayyin-cart", JSON.stringify(c)); };
  const addToCart = (p: Product, c?: string) => {
    const col = c || p.colors[0];
    const found = cart.find(i => i.product.id === p.id && i.color === col);
    saveCart(found ? cart.map(i => i === found ? { ...i, qty: Math.min(i.qty + 1, p.stock) } : i) : [...cart, { product: p, qty: 1, color: col }]);
    setToast(`اتضاف «${p.name}» للسلة ✓`); setTimeout(() => setToast(""), 2500);
  };
  const total = cart.reduce((s, i) => s + (i.product.price + i.product.shipping) * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const visible = useMemo(() => {
    let list = allProducts.filter(p => (cat === "الكل" || p.category === cat) && (p.name.includes(query) || p.store.includes(query)));
    if (sort === "low") list = [...list].sort((a, b) => a.price + a.shipping - (b.price + b.shipping));
    if (sort === "high") list = [...list].sort((a, b) => b.price + b.shipping - (a.price + a.shipping));
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [cat, query, sort, custom]);

  const openProduct = (p: Product) => { setColor(p.colors[0]); setChat([{ from: "bot", text: `أهلاً بيك في ${p.store}، اسألني عن السعر أو الشحن أو الألوان.` }]); navigate(`/product/${p.id}`); window.scrollTo(0, 0); };
  const askBot = () => {
    if (!selected || !chatInput.trim()) return;
    const q = chatInput; let a = "هحوّل سؤالك للبائع يرد عليك بنفسه.";
    if (/سعر|بكام|كام/.test(q)) a = `السعر النهائي ${money(selected.price + selected.shipping)} شامل الشحن، والدفع عند الاستلام.`;
    else if (/شحن|يوصل|توصيل/.test(q)) a = selected.shipping === 0 ? "الشحن مجاني، والتوصيل من 2 إلى 4 أيام." : `الشحن ${money(selected.shipping)}، والتوصيل من 2 إلى 4 أيام.`;
    else if (/لون|ألوان|الوان/.test(q)) a = `الألوان المتاحة: ${selected.colors.join("، ")}.`;
    else if (/متاح|موجود|مخزون/.test(q)) a = selected.stock ? `أيوه متاح، فاضل ${selected.stock} قطع.` : "للأسف نفد حالياً.";
    setChat([...chat, { from: "me", text: q }, { from: "bot", text: a }]); setChatInput("");
  };
  const placeOrder = () => {
    if (!form.name || form.phone.length < 10 || !form.address) { alert("من فضلك املأ الاسم ورقم موبايل صحيح والعنوان"); return; }
    const id = "BY-" + Math.floor(10000 + Math.random() * 90000); setOrderId(id);
    const nextOrders = [{ id, total, city: form.city, items: cartCount, status: "تم تأكيد الطلب", date: new Date().toLocaleDateString("ar-EG") }, ...orders];
    setOrders(nextOrders); localStorage.setItem("bayyin-orders", JSON.stringify(nextOrders)); saveCart([]); navigate(`/tracking/${id}`); window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-bayyin text-white sticky top-0 z-10 shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 shrink-0">
            <span className="bg-gold text-bayyin font-black w-10 h-10 grid place-items-center rounded-xl">ب✓</span>
            <span className="leading-tight text-right">
              <span className="block font-black text-2xl">بيّن</span>
              <span className="block text-gold text-[11px] font-bold whitespace-nowrap">السعر واضح من الأول</span>
            </span>
          </button>
          <input value={query} onChange={e => { setQuery(e.target.value); if (location.pathname !== "/") navigate("/"); }} placeholder="ابحث عن منتج أو متجر..." className="order-3 w-full sm:order-none sm:w-auto sm:grow bg-white text-black rounded-xl px-4 py-2 outline-none" />
          <button onClick={() => navigate("/cart")} className="font-bold whitespace-nowrap">🛒 السلة {cartCount > 0 && <span className="bg-gold text-bayyin rounded-full px-2">{cartCount}</span>}</button>
          <button onClick={() => navigate(user ? "/orders" : "/login")} className="font-bold whitespace-nowrap text-sm sm:text-base">{user ? `👤 ${user}` : "دخول"}</button>
          <button onClick={() => navigate("/sell")} className="bg-gold text-bayyin font-bold px-3 py-2 rounded-xl whitespace-nowrap text-sm sm:text-base">بيع على بيّن</button>
        </div>
        <nav className="hidden sm:flex max-w-6xl mx-auto px-4 pb-3 gap-2 text-sm font-bold">
          {[["الرئيسية","/"],["المتاجر","/stores"],["السلة","/cart"],["طلباتي وتتبعها","/orders"],["لوحة البائع","/sell"],["دخول","/login"]].map(([label,path]) => (
            <button key={label} onClick={() => navigate(path)} className={`px-4 py-1.5 rounded-full whitespace-nowrap ${location.pathname === path ? "bg-gold text-bayyin" : "bg-white/10"}`}>{label}</button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 pb-24 sm:pb-6 w-full grow">
        {location.pathname === "/" && <>
          <section className="bg-bayyin text-white rounded-3xl p-5 sm:p-8 mb-6">
            <h1 className="font-black text-2xl sm:text-4xl mb-2">كل منتج بسعره النهائي، من غير «السعر على الخاص»</h1>
            <p className="text-white/80">السعر اللي شايفه هو اللي هتدفعه، شامل الشحن، والدفع عند الاستلام.</p>
          </section>
          <div className="flex gap-2 flex-wrap mb-4">
            {categories.map(c => <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full font-bold ${cat === c ? "bg-bayyin text-white" : "bg-white border border-black/10"}`}>{c}</button>)}
          </div>
          <div className="flex items-center justify-between mb-4 gap-3">
            <h2 className="font-black text-2xl">عروض اليوم</h2>
            <select value={sort} onChange={e => setSort(e.target.value)} className="bg-white border border-black/10 rounded-xl px-3 py-2 font-semibold">
              <option value="featured">الأبرز</option><option value="low">السعر: من الأقل</option>
              <option value="high">السعر: من الأعلى</option><option value="rating">الأعلى تقييماً</option>
            </select>
          </div>
          {visible.length === 0 ? <p className="text-black/60">مفيش منتجات مطابقة لبحثك.</p> :
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visible.map(p => <Card key={p.id} p={p} onOpen={() => openProduct(p)} onAdd={() => addToCart(p)} />)}
            </div>}
        </>}

        {location.pathname.startsWith("/product/") && selected && <div>
          <button onClick={() => navigate("/")} className="font-bold text-bayyin mb-4">→ رجوع للسوق</button>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl h-72 grid place-items-center text-[9rem] relative">
              {selected.emoji}
              {selected.stock > 0 && selected.stock <= 3 && <span className="absolute top-4 right-4 bg-gold text-bayyin text-sm font-bold px-3 py-1 rounded-full">فاضل {selected.stock} قطع بس</span>}
            </div>
            <div className="bg-white rounded-3xl p-6">
              <p className="text-sm text-black/60">{selected.category} · {selected.store} · {selected.city} · ⭐ {selected.rating}</p>
              <h1 className="font-black text-3xl my-2">{selected.name}</h1>
              <p className="text-black/70 mb-4">{selected.description}</p>
              <div className="bg-cream rounded-2xl p-4 mb-4 space-y-1 font-semibold">
                <p className="flex justify-between"><span>السعر</span><span>{money(selected.price)}</span></p>
                <p className="flex justify-between"><span>الشحن</span><span>{selected.shipping === 0 ? "مجاني" : money(selected.shipping)}</span></p>
                <p className="flex justify-between text-bayyin font-black text-xl border-t border-black/10 pt-2"><span>الإجمالي النهائي</span><span>{money(selected.price + selected.shipping)}</span></p>
              </div>
              <p className="font-bold mb-2">اختر اللون</p>
              <div className="flex gap-2 flex-wrap mb-5">
                {selected.colors.map(c => <button key={c} onClick={() => setColor(c)} className={`px-4 py-2 rounded-full font-bold border ${color === c ? "bg-bayyin text-white" : "bg-white border-black/15"}`}>{c}</button>)}
              </div>
              <button disabled={selected.stock === 0} onClick={() => { addToCart(selected, color); navigate("/cart"); }} className="w-full bg-bayyin text-white font-black py-3 rounded-2xl disabled:opacity-40">
                {selected.stock === 0 ? "نفد من المخزون" : "أضف إلى السلة"}
              </button>
              <p className="text-center text-sm text-black/60 mt-3">الدفع عند الاستلام · إرجاع خلال 14 يوم</p>
            </div>
          </div>
          <section className="bg-white rounded-3xl p-5 mt-6">
            <h2 className="font-black text-xl mb-1">اسأل بوت {selected.store} 🤖</h2>
            <p className="text-sm text-black/60 mb-4">بيرد فوراً من بيانات منتجات المتجر، ولو معرفش يحوّلك للبائع.</p>
            <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
              {chat.map((m, i) => <div key={i} className={`p-3 rounded-2xl max-w-[85%] ${m.from === "me" ? "bg-bayyin text-white mr-auto" : "bg-cream"}`}>{m.text}</div>)}
            </div>
            <div className="flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && askBot()} placeholder="اسأل عن السعر أو الشحن أو الألوان..." className="grow border border-black/15 rounded-xl px-4 py-2 outline-none" />
              <button onClick={askBot} className="bg-gold text-bayyin font-black px-5 rounded-xl">إرسال</button>
            </div>
          </section>
        </div>}

        {location.pathname === "/cart" && <div>
          <h1 className="font-black text-3xl mb-5">سلة التسوق</h1>
          {cart.length === 0 ? <div className="bg-white rounded-3xl p-10 text-center">
            <p className="text-6xl mb-3">🛒</p><p className="font-bold mb-4">السلة فاضية</p>
            <button onClick={() => navigate("/")} className="bg-bayyin text-white font-bold px-6 py-3 rounded-2xl">تصفح المنتجات</button>
          </div> : <>
            <div className="space-y-3 mb-5">
              {cart.map((i, idx) => <div key={idx} className="bg-white rounded-2xl p-4 flex items-center gap-4 flex-wrap">
                <span className="text-5xl">{i.product.emoji}</span>
                <div className="grow min-w-40">
                  <p className="font-bold">{i.product.name}</p>
                  <p className="text-sm text-black/60">{i.product.store} · اللون: {i.color} · شامل الشحن</p>
                  <p className="text-bayyin font-black">{money((i.product.price + i.product.shipping) * i.qty)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="w-9 h-9 rounded-full bg-cream font-black" onClick={() => saveCart(cart.map((x, j) => j === idx ? { ...x, qty: Math.max(1, x.qty - 1) } : x))}>−</button>
                  <span className="font-black w-6 text-center">{i.qty}</span>
                  <button className="w-9 h-9 rounded-full bg-cream font-black" onClick={() => saveCart(cart.map((x, j) => j === idx ? { ...x, qty: Math.min(x.product.stock, x.qty + 1) } : x))}>+</button>
                </div>
                <button className="bg-red-50 text-red-600 font-black px-4 py-2 rounded-xl border border-red-200" onClick={() => { saveCart(cart.filter((_, j) => j !== idx)); setToast("اتلغى المنتج من السلة"); setTimeout(() => setToast(""), 2000); }}>إلغاء من السلة ✕</button>
              </div>)}
            </div>
            <div className="bg-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
              <p className="font-black text-2xl">الإجمالي النهائي: <span className="text-bayyin">{money(total)}</span></p>
              <div className="flex gap-2 flex-wrap">
              <button onClick={() => saveCart([])} className="bg-red-50 text-red-600 border border-red-200 font-black px-5 py-3 rounded-2xl">إلغاء السلة كلها</button>
              <button onClick={() => navigate("/orders")} className="bg-cream font-black px-5 py-3 rounded-2xl">تتبع طلباتي 📦</button>
              <button onClick={() => navigate("/checkout")} className="bg-bayyin text-white font-black px-8 py-3 rounded-2xl">إتمام الطلب</button>
            </div>
            </div>
          </>}
        </div>}

        {location.pathname === "/checkout" && <div className="max-w-xl mx-auto bg-white rounded-3xl p-6">
          <h1 className="font-black text-3xl mb-5">بيانات التوصيل</h1>
          <div className="space-y-4">
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم بالكامل" className="w-full border border-black/15 rounded-xl px-4 py-3 outline-none" />
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="رقم الموبايل" inputMode="tel" className="w-full border border-black/15 rounded-xl px-4 py-3 outline-none" />
            <select value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="w-full border border-black/15 rounded-xl px-4 py-3 bg-white">
              {["أسيوط", "القاهرة", "المنيا", "سوهاج", "الإسكندرية", "الجيزة"].map(c => <option key={c}>{c}</option>)}
            </select>
            <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="العنوان بالتفصيل" className="w-full border border-black/15 rounded-xl px-4 py-3 outline-none" />
            <div className="bg-cream rounded-2xl p-4 font-bold flex justify-between"><span>الدفع عند الاستلام للمندوب</span><span className="text-bayyin">{money(total)}</span></div>
            <button onClick={placeOrder} className="w-full bg-bayyin text-white font-black py-3 rounded-2xl">تأكيد الطلب</button>
          </div>
        </div>}

        
        {location.pathname === "/sell" && <div>
          <h1 className="font-black text-3xl mb-1">لوحة تحكم البائع</h1>
          <p className="text-black/60 mb-5">متجر تك نوفا · القاهرة · ⭐ 4.8</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {[["إجمالي المبيعات","48,500 ج.م"],["عدد الطلبات","126 طلب"],["أرباح الشهر","12,340 ج.م"],["منتجاتك", String(allProducts.filter(p=>p.store==="متجر تك نوفا").length + custom.length)]].map(([l,v]) => (
              <div key={l} className="bg-white rounded-2xl p-4"><p className="text-sm text-black/60 font-semibold">{l}</p><p className="font-black text-xl text-bayyin">{v}</p></div>
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-3xl p-5">
              <h2 className="font-black text-xl mb-4">أحدث الطلبات</h2>
              <div className="space-y-3">
                {[["#58291","سماعات بلوتوث","1,299 ج.م","قيد الشحن"],["#58288","ساعة ذكية","2,499 ج.م","جديد"],["#58275","سماعات بلوتوث","1,299 ج.م","مكتمل"]].map(([id,name,price,st]) => (
                  <div key={id} className="flex items-center justify-between gap-2 bg-cream rounded-2xl p-3">
                    <div><p className="font-bold">{name}</p><p className="text-sm text-black/60">طلب {id} · {price}</p></div>
                    <span className="bg-gold/30 text-bayyin font-bold text-sm px-3 py-1 rounded-full">{st}</span>
                  </div>
                ))}
              </div>
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mt-4 font-bold text-red-700">⚠️ تنبيه مخزون منخفض: سماعات بلوتوث — فاضل 3 قطع</div>
            </section>
            <section className="bg-white rounded-3xl p-5">
              <h2 className="font-black text-xl mb-4">أضف منتج جديد بسعر معلن</h2>
              <div className="space-y-3">
                <input value={newP.name} onChange={e=>setNewP({...newP,name:e.target.value})} placeholder="اسم المنتج" className="w-full border border-black/15 rounded-xl px-4 py-3 outline-none" />
                <div className="grid grid-cols-3 gap-2">
                  <input value={newP.price} onChange={e=>setNewP({...newP,price:e.target.value})} placeholder="السعر" inputMode="numeric" className="border border-black/15 rounded-xl px-3 py-3 outline-none" />
                  <input value={newP.shipping} onChange={e=>setNewP({...newP,shipping:e.target.value})} placeholder="الشحن" inputMode="numeric" className="border border-black/15 rounded-xl px-3 py-3 outline-none" />
                  <input value={newP.stock} onChange={e=>setNewP({...newP,stock:e.target.value})} placeholder="المخزون" inputMode="numeric" className="border border-black/15 rounded-xl px-3 py-3 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select value={newP.category} onChange={e=>setNewP({...newP,category:e.target.value})} className="border border-black/15 rounded-xl px-3 py-3 bg-white">
                    {categories.slice(1).map((c: string)=><option key={c}>{c}</option>)}
                  </select>
                  <select value={newP.emoji} onChange={e=>setNewP({...newP,emoji:e.target.value})} className="border border-black/15 rounded-xl px-3 py-3 bg-white text-xl">
                    {["🛍️","🎧","👟","👜","⌚","🧴","💡","👕","📱"].map(e=><option key={e}>{e}</option>)}
                  </select>
                </div>
                <button onClick={() => {
                  if (!newP.name || !Number(newP.price)) { alert("اكتب اسم المنتج وسعره"); return; }
                  const prod: Product = { id: Date.now(), name: newP.name, store: "متجر تك نوفا", city: "القاهرة", category: newP.category, price: Number(newP.price), shipping: Number(newP.shipping)||0, stock: Number(newP.stock)||0, rating: 5, emoji: newP.emoji, colors: ["أساسي"], description: "منتج جديد من متجر تك نوفا بسعر نهائي معلن شامل الشحن." };
                  const next=[prod,...custom]; setCustom(next); localStorage.setItem("bayyin-products", JSON.stringify(next));
                  setNewP({...newP,name:"",price:""}); setToast("المنتج اتنشر في السوق ✓"); setTimeout(()=>setToast(""),2500);
                }} className="w-full bg-bayyin text-white font-black py-3 rounded-2xl">انشر المنتج في السوق</button>
                <button onClick={() => navigate("/")} className="w-full bg-gold text-bayyin font-black py-3 rounded-2xl">شوف منتجاتك في السوق</button>
              </div>
            </section>
          </div>
        </div>}

        
        {(location.pathname === "/login" || location.pathname === "/register") && <div className="max-w-md mx-auto bg-white rounded-3xl p-6">
          <p className="text-center text-5xl mb-2">ب✓</p>
          <h1 className="font-black text-2xl text-center mb-1">{location.pathname === "/register" ? "اعمل حسابك في بيّن" : "أهلاً بيك في بيّن"}</h1>
          <p className="text-center text-black/60 text-sm mb-5">السعر واضح من الأول</p>
          {user ? <div className="text-center">
            <p className="font-bold mb-4">انت داخل باسم {user}</p>
            <button onClick={() => navigate("/orders")} className="w-full bg-bayyin text-white font-black py-3 rounded-2xl mb-2">طلباتي</button>
            <button onClick={() => { setUser(""); localStorage.removeItem("bayyin-user"); }} className="w-full bg-cream font-black py-3 rounded-2xl">تسجيل خروج</button>
          </div> : <div className="space-y-3">
            {location.pathname === "/register" && <>
              <input value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})} placeholder="الاسم" className="w-full border border-black/15 rounded-xl px-4 py-3 outline-none" />
              <div className="grid grid-cols-2 gap-2">
                {["عميل","بائع"].map(r => <button key={r} onClick={() => setAuthForm({...authForm,role:r})} className={`py-3 rounded-xl font-black border ${authForm.role===r ? "bg-bayyin text-white" : "border-black/15"}`}>أنا {r}</button>)}
              </div>
            </>}
            <input value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})} placeholder="البريد الإلكتروني" inputMode="email" className="w-full border border-black/15 rounded-xl px-4 py-3 outline-none" />
            <input type="password" value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})} placeholder="كلمة المرور" className="w-full border border-black/15 rounded-xl px-4 py-3 outline-none" />
            <button onClick={() => {
              const name = authForm.name || authForm.email.split("@")[0];
              if (!name || authForm.password.length < 6) { alert("اكتب بياناتك وكلمة مرور 6 حروف على الأقل"); return; }
              setUser(name); localStorage.setItem("bayyin-user", name);
              navigate(authForm.role === "بائع" ? "/sell" : "/");
            }} className="w-full bg-bayyin text-white font-black py-3 rounded-2xl">{location.pathname === "/register" ? "إنشاء الحساب" : "دخول"}</button>
            <button onClick={() => navigate(location.pathname === "/register" ? "/login" : "/register")} className="w-full font-bold text-bayyin py-1">
              {location.pathname === "/register" ? "عندك حساب؟ ادخل" : "معندكش حساب؟ اعمل حساب"}
            </button>
          </div>}
        </div>}

        {location.pathname === "/stores" && <div>
          <h1 className="font-black text-3xl mb-5">المتاجر</h1>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...new Map(allProducts.map(p => [p.store, p])).values()].map(p => (
              <button key={p.store} onClick={() => navigate(`/store/${encodeURIComponent(p.store)}`)} className="bg-white rounded-3xl p-5 text-right shadow-sm">
                <span className="bg-bayyin text-gold font-black w-14 h-14 grid place-items-center rounded-2xl text-2xl mb-3">{p.store[0]}</span>
                <p className="font-black text-xl">{p.store}</p>
                <p className="text-black/60 text-sm">{p.city} · ⭐ {p.rating} · {allProducts.filter(x=>x.store===p.store).length} منتج</p>
                <p className="text-bayyin font-bold text-sm mt-2">✓ كل الأسعار معلنة شاملة الشحن</p>
              </button>
            ))}
          </div>
        </div>}

        {location.pathname.startsWith("/store/") && <div>
          <button onClick={() => navigate("/stores")} className="font-bold text-bayyin mb-4">→ كل المتاجر</button>
          <h1 className="font-black text-3xl mb-5">{decodeURIComponent(location.pathname.split("/store/")[1] || "")}</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allProducts.filter(p => p.store === decodeURIComponent(location.pathname.split("/store/")[1] || "")).map(p =>
              <Card key={p.id} p={p} onOpen={() => openProduct(p)} onAdd={() => addToCart(p)} />)}
          </div>
        </div>}

        {location.pathname === "/orders" && <div>
          <h1 className="font-black text-3xl mb-5">طلباتي</h1>
          {orders.length === 0 ? <div className="bg-white rounded-3xl p-10 text-center">
            <p className="text-6xl mb-3">📦</p><p className="font-bold mb-4">لسه معملتش طلبات</p>
            <button onClick={() => navigate("/")} className="bg-bayyin text-white font-bold px-6 py-3 rounded-2xl">تصفح السوق</button>
          </div> : <div className="space-y-3">
            {orders.map((o: any) => <button key={o.id} onClick={() => navigate(`/tracking/${o.id}`)} className="w-full bg-white rounded-2xl p-4 flex items-center justify-between gap-3 text-right">
              <span><b className="block">طلب {o.id}</b><span className="text-sm text-black/60">{o.date} · {o.items} منتج · التوصيل إلى {o.city}</span></span>
              <span className="text-left"><b className="text-bayyin block">{money(o.total)}</b><span className="bg-gold/30 text-bayyin text-xs font-bold px-2 py-1 rounded-full">{o.status}</span></span>
            </button>)}
          </div>}
        </div>}

        {location.pathname.startsWith("/tracking/") && <div className="max-w-xl mx-auto bg-white rounded-3xl p-6">
          <p className="text-6xl text-center mb-3">🎉</p>
          <h1 className="font-black text-3xl text-center mb-2">طلبك اتأكد يا {form.name || "بطل"}</h1>
          <p className="text-center text-black/60 mb-6">رقم الطلب <b className="text-bayyin">{orderId}</b> · التوصيل إلى {form.city}</p>
          <div className="bg-cream rounded-3xl p-4 mb-6">
            <div className="flex justify-between font-bold text-sm mb-2"><span>🚚 الطلب في الطريق</span><span className="text-bayyin">فاضل {Math.round(320 * (1 - progress/100))} كم</span></div>
            <svg viewBox="0 0 320 120" className="w-full">
              <path d="M20,95 C90,20 180,110 300,35" fill="none" stroke="#0b3d2e" strokeWidth="3" strokeDasharray="7 6" />
              <circle cx="20" cy="95" r="7" fill="#0b3d2e" /><circle cx="300" cy="35" r="7" fill="#c9a24b" />
              <text x="8" y="115" fontSize="11" fontWeight="bold">القاهرة</text>
              <text x="272" y="22" fontSize="11" fontWeight="bold">{form.city || "أسيوط"}</text>
              <text x={20 + progress * 2.8} y={95 - progress * 0.55} fontSize="24">🚚</text>
            </svg>
            <input type="range" min="0" max="100" value={progress} onChange={e => setProgress(Number(e.target.value))} className="w-full accent-[#0b3d2e]" />
            <p className="text-xs text-black/60 text-center">محاكاة لحركة المندوب — حرّك المؤشر تشوف الطلب بيقرب والمسافة بتقل</p>
          </div>
          <ol className="space-y-0">
            {[["تم استلام الطلب", true], ["التاجر أكد الطلب", true], ["اتجهز للشحن", false], ["في الطريق إليك", false], ["اتسلم", false]].map(([label, done], i, arr) => (
              <li key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className={`w-8 h-8 rounded-full grid place-items-center font-black ${done ? "bg-bayyin text-white" : "bg-cream text-black/40"}`}>{done ? "✓" : i + 1}</span>
                  {i < arr.length - 1 && <span className={`w-1 h-10 ${done ? "bg-bayyin" : "bg-black/10"}`} />}
                </div>
                <p className={`font-bold pt-1 ${done ? "" : "text-black/40"}`}>{label}</p>
              </li>
            ))}
          </ol>
          <button onClick={() => navigate("/")} className="w-full bg-gold text-bayyin font-black py-3 rounded-2xl mt-6">كمل تسوق</button>
        </div>}
      </main>
      {toast && <button onClick={() => navigate("/cart")} className="fixed bottom-5 right-5 left-5 sm:left-auto z-20 bg-bayyin text-white font-black px-6 py-4 rounded-2xl shadow-xl">{toast} — افتح السلة</button>}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-black/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-5">
          {[["🏠","الرئيسية","/"],["🏬","المتاجر","/stores"],["🛒","السلة","/cart"],["🏪","متجري","/sell"],["👤","حسابي","/login"]].map(([icon,label,path]) => (
            <button key={label} onClick={() => navigate(path)} className={`py-2.5 flex flex-col items-center gap-0.5 text-xs font-bold ${location.pathname === path && label !== "السوق" ? "text-bayyin" : "text-black/55"}`}>
              <span className="text-xl leading-none">{icon}{label === "السلة" && cartCount > 0 ? <span className="bg-gold text-bayyin rounded-full px-1.5 text-[11px] align-top">{cartCount}</span> : null}</span>
              {label}
            </button>
          ))}
        </div>
      </nav>
      <footer className="bg-bayyin hidden sm:block text-white/80 text-center py-6 font-semibold">بيّن © 2026 — السعر واضح من الأول</footer>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Shell />} />
      <Route path="/product/:id" element={<Shell />} />
      <Route path="/cart" element={<Shell />} />
      <Route path="/checkout" element={<Shell />} />
      <Route path="/tracking/:id" element={<Shell />} />
      <Route path="/sell" element={<Shell />} />
      <Route path="/login" element={<Shell />} />
      <Route path="/register" element={<Shell />} />
      <Route path="/stores" element={<Shell />} />
      <Route path="/store/:name" element={<Shell />} />
      <Route path="/orders" element={<Shell />} />
      <Route path="*" element={<Shell />} />
    </Routes>
  );
}
