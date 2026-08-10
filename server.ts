import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfigData from './firebase-applet-config.json';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Firebase Admin SDK
try {
  if (!getApps().length) {
    initializeApp({
      projectId: firebaseConfigData.projectId
    });
  }
} catch (err) {
  console.warn('Firebase Admin init warning:', err);
}

const REQUIRED_PASSCODE = process.env.ADMIN_PASSCODE || '292009';

// API: Admin Authentication Endpoint
app.post('/api/admin/login', async (req, res) => {
  try {
    const { passcode } = req.body;

    if (!passcode || typeof passcode !== 'string') {
      return res.status(400).json({ success: false, error: 'Passcode is required.' });
    }

    const cleanInput = passcode.trim().replace(/[^a-zA-Z0-9]/g, '');
    const cleanRequired = REQUIRED_PASSCODE.trim().replace(/[^a-zA-Z0-9]/g, '');

    if (passcode.trim() !== REQUIRED_PASSCODE && cleanInput !== cleanRequired) {
      return res.status(401).json({ success: false, error: 'Invalid administrator access credential.' });
    }

    // Passcode is valid! Try creating custom token via Firebase Admin SDK
    let customToken: string | null = null;
    try {
      if (getApps().length) {
        customToken = await getAuth().createCustomToken('admin_user_292009', {
          admin: true,
          role: 'administrator'
        });
      }
    } catch (tokenError) {
      console.warn('Could not generate custom token via Admin SDK (missing service account credentials):', tokenError);
      // Fallback: server confirmed authentication succeeded
    }

    return res.json({
      success: true,
      authenticated: true,
      customToken,
      adminId: 'admin_user_292009',
      message: 'Administrator authentication successful.'
    });
  } catch (error: any) {
    console.error('Error during admin authentication:', error);
    return res.status(500).json({ success: false, error: error.message || 'Server authentication error.' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);

    // SPA fallback in development mode
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      try {
        const url = req.originalUrl;
        const fs = await import('fs');
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use('*', (req, res) => {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
