import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const port = Number(process.env.PORT || 5000);
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Set MONGODB_URI in server/.env before starting.');
  process.exit(1);
}
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  const server = createApp({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }).listen(port, () => console.log('TaskFlow API listening on port ' + port));
  server.on('error', async error => { console.error(error.message); await mongoose.disconnect(); process.exit(1); });
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  });
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}
