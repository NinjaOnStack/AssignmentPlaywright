import { test, expect } from '@playwright/test';
import {
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  closeDbPool,
} from '../utils/dbUtils';

test.describe('DB CRUD utils: users table', () => {
  test.skip(!process.env.PG_CONNECTION_STRING, 'Set PG_CONNECTION_STRING to run DB tests');
  test.afterAll(async () => {
    await closeDbPool();
  });

  test('create, read, update, delete user', async () => {
    const created = await createUser({
      name: 'Playwright Test User',
      email: `pw.user+${Date.now()}@example.com`,
      age: 30,
    });

    expect(created.id).toBeTruthy();
    expect(created.name).toBe('Playwright Test User');

    const readBack = await getUserById(created.id);
    expect(readBack).not.toBeNull();
    expect(readBack!.email).toBe(created.email);

    const updated = await updateUser(created.id, { age: 31, name: 'PW User Updated' });
    expect(updated).not.toBeNull();
    expect(updated!.age).toBe(31);
    expect(updated!.name).toBe('PW User Updated');

    const deleted = await deleteUser(created.id);
    expect(deleted).toBe(true);

    const afterDelete = await getUserById(created.id);
    expect(afterDelete).toBeNull();
  });
});


