import React, { useState } from 'react';
import { emailService } from '../services/emailService';
import { useAuth } from '../context/AuthContext';

const EmailTest = () => {
  const { currentUser, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const addResult = (type, success, message) => {
    const timestamp = new Date().toLocaleTimeString();
    setResults(prev => [...prev, { type, success, message, timestamp }]);
  };

  const testWelcomeEmail = async () => {
    setLoading(true);
    try {
      const result = await emailService.sendWelcomeEmail(
        userProfile?.displayName || currentUser?.displayName || 'Test User',
        currentUser?.email || 'test@example.com'
      );
      
      if (result.success) {
        addResult('Welcome', true, 'Welcome email sent successfully!');
      } else {
        addResult('Welcome', false, `Failed: ${result.error}`);
      }
    } catch (error) {
      addResult('Welcome', false, `Error: ${error.message}`);
    }
    setLoading(false);
  };

  const testLoginEmail = async () => {
    setLoading(true);
    try {
      const result = await emailService.sendLoginNotification(
        userProfile?.displayName || currentUser?.displayName || 'Test User',
        currentUser?.email || 'test@example.com'
      );
      
      if (result.success) {
        addResult('Login', true, 'Login notification sent successfully!');
      } else {
        addResult('Login', false, `Failed: ${result.error}`);
      }
    } catch (error) {
      addResult('Login', false, `Error: ${error.message}`);
    }
    setLoading(false);
  };

  const testLogoutEmail = async () => {
    setLoading(true);
    try {
      const result = await emailService.sendLogoutNotification(
        userProfile?.displayName || currentUser?.displayName || 'Test User',
        currentUser?.email || 'test@example.com'
      );
      
      if (result.success) {
        addResult('Logout', true, 'Logout notification sent successfully!');
      } else {
        addResult('Logout', false, `Failed: ${result.error}`);
      }
    } catch (error) {
      addResult('Logout', false, `Error: ${error.message}`);
    }
    setLoading(false);
  };

  const testPasswordResetEmail = async () => {
    setLoading(true);
    try {
      const result = await emailService.sendPasswordResetEmail(
        userProfile?.displayName || currentUser?.displayName || 'Test User',
        currentUser?.email || 'test@example.com',
        'https://devotionalapp.com/reset-password?token=sample-token'
      );
      
      if (result.success) {
        addResult('Password Reset', true, 'Password reset email sent successfully!');
      } else {
        addResult('Password Reset', false, `Failed: ${result.error}`);
      }
    } catch (error) {
      addResult('Password Reset', false, `Error: ${error.message}`);
    }
    setLoading(false);
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Email Service Test Panel
          </h1>
          
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Current User Info:</h3>
            <p className="text-blue-800 dark:text-blue-200 text-sm">
              <strong>Email:</strong> {currentUser?.email || 'Not logged in'}<br/>
              <strong>Name:</strong> {userProfile?.displayName || currentUser?.displayName || 'No name set'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <button
              onClick={testWelcomeEmail}
              disabled={loading}
              className="px-4 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
            >
              Test Welcome Email
            </button>
            
            <button
              onClick={testLoginEmail}
              disabled={loading}
              className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
            >
              Test Login Email
            </button>
            
            <button
              onClick={testLogoutEmail}
              disabled={loading}
              className="px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
            >
              Test Logout Email
            </button>
            
            <button
              onClick={testPasswordResetEmail}
              disabled={loading}
              className="px-4 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
            >
              Test Reset Email
            </button>
          </div>

          {loading && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-gray-600 dark:text-gray-400 mt-2">Sending email...</p>
            </div>
          )}

          {results.length > 0 && (
            <div className="mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Test Results</h3>
                <button
                  onClick={clearResults}
                  className="px-3 py-1 text-sm bg-gray-500 hover:bg-gray-600 text-white rounded transition-colors"
                >
                  Clear
                </button>
              </div>
              
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      result.success
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`font-medium ${
                          result.success
                            ? 'text-green-800 dark:text-green-200'
                            : 'text-red-800 dark:text-red-200'
                        }`}>
                          {result.type}
                        </span>
                        <p className={`text-sm mt-1 ${
                          result.success
                            ? 'text-green-700 dark:text-green-300'
                            : 'text-red-700 dark:text-red-300'
                        }`}>
                          {result.message}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {result.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <h4 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">Important Notes:</h4>
            <ul className="text-yellow-800 dark:text-yellow-200 text-sm space-y-1">
              <li>• Make sure your Resend API key is properly set in the .env file</li>
              <li>• Emails will be sent to the logged-in user's email address</li>
              <li>• Check your email inbox (including spam folder) for test emails</li>
              <li>• The "from" email address may need to be verified in your Resend dashboard</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailTest;
