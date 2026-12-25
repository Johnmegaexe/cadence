import { describe, expect, it } from 'vitest';
import {
  getPasswordStrength,
  normalizeAuthError,
  validateEmail,
  validatePassword,
} from '../lib/authErrors';

describe('authErrors', () => {
  it('validates empty and malformed emails', () => {
    expect(validateEmail('')).toMatch(/enter your email/i);
    expect(validateEmail('not-an-email')).toMatch(/valid email/i);
    expect(validateEmail('judge@cadence.app')).toBeNull();
  });

  it('validates passwords for login and signup', () => {
    expect(validatePassword('')).toMatch(/enter your password/i);
    expect(validatePassword('12345', { isSignup: true })).toMatch(/at least 6/i);
    expect(validatePassword('123456', { isSignup: true })).toBeNull();
  });

  it('normalizes Supabase wrong credentials and duplicate account errors', () => {
    expect(normalizeAuthError('Invalid login credentials', 'login')).toMatch(
      /invalid email or password/i,
    );
    expect(normalizeAuthError('User already registered', 'signup')).toMatch(
      /already exists/i,
    );
  });

  it('computes password strength scores', () => {
    expect(getPasswordStrength('abc').label).toBe('Weak');
    expect(getPasswordStrength('CadenceJudge2026!').score).toBe(4);
  });
});
