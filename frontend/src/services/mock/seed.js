// Deterministic demo data for DUHAHE.ONLINE.
// Used when VITE_USE_MOCK_API is not set to 'false' (i.e. no external backend).

const img = (id) => `https://images.unsplash.com/photo-${id}?w=600&q=80`

export const CATEGORIES = [
  { id: 1, name: 'Electronics', slug: 'electronics', description: 'Audio, cameras, gadgets & accessories', icon: '💻' },
  { id: 2, name: 'Fashion', slug: 'fashion', description: 'Clothing, shoes & accessories', icon: '👕' },
  { id: 3, name: 'Phones', slug: 'phones', description: 'Smartphones, tablets & accessories', icon: '📱' },
  { id: 4, name: 'Home & Furniture', slug: 'home-furniture', description: 'Furniture, kitchen & decor', icon: '🛋️' },
  { id: 5, name: 'Beauty', slug: 'beauty', description: 'Skincare, haircare & fragrances', icon: '✨' },
  { id: 6, name: 'Groceries', slug: 'groceries', description: 'Everyday essentials & fresh produce', icon: '🛒' },
  { id: 7, name: 'Sports', slug: 'sports', description: 'Fitness, outdoor & sporting goods', icon: '⚽' },
  { id: 8, name: 'Automotive', slug: 'automotive', description: 'Car parts, accessories & care', icon: '🚗' },
]

