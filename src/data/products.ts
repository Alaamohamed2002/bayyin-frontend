export interface Product {
  id: number; name: string; store: string; city: string; category: string;
  price: number; shipping: number; stock: number; rating: number; emoji: string;
}
export const categories = ["الكل", "إلكترونيات", "أزياء", "المنزل", "الجمال", "رياضة"];
export const products: Product[] = [
  { id: 1, name: "سماعات بلوتوث لاسلكية", store: "متجر تك نوفا", city: "القاهرة", category: "إلكترونيات", price: 1299, shipping: 0, stock: 3, rating: 4.8, emoji: "🎧" },
  { id: 2, name: "حذاء رياضي جري", store: "سبورت زون", city: "أسيوط", category: "رياضة", price: 1899, shipping: 60, stock: 12, rating: 4.6, emoji: "👟" },
  { id: 3, name: "حقيبة جلد طبيعي صناعة مصرية", store: "جلود النيل", city: "المنيا", category: "أزياء", price: 1150, shipping: 50, stock: 7, rating: 4.9, emoji: "👜" },
  { id: 4, name: "ساعة ذكية بشاشة AMOLED", store: "متجر تك نوفا", city: "القاهرة", category: "إلكترونيات", price: 2499, shipping: 0, stock: 0, rating: 4.7, emoji: "⌚" },
  { id: 5, name: "طقم عناية بالبشرة طبيعي", store: "لمسة جمال", city: "سوهاج", category: "الجمال", price: 450, shipping: 40, stock: 20, rating: 4.5, emoji: "🧴" },
  { id: 6, name: "مصباح مكتب خشبي", store: "بيتنا ديكور", city: "أسيوط", category: "المنزل", price: 620, shipping: 45, stock: 5, rating: 4.4, emoji: "💡" },
];
