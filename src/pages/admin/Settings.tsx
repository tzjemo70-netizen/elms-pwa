import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Save, Building2 } from 'lucide-react';
import { settingsApi } from '../../api/settings';
import LoadingSpinner from '../../components/LoadingSpinner';

interface Settings {
  company_name: string;
  company_email: string;
  company_phone: string;
  company_website: string;
  company_address: string;
  default_annual: string;
  default_sick: string;
  default_emergency: string;
  default_maternity: string;
  default_paternity: string;
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings>({
    company_name: '',
    company_email: '',
    company_phone: '',
    company_website: '',
    company_address: '',
    default_annual: '21',
    default_sick: '14',
    default_emergency: '5',
    default_maternity: '90',
    default_paternity: '5',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const data = await settingsApi.getAll();
    setSettings(prev => ({ ...prev, ...data }));
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    for (const [key, value] of Object.entries(settings)) {
      await settingsApi.set(key, value);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Loading settings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-blue-100">
            <Building2 size={20} className="text-blue-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Company Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input type="text" value={settings.company_name} onChange={e => setSettings({ ...settings, company_name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={settings.company_email} onChange={e => setSettings({ ...settings, company_email: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input type="text" value={settings.company_phone} onChange={e => setSettings({ ...settings, company_phone: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
            <input type="text" value={settings.company_website} onChange={e => setSettings({ ...settings, company_website: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input type="text" value={settings.company_address} onChange={e => setSettings({ ...settings, company_address: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-emerald-100">
            <SettingsIcon size={20} className="text-emerald-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Default Leave Balances</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Annual (days)</label>
            <input type="number" value={settings.default_annual} onChange={e => setSettings({ ...settings, default_annual: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sick (days)</label>
            <input type="number" value={settings.default_sick} onChange={e => setSettings({ ...settings, default_sick: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Emergency (days)</label>
            <input type="number" value={settings.default_emergency} onChange={e => setSettings({ ...settings, default_emergency: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Maternity (days)</label>
            <input type="number" value={settings.default_maternity} onChange={e => setSettings({ ...settings, default_maternity: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paternity (days)</label>
            <input type="number" value={settings.default_paternity} onChange={e => setSettings({ ...settings, default_paternity: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-4">
        {saved && <span className="text-sm text-emerald-600 font-medium">Settings saved successfully!</span>}
        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-[#3F51B5] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
          <Save size={18} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
