// ============================================================
// MODEL: Products demo data
// ============================================================
import { Product } from "./types";

const names = [
  "Wireless Headphones","Smart Watch Series 6","Running Shoes","4K Action Camera",
  "Leather Backpack","Mechanical Keyboard","Bluetooth Speaker","Yoga Mat",
  "Air Fryer XL","Electric Kettle","Gaming Mouse","Sunglasses Aviator",
  "Ceramic Vase Set","Kids Building Blocks","Skateboard Pro","Face Serum Kit",
  "Office Chair Ergo","Wireless Charger Pad","Fitness Tracker Band","Denim Jacket",
];
const categories: Product["category"][] = ["Electronics","Fashion","Home","Beauty","Sports","Toys"];
const emojis = ["🎧","⌚","👟","📷","🎒","⌨️","🔊","🧘","🍟","🫖","🖱️","🕶️","🏺","🧱","🛹","🧴","🪑","🔌","📶","🧥"];

export const products: Product[] = names.map((name, i) => {
  const stock = [42, 0, 15, 120, 8, 60, 33, 200, 5, 90, 75, 18, 0, 140, 22, 55, 12, 300, 40, 66][i];
  return {
    id: `P-${1000 + i}`,
    name,
    category: categories[i % categories.length],
    image: emojis[i],
    price: [59.99, 249, 89.5, 179, 64, 99.99, 45, 19.99, 129, 34.5, 39.99, 24, 32, 27.5, 89, 54, 189, 22.99, 49, 74][i],
    stock,
    sold: [320, 180, 540, 95, 410, 260, 610, 800, 150, 290, 470, 220, 60, 380, 140, 500, 90, 900, 330, 210][i],
    rating: [4.5, 4.8, 4.2, 4.6, 4.0, 4.7, 4.3, 4.9, 3.9, 4.4, 4.6, 4.1, 3.8, 4.7, 4.3, 4.5, 4.2, 4.8, 4.4, 4.0][i],
    status: stock === 0 ? "Out of Stock" : stock < 20 ? "Low Stock" : "In Stock",
  };
});
