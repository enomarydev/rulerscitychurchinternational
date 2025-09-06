import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../firebase/config"; // Corrected import path
import { useAuth } from "../context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "../components/ui/Chart";

// Mock data - replace with real data from Firestore
const monthlyData = [
  { name: "Jan", users: 40, devotions: 24 },
  { name: "Feb", users: 30, devotions: 13 },
  { name: "Mar", users: 20, devotions: 98 },
  { name: "Apr", users: 27, devotions: 39 },
  { name: "May", users: 18, devotions: 48 },
  { name: "Jun", users: 23, devotions: 38 },
  { name: "Jul", users: 34, devotions: 43 },
];

const pieData = [
  { name: "Mobile", value: 400 },
  { name: "Desktop", value: 300 },
  { name: "Tablet", value: 200 },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const chartConfig = {
  users: {
    label: "Users",
    color: "hsl(221.2 83.2% 53.3%)",
  },
  devotions: {
    label: "Devotions",
    color: "hsl(142.1 76.2% 36.3%)",
  },
};

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDevotions: 0,
    activeUsers: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      if (!currentUser) return;

      try {
        // Get total users
        const usersQuery = query(collection(db, "users"));
        const usersSnapshot = await getDocs(usersQuery);

        // Get total devotions
        const devotionsQuery = query(
          collection(db, "devotions"),
          where("isActive", "==", true)
        );
        const devotionsSnapshot = await getDocs(devotionsQuery);

        // Get active users (users who logged in the last 30 days)
        const thirtyDaysAgo = Timestamp.fromDate(
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        );
        const activeUsersQuery = query(
          collection(db, "users"),
          where("lastLogin", ">=", thirtyDaysAgo)
        );
        const activeUsersSnapshot = await getDocs(activeUsersQuery);

        setStats({
          totalUsers: usersSnapshot.size,
          totalDevotions: devotionsSnapshot.size,
          activeUsers: activeUsersSnapshot.size,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="mb-8 text-3xl font-bold">Admin Dashboard</h1>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Devotions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDevotions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsers}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Monthly Users & Devotions Chart */}
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">Monthly Activity</h2>
          <div className="h-[300px]">
            <ChartContainer config={chartConfig}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<ChartTooltipContent />} />
                  <ChartLegend />
                  <Bar dataKey="users" fill="var(--color-users)" name="Users" />
                  <Bar
                    dataKey="devotions"
                    fill="var(--color-devotions)"
                    name="Devotions"
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </Card>

        {/* Device Distribution Pie Chart */}
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">Device Distribution</h2>
          <div className="h-[300px]">
            <ChartContainer config={{}}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltipContent nameKey="name" />} />
                  <ChartLegend />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
