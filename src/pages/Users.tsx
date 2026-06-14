import { useState, useEffect } from 'react';
import {
  Users as UsersIcon,
  UserPlus,
  Edit2,
  Trash2,
  Shield,
  MapPin,
  Search,
  X,
  Check,
  ChevronDown,
  Building2,
  Bus,
} from 'lucide-react';
import api from '../utils/api';
import type { User, UserRole } from '../../shared/types';
import { getRoleLabel } from '../utils/format';

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    role: 'dispatcher' as UserRole,
    city: '北京市',
    district: '',
    permissions: [] as string[],
  });

  const roleOptions = [
    { value: 'dispatcher', label: '调度员', icon: Bus, color: 'primary' },
    { value: 'company_admin', label: '公交公司管理员', icon: Building2, color: 'warning' },
    { value: 'bureau_admin', label: '交通局管理员', icon: Shield, color: 'danger' },
  ];

  const permissionOptions = [
    { value: 'dashboard:view', label: '查看运营看板' },
    { value: 'routes:view', label: '查看线路信息' },
    { value: 'routes:manage', label: '管理线路配置' },
    { value: 'alerts:handle', label: '处理预警信息' },
    { value: 'alerts:review', label: '复核预警申请' },
    { value: 'forecast:upload', label: '上传节假日计划' },
    { value: 'forecast:manage', label: '管理运力预测' },
    { value: 'reports:view', label: '查看运营报告' },
    { value: 'users:manage', label: '管理用户权限' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/users');
        setUsers(res.data.data);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !roleFilter || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleAdd = () => {
    setEditingUser(null);
    setFormData({
      username: '',
      name: '',
      role: 'dispatcher',
      city: '北京市',
      district: '',
      permissions: ['routes:view', 'alerts:handle', 'forecast:upload'],
    });
    setShowModal(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      name: user.name,
      role: user.role,
      city: user.city,
      district: user.district,
      permissions: user.permissions.includes('*')
        ? permissionOptions.map((p) => p.value)
        : [...user.permissions],
    });
    setShowModal(true);
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('确定要删除该用户吗？')) return;

    try {
      await api.delete(`/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const handleSubmit = async () => {
    if (!formData.username.trim() || !formData.name.trim()) {
      alert('请填写用户名和姓名');
      return;
    }

    try {
      const payload = {
        ...formData,
        permissions:
          formData.role === 'bureau_admin'
            ? ['*']
            : formData.permissions,
      };

      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);
        setUsers((prev) =>
          prev.map((u) => (u.id === editingUser.id ? { ...u, ...payload, id: u.id } : u))
        );
      } else {
        const res = await api.post('/users', payload);
        setUsers((prev) => [...prev, res.data.data]);
      }

      setShowModal(false);
    } catch (error) {
      console.error('Failed to save user:', error);
    }
  };

  const togglePermission = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(value)
        ? prev.permissions.filter((p) => p !== value)
        : [...prev.permissions, value],
    }));
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'bureau_admin':
        return 'bg-danger-100 text-danger-700';
      case 'company_admin':
        return 'bg-warning-100 text-warning-700';
      default:
        return 'bg-primary-100 text-primary-700';
    }
  };

  const getRoleIcon = (role: string) => {
    const option = roleOptions.find((o) => o.value === role);
    if (option) {
      const Icon = option.icon;
      return <Icon className="w-4 h-4" />;
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索用户名或姓名..."
                className="input-field pl-10 w-64"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="input-field w-48"
            >
              <option value="">全部角色</option>
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setSearchTerm('');
                setRoleFilter('');
              }}
              className="btn-secondary text-sm"
            >
              重置筛选
            </button>
          </div>
          <button onClick={handleAdd} className="btn-primary flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            添加用户
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {roleOptions.map((role) => {
          const Icon = role.icon;
          const count = users.filter((u) => u.role === role.value).length;
          return (
            <div key={role.value} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon className={`w-5 h-5 text-${role.color}-500`} />
                  <span className="font-medium text-neutral-700">{role.label}</span>
                </div>
                <UsersIcon className="w-5 h-5 text-neutral-400" />
              </div>
              <div className="text-2xl font-bold text-neutral-800">{count}</div>
            </div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-neutral-600">用户信息</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-neutral-600">角色</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-neutral-600">管辖范围</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-neutral-600">权限数量</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-neutral-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {filteredUsers.map((user, index) => (
              <tr
                key={user.id}
                className="hover:bg-neutral-50 transition-colors animate-fade-in"
                style={{ animationDelay: `${index * 0.03}s` }}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-neutral-800">{user.name}</p>
                      <p className="text-sm text-neutral-500">@{user.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${getRoleBadgeColor(
                      user.role
                    )}`}
                  >
                    {getRoleIcon(user.role)}
                    {getRoleLabel(user.role)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-neutral-600">
                    <MapPin className="w-4 h-4 text-neutral-400" />
                    <span>
                      {user.city}
                      {user.district && ` · ${user.district}`}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-neutral-700">
                    {user.permissions.includes('*')
                      ? '全部权限'
                      : `${user.permissions.length} 项`}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleEdit(user)}
                      className="p-2 hover:bg-neutral-100 rounded-lg transition-colors group"
                    >
                      <Edit2 className="w-4 h-4 text-neutral-400 group-hover:text-primary-500" />
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="p-2 hover:bg-neutral-100 rounded-lg transition-colors group"
                    >
                      <Trash2 className="w-4 h-4 text-neutral-400 group-hover:text-danger-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <div className="p-12 text-center">
            <UsersIcon className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <p className="text-neutral-500">暂无匹配的用户</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-scale-in">
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-neutral-800">
                {editingUser ? '编辑用户' : '添加用户'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-neutral-500" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[calc(90vh-140px)] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    用户名
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="请输入用户名"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    姓名
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="请输入姓名"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  角色
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {roleOptions.map((role) => {
                    const Icon = role.icon;
                    const isSelected = formData.role === role.value;
                    return (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            role: role.value as UserRole,
                            permissions:
                              role.value === 'bureau_admin'
                                ? ['*']
                                : role.value === 'company_admin'
                                ? ['routes:manage', 'alerts:review', 'reports:view']
                                : ['routes:view', 'alerts:handle', 'forecast:upload'],
                          })
                        }
                        className={`p-4 rounded-xl border-2 transition-all ${
                          isSelected
                            ? `border-${role.color}-500 bg-${role.color}-50`
                            : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <Icon
                          className={`w-6 h-6 mx-auto mb-2 ${
                            isSelected ? `text-${role.color}-500` : 'text-neutral-400'
                          }`}
                        />
                        <p
                          className={`text-sm font-medium ${
                            isSelected ? `text-${role.color}-700` : 'text-neutral-600'
                          }`}
                        >
                          {role.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    城市
                  </label>
                  <div className="relative">
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="input-field appearance-none pr-10"
                    >
                      <option value="北京市">北京市</option>
                      <option value="上海市">上海市</option>
                      <option value="广州市">广州市</option>
                      <option value="深圳市">深圳市</option>
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    区域（可选）
                  </label>
                  <div className="relative">
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="input-field appearance-none pr-10"
                    >
                      <option value="">全部区域</option>
                      <option value="朝阳区">朝阳区</option>
                      <option value="海淀区">海淀区</option>
                      <option value="东城区">东城区</option>
                      <option value="西城区">西城区</option>
                      <option value="丰台区">丰台区</option>
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {formData.role !== 'bureau_admin' && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-3">
                    权限配置
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {permissionOptions.map((perm) => {
                      const isChecked = formData.permissions.includes(perm.value);
                      return (
                        <button
                          key={perm.value}
                          type="button"
                          onClick={() => togglePermission(perm.value)}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                            isChecked
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-neutral-200 hover:border-neutral-300'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center ${
                              isChecked ? 'bg-primary-500' : 'border-2 border-neutral-300'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span
                            className={`text-sm ${
                              isChecked ? 'text-primary-700' : 'text-neutral-600'
                            }`}
                          >
                            {perm.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {formData.role === 'bureau_admin' && (
                <div className="p-4 bg-danger-50 rounded-xl border border-danger-200">
                  <div className="flex items-center gap-3">
                    <Shield className="w-6 h-6 text-danger-500" />
                    <div>
                      <p className="font-medium text-danger-700">超级管理员权限</p>
                      <p className="text-sm text-danger-600">
                        交通局管理员拥有系统全部权限，包括用户管理、审批最终决策权等
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-neutral-200 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary">
                取消
              </button>
              <button onClick={handleSubmit} className="btn-primary">
                {editingUser ? '保存修改' : '添加用户'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
