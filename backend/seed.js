const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./Product');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB Connected to seed data');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err.message);
    process.exit(1);
  }
};

// Helper to generate variants
const generateVariants = (colors, storages, basePrice, imagesMap) => {
    let variants = [];
    colors.forEach(color => {
        storages.forEach(storage => {
            let priceModifier = 0;
            if (storage === '256GB' && basePrice > 100000) priceModifier = 0; // Base for high end
            if (storage === '1TB') priceModifier = 40000;
            if (storage === '128GB') priceModifier = 0; // Base for pixel
            if (storage === '256GB' && basePrice < 100000) priceModifier = 10000; // Pixel up
            if (storage === '512GB') priceModifier = 20000;
            
            variants.push({
                color: color,
                storage: storage,
                price: basePrice + priceModifier,
                images: imagesMap[color] || []
            });
        });
    });
    return variants;
};

const products = [
  {
    name: "iPhone 17 Pro",
    slug: "iphone-17-pro",
    mrp: 134900,
    basePrice: 127400,
    variants: generateVariants(
        ["Natural Titanium", "Desert Titanium"],
        ["256GB", "512GB", "1TB"],
        127400,
        {
            "Natural Titanium": [
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337678/iphone17_Natural_Titanium_1_h3w0hf.jpg",
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337762/iphone17_Natural_Titanium_2_a6samd.jpg",
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337780/iphone17_Natural_Titanium_3_sd5uvm.jpg"
            ],
            "Desert Titanium": [
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337719/iphone17_Desert_Titanium_3_xzqwl9.jpg",
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337697/iphone17_Desert_Titanium_2jpg_e2vbbl.jpg"
            ],
        }
    )
  },
  {
    name: "Samsung S24 Ultra",
    slug: "samsung-s24-ultra",
    mrp: 134999,
    basePrice: 129999,
    variants: generateVariants(
        ["Titanium Gray", "Titanium Black"],
        ["256GB", "512GB"],
        129999,
        {
            "Titanium Gray": [
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337833/SAMSUNG_Grey1_egkqrr.jpg",
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337858/SAMSUNG_Grey2_irdoi3.jpg"
              
            ],
            "Titanium Black": [
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337799/SAMSUNG_BLACK_1_ylvywv.jpg",
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337812/SAMSUNG_BLACK_2_rcnfdf.jpg"
            ]
        }
    )
  },
  {
    name: "Google Pixel 9 Pro",
    slug: "pixel-9-pro",
    mrp: 109900,
    basePrice: 99900,
    variants: generateVariants(
        ["Obsidian", "Porcelain"],
        ["128GB", "256GB"],
        99900,
        {
            "Obsidian": [
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337903/google_pixel_black_1_pveejx.jpg"
              
            ],
            "Porcelain": [
                "https://res.cloudinary.com/de3xkovpq/image/upload/v1773337889/google_pixel_2_aimz4c.jpg"
              
            ]
        }
    )
  }
];

const seedData = async () => {
    await connectDB();
    try {
        await Product.deleteMany({});
        await Product.insertMany(products);
        console.log('Data Imported Successfully!');
        process.exit();
    } catch (error) {
        console.error('Error importing data:', error);
        process.exit(1);
    }
};

seedData();
