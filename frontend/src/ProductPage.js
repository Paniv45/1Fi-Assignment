import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './ProductPage.css';

const ProductPage = () => {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    
    // Selections
    const [selectedColor, setSelectedColor] = useState(null);
    const [selectedStorage, setSelectedStorage] = useState(null);
    
    // Derived state
    const [selectedVariant, setSelectedVariant] = useState(null);
    
    const [selectedTenure, setSelectedTenure] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Modal & Submission
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState(null); // Backend returned data
    const [submitting, setSubmitting] = useState(false);
    
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    const tenures = [3, 6, 12, 24, 36, 48, 60];

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
                const res = await axios.get(`${backendUrl}/api/products/${slug}`);
                const productData = res.data;
                setProduct(productData);
                
                // Set defaults based on the first variant found
                if (productData.variants && productData.variants.length > 0) {
                    const firstVariant = productData.variants[0];
                    setSelectedColor(firstVariant.color);
                    setSelectedStorage(firstVariant.storage);
                    setSelectedVariant(firstVariant);
                }
                setLoading(false);
            } catch (err) {
                console.error("Error fetching product", err);
                setLoading(false);
            }
        };
        fetchProduct();
    }, [slug]);

    // Update selected variant when color or storage changes
    useEffect(() => {
        if (product && selectedColor && selectedStorage) {
            const variant = product.variants.find(
                v => v.color === selectedColor && v.storage === selectedStorage
            );
            if (variant) {
                setSelectedVariant(variant);
                setActiveImageIndex(0); // Reset image gallery on variant change
            } else {
                // Should not happen with full combinations, but safe fallback
                const fallback = product.variants.find(v => v.color === selectedColor);
                 if (fallback) {
                    setSelectedStorage(fallback.storage);
                    setSelectedVariant(fallback);
                 }
            }
        }
    }, [selectedColor, selectedStorage, product]);

    const handleColorChange = (color) => {
        setSelectedColor(color);
    };

    const handleStorageChange = (storage) => {
        setSelectedStorage(storage);
    };

    const calculateEMI = (tenure, price) => {
        if (tenure <= 24) {
            // 0% Interest
            return Math.round(price / tenure);
        } else {
            // 10.5% Interest
            const r = 10.5 / 12 / 100;
            const n = tenure;
            const emi = (price * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
            return Math.round(emi);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Helper to extract unique options
    const getUniqueColors = () => {
        if (!product) return [];
        return [...new Set(product.variants.map(v => v.color))];
    };

    const getUniqueStorages = () => {
        if (!product) return [];
        return [...new Set(product.variants.map(v => v.storage))];
    };

    const handleProceed = async () => {
        if (!product || !selectedVariant || !selectedTenure) return;

        setSubmitting(true);
        try {
            // Send only IDs/Selections, NOT the EMI amount
            const payload = {
                productId: product._id,
                color: selectedColor,
                storage: selectedStorage,
                tenure: selectedTenure
            };
            const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
            const res = await axios.post(`${backendUrl}/api/orders`, payload);
            
            if (res.data.success) {
                setModalData(res.data.data);
                setShowModal(true);
            }
        } catch (error) {
            console.error("Order failed", error);
            alert("Failed to process order. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (!product) return <div className="error">Product not found</div>;

    return (
        <div className="product-page">
            <Link to="/" className="back-link">&larr; Back to All Smartphones</Link>
            
            <div className="container">
                {/* Left Column: Image Gallery */}
                <div className="image-gallery">
                    <div className="main-image">
                       {selectedVariant && selectedVariant.images && (
                           <img 
                                src={selectedVariant.images[activeImageIndex] || "https://placehold.co/400x600"} 
                                alt={product.name} 
                           />
                       )}
                    </div>
                    <div className="thumbnails">
                        {selectedVariant && selectedVariant.images.map((img, idx) => (
                            <img 
                                key={idx} 
                                src={img} 
                                alt={`Thumbnail ${idx}`} 
                                className={idx === activeImageIndex ? 'active' : ''}
                                onClick={() => setActiveImageIndex(idx)}
                            />
                        ))}
                    </div>
                </div>

                {/* Right Column: Details & EMI */}
                <div className="product-details">
                    <h1 className="product-title">{product.name}</h1>
                    
                    <div className="pricing">
                        <h3>{selectedVariant ? formatCurrency(selectedVariant.price) : 'N/A'}</h3>
                    </div>

                    {/* Color Selection */}
                    <div className="variants-section">
                        <h3 className="variant-title">Color: {selectedColor}</h3>
                        <div className="color-options">
                            {getUniqueColors().map((color, idx) => (
                                <div 
                                    key={idx}
                                    className={`color-circle ${selectedColor === color ? 'selected' : ''}`}
                                    style={{ backgroundColor: getColorHex(color) }}
                                    onClick={() => handleColorChange(color)}
                                    title={color}
                                ></div>
                            ))}
                        </div>
                    </div>

                    {/* Storage Selection */}
                    <div className="variants-section">
                        <h3 className="variant-title">Storage</h3>
                        <div className="storage-options">
                            {getUniqueStorages().map((storage, idx) => (
                                <button 
                                    key={idx}
                                    className={`storage-btn ${selectedStorage === storage ? 'selected' : ''}`}
                                    onClick={() => handleStorageChange(storage)}
                                >
                                    {storage}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="emi-section">
                        <h3>EMI plans backed by mutual funds</h3>
                        <div className="emi-cards">
                            {tenures.map((tenure) => {
                                const emi = calculateEMI(tenure, selectedVariant ? selectedVariant.price : 0);
                                const isNoCost = tenure <= 24;
                                const interestRate = isNoCost ? "0%" : "10.5%";
                                
                                return (
                                    <div 
                                        className={`emi-card ${selectedTenure === tenure ? 'selected-plan' : ''}`} 
                                        key={tenure}
                                        onClick={() => setSelectedTenure(tenure)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="emi-header">
                                            <span className="emi-amount">{formatCurrency(emi)} <span className="month-text">x {tenure} months</span></span>
                                            <span className="interest-rate">{interestRate} interest</span>
                                        </div>
                                        <div className="emi-footer">
                                            <span className="cashback-text">Additional cashback of ₹7,500</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <button 
                        className="proceed-btn" 
                        onClick={handleProceed}
                        disabled={!selectedTenure || submitting}
                        title={!selectedTenure ? "Please select an EMI plan" : ""}
                    >
                        {submitting ? "Verifying..." : "Proceed"}
                    </button>
                </div>
            </div>

            {/* Success Modal */}
            {showModal && modalData && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Congratulations!</h2>
                        <div className="modal-details">
                            <p>Order Verified & Processed:</p>
                            <h3>{modalData.productName}</h3>
                            <p><strong>Variant:</strong> {modalData.variant}</p>
                            <p><strong>Verified EMI:</strong> {formatCurrency(modalData.verifiedEMI)} / month</p>
                            <p><strong>Tenure:</strong> {modalData.tenure} Months</p>
                        </div>
                        <button className="modal-close-btn" onClick={() => setShowModal(false)}>Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper for color mapping
const getColorHex = (colorName) => {
    const map = {
        "Natural Titanium": "#d3cfcc",
        "Desert Titanium": "#bfae9e",
        "White Titanium": "#f2f1ed",
        "Black Titanium": "#1b1b1b",
        "Titanium Gray": "#808080",
        "Titanium Black": "#000000",
        "Obsidian": "#111111",
        "Porcelain": "#fffff0"
    };
    return map[colorName] || "#cccccc";
};

export default ProductPage;
