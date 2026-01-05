const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB local connected'))
    .catch(err => console.log(err));

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/groups', require('./routes/groupRoutes'));
app.use('/chores', require('./routes/choreRoutes'));
app.use('/expenses', require('./routes/expenseRoutes'));

app.get('/', (req, res) => {
    res.send('RoomMate API is running');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
