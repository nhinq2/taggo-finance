import React from 'react';
import { LogIn, ArrowRight } from 'lucide-react';
import { useTranslation } from '../context/i18nContext';

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  
  const handleLoginRedirect = () => {
    const baseAppUrl = import.meta.env.VITE_BASE_APP_URL || 'http://localhost:3000';
    const currentUrl = window.location.origin;
    const redirectUrl = `${baseAppUrl}/login?redirect=${encodeURIComponent(currentUrl)}`;
    window.location.href = redirectUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <LogIn className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t('login.title')}
          </h1>
          <p className="text-gray-600">
            {t('login.subtitle')}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
            {t('login.authenticationRequired')}
          </h2>

          <p className="text-gray-600 text-center mb-8">
            {t('login.authenticationMessage')}
          </p>

          {/* Single Login Button */}
          <button
            onClick={handleLoginRedirect}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-semibold shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 transform hover:scale-[1.02]"
          >
            <LogIn className="w-5 h-5" />
            <span>{t('login.signInButton')}</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              {t('login.redirectMessage')}
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            {t('login.termsAndPrivacy')}
          </p>
        </div>
      </div>
    </div>
  );
};