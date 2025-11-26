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
import { Textarea } from '@/components/ui/textarea';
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
  Edit,
  Trash,
  MapPin,
  Calendar,
  User,
  Camera,
  CheckCircle,
  Clock,
  Smartphone,
  Cloud,
  CloudOff,
  FileText,
  Building2,
  Navigation,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Visit, VisitType } from '@/types';

export default function VisitsPage() {
  const t = useTranslations('visits');
  const tCommon = useTranslations('common');
  const { visits, companies, users, addVisit, updateVisit, deleteVisit } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  const [formData, setFormData] = useState({
    companyId: '',
    visitDate: '',
    visitTime: '',
    visitType: 'routine' as VisitType,
    purpose: '',
    visitedBy: '',
    contactPerson: '',
    notes: '',
    followUp: false,
    followUpDate: '',
    followUpNotes: '',
  });

  const resetForm = () => {
    setFormData({
      companyId: '',
      visitDate: '',
      visitTime: '',
      visitType: 'routine',
      purpose: '',
      visitedBy: '',
      contactPerson: '',
      notes: '',
      followUp: false,
      followUpDate: '',
      followUpNotes: '',
    });
    setSelectedVisit(null);
  };

  const handleOpenDialog = (visit?: Visit) => {
    if (visit) {
      setSelectedVisit(visit);
      setFormData({
        companyId: visit.companyId,
        visitDate: format(new Date(visit.visitDate), 'yyyy-MM-dd'),
        visitTime: visit.visitTime,
        visitType: visit.visitType,
        purpose: visit.purpose,
        visitedBy: visit.visitedBy,
        contactPerson: visit.contactPerson,
        notes: visit.notes,
        followUp: visit.followUp,
        followUpDate: visit.followUpDate ? format(new Date(visit.followUpDate), 'yyyy-MM-dd') : '',
        followUpNotes: visit.followUpNotes || '',
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const company = companies.find((c) => c.id === formData.companyId);
    if (!company) return;

    const visitData = {
      companyId: formData.companyId,
      companyName: company.companyName,
      visitDate: new Date(formData.visitDate),
      visitTime: formData.visitTime,
      visitType: formData.visitType,
      purpose: formData.purpose,
      visitedBy: formData.visitedBy,
      contactPerson: formData.contactPerson,
      notes: formData.notes,
      photos: selectedVisit?.photos || [],
      status: selectedVisit?.status || ('scheduled' as const),
      followUp: formData.followUp,
      followUpDate: formData.followUpDate ? new Date(formData.followUpDate) : undefined,
      followUpNotes: formData.followUpNotes || undefined,
      syncStatus: 'synced' as const,
    };

    if (selectedVisit) {
      updateVisit(selectedVisit.id, visitData);
      toast.success(tCommon('success'), { description: 'Visit updated successfully' });
    } else {
      addVisit(visitData);
      toast.success(tCommon('success'), { description: 'Visit recorded successfully' });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (selectedVisit) {
      deleteVisit(selectedVisit.id);
      toast.success(tCommon('success'), { description: 'Visit deleted successfully' });
      setIsDeleteDialogOpen(false);
      setSelectedVisit(null);
    }
  };

  const handleCompleteVisit = (visitId: string) => {
    updateVisit(visitId, { status: 'completed' });
    toast.success(tCommon('success'), { description: 'Visit marked as completed' });
  };

  const getStatusBadge = (status: Visit['status']) => {
    const configs: Record<Visit['status'], { icon: typeof CheckCircle; className: string }> = {
      scheduled: { icon: Clock, className: 'bg-blue-500/10 text-blue-600' },
      completed: { icon: CheckCircle, className: 'bg-green-500/10 text-green-600' },
      cancelled: { icon: Clock, className: 'bg-red-500/10 text-red-600' },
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

  const getSyncBadge = (syncStatus: Visit['syncStatus']) => {
    return syncStatus === 'synced' ? (
      <Badge variant="outline" className="text-green-600">
        <Cloud className="mr-1 h-3 w-3" />
        {t('synced')}
      </Badge>
    ) : (
      <Badge variant="outline" className="text-orange-600">
        <CloudOff className="mr-1 h-3 w-3" />
        {t('pending')}
      </Badge>
    );
  };

  const filteredVisits = visits.filter((v) => {
    if (filterType !== 'all' && v.visitType !== filterType) return false;
    return true;
  });

  const columns = [
    {
      key: 'date',
      header: t('visitDate'),
      cell: (row: Visit) => (
        <div>
          <p className="font-medium">{format(new Date(row.visitDate), 'MMM d, yyyy')}</p>
          <p className="text-sm text-muted-foreground">{row.visitTime}</p>
        </div>
      ),
    },
    {
      key: 'company',
      header: t('company'),
      cell: (row: Visit) => (
        <div>
          <p className="font-medium">{row.companyName}</p>
          <p className="text-sm text-muted-foreground">{row.contactPerson}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('visitType'),
      cell: (row: Visit) => <Badge variant="outline">{t(`types.${row.visitType}`)}</Badge>,
    },
    {
      key: 'visitedBy',
      header: t('visitedBy'),
      cell: (row: Visit) => row.visitedBy,
    },
    {
      key: 'status',
      header: t('status'),
      cell: (row: Visit) => getStatusBadge(row.status),
    },
    {
      key: 'sync',
      header: t('syncStatus'),
      cell: (row: Visit) => getSyncBadge(row.syncStatus),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: Visit) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedVisit(row);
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
            {row.status === 'scheduled' && (
              <DropdownMenuItem onClick={() => handleCompleteVisit(row.id)}>
                <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                {t('complete')}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => {
                setSelectedVisit(row);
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

  const completedCount = visits.filter((v) => v.status === 'completed').length;
  const scheduledCount = visits.filter((v) => v.status === 'scheduled').length;
  const followUpCount = visits.filter((v) => v.followUp).length;

  return (
    <div className="page-bg page-bg-visits space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1200&h=400&fit=crop"
        heroAlt="Business meeting and workplace visit"
        actions={
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            {t('addVisit')}
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <MapPin className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visits.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{scheduledCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('followUp')}</CardTitle>
            <Calendar className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{followUpCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile App Card */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            {t('mobileApp')}
          </CardTitle>
          <CardDescription>
            Record visits on the go with GPS location and photo attachments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-green-600">
              <Cloud className="mr-1 h-3 w-3" />
              All visits synced
            </Badge>
            <span className="text-sm text-muted-foreground">
              Last sync: {format(new Date(), 'MMM d, HH:mm')}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Filters & Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Visit Records</CardTitle>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tCommon('all')}</SelectItem>
              <SelectItem value="routine">{t('types.routine')}</SelectItem>
              <SelectItem value="inspection">{t('types.inspection')}</SelectItem>
              <SelectItem value="followUp">{t('types.followUp')}</SelectItem>
              <SelectItem value="complaint">{t('types.complaint')}</SelectItem>
              <SelectItem value="orientation">{t('types.orientation')}</SelectItem>
              <SelectItem value="audit">{t('types.audit')}</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <DataTable
            data={filteredVisits}
            columns={columns}
            searchPlaceholder="Search visits..."
            searchKey="companyName"
          />
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedVisit ? t('editVisit') : t('addVisit')}</DialogTitle>
            <DialogDescription>
              {selectedVisit ? 'Update visit details' : 'Record a new visit'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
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
                <div className="space-y-2">
                  <Label>{t('visitType')} *</Label>
                  <Select
                    value={formData.visitType}
                    onValueChange={(value) => setFormData({ ...formData, visitType: value as VisitType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="routine">{t('types.routine')}</SelectItem>
                      <SelectItem value="inspection">{t('types.inspection')}</SelectItem>
                      <SelectItem value="followUp">{t('types.followUp')}</SelectItem>
                      <SelectItem value="complaint">{t('types.complaint')}</SelectItem>
                      <SelectItem value="orientation">{t('types.orientation')}</SelectItem>
                      <SelectItem value="audit">{t('types.audit')}</SelectItem>
                      <SelectItem value="other">{t('types.other')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{t('visitDate')} *</Label>
                  <Input
                    type="date"
                    value={formData.visitDate}
                    onChange={(e) => setFormData({ ...formData, visitDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('visitTime')} *</Label>
                  <Input
                    type="time"
                    value={formData.visitTime}
                    onChange={(e) => setFormData({ ...formData, visitTime: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('visitedBy')} *</Label>
                  <Select
                    value={formData.visitedBy}
                    onValueChange={(value) => setFormData({ ...formData, visitedBy: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.filter((u) => u.status === 'active').map((user) => (
                        <SelectItem key={user.id} value={`${user.firstName} ${user.lastName}`}>
                          {user.firstName} {user.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('contactPerson')} *</Label>
                  <Input
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('purpose')} *</Label>
                  <Input
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t('notes')}</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={4}
                  placeholder="Enter visit notes..."
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="followUp"
                    checked={formData.followUp}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, followUp: checked as boolean })
                    }
                  />
                  <Label htmlFor="followUp" className="cursor-pointer">
                    {t('followUp')}
                  </Label>
                </div>

                {formData.followUp && (
                  <div className="grid grid-cols-2 gap-4 pl-6">
                    <div className="space-y-2">
                      <Label>{t('followUpDate')}</Label>
                      <Input
                        type="date"
                        value={formData.followUpDate}
                        onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t('followUpNotes')}</Label>
                      <Input
                        value={formData.followUpNotes}
                        onChange={(e) => setFormData({ ...formData, followUpNotes: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit">
                {selectedVisit ? tCommon('save') : t('addVisit')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('visitDetails')}</DialogTitle>
          </DialogHeader>
          {selectedVisit && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                {getStatusBadge(selectedVisit.status)}
                {getSyncBadge(selectedVisit.syncStatus)}
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{selectedVisit.companyName}</p>
                    <p className="text-sm text-muted-foreground">
                      Contact: {selectedVisit.contactPerson}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p>{format(new Date(selectedVisit.visitDate), 'EEEE, MMMM d, yyyy')}</p>
                    <p className="text-sm text-muted-foreground">{selectedVisit.visitTime}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <p>Visited by {selectedVisit.visitedBy}</p>
                </div>

                {selectedVisit.location && (
                  <div className="flex items-center gap-3">
                    <Navigation className="h-5 w-5 text-muted-foreground" />
                    <p className="text-sm">
                      GPS: {selectedVisit.location.latitude.toFixed(4)},{' '}
                      {selectedVisit.location.longitude.toFixed(4)}
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-1">{t('purpose')}</p>
                <p>{selectedVisit.purpose}</p>
              </div>

              {selectedVisit.notes && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('notes')}</p>
                  <p className="whitespace-pre-wrap">{selectedVisit.notes}</p>
                </div>
              )}

              {selectedVisit.followUp && (
                <div className="bg-orange-500/10 p-3 rounded-lg">
                  <p className="text-sm font-medium text-orange-600 mb-1">{t('followUp')}</p>
                  {selectedVisit.followUpDate && (
                    <p className="text-sm">
                      Date: {format(new Date(selectedVisit.followUpDate), 'MMMM d, yyyy')}
                    </p>
                  )}
                  {selectedVisit.followUpNotes && (
                    <p className="text-sm">{selectedVisit.followUpNotes}</p>
                  )}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            <Button onClick={() => handleOpenDialog(selectedVisit!)}>
              <Edit className="mr-2 h-4 w-4" />
              {tCommon('edit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tCommon('confirm')}</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this visit record? This action cannot be undone.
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
