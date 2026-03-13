import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './HomePage.css';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
                const res = await axios.get(`${backendUrl}/api/products`);
                console.log("Fetched products:", res.data);
                setProducts(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching products", err);
                setError("Failed to fetch products. Is the backend running?");
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (loading) return <div className="loading">Loading products...</div>;
    
    if (error) return (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
            <h2>Error: {error}</h2>
            <p>Check console for more details.</p>
        </div>
    );

    if (products.length === 0) return (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2>No products found</h2>
            <p>Please make sure you have run <code>node seed.js</code> in the backend folder.</p>
        </div>
    );

    return (
        <div className="home-page">
            <h1 className="page-title">Available Smartphones</h1>
            <div className="product-grid">
               {products.map((product) => (
                <Link to={`/products/${product.slug}`} key={product._id} className="product-card-link">
                    <div className="product-card">
                        <div className="card-image">
                            <img src={product.variants?.[0]?.images?.[0]} alt={product.name} />
                        </div>
                        <div className="card-details">
                            <h2>{product.name}</h2>
                            <p className="price">Starting at {formatCurrency(product.basePrice)}</p>
                            <span className="cta">View Details &rarr;</span>
                        </div>
                    </div>
                </Link>
            ))}
            </div>
        </div>
    );
};

export default HomePage;
