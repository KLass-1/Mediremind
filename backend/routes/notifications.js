const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const auth = require('../middleware/auth');

// @route   POST api/notifications/subscribe
// @desc    Subscribe to push notifications
// @access  Private
// @route   POST api/notifications/subscribe
// @desc    Subscribe to push notifications
// @access  Private
router.post('/subscribe', auth.protect, async (req, res) => {
  try {
    const { endpoint, keys } = req.body;

    // Check if subscription already exists
    let subscription = await Subscription.findOne({ endpoint });

    if (subscription) {
      subscription.user = req.user.id;
      subscription.keys = keys;
      await subscription.save();
    } else {
      subscription = new Subscription({
        user: req.user.id,
        endpoint,
        keys
      });
      await subscription.save();
    }

    res.status(201).json({ success: true, message: 'Subscribed successfully' });
  } catch (err) {
    console.error('Subscription error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE api/notifications/unsubscribe
// @desc    Unsubscribe from push notifications
router.delete('/unsubscribe', auth.protect, async (req, res) => {
  try {
    const { endpoint } = req.body;
    await Subscription.findOneAndDelete({ endpoint });
    res.json({ success: true, message: 'Unsubscribed successfully' });
  } catch (err) {
    console.error('Unsubscription error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
