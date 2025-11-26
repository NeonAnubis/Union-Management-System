'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import {
  Plus,
  MoreHorizontal,
  Eye,
  DollarSign,
  TrendingUp,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Clock,
  Mail,
  Download,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Contribution, ContributionType, PaymentStatus } from '@/types';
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

export default function FinancialPage() {
  const t = useTranslations('financial');
  const tCommon = useTranslations('common');
  const { contributions, companies, addContribution, markContributionAsPaid, generatePaymentSlip } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [formData, setFormData] = useState({
    type: 'monthly' as ContributionType,
    companyId: '',
    amount: '',
    dueDate: '',
    period: '',
    reference: '',
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const resetForm = () => {
    setFormData({
      type: 'monthly',
      companyId: '',
      amount: '',
      dueDate: '',
      period: '',
      reference: '',
    });
  };

  const handleOpenDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const company = companies.find((c) => c.id === formData.companyId);
    if (!company) return;

    const contributionData = {
      type: formData.type,
      companyId: formData.companyId,
      companyName: company.companyName,
      amount: parseFloat(formData.amount),
      dueDate: new Date(formData.dueDate),
      status: 'pending' as PaymentStatus,
      reference: formData.reference,
      period: formData.period,
    };

    addContribution(contributionData);
    toast.success(tCommon('success'), { description: 'Contribution added successfully' });
    setIsDialogOpen(false);
    resetForm();
  };

  const handleMarkAsPaid = (id: string, method: string) => {
    markContributionAsPaid(id, method);
    toast.success(tCommon('success'), { description: 'Payment recorded successfully' });
  };

  const handleGenerateSlip = (contributionId: string) => {
    try {
      const slip = generatePaymentSlip(contributionId);
      toast.success(tCommon('success'), { description: `Payment slip ${slip.slipNumber} generated` });
    } catch {
      toast.error(tCommon('error'), { description: 'Failed to generate payment slip' });
    }
  };

  const getStatusBadge = (status: PaymentStatus) => {
    const configs: Record<PaymentStatus, { icon: typeof CheckCircle; className: string }> = {
      paid: { icon: CheckCircle, className: 'bg-green-500/10 text-green-600' },
      pending: { icon: Clock, className: 'bg-yellow-500/10 text-yellow-600' },
      overdue: { icon: AlertTriangle, className: 'bg-red-500/10 text-red-600' },
      cancelled: { icon: Clock, className: 'bg-gray-500/10 text-gray-600' },
    };
    const config = configs[status];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="mr-1 h-3 w-3" />
        {status}
      </Badge>
    );
  };

  const filteredContributions = contributions.filter((c) => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    return true;
  });

  const columns = [
    {
      key: 'reference',
      header: t('reference'),
      cell: (row: Contribution) => <span className="font-mono">{row.reference}</span>,
    },
    {
      key: 'company',
      header: t('company'),
      cell: (row: Contribution) => (
        <div>
          <p className="font-medium">{row.companyName}</p>
          <p className="text-sm text-muted-foreground">{t(`types.${row.type}`)}</p>
        </div>
      ),
    },
    {
      key: 'period',
      header: t('period'),
      cell: (row: Contribution) => row.period,
    },
    {
      key: 'amount',
      header: t('amount'),
      cell: (row: Contribution) => (
        <span className="font-medium">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: 'dueDate',
      header: t('dueDate'),
      cell: (row: Contribution) => format(new Date(row.dueDate), 'MMM d, yyyy'),
    },
    {
      key: 'status',
      header: t('status'),
      cell: (row: Contribution) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: Contribution) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedContribution(row);
                setIsViewDialogOpen(true);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              {tCommon('view')}
            </DropdownMenuItem>
            {row.status === 'pending' && (
              <>
                <DropdownMenuItem onClick={() => handleGenerateSlip(row.id)}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  {t('generateSlip')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleMarkAsPaid(row.id, 'pix')}>
                  <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                  {t('markAsPaid')}
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuItem>
              <Mail className="mr-2 h-4 w-4" />
              {t('sendReminder')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  // Calculate stats
  const totalRevenue = contributions
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + c.amount, 0);

  const pendingAmount = contributions
    .filter((c) => c.status === 'pending')
    .reduce((sum, c) => sum + c.amount, 0);

  const overdueAmount = contributions
    .filter((c) => c.status === 'overdue')
    .reduce((sum, c) => sum + c.amount, 0);

  // Chart data
  const monthlyData = [
    { month: 'Jan', paid: 45000, pending: 5000 },
    { month: 'Feb', paid: 52000, pending: 3000 },
    { month: 'Mar', paid: 48000, pending: 7000 },
    { month: 'Apr', paid: 61000, pending: 4000 },
    { month: 'May', paid: 55000, pending: 6000 },
    { month: 'Jun', paid: 67000, pending: 8000 },
  ];

  const statusData = [
    { name: 'Paid', value: contributions.filter((c) => c.status === 'paid').length },
    { name: 'Pending', value: contributions.filter((c) => c.status === 'pending').length },
    { name: 'Overdue', value: contributions.filter((c) => c.status === 'overdue').length },
  ];

  return (
    <div className="page-bg page-bg-financial space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=400&fit=crop"
        heroAlt="Financial charts and calculator"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              {t('monthlyReport')}
            </Button>
            <Button onClick={handleOpenDialog}>
              <Plus className="mr-2 h-4 w-4" />
              {t('addContribution')}
            </Button>
          </div>
        }
      />

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('totalRevenue')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">This year</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(pendingAmount)}</div>
            <p className="text-xs text-muted-foreground">
              {contributions.filter((c) => c.status === 'pending').length} contributions
            </p>
          </CardContent>
        </Card>
        <Card className="border-red-200 dark:border-red-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('overduePayments')}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(overdueAmount)}</div>
            <p className="text-xs text-muted-foreground">
              {contributions.filter((c) => c.status === 'overdue').length} contributions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('netBalance')}</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue - 45000)}</div>
            <p className="text-xs text-muted-foreground">After expenses</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('financialOverview')}</CardTitle>
            <CardDescription>Monthly revenue comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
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
                  <Bar dataKey="paid" name="Paid" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pending" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('statistics')}</CardTitle>
            <CardDescription>Contribution status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                  >
                    {statusData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contributions Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('contributions')}</CardTitle>
            <CardDescription>{t('contributionHistory')}</CardDescription>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tCommon('all')}</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <DataTable
            data={filteredContributions}
            columns={columns}
            searchPlaceholder="Search contributions..."
            searchKey="companyName"
          />
        </CardContent>
      </Card>

      {/* Add Contribution Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('addContribution')}</DialogTitle>
            <DialogDescription>Add a new contribution record</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('contributionType')} *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value as ContributionType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">{t('types.monthly')}</SelectItem>
                      <SelectItem value="annual">{t('types.annual')}</SelectItem>
                      <SelectItem value="special">{t('types.special')}</SelectItem>
                      <SelectItem value="fee">{t('types.fee')}</SelectItem>
                      <SelectItem value="fine">{t('types.fine')}</SelectItem>
                      <SelectItem value="other">{t('types.other')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('company')} *</Label>
                  <Select
                    value={formData.companyId}
                    onValueChange={(value) => setFormData({ ...formData, companyId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.companyName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('amount')} *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('dueDate')} *</Label>
                  <Input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('period')} *</Label>
                  <Input
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    placeholder="01/2025"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('reference')} *</Label>
                  <Input
                    value={formData.reference}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    placeholder="CONT-2025-XXX"
                    required
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit">{t('addContribution')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Contribution Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('contributionDetails')}</DialogTitle>
          </DialogHeader>
          {selectedContribution && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-lg">{selectedContribution.reference}</span>
                {getStatusBadge(selectedContribution.status)}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('company')}</p>
                  <p className="font-medium">{selectedContribution.companyName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('contributionType')}</p>
                  <p>{t(`types.${selectedContribution.type}`)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('period')}</p>
                  <p>{selectedContribution.period}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('amount')}</p>
                  <p className="font-bold text-lg">{formatCurrency(selectedContribution.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('dueDate')}</p>
                  <p>{format(new Date(selectedContribution.dueDate), 'MMMM d, yyyy')}</p>
                </div>
                {selectedContribution.paymentDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t('paymentDate')}</p>
                    <p>{format(new Date(selectedContribution.paymentDate), 'MMMM d, yyyy')}</p>
                  </div>
                )}
                {selectedContribution.paymentMethod && (
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Method</p>
                    <p className="capitalize">{selectedContribution.paymentMethod.replace('_', ' ')}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            {selectedContribution?.status === 'pending' && (
              <Button onClick={() => handleGenerateSlip(selectedContribution.id)}>
                <CreditCard className="mr-2 h-4 w-4" />
                {t('generateSlip')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
