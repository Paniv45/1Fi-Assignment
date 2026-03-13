const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const Product = require('./Product');

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// Helper: Calculate EMI Server-Side
const calculateEMI = (principal, tenure) => {
    if (tenure <= 24) {
        // 0% Interest
        return Math.round(principal / tenure);
    } else {
        // 10.5% Interest
        const r = 10.5 / 12 / 100;
        const n = tenure;
        const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        return Math.round(emi);
    }
};

// Routes

// Get All Products with only 1 variant for listing
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find({}, {
            name: 1,
            slug: 1,
            basePrice: 1,
            variants: { $slice: 1 } 
        });
        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});


// Get Product by Slug
app.get('/api/products/:slug', async (req, res) => {
    try {
        const product = await Product.findOne({ slug: req.params.slug });
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// Secure Order Endpoint - Validates Price & EMI on Backend
app.post('/api/orders', async (req, res) => {
    try {
        const { productId, color, storage, tenure } = req.body;

        // 1. Fetch Product from DB
        // We do strictly find by ID to ensure we are looking at the real record
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // 2. Find the specific variant to get the REAL price from DB
        const variant = product.variants.find(v => v.color === color && v.storage === storage);
        if (!variant) {
            return res.status(400).json({ success: false, message: 'Invalid product variant selected' });
        }

        // 3. Re-calculate EMI on server to prevent tampering
        const officialEMI = calculateEMI(variant.price, tenure);

        // 4. Respond with verified details
        // In a real app, you would save the order to an 'Order' collection here
        res.json({
            success: true,
            data: {
                productName: product.name,
                variant: `${color} / ${storage}`,
                price: variant.price,
                tenure: tenure,
                verifiedEMI: officialEMI, // This is the source of truth
                message: "Order successfully verified and processed."
            }
        });

    } catch (error) {
        console.error("Order Error:", error);
        res.status(500).json({ success: false, message: 'Order processing failed' });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
