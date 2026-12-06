import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  trackingNumber: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  serviceCategory: { type: String, required: true },
  area: { type: String, required: true },
  description: { type: String, default: '' },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Requested'
  },
  statusHistory: [{
    status: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now }
  }],
  paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
  idempotencyKey: { type: String, unique: true, sparse: true }
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);
