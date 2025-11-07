import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function AdminCategoriesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Category Management</CardTitle>
        <CardDescription>
          Add, edit, or delete news and post categories.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p>Category management interface coming soon...</p>
        <p>This page will allow admins to control the list of categories available for articles and community posts.</p>
      </CardContent>
    </Card>
  );
}
