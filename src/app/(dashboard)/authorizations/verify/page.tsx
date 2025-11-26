'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Shield,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Building2,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Authorization } from '@/types';

export default function VerifyAuthorizationPage() {
  const t = useTranslations('authorizations');
  const { authorizations } = useAppStore();

  const [verificationCode, setVerificationCode] = useState('');
  const [searchResult, setSearchResult] = useState<Authorization | null | 'not_found'>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const found = authorizations.find(
      (a) => a.verificationCode.toLowerCase() === verificationCode.toLowerCase()
    );

    setSearchResult(found || 'not_found');
    setIsSearching(false);
  };

  const getStatusIcon = (status: Authorization['status']) => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="h-16 w-16 text-green-500" />;
      case 'expired':
        return <Clock className="h-16 w-16 text-orange-500" />;
      case 'revoked':
        return <XCircle className="h-16 w-16 text-red-500" />;
    }
  };

  const getStatusMessage = (status: Authorization['status']) => {
    switch (status) {
      case 'valid':
        return { title: t('validDocument'), className: 'text-green-600' };
      case 'expired':
        return { title: t('expiredDocument'), className: 'text-orange-600' };
      case 'revoked':
        return { title: t('invalidDocument'), className: 'text-red-600' };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 py-12">
      <div className="container max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">{t('verificationPage')}</h1>
          <p className="text-muted-foreground">
            Enter the verification code to validate an authorization document
          </p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{t('verifyCode')}</CardTitle>
            <CardDescription>{t('enterCode')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerify} className="flex gap-4">
              <Input
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                placeholder="AUTH-2025-001-XXXX"
                className="font-mono text-lg"
                required
              />
              <Button type="submit" disabled={isSearching}>
                {isSearching ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    {t('verifyButton')}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Result */}
        {searchResult && (
          <Card className="animate-fade-in">
            <CardContent className="pt-6">
              {searchResult === 'not_found' ? (
                <div className="text-center py-8">
                  <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-red-600 mb-2">{t('invalidDocument')}</h2>
                  <p className="text-muted-foreground">
                    No authorization document found with this verification code.
                    Please check the code and try again.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Status Header */}
                  <div className="text-center">
                    {getStatusIcon(searchResult.status)}
                    <h2 className={`text-2xl font-bold mt-4 ${getStatusMessage(searchResult.status).className}`}>
                      {getStatusMessage(searchResult.status).title}
                    </h2>
                    <Badge
                      className={
                        searchResult.status === 'valid'
                          ? 'bg-green-500/10 text-green-600 mt-2'
                          : searchResult.status === 'expired'
                          ? 'bg-orange-500/10 text-orange-600 mt-2'
                          : 'bg-red-500/10 text-red-600 mt-2'
                      }
                    >
                      {searchResult.status.toUpperCase()}
                    </Badge>
                  </div>

                  <Separator />

                  {/* Document Details */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">{t('documentInfo')}</h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('verificationCode')}</p>
                        <p className="font-mono font-bold">{searchResult.verificationCode}</p>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('authorizationType')}</p>
                        <p className="font-medium">{t(`types.${searchResult.type}`)}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">{t('company')}</p>
                      </div>
                      <p className="font-medium">{searchResult.companyName}</p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('employee')}</p>
                        <p className="font-medium">{searchResult.employeeName}</p>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('authorizedBy')}</p>
                        <p className="font-medium">{searchResult.authorizedBy}</p>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('authorizationDate')}</p>
                        <p className="font-medium">
                          {format(new Date(searchResult.authorizationDate), 'MMMM d, yyyy')}
                        </p>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('expirationDate')}</p>
                        <p className="font-medium">
                          {format(new Date(searchResult.expirationDate), 'MMMM d, yyyy')}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Purpose</p>
                      <p>{searchResult.purpose}</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Signature */}
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">{t('signedBy')}</p>
                    <p className="font-semibold text-lg">{searchResult.signedBy}</p>
                    <p className="text-xs text-muted-foreground mt-1">{t('digitalSignature')}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer Info */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>This verification system is provided by the Union Management System.</p>
          <p>For questions or concerns, please contact the union office.</p>
        </div>
      </div>
    </div>
  );
}
