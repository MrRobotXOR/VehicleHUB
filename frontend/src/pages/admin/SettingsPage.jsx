import { useState } from 'react';
import { Shield, Bell, Globe, ShieldCheck, ChevronRight } from 'lucide-react';

const SettingsPage = () => {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      adminApprovals: true,
      userActivities: false,
    },
    security: {
      twoFactor: false,
      sessionTimeout: 30,
    },
    display: {
      language: 'English',
      theme: 'Light',
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-sm text-gray-500">
            Configure your admin panel preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Notifications */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center gap-2">
                <Bell className="h-5 w-5 text-gray-500" />
                Notifications
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Configure when you receive notifications
              </p>
            </div>
            <div className="px-4 py-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">New Listing Approvals</p>
                  <p className="text-sm text-gray-500">Receive email when listings are approved</p>
                </div>
                <button
                  onClick={() => setSettings(prev => ({
                    ...prev,
                    notifications: {
                      ...prev.notifications,
                      adminApprovals: !prev.notifications.adminApprovals,
                    },
                  }))}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                    settings.notifications.adminApprovals ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.notifications.adminApprovals ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">New User Registrations</p>
                  <p className="text-sm text-gray-500">Receive email when new users register</p>
                </div>
                <button
                  onClick={() => setSettings(prev => ({
                    ...prev,
                    notifications: {
                      ...prev.notifications,
                      email: !prev.notifications.email,
                    },
                  }))}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                    settings.notifications.email ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.notifications.email ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center gap-2">
                <Shield className="h-5 w-5 text-gray-500" />
                Security
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Manage your account security settings
              </p>
            </div>
            <div className="px-4 py-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                </div>
                <button
                  onClick={() => setSettings(prev => ({
                    ...prev,
                    security: {
                      ...prev.security,
                      twoFactor: !prev.security.twoFactor,
                    },
                  }))}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                    settings.security.twoFactor ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.security.twoFactor ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Display */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center gap-2">
                <Globe className="h-5 w-5 text-gray-500" />
                Display
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Customize your admin panel experience
              </p>
            </div>
            <div className="px-4 py-5 sm:p-6 space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-900 mb-2">Language</p>
                <select
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  value={settings.display.language}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    display: { ...prev.display, language: e.target.value },
                  }))}
                >
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 mb-2">Theme</p>
                <select
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  value={settings.display.theme}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    display: { ...prev.display, theme: e.target.value },
                  }))}
                >
                  <option>Light</option>
                  <option>Dark</option>
                </select>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">About</h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <p className="text-sm text-gray-700">
                VehicleHub Admin Panel v1.0.0
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Managing vehicle listings and user accounts since 2024
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