export const PRODUCTS = [
  {
    id: 1, name: 'AudioPro Wireless Headphones', slug: 'audiopro-wireless-headphones',
    category: 'Electronics', categorySlug: 'electronics', price: 25000, originalPrice: 35000, discount: 29,
    stock: 15, rating: 4.8, reviews: 128, sellerId: 2, sellerName: 'Kigali Tech Hub',
    image: img('1505740420928-5e560c06d30e'), images: [img('1505740420928-5e560c06d30e'), img('1484704849700-f032a568e944')],
    description: 'Immersive over-ear wireless headphones with active noise cancellation, 30-hour battery life and plush memory-foam ear cushions.',
    specs: { Brand: 'AudioPro', Connectivity: 'Bluetooth 5.0', 'Battery Life': '30 hours', Weight: '250g', Warranty: '12 months' },
    featured: true, bestSeller: true, isNew: false, onSale: true, status: 'active', sold: 214, createdAt: '2026-08-10',
  },
  {
    id: 2, name: 'Samsung Galaxy A55 5G 128GB', slug: 'samsung-galaxy-a55-5g',
    category: 'Phones', categorySlug: 'phones', price: 465000, originalPrice: 520000, discount: 11,
    stock: 8, rating: 4.9, reviews: 96, sellerId: 2, sellerName: 'Kigali Tech Hub',
    image: img('1511707171634-5f897ff02aa9'), images: [img('1511707171634-5f897ff02aa9'), img('1592750475338-74b7b21085ab')],
    description: 'Flagship-grade 5G smartphone with 50MP triple camera, 5000mAh battery, IP67 water resistance and 128GB storage.',
    specs: { Brand: 'Samsung', Storage: '128GB', Display: '6.6" Super AMOLED', Battery: '5000mAh', Network: '5G' },
    featured: true, bestSeller: true, isNew: true, onSale: true, status: 'active', sold: 87, createdAt: '2026-11-20',
  },
  {
    id: 3, name: 'Nike Air Max Running Sneakers', slug: 'nike-air-max-running-sneakers',
    category: 'Fashion', categorySlug: 'fashion', price: 68000, originalPrice: 85000, discount: 20,
    stock: 22, rating: 4.6, reviews: 74, sellerId: 3, sellerName: 'Umurage Fashion',
    image: img('1542291026-7eec264c27ff'), images: [img('1542291026-7eec264c27ff'), img('1608231387042-66d1773070a5')],
    description: 'Lightweight breathable running sneakers with responsive Air cushioning and durable rubber outsole.',
    specs: { Brand: 'Nike', Material: 'Mesh & Synthetic', Sizes: 'EU 38 - 46', Color: 'Crimson' },
    featured: true, bestSeller: true, isNew: false, onSale: true, status: 'active', sold: 152, createdAt: '2026-07-05',
  },
  {
    id: 4, name: 'Studio Bluetooth Speaker', slug: 'studio-bluetooth-speaker',
    category: 'Electronics', categorySlug: 'electronics', price: 32000, originalPrice: null, discount: 0,
    stock: 18, rating: 4.5, reviews: 53, sellerId: 2, sellerName: 'Kigali Tech Hub',
    image: img('1608043152269-423dbba4e7e1'), images: [img('1608043152269-423dbba4e7e1')],
    description: 'Portable 360° sound speaker with deep bass, splash resistance and 12 hours of playtime.',
    specs: { Brand: 'Studio', Connectivity: 'Bluetooth 5.2', 'Battery Life': '12 hours', 'Water Resistance': 'IPX5' },
    featured: true, bestSeller: false, isNew: true, onSale: false, status: 'active', sold: 61, createdAt: '2026-12-01',
  },
  {
    id: 5, name: 'Ergonomic Office Chair', slug: 'ergonomic-office-chair',
    category: 'Home & Furniture', categorySlug: 'home-furniture', price: 145000, originalPrice: 175000, discount: 17,
    stock: 6, rating: 4.7, reviews: 39, sellerId: 4, sellerName: 'Imanzi Home',
    image: img('1580488824472-4a037459f76c'), images: [img('1580488824472-4a037459f76c')],
    description: 'Adjustable lumbar support chair with breathable mesh back, padded seat and 360° swivel base.',
    specs: { Material: 'Mesh & Steel', 'Max Load': '130kg', Warranty: '24 months' },
    featured: true, bestSeller: false, isNew: false, onSale: true, status: 'active', sold: 43, createdAt: '2026-09-12',
  },
  {
    id: 6, name: 'Hydrating Vitamin C Face Serum', slug: 'hydrating-vitamin-c-serum',
    category: 'Beauty', categorySlug: 'beauty', price: 18000, originalPrice: 22000, discount: 18,
    stock: 40, rating: 4.8, reviews: 112, sellerId: 5, sellerName: 'Ururabo Beauty',
    image: img('1620916566398-39f1143ab7be'), images: [img('1620916566398-39f1143ab7be')],
    description: 'Brightening vitamin C serum with hyaluronic acid for radiant, hydrated skin. Suitable for all skin types.',
    specs: { Volume: '30ml', 'Skin Type': 'All types', Ingredients: 'Vitamin C, Hyaluronic Acid' },
    featured: false, bestSeller: true, isNew: false, onSale: true, status: 'active', sold: 310, createdAt: '2026-06-18',
  },
  {
    id: 7, name: 'Arabica Coffee Beans 1kg', slug: 'arabica-coffee-beans-1kg',
    category: 'Groceries', categorySlug: 'groceries', price: 12500, originalPrice: null, discount: 0,
    stock: 60, rating: 4.9, reviews: 168, sellerId: 6, sellerName: 'Injiza Farms',
    image: img('1559056199-641a0ac8b55e'), images: [img('1559056199-641a0ac8b55e')],
    description: 'Freshly roasted 100% Rwandan Arabica coffee beans with notes of chocolate and citrus. Medium roast.',
    specs: { Origin: 'Ruhanga, Rwanda', Weight: '1kg', Roast: 'Medium', Variety: 'Arabica' },
    featured: true, bestSeller: true, isNew: false, onSale: false, status: 'active', sold: 480, createdAt: '2026-05-02',
  },
  {
    id: 8, name: 'Adjustable Dumbbell Set 20kg', slug: 'adjustable-dumbbell-set-20kg',
    category: 'Sports', categorySlug: 'sports', price: 54000, originalPrice: 65000, discount: 17,
    stock: 10, rating: 4.4, reviews: 28, sellerId: 7, sellerName: 'Imbaraga Sports',
    image: img('1517836357463-d25dfeac3438'), images: [img('1517836357463-d25dfeac3438')],
    description: 'Space-saving adjustable dumbbells with quick-change weight dials, 2kg to 10kg per handle.',
    specs: { 'Total Weight': '20kg', Material: 'Neoprene & Steel', 'Adjustments': '5 levels' },
    featured: false, bestSeller: false, isNew: true, onSale: true, status: 'active', sold: 37, createdAt: '2026-11-28',
  },
  {
    id: 9, name: 'Car Dash Camera 4K', slug: 'car-dash-camera-4k',
    category: 'Automotive', categorySlug: 'automotive', price: 38500, originalPrice: 45000, discount: 14,
    stock: 14, rating: 4.3, reviews: 41, sellerId: 8, sellerName: 'Amagare Auto',
    image: img('1552511437-da7b6de56517'), images: [img('1552511437-da7b6de56517')],
    description: 'Crystal clear 4K dash cam with night vision, loop recording and built-in GPS.',
    specs: { Resolution: '4K UHD', 'Viewing Angle': '170°', Storage: 'Supports 128GB microSD' },
    featured: false, bestSeller: false, isNew: true, onSale: true, status: 'active', sold: 52, createdAt: '2026-12-05',
  },
  {
    id: 10, name: 'MacBook Air 13" M3 8GB/256GB', slug: 'macbook-air-13-m3',
    category: 'Electronics', categorySlug: 'electronics', price: 1280000, originalPrice: 1390000, discount: 8,
    stock: 4, rating: 5.0, reviews: 34, sellerId: 2, sellerName: 'Kigali Tech Hub',
    image: img('1517336714731-489689fd1ca8'), images: [img('1517336714731-489689fd1ca8')],
    description: 'Ultra-thin laptop powered by Apple M3 chip, 18-hour battery life and Liquid Retina display.',
    specs: { Processor: 'Apple M3', RAM: '8GB', Storage: '256GB SSD', Display: '13.6" Liquid Retina' },
    featured: true, bestSeller: false, isNew: true, onSale: true, status: 'active', sold: 19, createdAt: '2026-12-10',
  },
  {
    id: 11, name: "Men's Leather Casual Jacket", slug: 'mens-leather-casual-jacket',
    category: 'Fashion', categorySlug: 'fashion', price: 75000, originalPrice: 95000, discount: 21,
    stock: 12, rating: 4.5, reviews: 47, sellerId: 3, sellerName: 'Umurage Fashion',
    image: img('1551028719-00167b16eac5'), images: [img('1551028719-00167b16eac5')],
    description: 'Classic tailored faux-leather jacket with soft lining, zip closure and multiple pockets.',
    specs: { Material: 'PU Leather', Sizes: 'S - XXL', Color: 'Black' },
    featured: false, bestSeller: false, isNew: false, onSale: true, status: 'active', sold: 66, createdAt: '2026-08-22',
  },
  {
    id: 12, name: 'Xiaomi Redmi Note 13 5G', slug: 'xiaomi-redmi-note-13-5g',
    category: 'Phones', categorySlug: 'phones', price: 235000, originalPrice: 265000, discount: 11,
    stock: 20, rating: 4.7, reviews: 89, sellerId: 2, sellerName: 'Kigali Tech Hub',
    image: img('1592750475338-74b7b21085ab'), images: [img('1592750475338-74b7b21085ab')],
    description: '108MP camera, 120Hz AMOLED display and 33W fast charging in a slim 5G body.',
    specs: { Storage: '128GB', RAM: '6GB', Display: '6.67" AMOLED', Battery: '5000mAh' },
    featured: false, bestSeller: true, isNew: false, onSale: true, status: 'active', sold: 143, createdAt: '2026-09-30',
  },
  {
    id: 13, name: 'Ceramic Dinnerware Set (12 pcs)', slug: 'ceramic-dinnerware-set',
    category: 'Home & Furniture', categorySlug: 'home-furniture', price: 28000, originalPrice: 34000, discount: 18,
    stock: 16, rating: 4.6, reviews: 58, sellerId: 4, sellerName: 'Imanzi Home',
    image: img('1610701596007-11502861dcfa'), images: [img('1610701596007-11502861dcfa')],
    description: 'Hand-glazed stoneware dinner set including 4 plates, 4 bowls and 4 mugs. Microwave and dishwasher safe.',
    specs: { Pieces: 12, Material: 'Stoneware', Care: 'Dishwasher safe' },
    featured: false, bestSeller: false, isNew: false, onSale: true, status: 'active', sold: 91, createdAt: '2026-07-19',
  },
  {
    id: 14, name: 'Natural Shea Body Butter', slug: 'natural-shea-body-butter',
    category: 'Beauty', categorySlug: 'beauty', price: 9500, originalPrice: null, discount: 0,
    stock: 55, rating: 4.8, reviews: 134, sellerId: 5, sellerName: 'Ururabo Beauty',
    image: img('1608248543803-ba4f8c70ae0b'), images: [img('1608248543803-ba4f8c70ae0b')],
    description: 'Whipped unrefined Rwandan shea butter enriched with Vitamin E for deep, lasting moisture.',
    specs: { Volume: '200ml', Ingredients: 'Shea Butter, Vitamin E, Jojoba Oil' },
    featured: false, bestSeller: true, isNew: false, onSale: false, status: 'active', sold: 265, createdAt: '2026-04-11',
  },
  {
    id: 15, name: 'Organic Purple Sweet Potatoes 2kg', slug: 'organic-sweet-potatoes-2kg',
    category: 'Groceries', categorySlug: 'groceries', price: 4500, originalPrice: 5500, discount: 18,
    stock: 45, rating: 4.7, reviews: 62, sellerId: 6, sellerName: 'Injiza Farms',
    image: img('1596099638932-74435265768c'), images: [img('1596099638932-74435265768c')],
    description: 'Farm-fresh organic sweet potatoes harvested in Nyamasheke. Rich in antioxidants and naturally sweet.',
    specs: { Weight: '2kg', Origin: 'Nyamasheke, Rwanda', Certification: 'Organic' },
    featured: false, bestSeller: false, isNew: true, onSale: true, status: 'active', sold: 178, createdAt: '2026-12-08',
  },
  {
    id: 16, name: 'Yoga Mat Non-Slip 6mm', slug: 'yoga-mat-non-slip-6mm',
    category: 'Sports', categorySlug: 'sports', price: 16000, originalPrice: 20000, discount: 20,
    stock: 30, rating: 4.5, reviews: 71, sellerId: 7, sellerName: 'Imbaraga Sports',
    image: img('1592432174798-7c92d649ff2e'), images: [img('1592432174798-7c92d649ff2e')],
    description: 'Eco-friendly TPE yoga mat with dual-texture grip and carrying strap.',
    specs: { Thickness: '6mm', Length: '183cm', Material: 'TPE' },
    featured: false, bestSeller: false, isNew: false, onSale: true, status: 'active', sold: 119, createdAt: '2026-06-29',
  },
  {
    id: 17, name: 'Car Microfiber Detailing Kit', slug: 'car-microfiber-detailing-kit',
    category: 'Automotive', categorySlug: 'automotive', price: 14000, originalPrice: null, discount: 0,
    stock: 35, rating: 4.4, reviews: 25, sellerId: 8, sellerName: 'Amagare Auto',
    image: img('152ivariant'), images: [],
    description: '10-piece lint-free microfiber cloth and brush kit for streak-free car cleaning.',
    specs: { Pieces: 10, Material: 'Microfiber' },
    featured: false, bestSeller: false, isNew: false, onSale: false, status: 'active', sold: 83, createdAt: '2026-05-24',
  },
  {
    id: 18, name: 'Smart Watch FitPro Series 8', slug: 'smart-watch-fitpro-series-8',
    category: 'Electronics', categorySlug: 'electronics', price: 42000, originalPrice: 55000, discount: 24,
    stock: 19, rating: 4.3, reviews: 84, sellerId: 2, sellerName: 'Kigali Tech Hub',
    image: img('1523275335684-37898b6baf30'), images: [img('1523275335684-37898b6baf30')],
    description: 'Fitness smartwatch with heart-rate monitoring, SpO2, GPS and 7-day battery life.',
    specs: { Display: '1.85" AMOLED', 'Battery Life': '7 days', 'Water Rating': '5ATM' },
    featured: true, bestSeller: true, isNew: false, onSale: true, status: 'active', sold: 197, createdAt: '2026-08-03',
  },
  {
    id: 19, name: 'Ankle Boots Suede Brown', slug: 'ankle-boots-suede-brown',
    category: 'Fashion', categorySlug: 'fashion', price: 52000, originalPrice: 62000, discount: 16,
    stock: 9, rating: 4.6, reviews: 33, sellerId: 3, sellerName: 'Umurage Fashion',
    image: img('1543163521-1bf539c55dd2'), images: [img('1543163521-1bf539c55dd2')],
    description: 'Comfortable suede ankle boots with cushioned insole and sturdy block heel.',
    specs: { Material: 'Suede', Sizes: 'EU 36 - 43', Color: 'Chestnut Brown' },
    featured: false, bestSeller: false, isNew: true, onSale: true, status: 'active', sold: 48, createdAt: '2026-12-02',
  },
  {
    id: 20, name: 'Solar Power Bank 20000mAh', slug: 'solar-power-bank-20000mah',
    category: 'Phones', categorySlug: 'phones', price: 22000, originalPrice: 28000, discount: 21,
    stock: 25, rating: 4.2, reviews: 67, sellerId: 2, sellerName: 'Kigali Tech Hub',
    image: img('1609091834931-r9705cb619e0'), images: [img('1609091834931-r9705cb619e0')],
    description: 'Dual-port solar power bank with fast charging and LED flashlight, ideal for load-shedding.',
    specs: { Capacity: '20000mAh', Ports: 'USB-C + USB-A', 'Solar Panel': '5W' },
    featured: false, bestSeller: true, isNew: false, onSale: true, status: 'active', sold: 231, createdAt: '2026-07-28',
  },
  {
    id: 21, name: 'Rattan Basket Storage Set', slug: 'rattan-basket-storage-set',
    category: 'Home & Furniture', categorySlug: 'home-furniture', price: 19500, originalPrice: null, discount: 0,
    stock: 21, rating: 4.7, reviews: 44, sellerId: 4, sellerName: 'Imanzi Home',
    image: img('1598306401332-1d2bcddc6e1f'), images: [img('1598306401332-1d2bcddc6e1f')],
    description: 'Hand-woven natural rattan baskets in three sizes for stylish, tidy storage.',
    specs: { Pieces: 3, Material: 'Natural Rattan' },
    featured: false, bestSeller: false, isNew: false, onSale: false, status: 'active', sold: 72, createdAt: '2026-06-14',
  },
  {
    id: 22, name: 'Rose & Bergamot Eau de Parfum', slug: 'rose-bergamot-eau-de-parfum',
    category: 'Beauty', categorySlug: 'beauty', price: 34000, originalPrice: 41000, discount: 17,
    stock: 17, rating: 4.9, reviews: 52, sellerId: 5, sellerName: 'Ururabo Beauty',
    image: img('1541643600914-78b084683601'), images: [img('1541643600914-78b084683601')],
    description: 'Elegant floral-citrus fragrance with top notes of bergamot, heart of rose and warm musk base.',
    specs: { Volume: '50ml', Concentration: 'Eau de Parfum' },
    featured: false, bestSeller: false, isNew: true, onSale: true, status: 'active', sold: 59, createdAt: '2026-11-15',
  },
  {
    id: 23, name: 'Raw Rwandan Honey 500g', slug: 'raw-rwandan-honey-500g',
    category: 'Groceries', categorySlug: 'groceries', price: 7500, originalPrice: null, discount: 0,
    stock: 50, rating: 4.9, reviews: 97, sellerId: 6, sellerName: 'Injiza Farms',
    image: img('1587048611053-bf8066e899fa'), images: [img('1587048611053-bf8066e899fa')],
    description: 'Pure, unfiltered wildflower honey collected from highland apiaries in Musanze.',
    specs: { Weight: '500g', Origin: 'Musanze, Rwanda', Processing: 'Raw & Unfiltered' },
    featured: false, bestSeller: true, isNew: false, onSale: false, status: 'active', sold: 204, createdAt: '2026-05-17',
  },
  {
    id: 24, name: 'Football Training Cone Set', slug: 'football-training-cone-set',
    category: 'Sports', categorySlug: 'sports', price: 8500, originalPrice: 11000, discount: 23,
    stock: 32, rating: 4.4, reviews: 36, sellerId: 7, sellerName: 'Imbaraga Sports',
    image: img('1579952363873-27f3bade9f55'), images: [img('1579952363873-27f3bade9f55')],
    description: 'Set of 20 durable bright-orange agility cones with carry bag for football drills.',
    specs: { Pieces: 20, Height: '15cm', Color: 'Orange' },
    featured: false, bestSeller: false, isNew: false, onSale: true, status: 'active', sold: 115, createdAt: '2026-09-09',
  },
]

