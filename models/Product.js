const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  categoryId: { type: Number, required: true },
  categoryName: { type: String, default: '' },
  name: { type: String, required: true },
  sku: { type: String, default: '' },
  description: { type: String, default: '' },
  costPrice: { type: Number, required: true },
  sellingPrice: { type: Number, required: true },
  stockQuantity: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, default: 5 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
