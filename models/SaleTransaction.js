const mongoose = require('mongoose');

const saleTransactionSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  productId: { type: Number, required: true },
  productName: { type: String, required: true },
  categoryName: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitCostPrice: { type: Number, required: true },
  unitSellingPrice: { type: Number, required: true },
  totalSaleAmount: { type: Number, required: true },
  totalCostAmount: { type: Number, required: true },
  profit: { type: Number, required: true },
  workerId: { type: Number, required: true },
  workerName: { type: String, required: true },
  timestamp: { type: Number, required: true, default: () => Date.now() }
}, { timestamps: true });

module.exports = mongoose.model('SaleTransaction', saleTransactionSchema);