// Fix the one placeholder image above with a real automotive photo.
PRODUCTS.find((p) => p.id === 17).image = img('1583752088202-0637429ccd88')
PRODUCTS.find((p) => p.id === 17).images = [img('1583752088202-0637429ccd88')]

export const USERS = [
  { id: 1, name: 'Aline Mukamana', email: 'customer@duhahe.online', phone: '+250 788 123 456', password: 'password123', role: 'customer', status: 'active', createdAt: '2026-01-15' },
  { id: 2, name: 'Jean Bosco Ndayisenga', email: 'seller@duhahe.online', phone: '+250 783 456 789', password: 'password123', role: 'seller', status: 'active', createdAt: '2025-11-02', storeName: 'Kigali Tech Hub' },
  { id: 3, name: 'Grace Uwimana', email: 'admin@duhahe.online', phone: '+250 788 999 000', password: 'password123', role: 'admin', status: 'active', createdAt: '2025-08-20' },
  { id: 4, name: 'Eric Habimana', email: 'eric@example.com', phone: '+250 722 111 222', password: 'password123', role: 'customer', status: 'active', createdAt: '2026-03-11' },
  { id: 5, name: 'Diane Ingabire', email: 'diane@example.com', phone: '+250 788 333 444', password: 'password123', role: 'seller', status: 'active', createdAt: '2026-02-04', storeName: 'Umurage Fashion' },
  { id: 6, name: 'Samuel Niyonzima', email: 'samuel@example.com', phone: '+250 785 777 888', password: 'password123', role: 'customer', status: 'suspended', createdAt: '2026-04-19' },
]

