'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { format, differenceInDays } from 'date-fns';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { toast } from 'sonner';
import {
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash,
  FileText,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Agreement, AgreementType, AgreementStatus, Clause } from '@/types';

export default function AgreementsPage() {
  const t = useTranslations('agreements');
  const tCommon = useTranslations('common');
  const { agreements, addAgreement, updateAgreement, deleteAgreement } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [formData, setFormData] = useState({
    number: '',
    title: '',
    type: 'collective' as AgreementType,
    category: '',
    effectiveDate: '',
    expirationDate: '',
    status: 'draft' as AgreementStatus,
    parties: '',
    signedBy: '',
    signedDate: '',
  });

  const [clauses, setClauses] = useState<Clause[]>([]);
  const [newClause, setNewClause] = useState({ title: '', content: '' });

  const resetForm = () => {
    setFormData({
      number: '',
      title: '',
      type: 'collective',
      category: '',
      effectiveDate: '',
      expirationDate: '',
      status: 'draft',
      parties: '',
      signedBy: '',
      signedDate: '',
    });
    setClauses([]);
    setNewClause({ title: '', content: '' });
    setSelectedAgreement(null);
  };

  const handleOpenDialog = (agreement?: Agreement) => {
    if (agreement) {
      setSelectedAgreement(agreement);
      setFormData({
        number: agreement.number,
        title: agreement.title,
        type: agreement.type,
        category: agreement.category,
        effectiveDate: format(new Date(agreement.effectiveDate), 'yyyy-MM-dd'),
        expirationDate: format(new Date(agreement.expirationDate), 'yyyy-MM-dd'),
        status: agreement.status,
        parties: agreement.parties.join(', '),
        signedBy: agreement.signedBy,
        signedDate: agreement.signedDate ? format(new Date(agreement.signedDate), 'yyyy-MM-dd') : '',
      });
      setClauses(agreement.clauses);
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleAddClause = () => {
    if (newClause.title && newClause.content) {
      setClauses([
        ...clauses,
        {
          id: String(clauses.length + 1),
          number: clauses.length + 1,
          title: newClause.title,
          content: newClause.content,
        },
      ]);
      setNewClause({ title: '', content: '' });
    }
  };

  const handleRemoveClause = (index: number) => {
    setClauses(clauses.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const agreementData = {
      number: formData.number,
      title: formData.title,
      type: formData.type,
      category: formData.category,
      effectiveDate: new Date(formData.effectiveDate),
      expirationDate: new Date(formData.expirationDate),
      status: formData.status,
      parties: formData.parties.split(',').map((p) => p.trim()),
      clauses: clauses,
      attachments: selectedAgreement?.attachments || [],
      signedBy: formData.signedBy,
      signedDate: formData.signedDate ? new Date(formData.signedDate) : undefined,
      renewalDate: selectedAgreement?.renewalDate,
    };

    if (selectedAgreement) {
      updateAgreement(selectedAgreement.id, agreementData);
      toast.success(tCommon('success'), { description: 'Agreement updated successfully' });
    } else {
      addAgreement(agreementData);
      toast.success(tCommon('success'), { description: 'Agreement created successfully' });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (selectedAgreement) {
      deleteAgreement(selectedAgreement.id);
      toast.success(tCommon('success'), { description: 'Agreement deleted successfully' });
      setIsDeleteDialogOpen(false);
      setSelectedAgreement(null);
    }
  };

  const filteredAgreements = agreements.filter((agreement) => {
    if (filterType !== 'all' && agreement.type !== filterType) return false;
    if (filterStatus !== 'all' && agreement.status !== filterStatus) return false;
    return true;
  });

  const getStatusBadge = (status: AgreementStatus) => {
    const configs: Record<AgreementStatus, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; className?: string }> = {
      active: { variant: 'default', className: 'bg-green-500/10 text-green-600 hover:bg-green-500/20' },
      draft: { variant: 'secondary' },
      expired: { variant: 'destructive' },
      renewed: { variant: 'default', className: 'bg-blue-500/10 text-blue-600' },
      cancelled: { variant: 'outline' },
    };
    const config = configs[status];
    return (
      <Badge variant={config.variant} className={config.className}>
        {status}
      </Badge>
    );
  };

  const getTypeBadge = (type: AgreementType) => {
    return <Badge variant="outline">{t(`types.${type}`)}</Badge>;
  };

  const getDaysUntilExpiration = (expirationDate: Date) => {
    const days = differenceInDays(new Date(expirationDate), new Date());
    if (days < 0) return null;
    if (days <= 30) {
      return (
        <span className="text-orange-500 text-sm flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          {days} days left
        </span>
      );
    }
    return null;
  };

  const columns = [
    {
      key: 'number',
      header: t('agreementNumber'),
      cell: (row: Agreement) => <span className="font-mono">{row.number}</span>,
    },
    {
      key: 'title',
      header: t('agreementTitle'),
      cell: (row: Agreement) => (
        <div>
          <p className="font-medium">{row.title}</p>
          <p className="text-sm text-muted-foreground">{row.category}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('agreementType'),
      cell: (row: Agreement) => getTypeBadge(row.type),
    },
    {
      key: 'dates',
      header: 'Period',
      cell: (row: Agreement) => (
        <div className="text-sm">
          <p>{format(new Date(row.effectiveDate), 'MMM d, yyyy')}</p>
          <p className="text-muted-foreground">to {format(new Date(row.expirationDate), 'MMM d, yyyy')}</p>
          {getDaysUntilExpiration(row.expirationDate)}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('status'),
      cell: (row: Agreement) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: Agreement) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedAgreement(row);
                setIsViewDialogOpen(true);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              {tCommon('view')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleOpenDialog(row)}>
              <Edit className="mr-2 h-4 w-4" />
              {tCommon('edit')}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Download className="mr-2 h-4 w-4" />
              {tCommon('download')}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => {
                setSelectedAgreement(row);
                setIsDeleteDialogOpen(true);
              }}
            >
              <Trash className="mr-2 h-4 w-4" />
              {tCommon('delete')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const activeCount = agreements.filter((a) => a.status === 'active').length;
  const expiringCount = agreements.filter(
    (a) => a.status === 'active' && differenceInDays(new Date(a.expirationDate), new Date()) <= 30
  ).length;
  const draftCount = agreements.filter((a) => a.status === 'draft').length;

  return (
    <div className="page-bg page-bg-agreements space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&h=400&fit=crop"
        heroAlt="Contract signing and documents"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              {tCommon('export')}
            </Button>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              {t('addAgreement')}
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('activeAgreements')}</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('expiringAgreements')}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{expiringCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('draftAgreements')}</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Agreements</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agreements.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1">
              <Label className="text-sm">{t('filterByType')}</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{tCommon('all')}</SelectItem>
                  <SelectItem value="collective">{t('types.collective')}</SelectItem>
                  <SelectItem value="individual">{t('types.individual')}</SelectItem>
                  <SelectItem value="addendum">{t('types.addendum')}</SelectItem>
                  <SelectItem value="amendment">{t('types.amendment')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label className="text-sm">{t('filterByStatus')}</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{tCommon('all')}</SelectItem>
                  <SelectItem value="active">{tCommon('active')}</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="renewed">Renewed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          <DataTable
            data={filteredAgreements}
            columns={columns}
            searchPlaceholder={t('searchPlaceholder')}
            searchKey="title"
          />
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedAgreement ? t('editAgreement') : t('addAgreement')}
            </DialogTitle>
            <DialogDescription>
              {selectedAgreement ? 'Update agreement details' : 'Create a new agreement'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="number">{t('agreementNumber')} *</Label>
                  <Input
                    id="number"
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    placeholder="ACT-2025-001"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">{t('agreementType')} *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value as AgreementType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="collective">{t('types.collective')}</SelectItem>
                      <SelectItem value="individual">{t('types.individual')}</SelectItem>
                      <SelectItem value="addendum">{t('types.addendum')}</SelectItem>
                      <SelectItem value="amendment">{t('types.amendment')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">{t('agreementTitle')} *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">{t('category')} *</Label>
                  <Input
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">{t('status')} *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value as AgreementStatus })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">{tCommon('active')}</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                      <SelectItem value="renewed">Renewed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="effectiveDate">{t('effectiveDate')} *</Label>
                  <Input
                    id="effectiveDate"
                    type="date"
                    value={formData.effectiveDate}
                    onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expirationDate">{t('expirationDate')} *</Label>
                  <Input
                    id="expirationDate"
                    type="date"
                    value={formData.expirationDate}
                    onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="parties">{t('parties')} *</Label>
                <Input
                  id="parties"
                  value={formData.parties}
                  onChange={(e) => setFormData({ ...formData, parties: e.target.value })}
                  placeholder="Party 1, Party 2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="signedBy">{t('signedBy')}</Label>
                  <Input
                    id="signedBy"
                    value={formData.signedBy}
                    onChange={(e) => setFormData({ ...formData, signedBy: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signedDate">{t('signedDate')}</Label>
                  <Input
                    id="signedDate"
                    type="date"
                    value={formData.signedDate}
                    onChange={(e) => setFormData({ ...formData, signedDate: e.target.value })}
                  />
                </div>
              </div>

              {/* Clauses */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">{t('clauses')}</h4>

                {clauses.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {clauses.map((clause, index) => (
                      <div key={clause.id} className="flex items-start gap-2 p-3 border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-sm">
                            {clause.number}. {clause.title}
                          </p>
                          <p className="text-sm text-muted-foreground line-clamp-2">{clause.content}</p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveClause(index)}
                        >
                          <Trash className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
                  <div className="space-y-2">
                    <Label>{t('clauseTitle')}</Label>
                    <Input
                      value={newClause.title}
                      onChange={(e) => setNewClause({ ...newClause, title: e.target.value })}
                      placeholder="Clause title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t('clauseContent')}</Label>
                    <Textarea
                      value={newClause.content}
                      onChange={(e) => setNewClause({ ...newClause, content: e.target.value })}
                      placeholder="Clause content"
                      rows={3}
                    />
                  </div>
                  <Button type="button" variant="secondary" onClick={handleAddClause}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t('addClause')}
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit">
                {selectedAgreement ? tCommon('save') : tCommon('add')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('agreementDetails')}</DialogTitle>
          </DialogHeader>
          {selectedAgreement && (
            <div className="space-y-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-lg">{selectedAgreement.number}</p>
                  <h3 className="text-xl font-bold">{selectedAgreement.title}</h3>
                </div>
                {getStatusBadge(selectedAgreement.status)}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('agreementType')}</p>
                  <p>{t(`types.${selectedAgreement.type}`)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('category')}</p>
                  <p>{selectedAgreement.category}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('effectiveDate')}</p>
                  <p>{format(new Date(selectedAgreement.effectiveDate), 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('expirationDate')}</p>
                  <p>{format(new Date(selectedAgreement.expirationDate), 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('signedBy')}</p>
                  <p>{selectedAgreement.signedBy || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('signedDate')}</p>
                  <p>
                    {selectedAgreement.signedDate
                      ? format(new Date(selectedAgreement.signedDate), 'MMMM d, yyyy')
                      : '-'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">{t('parties')}</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedAgreement.parties.map((party, i) => (
                    <Badge key={i} variant="outline">
                      {party}
                    </Badge>
                  ))}
                </div>
              </div>

              {selectedAgreement.clauses.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">{t('clauses')}</p>
                  <Accordion type="single" collapsible className="w-full">
                    {selectedAgreement.clauses.map((clause) => (
                      <AccordionItem key={clause.id} value={clause.id}>
                        <AccordionTrigger>
                          <span className="text-left">
                            {clause.number}. {clause.title}
                          </span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <p className="text-muted-foreground">{clause.content}</p>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              {tCommon('download')} PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tCommon('confirm')}</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this agreement? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              {tCommon('delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
