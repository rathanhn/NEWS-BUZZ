import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function AdminPostsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Community Post Management</CardTitle>
        <CardDescription>
          Review, edit, or delete posts submitted by users.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p>Community post management interface coming soon...</p>
        <p>This section will feature a list of all user-submitted posts, with tools for moderation and editing.</p>
      </CardContent>
    </Card>
  );
}
