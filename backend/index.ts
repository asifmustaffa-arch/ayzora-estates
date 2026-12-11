import { Hono } from 'hono';
import auth, { type Bindings } from './auth';
import properties from './properties';
import enquiries from './enquiries';
import settings from './settings';

const app = new Hono<{ Bindings: Bindings }>();

// Backend homepage
app.get('/', (c) => {
  return c.json({
    name: 'AYZORA Real Estate API',
    version: '1.0.0',
    status: 'running',
  });
});

// Database health check
app.get('/api/health', async (c) => {
  try {
    await c.env.DB.prepare('SELECT 1').first();

    return c.json({
      status: 'healthy',
      backend: 'Hono',
      database: 'connected',
    });
  } catch {
    return c.json(
      {
        status: 'unhealthy',
        database: 'disconnected',
      },
      503
    );
  }
});

// Administrator authentication
app.route('/api/admin/auth', auth);

// Property management
app.route('/api', properties);
app.route('/api', enquiries);
app.route('/api', settings);

// Invalid endpoints
app.notFound((c) => {
  return c.json(
    { error: 'Endpoint not found' },
    404
  );
});

// Global error handling
app.onError((err, c) => {
  console.error(err);

  return c.json(
    { error: 'Internal server error' },
    500
  );
});

export default app;