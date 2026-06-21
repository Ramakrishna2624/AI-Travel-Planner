require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = async () => {
  try {
    const mongoose = require('mongoose');
    let uri = process.env.MONGO_URI;

    if (!uri || uri === 'mongodb://localhost:27017/travel-planner') {
      console.log('No custom MONGO_URI specified. Initializing in-memory MongoDB server...');
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create({
          binary: {
            version: '5.0.19'
          }
        });
        uri = mongoServer.getUri();
        console.log(`In-memory MongoDB Server started at: ${uri}`);

        process.on('SIGINT', async () => {
          await mongoose.disconnect();
          await mongoServer.stop();
          process.exit(0);
        });
      } catch (err) {
        console.warn('Failed to start in-memory MongoDB server. Falling back to default URI:', err.message);
        uri = 'mongodb://localhost:27017/travel-planner';
      }
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};
const authRoutes = require('./routes/authRoutes');
const tripRoutes = require('./routes/tripRoutes');

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Travel Planner API is running' });
});

// Serve static assets in production if needed, or simple landing
app.get('/', (req, res) => {
  res.send('AI Travel Planner API is up and running.');
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
