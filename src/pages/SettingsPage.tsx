import React, { useState } from 'react';
import {
  User,
  Shield,
  Download,
  LogOut,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  FileSpreadsheet,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabaseClient';
import { applicationService } from '../services/applicationService';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { formatDate } from '../utils/formatters';

export const SettingsPage: React.FC = () => {
  const { user, signOut } = useAuth();

  // Password update state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Data export state
  const [exportLoading, setExportLoading] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (!newPassword) {
      setPasswordError('Please enter a new password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    setPasswordLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        toast.error(error.message || 'Failed to update password.');
      } else {
        toast.success('Password updated successfully!');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      toast.error(err?.message || 'An error occurred while updating password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleExportCSV = async () => {
    if (!user) return;
    setExportLoading(true);
    try {
      const applications = await applicationService.getApplications(user.id);

      if (applications.length === 0) {
        toast.error('No applications to export.');
        setExportLoading(false);
        return;
      }

      const headers = ['Company Name', 'Job Position', 'Status', 'Application Date', 'Job URL', 'Notes', 'Created At'];
      const escapeCsv = (val: string | null | undefined): string => {
        if (!val) return '""';
        return `"${String(val).replace(/"/g, '""')}"`;
      };

      const rows = applications.map((app) => [
        escapeCsv(app.company_name),
        escapeCsv(app.job_position),
        escapeCsv(app.status),
        escapeCsv(app.application_date),
        escapeCsv(app.job_url),
        escapeCsv(app.notes),
        escapeCsv(app.created_at),
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `applytrack-applications-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${applications.length} applications to CSV!`);
    } catch (err: any) {
      console.error('CSV export failed:', err);
      toast.error(err?.message || 'Failed to export application data.');
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Settings &amp; Account
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your personal profile, security credentials, and data exports.
        </p>
      </div>

      {/* User Account Information */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-brand-600" />
            <h2 className="text-base font-semibold text-slate-900">Account Details</h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Active Account
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                Email Address
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {user?.email || 'N/A'}
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                Member Since
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {user?.created_at ? formatDate(user.created_at) : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Security & Password Update */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-brand-600" />
          <h2 className="text-base font-semibold text-slate-900">Security &amp; Password</h2>
        </div>

        <form onSubmit={handleUpdatePassword} className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-slate-500">
            Update your account password to ensure your job tracker remains secure.
          </p>

          {passwordError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {passwordError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setPasswordError('');
              }}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="hover:text-slate-600 focus:outline-none"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              disabled={passwordLoading}
            />

            <Input
              label="Confirm New Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordError('');
              }}
              leftIcon={<Lock className="w-4 h-4" />}
              disabled={passwordLoading}
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              size="sm"
              isLoading={passwordLoading}
              disabled={!newPassword || !confirmPassword}
              leftIcon={<KeyRound className="w-3.5 h-3.5" />}
            >
              Update Password
            </Button>
          </div>
        </form>
      </div>

      {/* Data Management & Export */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2.5">
          <FileSpreadsheet className="w-5 h-5 text-brand-600" />
          <h2 className="text-base font-semibold text-slate-900">Data Management &amp; Export</h2>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-800">
              Export Applications (CSV)
            </p>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed max-w-lg">
              Download a complete spreadsheet file of all your tracked applications, interview stages, and notes for Excel or personal backup.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            isLoading={exportLoading}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export to CSV
          </Button>
        </div>
      </div>

      {/* Account Session & Sign Out */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">Account Session</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Securely sign out of your current session on this browser.
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={signOut}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Sign Out
          </Button>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 text-center sm:text-left text-xs text-slate-400">
          ApplyTrack &bull; Version 1.0.0 &bull; Personal Job Application Tracker
        </div>
      </div>
    </div>
  );
};