export const ADDRESSES = [
  { id: 1, userId: 1, label: 'Home', recipient: 'Aline Mukamana', phone: '+250 788 123 456', province: 'Kigali', district: 'Gasabo', sector: 'Kacyiru', street: 'KG 7 Ave, House 24', isDefault: true },
  { id: 2, userId: 1, label: 'Office', recipient: 'Aline Mukamana', phone: '+250 788 123 456', province: 'Kigali', district: 'Nyarugenge', sector: 'Muhima', street: 'KN 5 Rd, Floor 3', isDefault: false },
]

export const ORDERS = [
  {
    id: 1001, orderNumber: 'DH-2026-1001', customerId: 1, customerName: 'Aline Mukamana', customerEmail: 'customer@duhahe.online',
    items: [
      { productId: 1, name: 'AudioPro Wireless Headphones', price: 25000, quantity: 1, image: img('1505740420928-5e560c06d30e'), sellerId: 2 },
      { productId: 7, name: 'Arabica Coffee Beans 1kg', price: 12500, quantity: 2, image: img('1559056199-641a0ac8b55e'), sellerId: 6 },
    ],
    subtotal: 50000, discount: 5000, deliveryFee: 0, total: 45000,
    status: 'delivered', paymentStatus: 'paid', paymentMethod: 'mobile_money',
    shippingAddress: ADDRESSES[0], createdAt: '2026-12-12T10:30:00Z', updatedAt: '2026-12-15T14:00:00Z',
  },
  {
    id: 1002, orderNumber: 'DH-2026-1002', customerId: 1, customerName: 'Aline Mukamana', customerEmail: 'customer@duhahe.online',
    items: [
      { productId: 2, name: 'Samsung Galaxy A55 5G 128GB', price: 465000, quantity: 1, image: img('1511707171634-5f897ff02aa9'), sellerId: 2 },
    ],
    subtotal: 465000, discount: 0, deliveryFee: 0, total: 465000,
    status: 'shipped', paymentStatus: 'paid', paymentMethod: 'card',
    shippingAddress: ADDRESSES[0], createdAt: '2026-12-26T09:15:00Z', updatedAt: '2026-12-27T11:20:00Z',
  },
  {
    id: 1003, orderNumber: 'DH-2026-1003', customerId: 4, customerName: 'Eric Habimana', customerEmail: 'eric@example.com',
    items: [
      { productId: 3, name: 'Nike Air Max Running Sneakers', price: 68000, quantity: 1, image: img('1542291026-7eec264c27ff'), sellerId: 3 },
      { productId: 16, name: 'Yoga Mat Non-Slip 6mm', price: 16000, quantity: 1, image: img('1592432174798-7c92d649ff2e'), sellerId: 7 },
    ],
    subtotal: 84000, discount: 0, deliveryFee: 2500, total: 86500,
    status: 'processing', paymentStatus: 'paid', paymentMethod: 'mobile_money',
    shippingAddress: { label: 'Home', recipient: 'Eric Habimana', phone: '+250 722 111 222', province: 'Kigali', district: 'Rubavu', street: 'Rue du Lac 12' },
    createdAt: '2026-12-28T16:45:00Z', updatedAt: '2026-12-28T17:00:00Z',
  },
  {
    id: 1004, orderNumber: 'DH-2026-1004', customerId: 1, customerName: 'Aline Mukamana', customerEmail: 'customer@duhahe.online',
    items: [
      { productId: 6, name: 'Hydrating Vitamin C Face Serum', price: 18000, quantity: 2, image: img('1620916566398-39f1143ab7be'), sellerId: 5 },
    ],
    subtotal: 36000, discount: 0, deliveryFee: 2500, total: 38500,
    status: 'pending', paymentStatus: 'pending', paymentMethod: 'cash_on_delivery',
    shippingAddress: ADDRESSES[1], createdAt: '2026-12-29T12:00:00Z', updatedAt: '2026-12-29T12:00:00Z',
  },
]

