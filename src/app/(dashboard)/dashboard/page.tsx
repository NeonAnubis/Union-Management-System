'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatsCard } from '@/components/shared/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Building2,
  FileText,
  DollarSign,
  Calendar,
  CreditCard,
  Shield,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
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
} from 'recharts';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const tCommon = useTranslations('common');
  const { dashboardStats, activities, contributions, schedules } = useAppStore();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Data for charts
  const contributionStatusData = [
    { name: t('paidContributions'), value: contributions.filter(c => c.status === 'paid').length },
    { name: t('pendingContributions'), value: contributions.filter(c => c.status === 'pending').length },
    { name: t('overdueContributions'), value: contributions.filter(c => c.status === 'overdue').length },
  ];

  const monthlyData = [
    { month: 'Jan', value: 45000 },
    { month: 'Feb', value: 52000 },
    { month: 'Mar', value: 48000 },
    { month: 'Apr', value: 61000 },
    { month: 'May', value: 55000 },
    { month: 'Jun', value: 67000 },
    { month: 'Jul', value: 72000 },
    { month: 'Aug', value: 65000 },
    { month: 'Sep', value: 78000 },
    { month: 'Oct', value: 82000 },
    { month: 'Nov', value: 91000 },
    { month: 'Dec', value: 98000 },
  ];

  const upcomingSchedules = schedules
    .filter(s => s.status === 'scheduled' || s.status === 'confirmed')
    .slice(0, 5);

  return (
    <div className="page-bg page-bg-dashboard space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=400&fit=crop"
        heroAlt="Business analytics dashboard"
      />

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title={t('totalCompanies')}
          value={dashboardStats.totalCompanies}
          description={`${dashboardStats.activeCompanies} ${tCommon('active').toLowerCase()}`}
          icon={Building2}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title={t('activeAgreements')}
          value={dashboardStats.activeAgreements}
          description={`${dashboardStats.expiringAgreements} expiring soon`}
          icon={FileText}
        />
        <StatsCard
          title={t('pendingPayments')}
          value={dashboardStats.pendingPayments}
          description={`${dashboardStats.overduePayments} overdue`}
          icon={DollarSign}
          className={dashboardStats.overduePayments > 0 ? 'border-destructive/50' : ''}
        />
        <StatsCard
          title={t('scheduledServices')}
          value={dashboardStats.scheduledServices}
          icon={Calendar}
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('quickActions')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/companies">
              <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                <Building2 className="h-5 w-5 text-primary" />
                <span>{t('registerCompany')}</span>
              </Button>
            </Link>
            <Link href="/payments">
              <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                <CreditCard className="h-5 w-5 text-primary" />
                <span>{t('generateSlip')}</span>
              </Button>
            </Link>
            <Link href="/scheduling">
              <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                <Calendar className="h-5 w-5 text-primary" />
                <span>{t('scheduleService')}</span>
              </Button>
            </Link>
            <Link href="/authorizations">
              <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                <Shield className="h-5 w-5 text-primary" />
                <span>{t('createAuthorization')}</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('financialOverview')}</CardTitle>
            <CardDescription>{t('monthlyRevenue')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(value) => `${value / 1000}k`} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Contribution Status Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('contributionStatus')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={contributionStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {contributionStatusData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4">
              {contributionStatusData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="text-sm text-muted-foreground">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">{t('recentActivity')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      {activity.type === 'payment' && <DollarSign className="h-5 w-5 text-primary" />}
                      {activity.type === 'company' && <Building2 className="h-5 w-5 text-primary" />}
                      {activity.type === 'agreement' && <FileText className="h-5 w-5 text-primary" />}
                      {activity.type === 'visit' && <Calendar className="h-5 w-5 text-primary" />}
                      {activity.type === 'authorization' && <Shield className="h-5 w-5 text-primary" />}
                      {activity.type === 'form' && <FileText className="h-5 w-5 text-primary" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm">{activity.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{activity.userName}</span>
                        <span>•</span>
                        <span>{format(new Date(activity.timestamp), 'MMM d, HH:mm')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">{t('upcomingEvents')}</CardTitle>
            </div>
            <Link href="/scheduling">
              <Button variant="ghost" size="sm">
                View all
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {upcomingSchedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="flex items-start gap-4 p-3 rounded-lg border bg-card"
                  >
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <span className="text-lg font-bold">
                        {format(new Date(schedule.scheduledDate), 'd')}
                      </span>
                      <span className="text-xs uppercase">
                        {format(new Date(schedule.scheduledDate), 'MMM')}
                      </span>
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="font-medium">{schedule.companyName}</p>
                      <p className="text-sm text-muted-foreground">{schedule.location}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant={schedule.status === 'confirmed' ? 'default' : 'secondary'}>
                          {schedule.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {schedule.scheduledTime}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('monthlyRevenue')}</p>
                <p className="text-3xl font-bold">{formatCurrency(dashboardStats.monthlyRevenue)}</p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/20">
                <TrendingUp className="h-7 w-7 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <Progress value={75} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">75% of monthly target</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('yearlyRevenue')}</p>
                <p className="text-3xl font-bold">{formatCurrency(dashboardStats.yearlyRevenue)}</p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
                <DollarSign className="h-7 w-7 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <Progress value={62} className="h-2 [&>div]:bg-green-500" />
              <p className="text-xs text-muted-foreground mt-2">62% of yearly target</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
