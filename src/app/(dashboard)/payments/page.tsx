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
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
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
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  Download,
  Mail,
  Printer,
  RefreshCw,
  Wifi,
  FileText,
  Barcode,
  Building2,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { PaymentSlip } from '@/types';

export default function PaymentsPage() {
  const t = useTranslations('payments');
  const tCommon = useTranslations('common');
  const { paymentSlips, contributions, generatePaymentSlip } = useAppStore();

  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isBatchDialogOpen, setIsBatchDialogOpen] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState<PaymentSlip | null>(null);
  const [selectedContributions, setSelectedContributions] = useState<string[]>([]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getStatusBadge = (status: PaymentSlip['status']) => {
    const configs: Record<PaymentSlip['status'], { icon: typeof CheckCircle; className: string }> = {
      paid: { icon: CheckCircle, className: 'bg-green-500/10 text-green-600' },
      pending: { icon: Clock, className: 'bg-yellow-500/10 text-yellow-600' },
      expired: { icon: AlertTriangle, className: 'bg-red-500/10 text-red-600' },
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

  const handleGenerateSlip = (contributionId: string) => {
    try {
      const slip = generatePaymentSlip(contributionId);
      toast.success(tCommon('success'), { description: `Payment slip ${slip.slipNumber} generated` });
    } catch {
      toast.error(tCommon('error'), { description: 'Failed to generate payment slip' });
    }
  };

  const handleBatchGenerate = () => {
    let generated = 0;
    selectedContributions.forEach((id) => {
      try {
        generatePaymentSlip(id);
        generated++;
      } catch {
        // Skip if already has slip
      }
    });
    toast.success(tCommon('success'), { description: `${generated} payment slips generated` });
    setIsBatchDialogOpen(false);
    setSelectedContributions([]);
  };

  const pendingContributions = contributions.filter(
    (c) => c.status === 'pending' && !c.slipNumber
  );

  const slipColumns = [
    {
      key: 'slipNumber',
      header: t('slipNumber'),
      cell: (row: PaymentSlip) => <span className="font-mono">{row.slipNumber}</span>,
    },
    {
      key: 'company',
      header: t('company'),
      cell: (row: PaymentSlip) => row.companyName,
    },
    {
      key: 'amount',
      header: t('amount'),
      cell: (row: PaymentSlip) => (
        <span className="font-medium">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: 'dueDate',
      header: t('dueDate'),
      cell: (row: PaymentSlip) => format(new Date(row.dueDate), 'MMM d, yyyy'),
    },
    {
      key: 'issueDate',
      header: t('issueDate'),
      cell: (row: PaymentSlip) => format(new Date(row.issueDate), 'MMM d, yyyy'),
    },
    {
      key: 'status',
      header: tCommon('status'),
      cell: (row: PaymentSlip) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: PaymentSlip) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedSlip(row);
                setIsViewDialogOpen(true);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              {tCommon('view')}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Printer className="mr-2 h-4 w-4" />
              {t('printSlip')}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Download className="mr-2 h-4 w-4" />
              {tCommon('download')} PDF
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Mail className="mr-2 h-4 w-4" />
              {t('sendByEmail')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const paidCount = paymentSlips.filter((s) => s.status === 'paid').length;
  const pendingCount = paymentSlips.filter((s) => s.status === 'pending').length;
  const expiredCount = paymentSlips.filter((s) => s.status === 'expired').length;

  return (
    <div className="page-bg page-bg-payments space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=400&fit=crop"
        heroAlt="Payment processing and credit cards"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsBatchDialogOpen(true)}>
              <FileText className="mr-2 h-4 w-4" />
              {t('batchGeneration')}
            </Button>
            <Button onClick={() => setIsGenerateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              {t('generateSlip')}
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Paid Slips</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{paidCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Slips</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expired Slips</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{expiredCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Slips</CardTitle>
            <CreditCard className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{paymentSlips.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Sicoob Integration Status */}
      <Card className="bg-gradient-to-r from-green-500/5 to-green-500/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {t('sicoobIntegration')}
              </CardTitle>
              <CardDescription>Bank integration status and controls</CardDescription>
            </div>
            <Badge className="bg-green-500/10 text-green-600">
              <Wifi className="mr-1 h-3 w-3" />
              {t('connected')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">{t('apiStatus')}</p>
              <p className="font-medium text-green-600">Online</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('lastSync')}</p>
              <p className="font-medium">{format(new Date(), 'MMM d, HH:mm')}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Account</p>
              <p className="font-mono">3001 / 12345-6</p>
            </div>
            <div className="flex items-end">
              <Button variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                {t('syncNow')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Slips Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t('paymentHistory')}</CardTitle>
          <CardDescription>All generated payment slips</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            data={paymentSlips}
            columns={slipColumns}
            searchPlaceholder="Search slips..."
            searchKey="companyName"
          />
        </CardContent>
      </Card>

      {/* Generate Single Slip Dialog */}
      <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('generateSlip')}</DialogTitle>
            <DialogDescription>Select a pending contribution to generate a payment slip</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {pendingContributions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No pending contributions available
              </p>
            ) : (
              <div className="space-y-2">
                {pendingContributions.map((contribution) => (
                  <div
                    key={contribution.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => {
                      handleGenerateSlip(contribution.id);
                      setIsGenerateDialogOpen(false);
                    }}
                  >
                    <div>
                      <p className="font-medium">{contribution.companyName}</p>
                      <p className="text-sm text-muted-foreground">
                        {contribution.reference} - {contribution.period}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(contribution.amount)}</p>
                      <p className="text-sm text-muted-foreground">
                        Due: {format(new Date(contribution.dueDate), 'MMM d')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsGenerateDialogOpen(false)}>
              {tCommon('close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Batch Generation Dialog */}
      <Dialog open={isBatchDialogOpen} onOpenChange={setIsBatchDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('batchGeneration')}</DialogTitle>
            <DialogDescription>{t('selectCompanies')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {pendingContributions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No pending contributions available for batch generation
              </p>
            ) : (
              pendingContributions.map((contribution) => (
                <div
                  key={contribution.id}
                  className="flex items-center gap-4 p-3 border rounded-lg"
                >
                  <Checkbox
                    checked={selectedContributions.includes(contribution.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedContributions([...selectedContributions, contribution.id]);
                      } else {
                        setSelectedContributions(
                          selectedContributions.filter((id) => id !== contribution.id)
                        );
                      }
                    }}
                  />
                  <div className="flex-1">
                    <p className="font-medium">{contribution.companyName}</p>
                    <p className="text-sm text-muted-foreground">
                      {contribution.reference} - {contribution.period}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(contribution.amount)}</p>
                    <p className="text-sm text-muted-foreground">
                      Due: {format(new Date(contribution.dueDate), 'MMM d')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <div className="flex items-center gap-4 w-full">
              <p className="text-sm text-muted-foreground flex-1">
                {selectedContributions.length} selected
              </p>
              <Button variant="outline" onClick={() => setIsBatchDialogOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button
                onClick={handleBatchGenerate}
                disabled={selectedContributions.length === 0}
              >
                {t('generateBatch')} ({selectedContributions.length})
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Slip Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('slipDetails')}</DialogTitle>
          </DialogHeader>
          {selectedSlip && (
            <div className="space-y-6 py-4">
              {/* Slip Header */}
              <div className="text-center border-b pb-4">
                <h2 className="text-xl font-bold">BOLETO BANCÁRIO</h2>
                <p className="text-muted-foreground">Sicoob</p>
              </div>

              {/* Barcode */}
              <div className="bg-muted/50 p-4 rounded-lg text-center">
                <Barcode className="h-8 w-32 mx-auto mb-2" />
                <p className="font-mono text-sm break-all">{selectedSlip.barcode}</p>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('slipNumber')}</p>
                  <p className="font-mono font-medium">{selectedSlip.slipNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{tCommon('status')}</p>
                  {getStatusBadge(selectedSlip.status)}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('company')}</p>
                  <p className="font-medium">{selectedSlip.companyName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('amount')}</p>
                  <p className="font-bold text-xl">{formatCurrency(selectedSlip.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('issueDate')}</p>
                  <p>{format(new Date(selectedSlip.issueDate), 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('dueDate')}</p>
                  <p>{format(new Date(selectedSlip.dueDate), 'MMMM d, yyyy')}</p>
                </div>
              </div>

              <Separator />

              {/* Instructions */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">{t('instructions')}</p>
                <p className="text-sm">{selectedSlip.instructions}</p>
              </div>

              {/* Fees */}
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-muted-foreground">{t('lateFee')}</p>
                  <p className="font-medium">{selectedSlip.lateFee}%</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-muted-foreground">{t('interestRate')}</p>
                  <p className="font-medium">{selectedSlip.interestRate}% /month</p>
                </div>
                {selectedSlip.discount && (
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <p className="text-muted-foreground">{t('discount')}</p>
                    <p className="font-medium text-green-600">
                      {formatCurrency(selectedSlip.discount)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Until {selectedSlip.discountDate && format(new Date(selectedSlip.discountDate), 'MMM d')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            <Button variant="outline">
              <Printer className="mr-2 h-4 w-4" />
              {t('printSlip')}
            </Button>
            <Button>
              <Mail className="mr-2 h-4 w-4" />
              {t('sendByEmail')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