export const REVIEWS = [
  { id: 1, userId: 1, userName: 'Aline Mukamana', productId: 1, productName: 'AudioPro Wireless Headphones', rating: 5, comment: 'Excellent sound quality and battery lasts me all week. Fast delivery to Kacyiru!', status: 'approved', createdAt: '2026-12-16' },
  { id: 2, userId: 1, userName: 'Aline Mukamana', productId: 7, productName: 'Arabica Coffee Beans 1kg', rating: 5, comment: ' freshest coffee I have bought online. Rich aroma and great packaging.', status: 'approved', createdAt: '2026-12-16' },
  { id: 3, userId: 4, userName: 'Eric Habimana', productId: 2, productName: 'Samsung Galaxy A55 5G 128GB', rating: 4, comment: 'Genuine product, sealed box, delivered on time.', status: 'approved', createdAt: '2026-11-04' },
]

export const WISHLIST = [
  { id: 1, userId: 1, productId: 5, createdAt: '2026-12-01' },
  { id: 2, userId: 1, productId: 10, createdAt: '2026-12-10' },
]

export const NOTIFICATIONS = [
  { id: 1, sellerId: 2, title: 'New order received', message: 'Order DH-2026-1003 includes items from Kigali Tech Hub.', type: 'order', read: false, createdAt: '2026-12-28T16:45:00Z' },
  { id: 2, sellerId: 2, title: 'Payment confirmed', message: 'Payment for order DH-2026-1002 has been confirmed.', type: 'payment', read: false, createdAt: '2026-12-26T09:20:00Z' },
  { id: 3, sellerId: 2, title: 'Low stock warning', message: 'MacBook Air 13" M3 has only 4 units remaining.', type: 'stock', read: true, createdAt: '2026-12-20T08:00:00Z' },
]

