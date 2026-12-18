const path = require('path');
const express = require('express');
const Listing = require('./model');
const { router, requireAuth } = require('./auth');

const app = express();
app.use(express.json());
app.use('/auth', router);

app.post('/listings', requireAuth, async (req, res) => {
  res.status(201).json(await Listing.create(req.body));
});

app.get('/listings', async (req, res) => {
  const { lng, lat } = req.query;
  if (!lng || !lat) return res.status(400).json({ error: 'lng and lat required' });

  res.json(await Listing.find({
    quantity: { $gt: 0 },
    expiresAt: { $gt: new Date() },
    location: { $near: {
      $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
      $maxDistance: 5000
    } }
  }).select('-claimedBy'));
});

app.post('/listings/:id/claim', requireAuth, async (req, res) => {
  const listing = await Listing.findOneAndUpdate(
    { _id: req.params.id, quantity: { $gt: 0 }, expiresAt: { $gt: new Date() } },
    { $inc: { quantity: -1 }, $push: { claimedBy: req.userId } },
    { returnDocument: 'after', projection: { claimedBy: 0 } }
  );
  if (!listing) return res.status(409).json({ error: 'Not available' });
  res.json(listing);
});

app.use(express.static(path.join(__dirname, 'public')));
app.get('/{*splat}', (req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError'].includes(err.name);
  res.status(bad ? 400 : 500).json({ error: bad ? err.message : 'Server error' });
});

module.exports = app;