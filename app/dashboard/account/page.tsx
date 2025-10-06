import { getSession } from '@/lib/session';
import { getUserById } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AccountPage() {
  const userId = await getSession();
  
  if (!userId) {
    redirect('/auth/signin');
  }

  const user = getUserById(userId);
  
  if (!user) {
    redirect('/auth/signin');
  }

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Account Settings</h1>

      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-900">{user.name}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-900">{user.email}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
              <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-900">
                {new Date(user.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">API Configuration</h2>
          <p className="text-gray-600 mb-4">
            To use the AI image editing features, you'll need to configure your Google Gemini API key.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> API key configuration will be added in the next update.
              For now, the API key should be set in your environment variables.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