export const PAYMENTS = [
  { id: 1, reference: 'PAY-DH-1001', orderId: 1001, orderNumber: 'DH-2026-1001', customerName: 'Aline Mukamana', method: 'mobile_money', amount: 45000, status: 'completed', createdAt: '2026-12-12T10:35:00Z' },
  { id: 2, reference: 'PAY-DH-1002', orderId: 1002, orderNumber: 'DH-2026-1002', customerName: 'Aline Mukamana', method: 'card', amount: 465000, status: 'completed', createdAt: '2026-12-26T09:18:00Z' },
  { id: 3, reference: 'PAY-DH-1003', orderId: 1003, orderNumber: 'DH-2026-1003', customerName: 'Eric Habimana', method: 'mobile_money', amount: 86500, status: 'completed', createdAt: '2026-12-28T16:47:00Z' },
  { id: 4, reference: 'PAY-DH-1004', orderId: 1004, orderNumber: 'DH-2026-1004', customerName: 'Aline Mukamana', method: 'cash_on_delivery', amount: 38500, status: 'pending', createdAt: '2026-12-29T12:00:00Z' },
]

export const STORE = {
  id: 2, sellerId: 2, name: 'Kigali Tech Hub',
  description: 'Your trusted source for genuine smartphones, laptops and audio gear in Kigali. All products come with official warranty and nationwide delivery.',
  phone: '+250 783 456 789', email: 'seller@duhahe.online',
  address: 'KG 2 Ave, Kigali Heights, Gasabo',
  logo: '', banner: '', rating: 4.8, followers: 1240, status: 'approved', createdAt: '2025-11-02',
}

