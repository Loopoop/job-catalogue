const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['ADMIN', 'WORKER'], required: true },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  createdAt: { type: Number, default: () => Date.now() }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
