// BAZAARNEST - PRODUCTS DATABASE
const products = [
    {
        id: 1,
        name: "Apple iPhone 15 128GB",
        brand: "Apple",
        category: "Mobiles",
        price: 249999,
        oldPrice: 279999,
        rating: 4.8,
        reviews: 125,
        image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600",
        badge: "Best Seller"
    },
    {
        id: 2,
        name: "Samsung Galaxy S24",
        brand: "Samsung",
        category: "Mobiles",
        price: 219999,
        oldPrice: 239999,
        rating: 4.7,
        reviews: 98,
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600",
        badge: "Popular"
    },
    {
        id: 3,
        name: "Apple AirPods Pro",
        brand: "Apple",
        category: "Wireless Earbuds",
        price: 49999,
        oldPrice: 59999,
        rating: 4.6,
        reviews: 76,
        image: "https://images.unsplash.com/photo-1603351154351-5e2d0600bb77?w=600",
        badge: "Hot Deal"
    },
    {
        id: 4,
        name: "Apple Watch Series",
        brand: "Apple",
        category: "Smart Watches",
        price: 89999,
        oldPrice: 99999,
        rating: 4.5,
        reviews: 64,
        image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600",
        badge: "Trending"
    },
    {
        id: 5,
        name: "JBL Bluetooth Speaker",
        brand: "JBL",
        category: "Bluetooth Speakers",
        price: 15999,
        oldPrice: 18999,
        rating: 4.4,
        reviews: 52,
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600",
        badge: "Popular"
    },
    {
        id: 6,
        name: "Sony Wireless Headphones",
        brand: "Sony",
        category: "Wireless Earbuds",
        price: 29999,
        oldPrice: 34999,
        rating: 4.7,
        reviews: 89,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
        badge: "Top Rated"
    },
    {
        id: 7,
        name: "Apple MacBook Air M2",
        brand: "Apple",
        category: "Laptops",
        price: 289999,
        oldPrice: 319999,
        rating: 4.9,
        reviews: 43,
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
        badge: "Best Seller"
    },
    {
        id: 8,
        name: "Samsung Galaxy Buds",
        brand: "Samsung",
        category: "Wireless Earbuds",
        price: 24999,
        oldPrice: 29999,
        rating: 4.3,
        reviews: 38,
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600",
        badge: "New"
    },
    {
    id: 15,
    name: "FREEWOLF X18 Wireless Gaming Mouse",
    brand: "FREEWOLF",
    category: "Accessories",
    price: 1499,
    oldPrice: 1999,
    rating: 4.5,
    reviews: 25,
    image: "YOUR_PRODUCT_IMAGE_URL"
},
    {"id": 9, "name": "GroomPro Beard Trimmer", "brand": "GroomPro", "category": "Trimmers", "price": 3499, "oldPrice": 4299, "rating": 0, "reviews": 0, "image": "images/trim.svg", "badge": "New"},
    {"id": 10, "name": "GroomPro 5-in-1 Grooming Kit", "brand": "GroomPro", "category": "Trimmers", "price": 6999, "oldPrice": 7999, "rating": 0, "reviews": 0, "image": "images/trim.svg", "badge": "New"},
    {"id": 11, "name": "VoltEdge 10000mAh Power Bank", "brand": "VoltEdge", "category": "Power Banks", "price": 4499, "oldPrice": 5499, "rating": 0, "reviews": 0, "image": "images/bank.svg", "badge": "New"},
    {"id": 12, "name": "VoltEdge 20000mAh Power Bank", "brand": "VoltEdge", "category": "Power Banks", "price": 7499, "oldPrice": 8999, "rating": 0, "reviews": 0, "image": "images/bank.svg", "badge": "New"},
    {"id": 13, "name": "VoltEdge 20W USB-C Charger", "brand": "VoltEdge", "category": "Chargers", "price": 1999, "oldPrice": 2499, "rating": 0, "reviews": 0, "image": "images/chg.svg", "badge": "New"},
    {"id": 14, "name": "VoltEdge 65W Fast Charger", "brand": "VoltEdge", "category": "Chargers", "price": 5999, "oldPrice": 6999, "rating": 0, "reviews": 0, "image": "images/chg.svg", "badge": "New"}
];

// Products edited in the admin panel replace the sample list
function getProducts() {
    try {
        const saved = JSON.parse(localStorage.getItem("bazaarNestProducts"));
        if (Array.isArray(saved)) return saved;
    } catch (error) { /* use samples */ }
    return products.map(item => ({ ...item }));
}
