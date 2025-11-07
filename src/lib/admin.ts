// For now, we'll use a simple array of emails to identify admins.
// In a real-world application, this would likely be managed via custom claims in Firebase Auth.
const ADMIN_EMAILS = [
  'admin@example.com', // Replace with your actual admin email(s)
];

export function isAdmin(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }
  return ADMIN_EMAILS.includes(email);
}
