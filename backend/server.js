import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

// Load models to verify importability and schema validity
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';

import mongoose from 'mongoose';

// Load env variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// DB Availability Interceptor Middleware
app.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1 && req.path.startsWith('/api') && req.path !== '/api/health') {
    return res.status(503).json({
      message: 'Database connection is not established. If you are using MongoDB Atlas, make sure your IP is whitelisted (0.0.0.0/0) in your Atlas Network Access settings.',
    });
  }
  next();
});

// Routes
import authRoutes from './routes/authRoutes.js';
app.use('/api/auth', authRoutes);
import eventRoutes from './routes/eventRoutes.js';
app.use('/api/events', eventRoutes);
import registrationRoutes from './routes/registrationRoutes.js';
app.use('/api/registrations', registrationRoutes);
import dashboardRoutes from './routes/dashboardRoutes.js';
app.use('/api/dashboard', dashboardRoutes);
import attendanceRoutes from './routes/attendanceRoutes.js';
app.use('/api/attendance', attendanceRoutes);

// Verification Health Check Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    message: 'Backend foundation is ready',
    database: {
      connected: mongoose.connection.readyState === 1 ? 'yes' : 'no',
      readyState: mongoose.connection.readyState,
    },
    modelsLoaded: {
      User: !!User,
      Event: !!Event,
      Registration: !!Registration,
    },
  });
});

// Trigger nodemon reload for database restoration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Model Verification:');
  console.log(`- User Model: ${User ? 'LOADED' : 'FAILED'}`);
  console.log(`- Event Model: ${Event ? 'LOADED' : 'FAILED'}`);
  console.log(`- Registration Model: ${Registration ? 'LOADED' : 'FAILED'}`);
});
