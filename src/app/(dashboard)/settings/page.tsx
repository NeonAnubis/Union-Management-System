'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  Building2,
  DollarSign,
  Bell,
  Plug,
  Palette,
  Shield,
  Save,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { locales, localeNames, type Locale } from '@/i18n/config';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tCommon = useTranslations('common');
  const { theme, setTheme } = useTheme();
  const { settings, updateSettings } = useAppStore();

  const [showApiKey, setShowApiKey] = useState(false);
  const [formData, setFormData] = useState({
    // Organization
    organizationName: settings.organization.name,
    organizationPhone: settings.organization.phone,
    organizationEmail: settings.organization.email,
    organizationWebsite: settings.organization.website || '',
    organizationTaxId: settings.organization.taxId,
    organizationStreet: settings.organization.address.street,
    organizationNumber: settings.organization.address.number,
    organizationComplement: settings.organization.address.complement || '',
    organizationNeighborhood: settings.organization.address.neighborhood,
    organizationCity: settings.organization.address.city,
    organizationState: settings.organization.address.state,
    organizationZipCode: settings.organization.address.zipCode,

    // Financial
    defaultCurrency: settings.financial.defaultCurrency,
    fiscalYearStart: String(settings.financial.fiscalYearStart),
    lateFeePercentage: String(settings.financial.lateFeePercentage),
    interestRate: String(settings.financial.interestRate),
    gracePeriod: String(settings.financial.gracePeriod),

    // Notifications
    emailNotifications: settings.notifications.emailNotifications,
    smsNotifications: settings.notifications.smsNotifications,
    paymentReminders: settings.notifications.paymentReminders,
    reminderDays: settings.notifications.reminderDays.join(', '),

    // Integration
    sicoobApiKey: settings.integration.sicoobApiKey || '',
    sicoobAccountNumber: settings.integration.sicoobAccountNumber || '',
    sicoobAgency: settings.integration.sicoobAgency || '',
    webhookUrl: settings.integration.webhookUrl || '',

    // Appearance
    language: settings.appearance.language,
    dateFormat: settings.appearance.dateFormat,
    timeFormat: settings.appearance.timeFormat,

    // Security
    twoFactorEnabled: false,
    sessionTimeout: '30',
  });

  const handleSave = (section: string) => {
    // Simulate save
    toast.success(tCommon('success'), { description: `${section} settings saved successfully` });
  };

  const handleLocaleChange = (locale: Locale) => {
    document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=31536000`;
    window.location.reload();
  };

  return (
    <div className="page-bg page-bg-settings space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=400&fit=crop"
        heroAlt="System settings and configuration"
      />

      <Tabs defaultValue="organization" className="space-y-6">
        <TabsList className="flex flex-wrap h-auto gap-2">
          <TabsTrigger value="organization" className="gap-2">
            <Building2 className="h-4 w-4" />
            {t('organization')}
          </TabsTrigger>
          <TabsTrigger value="financial" className="gap-2">
            <DollarSign className="h-4 w-4" />
            {t('financial')}
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            {t('notifications')}
          </TabsTrigger>
          <TabsTrigger value="integration" className="gap-2">
            <Plug className="h-4 w-4" />
            {t('integration')}
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="h-4 w-4" />
            {t('appearance')}
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            {t('security')}
          </TabsTrigger>
        </TabsList>

        {/* Organization Settings */}
        <TabsContent value="organization">
          <Card>
            <CardHeader>
              <CardTitle>{t('organization')}</CardTitle>
              <CardDescription>Configure your organization details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('organizationName')}</Label>
                  <Input
                    value={formData.organizationName}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('taxId')}</Label>
                  <Input
                    value={formData.organizationTaxId}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationTaxId: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>{t('phone')}</Label>
                  <Input
                    value={formData.organizationPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationPhone: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('email')}</Label>
                  <Input
                    type="email"
                    value={formData.organizationEmail}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationEmail: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('website')}</Label>
                  <Input
                    value={formData.organizationWebsite}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationWebsite: e.target.value })
                    }
                  />
                </div>
              </div>

              <Separator />

              <h4 className="font-medium">{t('address')}</h4>
              <div className="grid gap-4 md:grid-cols-4">
                <div className="md:col-span-2 space-y-2">
                  <Label>Street</Label>
                  <Input
                    value={formData.organizationStreet}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationStreet: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Number</Label>
                  <Input
                    value={formData.organizationNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationNumber: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Complement</Label>
                  <Input
                    value={formData.organizationComplement}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationComplement: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label>Neighborhood</Label>
                  <Input
                    value={formData.organizationNeighborhood}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationNeighborhood: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    value={formData.organizationCity}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationCity: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>State</Label>
                  <Input
                    value={formData.organizationState}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationState: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>ZIP Code</Label>
                  <Input
                    value={formData.organizationZipCode}
                    onChange={(e) =>
                      setFormData({ ...formData, organizationZipCode: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('Organization')}>
                  <Save className="mr-2 h-4 w-4" />
                  {tCommon('save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Settings */}
        <TabsContent value="financial">
          <Card>
            <CardHeader>
              <CardTitle>{t('financial')}</CardTitle>
              <CardDescription>Configure financial parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('defaultCurrency')}</Label>
                  <Select
                    value={formData.defaultCurrency}
                    onValueChange={(value) =>
                      setFormData({ ...formData, defaultCurrency: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRL">BRL - Brazilian Real</SelectItem>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('fiscalYear')}</Label>
                  <Select
                    value={formData.fiscalYearStart}
                    onValueChange={(value) =>
                      setFormData({ ...formData, fiscalYearStart: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">January</SelectItem>
                      <SelectItem value="4">April</SelectItem>
                      <SelectItem value="7">July</SelectItem>
                      <SelectItem value="10">October</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>{t('lateFeePercentage')} (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.lateFeePercentage}
                    onChange={(e) =>
                      setFormData({ ...formData, lateFeePercentage: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('interestRate')} (% per month)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.interestRate}
                    onChange={(e) =>
                      setFormData({ ...formData, interestRate: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('gracePeriod')}</Label>
                  <Input
                    type="number"
                    value={formData.gracePeriod}
                    onChange={(e) =>
                      setFormData({ ...formData, gracePeriod: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('Financial')}>
                  <Save className="mr-2 h-4 w-4" />
                  {tCommon('save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>{t('notifications')}</CardTitle>
              <CardDescription>Configure notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>{t('emailNotifications')}</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    checked={formData.emailNotifications}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, emailNotifications: checked })
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label>{t('smsNotifications')}</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via SMS
                    </p>
                  </div>
                  <Switch
                    checked={formData.smsNotifications}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, smsNotifications: checked })
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label>{t('paymentReminders')}</Label>
                    <p className="text-sm text-muted-foreground">
                      Send automatic payment reminders
                    </p>
                  </div>
                  <Switch
                    checked={formData.paymentReminders}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, paymentReminders: checked })
                    }
                  />
                </div>

                {formData.paymentReminders && (
                  <div className="space-y-2 ml-4">
                    <Label>{t('reminderDays')}</Label>
                    <Input
                      value={formData.reminderDays}
                      onChange={(e) =>
                        setFormData({ ...formData, reminderDays: e.target.value })
                      }
                      placeholder="7, 3, 1"
                    />
                    <p className="text-sm text-muted-foreground">
                      Days before due date (comma separated)
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('Notifications')}>
                  <Save className="mr-2 h-4 w-4" />
                  {tCommon('save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integration Settings */}
        <TabsContent value="integration">
          <Card>
            <CardHeader>
              <CardTitle>{t('integration')}</CardTitle>
              <CardDescription>Configure Sicoob bank integration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('sicoobAgency')}</Label>
                  <Input
                    value={formData.sicoobAgency}
                    onChange={(e) =>
                      setFormData({ ...formData, sicoobAgency: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('sicoobAccountNumber')}</Label>
                  <Input
                    value={formData.sicoobAccountNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, sicoobAccountNumber: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t('sicoobApiKey')}</Label>
                <div className="flex gap-2">
                  <Input
                    type={showApiKey ? 'text' : 'password'}
                    value={formData.sicoobApiKey}
                    onChange={(e) =>
                      setFormData({ ...formData, sicoobApiKey: e.target.value })
                    }
                    className="font-mono"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t('webhookUrl')}</Label>
                <Input
                  value={formData.webhookUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, webhookUrl: e.target.value })
                  }
                  placeholder="https://api.yoursite.com/webhooks/sicoob"
                />
                <p className="text-sm text-muted-foreground">
                  URL to receive payment notifications from Sicoob
                </p>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('Integration')}>
                  <Save className="mr-2 h-4 w-4" />
                  {tCommon('save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>{t('appearance')}</CardTitle>
              <CardDescription>Customize the look and feel</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('theme')}</Label>
                  <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">{tCommon('lightMode')}</SelectItem>
                      <SelectItem value="dark">{tCommon('darkMode')}</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('language')}</Label>
                  <Select
                    value={formData.language}
                    onValueChange={(value) => handleLocaleChange(value as Locale)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {locales.map((locale) => (
                        <SelectItem key={locale} value={locale}>
                          {localeNames[locale]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('dateFormat')}</Label>
                  <Select
                    value={formData.dateFormat}
                    onValueChange={(value) =>
                      setFormData({ ...formData, dateFormat: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('timeFormat')}</Label>
                  <Select
                    value={formData.timeFormat}
                    onValueChange={(value) =>
                      setFormData({ ...formData, timeFormat: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="24h">24-hour</SelectItem>
                      <SelectItem value="12h">12-hour (AM/PM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('Appearance')}>
                  <Save className="mr-2 h-4 w-4" />
                  {tCommon('save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>{t('security')}</CardTitle>
              <CardDescription>Configure security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>{t('twoFactor')}</Label>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Switch
                  checked={formData.twoFactorEnabled}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, twoFactorEnabled: checked })
                  }
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>{t('sessionTimeout')} (minutes)</Label>
                <Select
                  value={formData.sessionTimeout}
                  onValueChange={(value) =>
                    setFormData({ ...formData, sessionTimeout: value })
                  }
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>{t('passwordPolicy')}</Label>
                <div className="space-y-2 text-sm">
                  <p className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Minimum 8 characters
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    At least one uppercase letter
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    At least one number
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    At least one special character
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('Security')}>
                  <Save className="mr-2 h-4 w-4" />
                  {tCommon('save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
