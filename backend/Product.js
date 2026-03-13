const mongoose = require('mongoose');

const VariantSchema = new mongoose.Schema({
  color: { type: String, required: true },
  storage: { type: String, required: true }, 
  price: { type: Number, required: true },
  images: [{ type: String, required: true }]
});

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  mrp: { type: Number, required: true }, 
  basePrice: { type: Number, required: true }, 
  variants: [VariantSchema]
});

module.exports = mongoose.model('Product', ProductSchema);
