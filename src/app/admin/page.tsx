'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Activity, Users, Newspaper, BarChart as BarChartIcon } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { collection, getDocs, Timestamp, query, where } from 'firebase/firestore';
import type { UserProfile, Post } from '@/lib/types';
import { subDays, format } from 'date-fns';
import { Spinner } from '@/components/ui/spinner';
import { useFirestore } from '@/firebase';

type ChartData = {
  name: string;
  users: number;
  posts: number;
};

export default function AdminDashboard() {
  const firestore = useFirestore();
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPosts, setTotalPosts] = useState(0);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firestore) return;

    async function fetchData() {
      console.log('[Dashboard] Fetching data...');
      try {
        const sevenDaysAgo = subDays(new Date(), 7);
        console.log(`[Dashboard] Date range starts from: ${sevenDaysAgo.toISOString()}`);

        // Fetch users
        const usersCollection = collection(firestore, 'users');
        const usersSnapshot = await getDocs(usersCollection);
        setTotalUsers(usersSnapshot.size);
        console.log(`[Dashboard] Fetched total users: ${usersSnapshot.size}`);

        const recentUsersQuery = query(usersCollection, where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo)));
        const recentUsersSnapshot = await getDocs(recentUsersQuery);
        const recentUsers = recentUsersSnapshot.docs.map(doc => doc.data() as UserProfile);
        console.log(`[Dashboard] Fetched recent users (last 7 days): ${recentUsers.length}`);

        // Fetch posts
        const postsCollection = collection(firestore, 'posts');
        const postsSnapshot = await getDocs(postsCollection);
        setTotalPosts(postsSnapshot.size);
        console.log(`[Dashboard] Fetched total posts: ${postsSnapshot.size}`);
        
        const recentPostsQuery = query(postsCollection, where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo)));
        const recentPostsSnapshot = await getDocs(recentPostsQuery);
        const recentPosts = recentPostsSnapshot.docs.map(doc => ({...doc.data(), createdAt: doc.data().createdAt.toDate()}) as Post);
        console.log(`[Dashboard] Fetched recent posts (last 7 days): ${recentPosts.length}`);

        // Process data for chart
        console.log('[Dashboard] Processing data for activity chart...');
        const dailyData: { [key: string]: { users: number; posts: number } } = {};
        for (let i = 6; i >= 0; i--) {
          const date = subDays(new Date(), i);
          const formattedDate = format(date, 'MMM d');
          dailyData[formattedDate] = { users: 0, posts: 0 };
        }

        recentUsers.forEach(user => {
            if (user.createdAt) {
                const date = format((user.createdAt as Timestamp).toDate(), 'MMM d');
                if (dailyData[date]) {
                    dailyData[date].users += 1;
                }
            }
        });

        recentPosts.forEach(post => {
            const date = format(post.createdAt, 'MMM d');
            if (dailyData[date]) {
                dailyData[date].posts += 1;
            }
        });

        const finalChartData = Object.keys(dailyData).map(date => ({
          name: date,
          users: dailyData[date].users,
          posts: dailyData[date].posts,
        }));

        setChartData(finalChartData);
        console.log('[Dashboard] Chart data processed:', finalChartData);

      } catch (error) {
        console.error("[Dashboard] Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
        console.log('[Dashboard] Fetching complete.');
      }
    }

    fetchData();
  }, [firestore]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Spinner className="h-6 w-6"/> : <div className="text-2xl font-bold">{totalUsers}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Community Posts</CardTitle>
            <Newspaper className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Spinner className="h-6 w-6"/> : <div className="text-2xl font-bold">{totalPosts}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Site Visits</CardTitle>
            <BarChartIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12,408</div>
            <p className="text-xs text-muted-foreground">Analytics coming soon</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Now</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+573</div>
            <p className="text-xs text-muted-foreground">Analytics coming soon</p>
          </CardContent>
        </Card>
      </div>

       <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              User signups and community posts from the last 7 days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex h-[350px] w-full items-center justify-center">
                <Spinner className="h-12 w-12" />
              </div>
            ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))' }} />
                    <Legend />
                    <Bar dataKey="users" fill="hsl(var(--primary))" name="New Users" />
                    <Bar dataKey="posts" fill="hsl(var(--secondary-foreground))" name="New Posts" />
                  </BarChart>
                </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
    </div>
  );
}
