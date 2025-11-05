import { describe, it, expect } from 'vitest';
import { loginSchema } from './schema';
describe('loginSchema', () => {
  it('requires login and password', async () => {
    await expect(loginSchema.validate({ login: '', password: '' }, { abortEarly: false })).rejects.toThrow();
  });
  it('passes with correct data', async () => {
    const data = await loginSchema.validate({ login: 'user@example.com', password: 'secret' }, { abortEarly: false });
    expect(data.login).toBe('user@example.com'); expect(data.password).toBe('secret');
  });
});
