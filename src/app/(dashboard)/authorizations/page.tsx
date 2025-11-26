'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { format, differenceInDays } from 'date-fns';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
  Download,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Mail,
  Copy,
  QrCode,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Authorization, AuthorizationType } from '@/types';

export default function AuthorizationsPage() {
  const t = useTranslations('authorizations');
  const tCommon = useTranslations('common');
  const { authorizations, companies, users, addAuthorization, revokeAuthorization } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedAuthorization, setSelectedAuthorization] = useState<Authorization | null>(null);

  const [formData, setFormData] = useState({
    type: 'representation' as AuthorizationType,
    companyId: '',
    employeeName: '',
    purpose: '',
    expirationDate: '',
    signedBy: '',
  });

  const resetForm = () => {
    setFormData({
      type: 'representation',
      companyId: '',
      employeeName: '',
      purpose: '',
      expirationDate: '',
      signedBy: '',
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

    const authData = {
      type: formData.type,
      companyId: formData.companyId,
      companyName: company.companyName,
      employeeId: 'emp-new',
      employeeName: formData.employeeName,
      authorizedBy: formData.signedBy,
      authorizationDate: new Date(),
      expirationDate: new Date(formData.expirationDate),
      status: 'valid' as const,
      signature: `${formData.signedBy} - Digital Signature`,
      signedBy: formData.signedBy,
      purpose: formData.purpose,
    };

    addAuthorization(authData);
    toast.success(tCommon('success'), { description: 'Authorization created successfully' });
    setIsDialogOpen(false);
    resetForm();
  };

  const handleRevoke = (id: string) => {
    revokeAuthorization(id);
    toast.success(tCommon('success'), { description: 'Authorization revoked' });
  };

  const copyVerificationCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Verification code copied to clipboard');
  };

  const getStatusBadge = (status: Authorization['status']) => {
    const configs: Record<Authorization['status'], { icon: typeof CheckCircle; className: string }> = {
      valid: { icon: CheckCircle, className: 'bg-green-500/10 text-green-600' },
      expired: { icon: Clock, className: 'bg-orange-500/10 text-orange-600' },
      revoked: { icon: XCircle, className: 'bg-red-500/10 text-red-600' },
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

  const getTypeBadge = (type: AuthorizationType) => {
    return <Badge variant="outline">{t(`types.${type}`)}</Badge>;
  };

  const getDaysUntilExpiration = (expirationDate: Date, status: string) => {
    if (status !== 'valid') return null;
    const days = differenceInDays(new Date(expirationDate), new Date());
    if (days < 0) return null;
    if (days <= 7) {
      return (
        <span className="text-orange-500 text-xs flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          {days} days left
        </span>
      );
    }
    return null;
  };

  const columns = [
    {
      key: 'verificationCode',
      header: t('verificationCode'),
      cell: (row: Authorization) => (
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm">{row.verificationCode}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              copyVerificationCode(row.verificationCode);
            }}
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('authorizationType'),
      cell: (row: Authorization) => getTypeBadge(row.type),
    },
    {
      key: 'company',
      header: t('company'),
      cell: (row: Authorization) => (
        <div>
          <p className="font-medium">{row.companyName}</p>
          <p className="text-sm text-muted-foreground">{row.employeeName}</p>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Validity',
      cell: (row: Authorization) => (
        <div className="text-sm">
          <p>{format(new Date(row.authorizationDate), 'MMM d, yyyy')}</p>
          <p className="text-muted-foreground">to {format(new Date(row.expirationDate), 'MMM d, yyyy')}</p>
          {getDaysUntilExpiration(row.expirationDate, row.status)}
        </div>
      ),
    },
    {
      key: 'authorizedBy',
      header: t('authorizedBy'),
      cell: (row: Authorization) => row.authorizedBy,
    },
    {
      key: 'status',
      header: t('status'),
      cell: (row: Authorization) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: Authorization) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedAuthorization(row);
                setIsViewDialogOpen(true);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              {tCommon('view')}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Download className="mr-2 h-4 w-4" />
              {t('generatePDF')}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Mail className="mr-2 h-4 w-4" />
              {t('sendEmail')}
            </DropdownMenuItem>
            {row.status === 'valid' && (
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleRevoke(row.id)}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Revoke
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const validCount = authorizations.filter((a) => a.status === 'valid').length;
  const expiredCount = authorizations.filter((a) => a.status === 'expired').length;
  const revokedCount = authorizations.filter((a) => a.status === 'revoked').length;

  return (
    <div className="page-bg page-bg-authorizations space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&h=400&fit=crop"
        heroAlt="Legal documents and authorization"
        actions={
          <Button onClick={handleOpenDialog}>
            <Plus className="mr-2 h-4 w-4" />
            {t('addAuthorization')}
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Valid</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{validCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{expiredCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Revoked</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{revokedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Shield className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{authorizations.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Tool Card */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            {t('verificationPage')}
          </CardTitle>
          <CardDescription>
            Share the verification link with third parties to validate authorization documents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Input
              readOnly
              value={`${typeof window !== 'undefined' ? window.location.origin : ''}/authorizations/verify`}
              className="font-mono"
            />
            <Button
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/authorizations/verify`);
                toast.success('Link copied to clipboard');
              }}
            >
              <Copy className="mr-2 h-4 w-4" />
              Copy Link
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          <DataTable
            data={authorizations}
            columns={columns}
            searchPlaceholder="Search by company or code..."
            searchKey="companyName"
          />
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('addAuthorization')}</DialogTitle>
            <DialogDescription>Create a new authorization document with verification code</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('authorizationType')} *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value as AuthorizationType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="workPermit">{t('types.workPermit')}</SelectItem>
                      <SelectItem value="representation">{t('types.representation')}</SelectItem>
                      <SelectItem value="negotiation">{t('types.negotiation')}</SelectItem>
                      <SelectItem value="collection">{t('types.collection')}</SelectItem>
                      <SelectItem value="inspection">{t('types.inspection')}</SelectItem>
                      <SelectItem value="general">{t('types.general')}</SelectItem>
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
                  <Label>{t('employee')} *</Label>
                  <Input
                    value={formData.employeeName}
                    onChange={(e) => setFormData({ ...formData, employeeName: e.target.value })}
                    placeholder="Employee or representative name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('expirationDate')} *</Label>
                  <Input
                    type="date"
                    value={formData.expirationDate}
                    onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Purpose *</Label>
                <Textarea
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  placeholder="Describe the purpose of this authorization"
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>{t('signedBy')} *</Label>
                <Select
                  value={formData.signedBy}
                  onValueChange={(value) => setFormData({ ...formData, signedBy: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select signer" />
                  </SelectTrigger>
                  <SelectContent>
                    {users
                      .filter((u) => u.role === 'admin' || u.role === 'manager')
                      .map((user) => (
                        <SelectItem key={user.id} value={`${user.firstName} ${user.lastName}`}>
                          {user.firstName} {user.lastName} - {user.position}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  A unique verification code will be automatically generated for this authorization.
                  This code can be used to verify the authenticity of the document on the verification page.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit">
                <Shield className="mr-2 h-4 w-4" />
                {t('addAuthorization')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('authorizationDetails')}</DialogTitle>
          </DialogHeader>
          {selectedAuthorization && (
            <div className="space-y-6 py-4">
              {/* Header */}
              <div className="text-center border-b pb-4">
                <div className="flex justify-center mb-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Shield className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h2 className="text-xl font-bold">AUTHORIZATION DOCUMENT</h2>
                <p className="text-muted-foreground">{t(`types.${selectedAuthorization.type}`)}</p>
              </div>

              {/* Verification Code */}
              <div className="bg-muted/50 p-4 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-1">{t('verificationCode')}</p>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-2xl font-mono font-bold">{selectedAuthorization.verificationCode}</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => copyVerificationCode(selectedAuthorization.verificationCode)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('company')}</p>
                  <p className="font-medium">{selectedAuthorization.companyName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('employee')}</p>
                  <p className="font-medium">{selectedAuthorization.employeeName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('authorizationDate')}</p>
                  <p>{format(new Date(selectedAuthorization.authorizationDate), 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('expirationDate')}</p>
                  <p>{format(new Date(selectedAuthorization.expirationDate), 'MMMM d, yyyy')}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Purpose</p>
                  <p>{selectedAuthorization.purpose}</p>
                </div>
              </div>

              <Separator />

              {/* Signature */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">{t('signedBy')}</p>
                <p className="font-medium">{selectedAuthorization.signedBy}</p>
                <p className="text-xs text-muted-foreground mt-1">{t('digitalSignature')}</p>
              </div>

              {/* Status */}
              <div className="flex justify-center">
                {getStatusBadge(selectedAuthorization.status)}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              {t('generatePDF')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
