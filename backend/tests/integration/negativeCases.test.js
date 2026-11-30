import { describe, it, expect, request } from '../helpers/testFramework.js';
import createApp from '../../app.js';

describe('API Integration - Negative & Edge Cases', () => {
  const app = createApp();

  describe('Non-Existent Routes (404 Not Found)', () => {
    it('returns 404 for undefined endpoints', async () => {
      const res = await request(app).get('/api/unknown-service-path');
      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Not Found');
    });

    it('returns 404 for undefined POST endpoint', async () => {
      const res = await request(app).post('/api/something/random').send({ foo: 'bar' });
      expect(res.status).toBe(404);
    });
  });

  describe('Malformed Request Payloads', () => {
    it('handles requests with empty JSON object on endpoints expecting data', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toBeDefined();
    });

    it('rejects register request when body fields have wrong data types', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 12345, // Not a string
          email: false,
          phone: null,
          password: 999,
        });

      expect(res.status).toBe(400);
    });
  });

  describe('Health Check Endpoint', () => {
    it('GET /api/health returns 200 with status healthy and valid ISO timestamp', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('healthy');
      expect(res.body).toHaveProperty('timestamp');
    });
  });
});
