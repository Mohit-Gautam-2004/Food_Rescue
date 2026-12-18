require('dotenv').config({ path: __dirname + '/.env' });
const mongoose = require('mongoose');
const app = require('./app');
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(5000, () => console.log('Running on 5000')));