import express from 'express';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

const notifyUser = async (io, userId, message, bookingId) => {
  const notif = await Notification.create({ user: userId, message, bookingId });
  if (io) io.to(userId.toString()).emit('notification', notif);
};

router.post('/', protect, authorizeRoles('Customer'), async (req, res) => {
  try {
    const { serviceCategory, area, description, amount, providerId } = req.body;
    const count = await Booking.countDocuments();
    const trackingNumber = 'SH-2026-' + String(count + 1).padStart(4, '0');

    const booking = await Booking.create({
      trackingNumber,
      customer: req.user._id,
      provider: providerId || null,
      serviceCategory,
      area,
      description,
      amount: Number(amount) || 1500,
      status: 'Requested',
      statusHistory: [{ status: 'Requested', updatedBy: req.user._id }]
    });

    const io = req.app.get('io');
    if (providerId) {
      await notifyUser(io, providerId, 'New job request: ' + trackingNumber + ' (' + serviceCategory + ')', booking._id);
      if (io) io.to(providerId.toString()).emit('new_job', booking);
    }

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'Customer') {
      filter.customer = req.user._id;
    } else if (req.user.role === 'Provider') {
      filter.$or = [{ provider: req.user._id }, { provider: null, status: 'Requested' }];
    } else if (req.user.role === 'Admin') {
      if (req.query.status) filter.status = req.query.status;
      if (req.query.category) filter.serviceCategory = new RegExp(req.query.category, 'i');
      if (req.query.area) filter.area = new RegExp(req.query.area, 'i');
      if (req.query.search) filter.trackingNumber = new RegExp(req.query.search, 'i');
    }

    const bookings = await Booking.find(filter)
      .populate('customer', 'name email')
      .populate('provider', 'name email providerProfile')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (req.user.role === 'Customer') {
      if (booking.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not your booking' });
      if (status !== 'Cancelled') return res.status(403).json({ message: 'Customers can only cancel bookings' });
    } else if (req.user.role === 'Provider') {
      if (!booking.provider && status === 'Accepted') {
        booking.provider = req.user._id;
      } else if (booking.provider?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not assigned to this booking' });
      }
    }

    booking.status = status;
    booking.statusHistory.push({ status, updatedBy: req.user._id, timestamp: new Date() });
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('customer', 'name email')
      .populate('provider', 'name email providerProfile');

    const io = req.app.get('io');
    if (io) {
      io.to(booking.customer.toString()).emit('booking_updated', updatedBooking);
      if (booking.provider) io.to(booking.provider.toString()).emit('booking_updated', updatedBooking);
    }
    await notifyUser(io, booking.customer, 'Booking ' + booking.trackingNumber + ' is now ' + status, booking._id);

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/pay', protect, authorizeRoles('Customer'), async (req, res) => {
  try {
    const { idempotencyKey } = req.body;
    if (!idempotencyKey) return res.status(400).json({ message: 'idempotencyKey is required' });

    const existing = await Booking.findOne({ idempotencyKey });
    if (existing) {
      return res.status(200).json({ message: 'Payment already processed (idempotent)', booking: existing });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not your booking' });
    if (booking.paymentStatus === 'Paid') return res.status(400).json({ message: 'Booking already paid' });

    const customer = await User.findById(req.user._id);
    if (customer.walletBalance < booking.amount) {
      return res.status(400).json({ message: 'Insufficient Sahulat Wallet balance' });
    }

    customer.walletBalance -= booking.amount;
    booking.paymentStatus = 'Paid';
    booking.idempotencyKey = idempotencyKey;

    await Promise.all([customer.save(), booking.save()]);
    res.json({ message: 'Payment successful', walletBalance: customer.walletBalance, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/admin/stats', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const bookings = await Booking.find();
    const totalRevenue = bookings.filter(b => b.paymentStatus === 'Paid').reduce((sum, b) => sum + b.amount, 0);
    const byStatus = bookings.reduce((acc, b) => { acc[b.status] = (acc[b.status] || 0) + 1; return acc; }, {});
    const byCategory = bookings.reduce((acc, b) => { acc[b.serviceCategory] = (acc[b.serviceCategory] || 0) + 1; return acc; }, {});
    const byArea = bookings.reduce((acc, b) => { acc[b.area] = (acc[b.area] || 0) + 1; return acc; }, {});

    res.json({ totalBookings: bookings.length, totalRevenue, byStatus, byCategory, byArea });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
