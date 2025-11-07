import type { UserProfile } from './types';

export function isAdmin(user: UserProfile | null | undefined): boolean {
  if (!user) {
    return false;
  }
  return user.role === 'admin';
}
