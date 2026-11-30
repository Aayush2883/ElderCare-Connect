import { describe, it, expect } from '../helpers/testFramework.js';
import { isEmailServiceConfigured, sendVerificationEmail, sendWelcomeEmail } from '../../services/emailService.js';

describe('Email Service Unit Tests', () => {
  const originalEnv = { ...process.env };

  it('correctly detects when email service is unconfigured', () => {
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;

    expect(isEmailServiceConfigured()).toBe(false);
  });

  it('correctly detects when email service is configured', () => {
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'test@example.com';
    process.env.SMTP_PASS = 'testpassword';

    expect(isEmailServiceConfigured()).toBe(true);

    // Restore
    Object.assign(process.env, originalEnv);
  });

  it('gracefully handles sendVerificationEmail in development without crashing', async () => {
    // Delete SMTP to trigger console fallback path
    delete process.env.SMTP_HOST;
    const user = { name: 'Test User', email: 'test@example.com' };

    let threw = false;
    try {
      await sendVerificationEmail(user, 'dummy-verification-token-12345');
    } catch {
      threw = true;
    }
    expect(threw).toBe(false);
  });

  it('gracefully handles sendWelcomeEmail without crashing', async () => {
    delete process.env.SMTP_HOST;
    const user = { name: 'Welcome User', email: 'welcome@example.com' };

    let threw = false;
    try {
      await sendWelcomeEmail(user);
    } catch {
      threw = true;
    }
    expect(threw).toBe(false);
  });
});
