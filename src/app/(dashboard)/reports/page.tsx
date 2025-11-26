'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import {
  BarChart3,
  Download,
  FileText,
  Calendar,
  DollarSign,
  Building2,
  MapPin,
  Shield,
  TrendingUp,
  Clock,
  FileSpreadsheet,
  Printer,
  Eye,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { ReportType } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

const reportTypes: { type: ReportType; icon: typeof BarChart3; color: string }[] = [
  { type: 'financial', icon: DollarSign, color: 'text-green-500' },
  { type: 'contributions', icon: TrendingUp, color: 'text-blue-500' },
  { type: 'companies', icon: Building2, color: 'text-purple-500' },
  { type: 'agreements', icon: FileText, color: 'text-orange-500' },
  { type: 'visits', icon: MapPin, color: 'text-red-500' },
  { type: 'services', icon: Calendar, color: 'text-cyan-500' },
  { type: 'payments', icon: DollarSign, color: 'text-emerald-500' },
  { type: 'overdue', icon: Clock, color: 'text-red-600' },
];

export default function ReportsPage() {
  const t = useTranslations('reports');
  const tCommon = useTranslations('common');
  const { companies, contributions, agreements, visits, schedules, paymentSlips } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState<ReportType | null>(null);
  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(new Date().getFullYear(), 0, 1), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleGenerateReport = async (type: ReportType, format: 'pdf' | 'excel' | 'csv') => {
    setIsGenerating(true);

    // Simulate report generation
    await new Promise((resolve) => setTimeout(resolve, 2000));

    toast.success(tCommon('success'), {
      description: `${t(`types.${type}`)} generated successfully as ${format.toUpperCase()}`,
    });

    setIsGenerating(false);
    setIsDialogOpen(false);
  };

  const openReportDialog = (type: ReportType) => {
    setSelectedReportType(type);
    setIsDialogOpen(true);
  };

  // Sample data for previews
  const monthlyRevenueData = [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 55000 },
    { month: 'Jun', revenue: 67000 },
  ];

  const companyByCategoryData = [
    { name: 'Micro', value: companies.filter((c) => c.category === 'micro').length },
    { name: 'Small', value: companies.filter((c) => c.category === 'small').length },
    { name: 'Medium', value: companies.filter((c) => c.category === 'medium').length },
    { name: 'Large', value: companies.filter((c) => c.category === 'large').length },
  ];

  const contributionStatusData = [
    { status: 'Paid', count: contributions.filter((c) => c.status === 'paid').length },
    { status: 'Pending', count: contributions.filter((c) => c.status === 'pending').length },
    { status: 'Overdue', count: contributions.filter((c) => c.status === 'overdue').length },
  ];

  return (
    <div className="page-bg page-bg-reports space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=400&fit=crop"
        heroAlt="Data analytics and reports"
      />

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
            <Building2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{companies.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(
                contributions
                  .filter((c) => c.status === 'paid')
                  .reduce((sum, c) => sum + c.amount, 0)
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Agreements</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {agreements.filter((a) => a.status === 'active').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <MapPin className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{visits.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Report Types Grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4">{t('generateReport')}</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {reportTypes.map(({ type, icon: Icon, color }) => (
            <Card
              key={type}
              className="cursor-pointer hover:border-primary transition-colors"
              onClick={() => openReportDialog(type)}
            >
              <CardHeader className="flex flex-row items-center gap-4">
                <div className={`p-2 rounded-lg bg-muted ${color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base">{t(`types.${type}`)}</CardTitle>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>

      {/* Preview Charts */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">Revenue Overview</TabsTrigger>
          <TabsTrigger value="companies">Company Distribution</TabsTrigger>
          <TabsTrigger value="contributions">Contribution Status</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Monthly Revenue</CardTitle>
                  <CardDescription>Revenue trend over the past 6 months</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => openReportDialog('financial')}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyRevenueData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `${value / 1000}k`} />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="companies">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Companies by Category</CardTitle>
                  <CardDescription>Distribution of member companies</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => openReportDialog('companies')}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={companyByCategoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                    >
                      {companyByCategoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contributions">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Contribution Status</CardTitle>
                  <CardDescription>Current status of all contributions</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => openReportDialog('contributions')}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={contributionStatusData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Generate Report Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('generateReport')}</DialogTitle>
            <DialogDescription>
              {selectedReportType && t(`types.${selectedReportType}`)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t('dateRange')}</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">{t('startDate')}</Label>
                  <Input
                    type="date"
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">{t('endDate')}</Label>
                  <Input
                    type="date"
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Export Format</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  className="flex-col h-20"
                  onClick={() => selectedReportType && handleGenerateReport(selectedReportType, 'pdf')}
                  disabled={isGenerating}
                >
                  <FileText className="h-6 w-6 mb-1 text-red-500" />
                  PDF
                </Button>
                <Button
                  variant="outline"
                  className="flex-col h-20"
                  onClick={() => selectedReportType && handleGenerateReport(selectedReportType, 'excel')}
                  disabled={isGenerating}
                >
                  <FileSpreadsheet className="h-6 w-6 mb-1 text-green-500" />
                  Excel
                </Button>
                <Button
                  variant="outline"
                  className="flex-col h-20"
                  onClick={() => selectedReportType && handleGenerateReport(selectedReportType, 'csv')}
                  disabled={isGenerating}
                >
                  <FileText className="h-6 w-6 mb-1 text-blue-500" />
                  CSV
                </Button>
              </div>
            </div>

            {isGenerating && (
              <div className="flex items-center justify-center p-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                <span className="ml-3">Generating report...</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {tCommon('cancel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