export const COUPONS = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 0, active: true, description: '10% off your first order' },
  { code: 'DUHAHE5000', type: 'fixed', value: 5000, minOrder: 30000, active: true, description: 'RWF 5,000 off orders over RWF 30,000' },
  { code: 'FREESHIP', type: 'shipping', value: 0, minOrder: 0, active: true, description: 'Free delivery on any order' },
]

export const SETTINGS = {
  appName: 'DUHAHE.ONLINE', currency: 'RWF', freeDeliveryThreshold: 10000, deliveryFee: 2500,
  taxRate: 0, maintenanceMode: false, allowRegistration: true, supportEmail: 'support@duhahe.online',
  supportPhone: '+250 788 000 111', announcement: '🚚 Free delivery on orders over RWF 10,000 | New customer: 10% off first order',
}

export function createSeedDatabase() {
  return {
    users: structuredClone(USERS),
    products: structuredClone(PRODUCTS),
    categories: structuredClone(CATEGORIES),
    orders: structuredClone(ORDERS),
    addresses: structuredClone(ADDRESSES),
    reviews: structuredClone(REVIEWS),
    wishlist: structuredClone(WISHLIST),
    notifications: structuredClone(NOTIFICATIONS),
    payments: structuredClone(PAYMENTS),
    store: structuredClone(STORE),
    coupons: structuredClone(COUPONS),
    settings: structuredClone(SETTINGS),
    passwordResets: [],
    nextIds: { user: 7, product: 25, order: 1005, address: 3, review: 4, wishlist: 3, notification: 4, payment: 5 },
  }
}
