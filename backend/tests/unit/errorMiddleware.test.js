import { describe, it, expect } from '../helpers/testFramework.js';
import { notFound, errorHandler } from '../../middleware/errorMiddleware.js';

describe('Error Middleware Unit Tests', () => {
  describe('notFound middleware', () => {
    it('sets status 404 and forwards error with originalUrl', () => {
      const req = { originalUrl: '/api/non-existent-route' };
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
      };
      let passedError = null;
      const next = (err) => {
        passedError = err;
      };

      notFound(req, res, next);
      expect(res.statusCode).toBe(404);
      expect(passedError).toBeDefined();
      expect(passedError.message).toBe('Not Found - /api/non-existent-route');
    });
  });

  describe('errorHandler middleware', () => {
    it('formats error JSON and preserves existing status code', () => {
      const err = new Error('Database timeout');
      const req = {};
      const res = {
        statusCode: 400,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(payload) {
          this.payload = payload;
          return this;
        },
      };

      errorHandler(err, req, res, () => {});
      expect(res.statusCode).toBe(400);
      expect(res.payload.message).toBe('Database timeout');
    });

    it('defaults 200 status code to 500 on unexpected errors', () => {
      const err = new Error('Unexpected crash');
      const req = {};
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(payload) {
          this.payload = payload;
          return this;
        },
      };

      errorHandler(err, req, res, () => {});
      expect(res.statusCode).toBe(500);
      expect(res.payload.message).toBe('Unexpected crash');
    });

    it('hides error stack in production mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const err = new Error('Secret details');
      const req = {};
      const res = {
        statusCode: 500,
        status(c) { this.statusCode = c; return this; },
        json(p) { this.payload = p; return this; },
      };

      errorHandler(err, req, res, () => {});
      expect(res.payload.stack).toBeNull();

      process.env.NODE_ENV = originalEnv;
    });
  });
});
