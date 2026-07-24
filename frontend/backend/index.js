const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// 👇 यह लाइन नई है — auth रूट्स को इम्पोर्ट कर रहे हैं
const authRoutes = require('./routes/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/clients', require('./routes/clients'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/agreements', require('./routes/agreements'));
app.use('/api/cms', require('./routes/cms'));
app.use('/api/client', require('./routes/client'));
app.use('/api/leads', require('./routes/leads'));
app.use('/api/blog', require('./routes/blog'));

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/webclause')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// 👇 यह लाइन नई है — /api/auth से जुड़ने वाली सभी रिक्वेस्ट authRoutes को भेजें
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => res.send('WebClause API running'));

const PORT = process.env.PORT || 5000;
module.exports = app;
// अगर यह फाइल स्टैंडअलोन चलाई जाए, तभी लिसन करें
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}