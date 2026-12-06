import express from 'express';
import multer from 'multer';
import User from '../models/User.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});

const upload = multer({ storage });

router.post('/upload-docs', protect, authorizeRoles('Provider'), upload.array('documents', 3), async (req, res) => {
  try {
    const fileUrls = req.files.map(f => '/uploads/' + f.filename);
    const user = await User.findById(req.user._id);
    user.providerProfile.documents.push(...fileUrls);
    user.providerProfile.verificationStatus = 'Pending';
    await user.save();
    res.json({ message: 'Documents uploaded successfully', providerProfile: user.providerProfile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/verified', protect, async (req, res) => {
  const providers = await User.find({ role: 'Provider', 'providerProfile.verificationStatus': 'Verified' }).select('-password');
  res.json(providers);
});

router.get('/all', protect, authorizeRoles('Admin'), async (req, res) => {
  const providers = await User.find({ role: 'Provider' }).select('-password');
  res.json(providers);
});

router.patch('/:id/verify', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Verified or Rejected' });
    }
    const provider = await User.findById(req.params.id);
    if (!provider || provider.role !== 'Provider') {
      return res.status(404).json({ message: 'Provider not found' });
    }
    provider.providerProfile.verificationStatus = status;
    await provider.save();
    res.json({ message: 'Provider marked as ' + status, provider });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
