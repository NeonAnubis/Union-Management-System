'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, isSameMonth, addMonths, subMonths } from 'date-fns';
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
  Trash,
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  User,
  CheckCircle,
  XCircle,
  Building2,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Schedule, ServiceType, ScheduleStatus } from '@/types';
import { cn } from '@/lib/utils';

export default function SchedulingPage() {
  const t = useTranslations('scheduling');
  const tCommon = useTranslations('common');
  const { schedules, companies, users, addSchedule, updateSchedule, deleteSchedule } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  const [formData, setFormData] = useState({
    serviceType: 'consultation' as ServiceType,
    companyId: '',
    requestedBy: '',
    assignedTo: '',
    scheduledDate: '',
    scheduledTime: '',
    duration: '60',
    location: '',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      serviceType: 'consultation',
      companyId: '',
      requestedBy: '',
      assignedTo: '',
      scheduledDate: '',
      scheduledTime: '',
      duration: '60',
      location: '',
      notes: '',
    });
    setSelectedSchedule(null);
  };

  const handleOpenDialog = (schedule?: Schedule) => {
    if (schedule) {
      setSelectedSchedule(schedule);
      setFormData({
        serviceType: schedule.serviceType,
        companyId: schedule.companyId,
        requestedBy: schedule.requestedBy,
        assignedTo: schedule.assignedTo,
        scheduledDate: format(new Date(schedule.scheduledDate), 'yyyy-MM-dd'),
        scheduledTime: schedule.scheduledTime,
        duration: String(schedule.duration),
        location: schedule.location,
        notes: schedule.notes || '',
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

    const scheduleData = {
      serviceType: formData.serviceType,
      companyId: formData.companyId,
      companyName: company.companyName,
      requestedBy: formData.requestedBy,
      assignedTo: formData.assignedTo,
      scheduledDate: new Date(formData.scheduledDate),
      scheduledTime: formData.scheduledTime,
      duration: parseInt(formData.duration),
      location: formData.location,
      status: 'scheduled' as ScheduleStatus,
      notes: formData.notes || undefined,
    };

    if (selectedSchedule) {
      updateSchedule(selectedSchedule.id, scheduleData);
      toast.success(tCommon('success'), { description: 'Schedule updated successfully' });
    } else {
      addSchedule(scheduleData);
      toast.success(tCommon('success'), { description: 'Service scheduled successfully' });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (selectedSchedule) {
      deleteSchedule(selectedSchedule.id);
      toast.success(tCommon('success'), { description: 'Schedule deleted successfully' });
      setIsDeleteDialogOpen(false);
      setSelectedSchedule(null);
    }
  };

  const handleStatusChange = (scheduleId: string, newStatus: ScheduleStatus) => {
    updateSchedule(scheduleId, { status: newStatus });
    toast.success(tCommon('success'), { description: `Status updated to ${newStatus}` });
  };

  const getStatusBadge = (status: ScheduleStatus) => {
    const configs: Record<ScheduleStatus, { className: string }> = {
      scheduled: { className: 'bg-blue-500/10 text-blue-600' },
      confirmed: { className: 'bg-green-500/10 text-green-600' },
      in_progress: { className: 'bg-yellow-500/10 text-yellow-600' },
      completed: { className: 'bg-green-500/10 text-green-600' },
      cancelled: { className: 'bg-red-500/10 text-red-600' },
      rescheduled: { className: 'bg-orange-500/10 text-orange-600' },
      no_show: { className: 'bg-gray-500/10 text-gray-600' },
    };
    return <Badge className={configs[status].className}>{t(`statuses.${status}`)}</Badge>;
  };

  const getServiceTypeBadge = (type: ServiceType) => {
    return <Badge variant="outline">{t(`serviceTypes.${type}`)}</Badge>;
  };

  const columns = [
    {
      key: 'date',
      header: t('scheduledDate'),
      cell: (row: Schedule) => (
        <div>
          <p className="font-medium">{format(new Date(row.scheduledDate), 'MMM d, yyyy')}</p>
          <p className="text-sm text-muted-foreground">{row.scheduledTime}</p>
        </div>
      ),
    },
    {
      key: 'company',
      header: t('company'),
      cell: (row: Schedule) => (
        <div>
          <p className="font-medium">{row.companyName}</p>
          <p className="text-sm text-muted-foreground">{row.requestedBy}</p>
        </div>
      ),
    },
    {
      key: 'serviceType',
      header: t('serviceType'),
      cell: (row: Schedule) => getServiceTypeBadge(row.serviceType),
    },
    {
      key: 'assignedTo',
      header: t('assignedTo'),
      cell: (row: Schedule) => row.assignedTo,
    },
    {
      key: 'location',
      header: t('location'),
      cell: (row: Schedule) => (
        <span className="text-sm line-clamp-1">{row.location}</span>
      ),
    },
    {
      key: 'status',
      header: t('status'),
      cell: (row: Schedule) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: Schedule) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedSchedule(row);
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
              <DropdownMenuItem onClick={() => handleStatusChange(row.id, 'confirmed')}>
                <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                Confirm
              </DropdownMenuItem>
            )}
            {(row.status === 'scheduled' || row.status === 'confirmed') && (
              <DropdownMenuItem onClick={() => handleStatusChange(row.id, 'completed')}>
                <CheckCircle className="mr-2 h-4 w-4" />
                {t('complete')}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => handleStatusChange(row.id, 'cancelled')}>
              <XCircle className="mr-2 h-4 w-4 text-red-500" />
              {t('cancel')}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => {
                setSelectedSchedule(row);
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

  // Calendar rendering
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getSchedulesForDay = (day: Date) => {
    return schedules.filter((s) => isSameDay(new Date(s.scheduledDate), day));
  };

  const upcomingCount = schedules.filter((s) => s.status === 'scheduled' || s.status === 'confirmed').length;
  const todayCount = schedules.filter((s) => isToday(new Date(s.scheduledDate))).length;
  const completedCount = schedules.filter((s) => s.status === 'completed').length;

  return (
    <div className="page-bg page-bg-scheduling space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=400&fit=crop"
        heroAlt="Calendar and scheduling"
        actions={
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            {t('addSchedule')}
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('today')}</CardTitle>
            <CalendarIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('upcoming')}</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{upcomingCount}</div>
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
            <CardTitle className="text-sm font-medium">Total Services</CardTitle>
            <List className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{schedules.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* View Toggle */}
      <div className="flex justify-end">
        <div className="flex border rounded-lg">
          <Button
            variant={viewMode === 'calendar' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('calendar')}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {t('calendar')}
          </Button>
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="mr-2 h-4 w-4" />
            {t('listView')}
          </Button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{format(currentMonth, 'MMMM yyyy')}</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                  {day}
                </div>
              ))}
              {calendarDays.map((day) => {
                const daySchedules = getSchedulesForDay(day);
                return (
                  <div
                    key={day.toString()}
                    className={cn(
                      'min-h-24 border rounded-lg p-1',
                      !isSameMonth(day, currentMonth) && 'bg-muted/50',
                      isToday(day) && 'border-primary bg-primary/5'
                    )}
                  >
                    <p
                      className={cn(
                        'text-sm font-medium mb-1',
                        isToday(day) && 'text-primary'
                      )}
                    >
                      {format(day, 'd')}
                    </p>
                    <div className="space-y-1">
                      {daySchedules.slice(0, 2).map((schedule) => (
                        <button
                          key={schedule.id}
                          className="w-full text-left text-xs p-1 rounded bg-primary/10 hover:bg-primary/20 truncate"
                          onClick={() => {
                            setSelectedSchedule(schedule);
                            setIsViewDialogOpen(true);
                          }}
                        >
                          {schedule.scheduledTime} - {schedule.companyName}
                        </button>
                      ))}
                      {daySchedules.length > 2 && (
                        <p className="text-xs text-muted-foreground">+{daySchedules.length - 2} more</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <DataTable
              data={schedules}
              columns={columns}
              searchPlaceholder="Search schedules..."
              searchKey="companyName"
            />
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedSchedule ? t('editSchedule') : t('addSchedule')}
            </DialogTitle>
            <DialogDescription>
              {selectedSchedule ? 'Update schedule details' : 'Schedule a new service'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('serviceType')} *</Label>
                  <Select
                    value={formData.serviceType}
                    onValueChange={(value) => setFormData({ ...formData, serviceType: value as ServiceType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="consultation">{t('serviceTypes.consultation')}</SelectItem>
                      <SelectItem value="audit">{t('serviceTypes.audit')}</SelectItem>
                      <SelectItem value="training">{t('serviceTypes.training')}</SelectItem>
                      <SelectItem value="mediation">{t('serviceTypes.mediation')}</SelectItem>
                      <SelectItem value="inspection">{t('serviceTypes.inspection')}</SelectItem>
                      <SelectItem value="meeting">{t('serviceTypes.meeting')}</SelectItem>
                      <SelectItem value="other">{t('serviceTypes.other')}</SelectItem>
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
                  <Label>{t('requestedBy')} *</Label>
                  <Input
                    value={formData.requestedBy}
                    onChange={(e) => setFormData({ ...formData, requestedBy: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('assignedTo')} *</Label>
                  <Select
                    value={formData.assignedTo}
                    onValueChange={(value) => setFormData({ ...formData, assignedTo: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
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

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{t('scheduledDate')} *</Label>
                  <Input
                    type="date"
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('scheduledTime')} *</Label>
                  <Input
                    type="time"
                    value={formData.scheduledTime}
                    onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('duration')} (min) *</Label>
                  <Select
                    value={formData.duration}
                    onValueChange={(value) => setFormData({ ...formData, duration: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 min</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="90">1.5 hours</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="180">3 hours</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t('location')} *</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Address or meeting link"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>{t('notes')}</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit">
                {selectedSchedule ? tCommon('save') : t('addSchedule')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('scheduleDetails')}</DialogTitle>
          </DialogHeader>
          {selectedSchedule && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                {getServiceTypeBadge(selectedSchedule.serviceType)}
                {getStatusBadge(selectedSchedule.status)}
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{selectedSchedule.companyName}</p>
                    <p className="text-sm text-muted-foreground">Requested by {selectedSchedule.requestedBy}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarIcon className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p>{format(new Date(selectedSchedule.scheduledDate), 'EEEE, MMMM d, yyyy')}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedSchedule.scheduledTime} ({selectedSchedule.duration} minutes)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <p>Assigned to {selectedSchedule.assignedTo}</p>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <p>{selectedSchedule.location}</p>
                </div>

                {selectedSchedule.notes && (
                  <div className="border-t pt-3">
                    <p className="text-sm text-muted-foreground mb-1">{t('notes')}</p>
                    <p>{selectedSchedule.notes}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            <Button onClick={() => handleOpenDialog(selectedSchedule!)}>
              <Edit className="mr-2 h-4 w-4" />
              {tCommon('edit')}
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
              Are you sure you want to delete this schedule? This action cannot be undone.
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
