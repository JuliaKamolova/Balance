import { describe, it, expect } from 'vitest';
import { makeTopUpSchema } from './schema';

describe('makeTopUpSchema', () => {
  const MIN = 100; const MAXC = 200; const schema = makeTopUpSchema(MIN, MAXC);

  it('passes valid amount and comment', async () => {
    const data = await schema.validate({ amount: 150, comment: 'ok' }, { abortEarly: false });
    expect(data.amount).toBe(150); expect(data.comment).toBe('ok');
  });
  it('fails when amount is below minimum', async () => {
    await expect(schema.validate({ amount: 50 }, { abortEarly: false })).rejects.toThrow(/Минимальная сумма/i);
  });
  it('fails when comment is too long', async () => {
    const long = 'x'.repeat(MAXC + 1);
    await expect(schema.validate({ amount: 150, comment: long }, { abortEarly: false })).rejects.toThrow(new RegExp(`Комментарий не должен превышать ${MAXC} символов`));
  });
  it('parses string amount with comma', async () => {
    const data = await schema.validate({ amount: '123,45' as unknown as number, comment: '' }, { abortEarly: false });
    expect(data.amount).toBeCloseTo(123.45, 2);
  });
});
