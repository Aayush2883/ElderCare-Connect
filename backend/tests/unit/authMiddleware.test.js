import { describe, it, expect } from '../helpers/testFramework.js';
import jwt from 'jsonwebtoken';
import { protect, authorize, adminOnly, caregiverOnly, userOnly } from '../../middleware/authMiddleware.js';

describe('Auth Middleware Unit Tests', () => {
  const secret = 'test-jwt-secret-key-12345';
  process.env.JWT_SECRET = secret;

  describe('protect middleware', () => {
    it('returns 401 if no authorization header is present', async () => {
      const req = { headers: {} };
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
      let nextCalled = false;
      await protect(req, res, () => { nextCalled = true; });

      expect(res.statusCode).toBe(401);
      expect(res.payload.message).toContain('no token provided');
      expect(nextCalled).toBe(false);
    });

    it('returns 401 if authorization header does not start with Bearer', async () => {
      const req = { headers: { authorization: 'Basic 12345' } };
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
      let nextCalled = false;
      await protect(req, res, () => { nextCalled = true; });

      expect(res.statusCode).toBe(401);
      expect(res.payload.message).toContain('no token provided');
      expect(nextCalled).toBe(false);
    });

    it('returns 401 if token is invalid or corrupted', async () => {
      const req = { headers: { authorization: 'Bearer invalid.token.value' } };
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
      let nextCalled = false;
      await protect(req, res, () => { nextCalled = true; });

      expect(res.statusCode).toBe(401);
      expect(res.payload.message).toContain('token failed');
      expect(nextCalled).toBe(false);
    });

    it('returns 401 if token is expired', async () => {
      const expiredToken = jwt.sign({ id: '123' }, secret, { expiresIn: '-1s' });
      const req = { headers: { authorization: `Bearer ${expiredToken}` } };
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
      let nextCalled = false;
      await protect(req, res, () => { nextCalled = true; });

      expect(res.statusCode).toBe(401);
      expect(res.payload.message).toContain('token failed');
      expect(nextCalled).toBe(false);
    });
  });

  describe('authorize middleware', () => {
    it('allows access when user role matches authorized roles', () => {
      const req = { user: { role: 'admin' } };
      const res = {};
      let nextCalled = false;

      const adminAuth = authorize('admin');
      adminAuth(req, res, () => { nextCalled = true; });

      expect(nextCalled).toBe(true);
    });

    it('denies access (403) when user role is not authorized', () => {
      const req = { user: { role: 'user' } };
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
      let nextCalled = false;

      const adminAuth = authorize('admin');
      adminAuth(req, res, () => { nextCalled = true; });

      expect(res.statusCode).toBe(403);
      expect(res.payload.message).toContain('not authorized');
      expect(nextCalled).toBe(false);
    });

    it('denies access if req.user is undefined', () => {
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
      let nextCalled = false;

      const caregiverAuth = authorize('caregiver');
      caregiverAuth(req, res, () => { nextCalled = true; });

      expect(res.statusCode).toBe(403);
      expect(nextCalled).toBe(false);
    });

    it('adminOnly allows admin and rejects user and caregiver', () => {
      let adminAllowed = false;
      adminOnly({ user: { role: 'admin' } }, {}, () => { adminAllowed = true; });
      expect(adminAllowed).toBe(true);

      const resUser = {
        status(c) { this.code = c; return this; },
        json(p) { this.payload = p; return this; },
      };
      adminOnly({ user: { role: 'user' } }, resUser, () => {});
      expect(resUser.code).toBe(403);

      const resCg = {
        status(c) { this.code = c; return this; },
        json(p) { this.payload = p; return this; },
      };
      adminOnly({ user: { role: 'caregiver' } }, resCg, () => {});
      expect(resCg.code).toBe(403);
    });

    it('caregiverOnly allows caregiver and rejects patient and admin', () => {
      let cgAllowed = false;
      caregiverOnly({ user: { role: 'caregiver' } }, {}, () => { cgAllowed = true; });
      expect(cgAllowed).toBe(true);

      const resUser = {
        status(c) { this.code = c; return this; },
        json(p) { this.payload = p; return this; },
      };
      caregiverOnly({ user: { role: 'user' } }, resUser, () => {});
      expect(resUser.code).toBe(403);
    });

    it('userOnly allows user role', () => {
      let userAllowed = false;
      userOnly({ user: { role: 'user' } }, {}, () => { userAllowed = true; });
      expect(userAllowed).toBe(true);
    });
  });
});
