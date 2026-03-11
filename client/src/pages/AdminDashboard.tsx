import { useComplaints } from "@/hooks/use-complaints";
import { useAnalytics } from "@/hooks/use-interactions";
import { StatusBadge } from "@/components/StatusBadge";
import { format } from "date-fns";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert, Users, CheckCircle, Clock } from "lucide-react";

export function AdminDashboard() {
  const { data: complaints, isLoading: loadingComplaints } = useComplaints();
  // Analytics hook might fail if not implemented on backend, we'll gracefully handle it by deriving basic stats locally if needed
  const { data: analytics, isLoading: loadingStats } = useAnalytics();

  const total = complaints?.length || 0;
  const resolved = complaints?.filter(c => c.status === "Resolved").length || 0;
  const pending = complaints?.filter(c => c.status === "Pending" || c.status === "In Review").length || 0;

  // Fallback chart data if analytics API is missing
  const chartData = complaints?.reduce((acc: any[], curr) => {
    const existing = acc.find(item => item.name === curr.department);
    if (existing) existing.count += 1;
    else acc.push({ name: curr.department, count: 1 });
    return acc;
  }, []) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">System Overview</h1>
        <p className="text-muted-foreground mt-1">Monitor campus-wide grievance metrics.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border/50 shadow-sm glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Grievances</CardTitle>
            <ShieldAlert className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active/Pending</CardTitle>
            <Clock className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pending}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50 shadow-sm glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{resolved}</div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle>Complaints by Department</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} />
              <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent List */}
      <div>
        <h2 className="text-xl font-bold mb-4">Recent Grievances</h2>
        <div className="bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm">
          <div className="divide-y divide-border/50">
            {complaints?.slice(0, 10).map((complaint) => (
              <Link key={complaint.id} href={`/complaints/${complaint.id}`}>
                <div className="p-4 hover:bg-muted/50 transition-colors flex items-center justify-between cursor-pointer">
                  <div>
                    <h4 className="font-semibold">{complaint.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {complaint.department} • {complaint.user?.name}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={complaint.status} />
                    <span className="text-xs text-muted-foreground">
                      {complaint.createdAt ? format(new Date(complaint.createdAt), 'MMM d') : ''}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
