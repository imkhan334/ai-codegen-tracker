import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import tasksRouter from './routes/tasks';
import snapshotsRouter from './routes/snapshots';
import dashboardRouter from './routes/dashboard';
import exportRouter from './routes/export';

const app = express();
const PORT = process.env.PORT ?? '3001';

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/tasks', tasksRouter);
app.use('/api/snapshots', snapshotsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/export', exportRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(parseInt(PORT, 10), () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
