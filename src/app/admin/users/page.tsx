import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function AdminUsersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
        <CardDescription>
          View and manage user accounts.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p>User management interface coming soon...</p>
        <p>This page will display a table of all registered users with options to view their profiles, edit their roles, or disable their accounts.</p>
      </CardContent>
    </Card>
  );
}
