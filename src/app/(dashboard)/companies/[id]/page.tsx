'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Globe,
  Users,
  Calendar,
  FileText,
  DollarSign,
  Edit,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';

export default function CompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const t = useTranslations('companies');
  const tCommon = useTranslations('common');
  const { companies, contributions, visits } = useAppStore();

  const company = companies.find((c) => c.id === params.id);

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p className="text-muted-foreground">Company not found</p>
        <Button variant="link" onClick={() => router.push('/companies')}>
          Go back to companies
        </Button>
      </div>
    );
  }

  const companyContributions = contributions.filter((c) => c.companyId === company.id);
  const companyVisits = visits.filter((v) => v.companyId === company.id);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500/10 text-green-600">{tCommon('active')}</Badge>;
      case 'inactive':
        return <Badge variant="secondary">{tCommon('inactive')}</Badge>;
      case 'suspended':
        return <Badge variant="destructive">Suspended</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="page-bg page-bg-companies space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/companies')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <PageHeader
          title={company.companyName}
          subtitle={company.tradeName}
          actions={
            <Button>
              <Edit className="mr-2 h-4 w-4" />
              {t('editCompany')}
            </Button>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{t('companyDetails')}</CardTitle>
                {getStatusBadge(company.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">{t('cnpj')}</p>
                  <p className="font-mono">{company.cnpj}</p>
                </div>
                {company.stateRegistration && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t('stateRegistration')}</p>
                    <p>{company.stateRegistration}</p>
                  </div>
                )}
                {company.municipalRegistration && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t('municipalRegistration')}</p>
                    <p>{company.municipalRegistration}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">{t('sector')}</p>
                  <p>{company.sector}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('category')}</p>
                  <Badge variant="outline">{company.category.toUpperCase()}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('employees')}</p>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>{company.employees}</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {t('address')}
                </h4>
                <p>
                  {company.address.street}, {company.address.number}
                  {company.address.complement && ` - ${company.address.complement}`}
                </p>
                <p>
                  {company.address.neighborhood}, {company.address.city} - {company.address.state}
                </p>
                <p>{company.address.zipCode}</p>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-3">Company Contact</h4>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {company.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      {company.email}
                    </p>
                    {company.website && (
                      <p className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        {company.website}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-3">{t('contactPerson')}</h4>
                  <div className="space-y-2 text-sm">
                    <p>{company.contactPerson}</p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {company.contactPhone}
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      {company.contactEmail}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for History */}
          <Card>
            <CardContent className="pt-6">
              <Tabs defaultValue="contributions">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="contributions">
                    <DollarSign className="mr-2 h-4 w-4" />
                    {t('contributions')}
                  </TabsTrigger>
                  <TabsTrigger value="visits">
                    <MapPin className="mr-2 h-4 w-4" />
                    Visits
                  </TabsTrigger>
                  <TabsTrigger value="documents">
                    <FileText className="mr-2 h-4 w-4" />
                    {t('documents')}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="contributions" className="mt-4">
                  {companyContributions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No contributions found</p>
                  ) : (
                    <div className="space-y-3">
                      {companyContributions.map((contribution) => (
                        <div
                          key={contribution.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{contribution.reference}</p>
                            <p className="text-sm text-muted-foreground">
                              {contribution.period} - Due: {format(new Date(contribution.dueDate), 'MMM d, yyyy')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{formatCurrency(contribution.amount)}</p>
                            <Badge
                              variant={
                                contribution.status === 'paid'
                                  ? 'default'
                                  : contribution.status === 'overdue'
                                  ? 'destructive'
                                  : 'secondary'
                              }
                            >
                              {contribution.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="visits" className="mt-4">
                  {companyVisits.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No visits recorded</p>
                  ) : (
                    <div className="space-y-3">
                      {companyVisits.map((visit) => (
                        <div
                          key={visit.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{visit.visitType}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(visit.visitDate), 'MMM d, yyyy')} at {visit.visitTime}
                            </p>
                            <p className="text-sm text-muted-foreground">By: {visit.visitedBy}</p>
                          </div>
                          <Badge variant={visit.status === 'completed' ? 'default' : 'secondary'}>
                            {visit.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="documents" className="mt-4">
                  {company.documents.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No documents uploaded</p>
                  ) : (
                    <div className="space-y-3">
                      {company.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{doc.name}</p>
                              <p className="text-sm text-muted-foreground">{doc.type}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            Download
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('memberSince')}</p>
                  <p className="font-medium">{format(new Date(company.memberSince), 'MMMM d, yyyy')}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-2">Total Contributions</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(
                    companyContributions
                      .filter((c) => c.status === 'paid')
                      .reduce((sum, c) => sum + c.amount, 0)
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Pending Payments</p>
                <p className="text-xl font-bold text-orange-500">
                  {formatCurrency(
                    companyContributions
                      .filter((c) => c.status === 'pending' || c.status === 'overdue')
                      .reduce((sum, c) => sum + c.amount, 0)
                  )}
                </p>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-2">Total Visits</p>
                <p className="text-xl font-bold">{companyVisits.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push('/payments')}>
                <DollarSign className="mr-2 h-4 w-4" />
                Generate Payment Slip
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push('/scheduling')}>
                <Calendar className="mr-2 h-4 w-4" />
                Schedule Visit
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push('/authorizations')}>
                <FileText className="mr-2 h-4 w-4" />
                Create Authorization
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
