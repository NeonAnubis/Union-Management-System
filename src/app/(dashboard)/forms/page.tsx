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
  Edit,
  ClipboardList,
  DollarSign,
  FileText,
  Calculator,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Form, FormSubmission } from '@/types';

export default function FormsPage() {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');
  const { forms, formSubmissions, companies } = useAppStore();

  const [isSubmissionDialogOpen, setIsSubmissionDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<FormSubmission | null>(null);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      registration: 'bg-blue-500/10 text-blue-600',
      update: 'bg-purple-500/10 text-purple-600',
      contribution: 'bg-green-500/10 text-green-600',
      service: 'bg-orange-500/10 text-orange-600',
      complaint: 'bg-red-500/10 text-red-600',
      other: 'bg-gray-500/10 text-gray-600',
    };
    return <Badge className={colors[type] || colors.other}>{t(`types.${type}`)}</Badge>;
  };

  const getSubmissionStatusBadge = (status: FormSubmission['status']) => {
    const configs: Record<FormSubmission['status'], { icon: typeof CheckCircle; className: string }> = {
      pending: { icon: Clock, className: 'bg-yellow-500/10 text-yellow-600' },
      approved: { icon: CheckCircle, className: 'bg-green-500/10 text-green-600' },
      rejected: { icon: XCircle, className: 'bg-red-500/10 text-red-600' },
      changes_requested: { icon: Edit, className: 'bg-orange-500/10 text-orange-600' },
    };
    const config = configs[status];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="mr-1 h-3 w-3" />
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const formColumns = [
    {
      key: 'title',
      header: t('formTitle'),
      cell: (row: Form) => (
        <div>
          <p className="font-medium">{row.title}</p>
          <p className="text-sm text-muted-foreground line-clamp-1">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('formType'),
      cell: (row: Form) => getTypeBadge(row.type),
    },
    {
      key: 'fields',
      header: t('fields'),
      cell: (row: Form) => <span>{row.fields.length} fields</span>,
    },
    {
      key: 'baseFee',
      header: t('baseFee'),
      cell: (row: Form) => <span className="font-medium">{formatCurrency(row.baseFee)}</span>,
    },
    {
      key: 'status',
      header: tCommon('status'),
      cell: (row: Form) => (
        <Badge variant={row.status === 'active' ? 'default' : 'secondary'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: Form) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Eye className="mr-2 h-4 w-4" />
              {tCommon('view')}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Edit className="mr-2 h-4 w-4" />
              {tCommon('edit')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const submissionColumns = [
    {
      key: 'form',
      header: 'Form',
      cell: (row: FormSubmission) => {
        const form = forms.find((f) => f.id === row.formId);
        return <span className="font-medium">{form?.title || 'Unknown'}</span>;
      },
    },
    {
      key: 'company',
      header: 'Company',
      cell: (row: FormSubmission) => {
        const company = companies.find((c) => c.id === row.companyId);
        return <span>{company?.companyName || 'Unknown'}</span>;
      },
    },
    {
      key: 'submittedBy',
      header: t('submittedBy'),
      cell: (row: FormSubmission) => row.submittedBy,
    },
    {
      key: 'submittedAt',
      header: t('submissionDate'),
      cell: (row: FormSubmission) => format(new Date(row.submittedAt), 'MMM d, yyyy'),
    },
    {
      key: 'totalFee',
      header: t('totalFee'),
      cell: (row: FormSubmission) => (
        <span className="font-medium">{formatCurrency(row.totalFee)}</span>
      ),
    },
    {
      key: 'status',
      header: t('reviewStatus'),
      cell: (row: FormSubmission) => getSubmissionStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: FormSubmission) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedSubmission(row);
                setIsSubmissionDialogOpen(true);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              {tCommon('view')}
            </DropdownMenuItem>
            {row.status === 'pending' && (
              <>
                <DropdownMenuItem className="text-green-600">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  {t('approve')}
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  <XCircle className="mr-2 h-4 w-4" />
                  {t('reject')}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  // Fee calculator simulation
  const [feeCalculation, setFeeCalculation] = useState({
    formId: '',
    employees: 0,
    payrollValue: 0,
  });
  const [calculatedFee, setCalculatedFee] = useState<number | null>(null);

  const calculateFee = () => {
    const form = forms.find((f) => f.id === feeCalculation.formId);
    if (!form) return;

    let total = form.baseFee;
    form.additionalFees.forEach((fee) => {
      total += fee.amount;
    });

    // Add variable calculation based on form type
    if (form.type === 'contribution') {
      total += feeCalculation.payrollValue * 0.01; // 1% of payroll
    }

    setCalculatedFee(total);
    toast.success('Fee calculated successfully');
  };

  return (
    <div className="page-bg page-bg-forms space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&h=400&fit=crop"
        heroAlt="Forms and paperwork"
        actions={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            {t('addForm')}
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Forms</CardTitle>
            <ClipboardList className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{forms.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Forms</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {forms.filter((f) => f.status === 'active').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {formSubmissions.filter((s) => s.status === 'pending').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formSubmissions.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="forms" className="space-y-4">
        <TabsList>
          <TabsTrigger value="forms">
            <ClipboardList className="mr-2 h-4 w-4" />
            Forms
          </TabsTrigger>
          <TabsTrigger value="submissions">
            <FileText className="mr-2 h-4 w-4" />
            {t('submissions')}
          </TabsTrigger>
          <TabsTrigger value="calculator">
            <Calculator className="mr-2 h-4 w-4" />
            {t('feeGeneration')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="forms">
          <Card>
            <CardContent className="pt-6">
              <DataTable data={forms} columns={formColumns} searchPlaceholder="Search forms..." searchKey="title" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submissions">
          <Card>
            <CardContent className="pt-6">
              <DataTable
                data={formSubmissions}
                columns={submissionColumns}
                searchPlaceholder="Search submissions..."
                searchKey="submittedBy"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator">
          <Card>
            <CardHeader>
              <CardTitle>{t('feeGeneration')}</CardTitle>
              <CardDescription>Calculate fees for form submissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select Form *</Label>
                    <Select
                      value={feeCalculation.formId}
                      onValueChange={(value) =>
                        setFeeCalculation({ ...feeCalculation, formId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a form" />
                      </SelectTrigger>
                      <SelectContent>
                        {forms.map((form) => (
                          <SelectItem key={form.id} value={form.id}>
                            {form.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Number of Employees</Label>
                    <Input
                      type="number"
                      value={feeCalculation.employees}
                      onChange={(e) =>
                        setFeeCalculation({
                          ...feeCalculation,
                          employees: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Payroll Value (R$)</Label>
                    <Input
                      type="number"
                      value={feeCalculation.payrollValue}
                      onChange={(e) =>
                        setFeeCalculation({
                          ...feeCalculation,
                          payrollValue: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>

                  <Button onClick={calculateFee} className="w-full">
                    <Calculator className="mr-2 h-4 w-4" />
                    {t('calculateFee')}
                  </Button>
                </div>

                <div className="space-y-4">
                  {feeCalculation.formId && (
                    <div className="p-4 border rounded-lg space-y-3">
                      <h4 className="font-medium">Fee Breakdown</h4>
                      {(() => {
                        const form = forms.find((f) => f.id === feeCalculation.formId);
                        if (!form) return null;
                        return (
                          <>
                            <div className="flex justify-between text-sm">
                              <span>{t('baseFee')}</span>
                              <span>{formatCurrency(form.baseFee)}</span>
                            </div>
                            {form.additionalFees.map((fee) => (
                              <div key={fee.id} className="flex justify-between text-sm">
                                <span>{fee.name}</span>
                                <span>{formatCurrency(fee.amount)}</span>
                              </div>
                            ))}
                            {form.type === 'contribution' && feeCalculation.payrollValue > 0 && (
                              <div className="flex justify-between text-sm">
                                <span>Contribution (1% of payroll)</span>
                                <span>{formatCurrency(feeCalculation.payrollValue * 0.01)}</span>
                              </div>
                            )}
                          </>
                        );
                      })()}

                      {calculatedFee !== null && (
                        <div className="border-t pt-3 mt-3">
                          <div className="flex justify-between font-bold text-lg">
                            <span>{t('totalFee')}</span>
                            <span className="text-primary">{formatCurrency(calculatedFee)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {calculatedFee !== null && (
                    <Button className="w-full" variant="secondary">
                      <DollarSign className="mr-2 h-4 w-4" />
                      {t('generatePaymentSlip')}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Submission Detail Dialog */}
      <Dialog open={isSubmissionDialogOpen} onOpenChange={setIsSubmissionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Submission Details</DialogTitle>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Form</p>
                  <p className="font-medium">
                    {forms.find((f) => f.id === selectedSubmission.formId)?.title}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Company</p>
                  <p className="font-medium">
                    {companies.find((c) => c.id === selectedSubmission.companyId)?.companyName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('submittedBy')}</p>
                  <p>{selectedSubmission.submittedBy}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('submissionDate')}</p>
                  <p>{format(new Date(selectedSubmission.submittedAt), 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('totalFee')}</p>
                  <p className="font-bold text-lg">{formatCurrency(selectedSubmission.totalFee)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('reviewStatus')}</p>
                  {getSubmissionStatusBadge(selectedSubmission.status)}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Submitted Data</h4>
                <div className="p-3 bg-muted rounded-lg">
                  <pre className="text-sm whitespace-pre-wrap">
                    {JSON.stringify(selectedSubmission.data, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSubmissionDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            {selectedSubmission?.status === 'pending' && (
              <>
                <Button variant="destructive">
                  <XCircle className="mr-2 h-4 w-4" />
                  {t('reject')}
                </Button>
                <Button>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  {t('approve')}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
