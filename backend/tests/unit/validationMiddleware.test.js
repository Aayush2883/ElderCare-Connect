import { describe, it, expect } from '../helpers/testFramework.js';
import { validateRegisterInput, validateResendInput } from '../../middleware/validationMiddleware.js';

describe('Validation Middleware Unit Tests', () => {
  describe('validateRegisterInput', () => {
    it('passes for valid registration input', () => {
      const req = {
        body: {
          name: 'Sunita Verma',
          email: 'sunita@example.com',
          phone: '9876543210',
          password: 'securePassword123',
        },
      };
      let nextCalled = false;
      let nextError = null;

      const next = (err) => {
        nextCalled = true;
        nextError = err;
      };

      validateRegisterInput(req, {}, next);
      expect(nextCalled).toBe(true);
      expect(nextError).toBeUndefined();
    });

    it('fails when name is missing or whitespace', () => {
      const req = {
        body: {
          name: '   ',
          email: 'test@example.com',
          phone: '9876543210',
          password: 'password123',
        },
      };
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
      };
      let caughtError = null;
      const next = (err) => {
        caughtError = err;
      };

      validateRegisterInput(req, res, next);
      expect(res.statusCode).toBe(400);
      expect(caughtError).toBeDefined();
      expect(caughtError.message).toContain('Name is required');
    });

    it('fails for invalid email format', () => {
      const req = {
        body: {
          name: 'Valid Name',
          email: 'invalid-email-format',
          phone: '9876543210',
          password: 'password123',
        },
      };
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
      };
      let caughtError = null;
      const next = (err) => {
        caughtError = err;
      };

      validateRegisterInput(req, res, next);
      expect(res.statusCode).toBe(400);
      expect(caughtError).toBeDefined();
      expect(caughtError.message).toContain('Invalid email format');
    });

    it('fails for non-Indian or malformed phone number', () => {
      const req = {
        body: {
          name: 'Valid Name',
          email: 'test@example.com',
          phone: '1234567890', // Does not start with 6-9
          password: 'password123',
        },
      };
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
      };
      let caughtError = null;
      const next = (err) => {
        caughtError = err;
      };

      validateRegisterInput(req, res, next);
      expect(res.statusCode).toBe(400);
      expect(caughtError).toBeDefined();
      expect(caughtError.message).toContain('Must be a valid Indian phone number starting with 6-9');
    });

    it('fails when password is too short (< 6 chars)', () => {
      const req = {
        body: {
          name: 'Valid Name',
          email: 'test@example.com',
          phone: '9876543210',
          password: '123',
        },
      };
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
      };
      let caughtError = null;
      const next = (err) => {
        caughtError = err;
      };

      validateRegisterInput(req, res, next);
      expect(res.statusCode).toBe(400);
      expect(caughtError.message).toContain('Password must be at least 6 characters long');
    });

    it('aggregates multiple validation errors', () => {
      const req = {
        body: {
          name: '',
          email: 'bad',
          phone: '',
          password: '',
        },
      };
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
      };
      let caughtError = null;
      const next = (err) => {
        caughtError = err;
      };

      validateRegisterInput(req, res, next);
      expect(res.statusCode).toBe(400);
      expect(caughtError.message).toContain('Name is required');
      expect(caughtError.message).toContain('Invalid email format');
      expect(caughtError.message).toContain('Phone number is required');
      expect(caughtError.message).toContain('Password is required');
    });
  });

  describe('validateResendInput', () => {
    it('passes for valid email', () => {
      const req = { body: { email: 'valid@example.com' } };
      let called = false;
      validateResendInput(req, {}, () => {
        called = true;
      });
      expect(called).toBe(true);
    });

    it('fails when email is missing', () => {
      const req = { body: {} };
      const res = {
        statusCode: 200,
        status(c) {
          this.statusCode = c;
          return this;
        },
      };
      let caught = null;
      validateResendInput(req, res, (err) => {
        caught = err;
      });
      expect(res.statusCode).toBe(400);
      expect(caught.message).toBe('Email is required');
    });

    it('fails for invalid email format', () => {
      const req = { body: { email: 'notanemail' } };
      const res = {
        statusCode: 200,
        status(c) {
          this.statusCode = c;
          return this;
        },
      };
      let caught = null;
      validateResendInput(req, res, (err) => {
        caught = err;
      });
      expect(res.statusCode).toBe(400);
      expect(caught.message).toBe('Invalid email format');
    });
  });
});
