import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import { notFound, errorHandler } from './src/middleware/errorHandler.js';
import authRoutes from './src/routes/authRoutes.js';
import resumeRoutes from './src/routes/resumeRoutes.js';
import jobRoutes from './src/routes/jobRoutes.js';
import aiRoutes from './src/routes/aiRoutes.js';
import sessionRoutes from './src/routes/sessionRoutes.js';
import mongoose from "mongoose";



dotenv.config();
connectDB();

const app = express();


app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/db-check", (req, res) => {
  res.json({
    connected: mongoose.connection.readyState
  });
});

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api', limiter);

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'AI rate limit exceeded. Please wait a minute.' },
});
app.use('/api/ai', aiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'SmartPrep AI API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/sessions', sessionRoutes);

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'SmartPrep AI Backend Running'
  });
});

app.use(notFound);
app.use(errorHandler );

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`SmartPrep AI server running on port ${PORT}`));
