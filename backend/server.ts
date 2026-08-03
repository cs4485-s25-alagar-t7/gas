import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import session from 'express-session';
import mongoose from 'mongoose';
import adminRouter from './controllers/admin.controller.js';
import assignmentsRouter from './controllers/assignments.controller.js';
import candidatesRouter from './controllers/candidates.controller.js';
import professorsRouter from './controllers/professors.controller.js';
import sectionsRouter from './controllers/sections.controller.js';
import authRoutes from './routes/authRoutes.js';

export const app = express();

const admin = process.env.MONGO_INITDB_ROOT_USERNAME || '';
const pw = process.env.MONGO_INITDB_ROOT_PASSWORD || '';
const authSource = process.env.MONGO_DB_AUTH_SOURCE || 'admin';

if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(`mongodb://${admin}:${pw}@mongo:27017/gas?authSource=${authSource}`)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch((err: unknown) => {
      console.error('❌ MongoDB connection error:', err);
      process.exit(1);
    });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Content-Length'],
  exposedHeaders: ['Content-Length']
}));

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With, Accept');
  next();
});

app.use(session({
  name: 'sessionId',
  secret: 'your-secret-key',
  resave: true,
  saveUninitialized: true,
  cookie: {
    secure: false,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  }
}));

app.use('/api/admin', adminRouter);
app.use('/api/auth', authRoutes);
app.use('/api/assignments', assignmentsRouter);
app.use('/api/candidates', candidatesRouter);
app.use('/api/professors', professorsRouter);
app.use('/api/sections', sectionsRouter);

app.get('/', (_req: Request, res: Response) => {
  res.json({ status: 'Backend running', timestamp: new Date() });
});

if (process.env.NODE_ENV !== 'test') {
  const PORT = 5000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}
