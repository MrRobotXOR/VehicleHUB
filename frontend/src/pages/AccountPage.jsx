import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, Shield, Calendar,
  Edit2, Check, X, LogOut, Loader2, AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { updateProfile } from '@/services/authService';

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-3 border-b border-neutral-100 last:border-b-0">
    <Icon className="h-4 w-4 text-neutral-400 mt-0.5 flex-shrink-0" />
    <div className="flex-1 min-w-0">
      <p className="text-xs text-neutral-500 font-medium mb-0.5">{label}</p>
      <p className="text-sm text-neutral-900 break-words">{value || '—'}</p>
    </div>
  </div>
);

const AccountPage = () => {
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();

  const [editing,     setEditing]     = useState(false);
  const [form,        setForm]        = useState({ name: user?.name || '', mobile: user?.mobile || '' });
  const [errors,      setErrors]      = useState({});
  const [serverError, setServerError] = useState('');
  const [isSaving,    setIsSaving]    = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim())    e.name   = 'Name is required';
    if (!form.mobile.trim())  e.mobile = 'Mobile is required';
    else if (!/^[+\d\s\-()]{7,20}$/.test(form.mobile)) e.mobile = 'Enter a valid mobile number';
    return e;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }

    setIsSaving(true);
    setServerError('');
    setSaveSuccess(false);
    try {
      await updateProfile({ name: form.name.trim(), mobile: form.mobile.trim() });
      await refreshUser();
      setEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const cancelEdit = () => {
    setForm({ name: user?.name || '', mobile: user?.mobile || '' });
    setErrors({});
    setServerError('');
    setEditing(false);
  };

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Page header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="page-container py-8">
          <span className="section-label">Account</span>
          <h1 className="text-2xl font-bold text-neutral-900">My Account</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage your profile and account settings.
          </p>
        </div>
      </div>

      <div className="page-container py-8">
        <div className="max-w-2xl">

          {/* Success toast */}
          {saveSuccess && (
            <div className="flex items-center gap-2 p-3 mb-5 bg-green-50 border border-green-200 rounded-lg">
              <Check className="h-4 w-4 text-success flex-shrink-0" />
              <p className="text-sm text-green-700">Profile updated successfully.</p>
            </div>
          )}

          {/* Profile card */}
          <div className="card overflow-hidden mb-5">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <h2 className="text-sm font-semibold text-neutral-900">Profile Information</h2>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="btn-secondary btn-sm gap-1.5"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              /* Edit form */
              <form onSubmit={handleSave} className="p-6 space-y-4">
                {serverError && (
                  <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-danger">{serverError}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="edit-name" className="label">Full name</label>
                  <input
                    id="edit-name"
                    value={form.name}
                    onChange={(e) => { setForm((p) => ({ ...p, name: e.target.value })); setErrors((p) => ({ ...p, name: '' })); }}
                    className={`input ${errors.name ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder="Your full name"
                    disabled={isSaving}
                  />
                  {errors.name && <p className="form-error mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="edit-mobile" className="label">Mobile number</label>
                  <input
                    id="edit-mobile"
                    type="tel"
                    value={form.mobile}
                    onChange={(e) => { setForm((p) => ({ ...p, mobile: e.target.value })); setErrors((p) => ({ ...p, mobile: '' })); }}
                    className={`input ${errors.mobile ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder="+1 555 000 0000"
                    disabled={isSaving}
                  />
                  {errors.mobile && <p className="form-error mt-1">{errors.mobile}</p>}
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="submit" className="btn-primary gap-2" disabled={isSaving}>
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    {isSaving ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={cancelEdit} className="btn-secondary" disabled={isSaving}>
                    <X className="h-4 w-4" />
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              /* Read-only view */
              <div className="px-6 py-2">
                <InfoRow icon={User}     label="Full name"      value={user?.name}   />
                <InfoRow icon={Mail}     label="Email address"  value={user?.email}  />
                <InfoRow icon={Phone}    label="Mobile number"  value={user?.mobile} />
              </div>
            )}
          </div>

          {/* Account details */}
          <div className="card overflow-hidden mb-5">
            <div className="px-6 py-4 border-b border-neutral-100">
              <h2 className="text-sm font-semibold text-neutral-900">Account Details</h2>
            </div>
            <div className="px-6 py-2">
              <InfoRow
                icon={Shield}
                label="Account role"
                value={
                  <span className={`badge ${user?.role === 'admin' ? 'badge-warning' : 'badge-neutral'} text-xs`}>
                    {user?.role === 'admin' ? 'Administrator' : 'User'}
                  </span>
                }
              />
              <InfoRow
                icon={Calendar}
                label="Member since"
                value={
                  user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric',
                      })
                    : '—'
                }
              />
            </div>
          </div>

          {/* Sign out */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-neutral-900 mb-1">Sign Out</h2>
            <p className="text-xs text-neutral-500 mb-4">
              You will be signed out of VehicleHub on this device.
            </p>
            <button
              onClick={handleLogout}
              className="btn-danger gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AccountPage;
