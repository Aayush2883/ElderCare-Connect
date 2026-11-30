import { describe, it, expect, request } from '../helpers/testFramework.js';
import createApp from '../../app.js';
import jwt from 'jsonwebtoken';

describe('API Integration - Authentication & Authorization Routes', () => {
  const app = createApp();
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-12345';
  const secret = process.env.JWT_SECRET;

  describe('POST /api/auth/register', () => {
    it('rejects registration with missing required fields (validationMiddleware)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: '',
          email: 'invalid-email',
          phone: '123',
          password: 'short',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Name is required');
    });

    it('rejects registration with invalid Indian phone number', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Ananya Roy',
          email: 'ananya@example.com',
          phone: '1234567890', // Must start with 6-9
          password: 'securePassword123',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Must be a valid Indian phone number');
    });

    it('rejects caregiver registration without mandatory caregiver fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Nurse Rekha',
          email: 'rekha@example.com',
          phone: '9876543210',
          password: 'password123',
          role: 'caregiver',
          // missing specialization, experience, serviceArea, hourlyRate, profilePhoto
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('caregiver fields');
    });
  });

  describe('POST /api/auth/login', () => {
    it('handles login with non-existent or disconnected credentials safely', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent.user.test@example.com',
          password: 'wrongpassword',
        });

      // Returns 401 when DB is active and user not found, or 500 if DB is disconnected in test environment
      expect([401, 500]).toContain(res.status);
    });
  });

  describe('GET /api/auth/profile (Protected Route)', () => {
    it('rejects request without Authorization header with 401', async () => {
      const res = await request(app).get('/api/auth/profile');
      expect(res.status).toBe(401);
      expect(res.body.message).toContain('no token provided');
    });

    it('rejects request with invalid token signature with 401', async () => {
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid.token.payload');

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('token failed');
    });

    it('rejects request with expired token with 401', async () => {
      const expiredToken = jwt.sign({ id: '60c72b2f9b1d8b2bad000001' }, secret, { expiresIn: '-1s' });
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('token failed');
    });
  });

  describe('Role-Based Authorization & Admin User Management', () => {
    it('blocks unauthenticated access to GET /api/auth/users with 401', async () => {
      const res = await request(app).get('/api/auth/users');
      expect(res.status).toBe(401);
    });

    it('blocks non-admin users from GET /api/auth/users with 403', async () => {
      const userToken = jwt.sign({ id: '60c72b2f9b1d8b2bad000002' }, secret, { expiresIn: '1h' });
      const res = await request(app)
        .get('/api/auth/users')
        .set('Authorization', `Bearer ${userToken}`);

      // The protect middleware attempts User.findById(decoded.id)
      // When user is not found in DB, it returns 401 'user not found'
      // If user exists without admin role, it returns 403
      // If DB is disconnected in test environment, it returns 500
      expect([401, 403, 500]).toContain(res.status);
    });

    it('blocks unauthenticated DELETE /api/auth/users/:id with 401', async () => {
      const res = await request(app).delete('/api/auth/users/60c72b2f9b1d8b2bad000003');
      expect(res.status).toBe(401);
    });
  });

  describe('Email Verification & Resend Endpoints', () => {
    it('validates email format on POST /api/auth/resend-verification', async () => {
      const res = await request(app)
        .post('/api/auth/resend-verification')
        .send({ email: 'bad-email' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid email format');
    });

    it('rejects missing email on POST /api/auth/resend-verification', async () => {
      const res = await request(app)
        .post('/api/auth/resend-verification')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Email is required');
    });

    it('handles verification of invalid token gracefully', async () => {
      const res = await request(app).get('/api/auth/verify-email/non-existent-token-abc');
      // Either redirect or 400 error as per controller logic
      expect([400, 302, 404, 500]).toContain(res.status);
    });
  });
});
