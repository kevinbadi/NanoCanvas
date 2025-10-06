'use client';

import { useAuth } from '@/hooks/useAuth';

export default function AccountPage() {
  const { user, isLoading } = useAuth();

  if (isLoading || !user) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-pulse text-gray-600">Loading...</div>
      </div>
    );
  }

  const getPlanDisplay = () => {
    const plan = user.plan || 'free';
    return plan.charAt(0).toUpperCase() + plan.slice(1);
  };

  const getPlanDescription = () => {
    const plan = user.plan || 'free';
    switch (plan) {
      case 'pro':
        return '100 image edits per month';
      case 'unlimited':
        return 'Unlimited image edits';
      default:
        return '10 image edits total';
    }
  };

  const getPlanPrice = () => {
    const plan = user.plan || 'free';
    switch (plan) {
      case 'pro':
        return '$9.99/month';
      case 'unlimited':
        return '$19.99/month';
      default:
        return 'Free';
    }
  };

  const getPlanBadgeColor = () => {
    const plan = user.plan || 'free';
    switch (plan) {
      case 'pro':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'unlimited':
        return 'bg-gradient-to-r from-purple-600 to-blue-600 text-white border-transparent';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Account Settings</h1>
        <p className="text-gray-600 text-sm">Manage your profile and preferences</p>
      </div>

      <div className="max-w-3xl space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Profile Information</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
              {user.profile_pic_url ? (
                <img 
                  src={user.profile_pic_url} 
                  alt={user.name || 'User'}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {(user.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="font-semibold text-gray-900">{user.name}</h3>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
              <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
                {user.name}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
              <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
                {user.email}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Member Since</label>
              <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
                {new Date(user.created_at).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Current Plan</h2>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`px-4 py-2 rounded-xl border ${getPlanBadgeColor()} font-bold text-lg`}>
                  {getPlanDisplay()}
                </div>
                <div>
                  <p className="text-sm text-gray-600">{getPlanDescription()}</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{getPlanPrice()}</p>
                </div>
              </div>
            </div>
            
            {(user.plan === 'free' || !user.plan) && (
              <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                <p className="text-sm text-purple-900">
                  Upgrade to <span className="font-semibold">Pro</span> or <span className="font-semibold">Unlimited</span> to generate more images and unlock premium features.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border border-purple-200 shadow-sm p-6">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">AI Configuration</h3>
              <p className="text-sm text-gray-700 mb-3">
                Your Google Gemini API key is configured and ready to use. All your AI image edits are powered by Google's cutting-edge technology.
              </p>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-green-700 font-medium">Connected & Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
