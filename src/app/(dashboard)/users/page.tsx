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
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  Users,
  Shield,
  UserCheck,
  UserX,
  Key,
  Settings,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { User, UserRole, PermissionModule, PermissionAction } from '@/types';

const allModules: PermissionModule[] = [
  'companies',
  'agreements',
  'forms',
  'scheduling',
  'authorizations',
  'financial',
  'payments',
  'visits',
  'users',
  'reports',
  'settings',
];

const allActions: PermissionAction[] = ['view', 'create', 'edit', 'delete', 'export', 'approve'];

export default function UsersPage() {
  const t = useTranslations('users');
  const tCommon = useTranslations('common');
  const { users, addUser, updateUser, deleteUser } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPermissionsDialogOpen, setIsPermissionsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filterRole, setFilterRole] = useState<string>('all');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'employee' as UserRole,
    department: '',
    position: '',
    status: 'active' as 'active' | 'inactive',
  });

  const [permissions, setPermissions] = useState<Record<PermissionModule, PermissionAction[]>>({
    companies: [],
    agreements: [],
    forms: [],
    scheduling: [],
    authorizations: [],
    financial: [],
    payments: [],
    visits: [],
    users: [],
    reports: [],
    settings: [],
  });

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: 'employee',
      department: '',
      position: '',
      status: 'active',
    });
    setSelectedUser(null);
  };

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        department: user.department,
        position: user.position,
        status: user.status,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleOpenPermissions = (user: User) => {
    setSelectedUser(user);
    const perms: Record<PermissionModule, PermissionAction[]> = {
      companies: [],
      agreements: [],
      forms: [],
      scheduling: [],
      authorizations: [],
      financial: [],
      payments: [],
      visits: [],
      users: [],
      reports: [],
      settings: [],
    };
    user.permissions.forEach((p) => {
      perms[p.module] = p.actions;
    });
    setPermissions(perms);
    setIsPermissionsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const defaultPermissions = getDefaultPermissions(formData.role);

    const userData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      department: formData.department,
      position: formData.position,
      status: formData.status,
      permissions: selectedUser?.permissions || defaultPermissions,
    };

    if (selectedUser) {
      updateUser(selectedUser.id, userData);
      toast.success(tCommon('success'), { description: 'User updated successfully' });
    } else {
      addUser(userData);
      toast.success(tCommon('success'), { description: 'User added successfully' });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleSavePermissions = () => {
    if (!selectedUser) return;

    const permissionsArray = allModules
      .filter((module) => permissions[module].length > 0)
      .map((module) => ({
        module,
        actions: permissions[module],
      }));

    updateUser(selectedUser.id, { permissions: permissionsArray });
    toast.success(tCommon('success'), { description: 'Permissions updated successfully' });
    setIsPermissionsDialogOpen(false);
  };

  const handleDelete = () => {
    if (selectedUser) {
      deleteUser(selectedUser.id);
      toast.success(tCommon('success'), { description: 'User deleted successfully' });
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
    }
  };

  const handleToggleStatus = (user: User) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    updateUser(user.id, { status: newStatus });
    toast.success(tCommon('success'), {
      description: `User ${newStatus === 'active' ? 'activated' : 'deactivated'}`,
    });
  };

  const getDefaultPermissions = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return allModules.map((module) => ({ module, actions: allActions }));
      case 'manager':
        return allModules.map((module) => ({
          module,
          actions: ['view', 'create', 'edit', 'export'] as PermissionAction[],
        }));
      case 'employee':
        return [
          { module: 'companies' as PermissionModule, actions: ['view', 'create', 'edit'] as PermissionAction[] },
          { module: 'scheduling' as PermissionModule, actions: ['view', 'create', 'edit'] as PermissionAction[] },
          { module: 'visits' as PermissionModule, actions: ['view', 'create', 'edit'] as PermissionAction[] },
        ];
      default:
        return [{ module: 'companies' as PermissionModule, actions: ['view'] as PermissionAction[] }];
    }
  };

  const togglePermission = (module: PermissionModule, action: PermissionAction) => {
    setPermissions((prev) => {
      const current = prev[module];
      if (current.includes(action)) {
        return { ...prev, [module]: current.filter((a) => a !== action) };
      } else {
        return { ...prev, [module]: [...current, action] };
      }
    });
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getRoleBadge = (role: UserRole) => {
    const configs: Record<UserRole, string> = {
      admin: 'bg-red-500/10 text-red-600',
      manager: 'bg-blue-500/10 text-blue-600',
      employee: 'bg-green-500/10 text-green-600',
      auditor: 'bg-purple-500/10 text-purple-600',
      viewer: 'bg-gray-500/10 text-gray-600',
    };
    return <Badge className={configs[role]}>{t(`roles.${role}`)}</Badge>;
  };

  const getStatusBadge = (status: User['status']) => {
    return status === 'active' ? (
      <Badge className="bg-green-500/10 text-green-600">
        <CheckCircle className="mr-1 h-3 w-3" />
        {tCommon('active')}
      </Badge>
    ) : (
      <Badge variant="secondary">
        <XCircle className="mr-1 h-3 w-3" />
        {tCommon('inactive')}
      </Badge>
    );
  };

  const filteredUsers = users.filter((u) => {
    if (filterRole !== 'all' && u.role !== filterRole) return false;
    return true;
  });

  const columns = [
    {
      key: 'name',
      header: t('firstName'),
      cell: (row: User) => (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={row.avatar} />
            <AvatarFallback>{getInitials(row.firstName, row.lastName)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">
              {row.firstName} {row.lastName}
            </p>
            <p className="text-sm text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: t('role'),
      cell: (row: User) => getRoleBadge(row.role),
    },
    {
      key: 'department',
      header: t('department'),
      cell: (row: User) => (
        <div>
          <p>{row.department}</p>
          <p className="text-sm text-muted-foreground">{row.position}</p>
        </div>
      ),
    },
    {
      key: 'lastLogin',
      header: t('lastLogin'),
      cell: (row: User) => format(new Date(row.lastLogin), 'MMM d, HH:mm'),
    },
    {
      key: 'status',
      header: t('status'),
      cell: (row: User) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: tCommon('actions'),
      cell: (row: User) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setSelectedUser(row);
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
            <DropdownMenuItem onClick={() => handleOpenPermissions(row)}>
              <Shield className="mr-2 h-4 w-4" />
              {t('editPermissions')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleToggleStatus(row)}>
              {row.status === 'active' ? (
                <>
                  <UserX className="mr-2 h-4 w-4" />
                  {t('deactivate')}
                </>
              ) : (
                <>
                  <UserCheck className="mr-2 h-4 w-4" />
                  {t('activate')}
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Key className="mr-2 h-4 w-4" />
              {t('resetPassword')}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => {
                setSelectedUser(row);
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

  const activeCount = users.filter((u) => u.status === 'active').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  return (
    <div className="page-bg page-bg-users space-y-6 animate-fade-in">
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        heroImage="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=400&fit=crop"
        heroAlt="Team collaboration and users"
        actions={
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            {t('addUser')}
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <UserCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Administrators</CardTitle>
            <Shield className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{adminCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Inactive</CardTitle>
            <UserX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-muted-foreground">
              {users.length - activeCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t('title')}</CardTitle>
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tCommon('all')}</SelectItem>
              <SelectItem value="admin">{t('roles.admin')}</SelectItem>
              <SelectItem value="manager">{t('roles.manager')}</SelectItem>
              <SelectItem value="employee">{t('roles.employee')}</SelectItem>
              <SelectItem value="auditor">{t('roles.auditor')}</SelectItem>
              <SelectItem value="viewer">{t('roles.viewer')}</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <DataTable
            data={filteredUsers}
            columns={columns}
            searchPlaceholder="Search users..."
            searchKey="firstName"
          />
        </CardContent>
      </Card>

      {/* Add/Edit User Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedUser ? t('editUser') : t('addUser')}</DialogTitle>
            <DialogDescription>
              {selectedUser ? 'Update user information' : 'Add a new user to the system'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('firstName')} *</Label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('lastName')} *</Label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('email')} *</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('phone')}</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('role')} *</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => setFormData({ ...formData, role: value as UserRole })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">{t('roles.admin')}</SelectItem>
                      <SelectItem value="manager">{t('roles.manager')}</SelectItem>
                      <SelectItem value="employee">{t('roles.employee')}</SelectItem>
                      <SelectItem value="auditor">{t('roles.auditor')}</SelectItem>
                      <SelectItem value="viewer">{t('roles.viewer')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('status')} *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value as 'active' | 'inactive' })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{tCommon('active')}</SelectItem>
                      <SelectItem value="inactive">{tCommon('inactive')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('department')} *</Label>
                  <Input
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('position')} *</Label>
                  <Input
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit">{selectedUser ? tCommon('save') : t('addUser')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Permissions Dialog */}
      <Dialog open={isPermissionsDialogOpen} onOpenChange={setIsPermissionsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('editPermissions')}</DialogTitle>
            <DialogDescription>
              Customize permissions for {selectedUser?.firstName} {selectedUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-3 font-medium">Module</th>
                    {allActions.map((action) => (
                      <th key={action} className="text-center p-3 font-medium">
                        {t(`permissionTypes.${action}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allModules.map((module) => (
                    <tr key={module} className="border-t">
                      <td className="p-3 font-medium">{t(`permissionGroups.${module}`)}</td>
                      {allActions.map((action) => (
                        <td key={action} className="text-center p-3">
                          <Checkbox
                            checked={permissions[module].includes(action)}
                            onCheckedChange={() => togglePermission(module, action)}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPermissionsDialogOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button onClick={handleSavePermissions}>{tCommon('save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('userDetails')}</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedUser.avatar} />
                  <AvatarFallback className="text-lg">
                    {getInitials(selectedUser.firstName, selectedUser.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-bold">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h3>
                  <p className="text-muted-foreground">{selectedUser.position}</p>
                  <div className="flex gap-2 mt-1">
                    {getRoleBadge(selectedUser.role)}
                    {getStatusBadge(selectedUser.status)}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('email')}</p>
                  <p>{selectedUser.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('phone')}</p>
                  <p>{selectedUser.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('department')}</p>
                  <p>{selectedUser.department}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('lastLogin')}</p>
                  <p>{format(new Date(selectedUser.lastLogin), 'MMMM d, yyyy HH:mm')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('createdAt')}</p>
                  <p>{format(new Date(selectedUser.createdAt), 'MMMM d, yyyy')}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {tCommon('close')}
            </Button>
            <Button onClick={() => handleOpenDialog(selectedUser!)}>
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
              Are you sure you want to delete this user? This action cannot be undone.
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
