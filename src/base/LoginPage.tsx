import React, { useState } from 'react';
import { Bot, Mail, Github, Chrome, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useTranslation } from '../context/i18nContext';

export const LoginPage: React.FC = () => {
  const { login, register, userLoading, userError } = useAppContext();
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (localError) setLocalError(null);
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setLocalError(t('login.emailRequired'));
      return false;
    }

    if (isSignUp) {
      if (!formData.name) {
        setLocalError(t('login.nameRequired'));
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setLocalError(t('login.passwordsDontMatch'));
        return false;
      }
      if (formData.password.length < 6) {
        setLocalError(t('login.passwordTooShort'));
        return false;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setLocalError(t('login.invalidEmail'));
      return false;
    }

    return true;
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLocalError(null);
    
    try {
      if (isSignUp) {
        await register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });
      } else {
        await login({
          provider: 'email',
          email: formData.email,
          password: formData.password,
        });
      }
    } catch (err: any) {
      console.error('Authentication failed:', err);
      setLocalError(
        err.response?.data?.message || 
        err.message || 
        `${isSignUp ? 'Registration' : 'Login'} failed. Please try again.`
      );
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'github') => {
    setLocalError(null);
    
    try {
      await login({ provider });
    } catch (error) {
      console.error('OAuth login failed:', error);
      setLocalError(t('login.oauthFailed'));
    }
  };

  const displayError = localError || userError;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('login.appTitle')}</h1>
          <p className="text-gray-600">{t('login.appSubtitle')}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
            {isSignUp ? t('login.signUpTitle') : t('login.signInTitle')}
          </h2>

          {displayError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{displayError}</p>
            </div>
          )}

          {/* Email/Password Form */}
          <form onSubmit={handleEmailAuth} className="space-y-4 mb-6">
            {isSignUp && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  disabled={userLoading}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                {t('login.emailAddress')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder={t('login.emailPlaceholder')}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={userLoading}
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                {t('login.password')}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder={t('login.passwordPlaceholder')}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  disabled={userLoading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={userLoading}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  disabled={userLoading}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={userLoading}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {userLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Mail className="w-5 h-5" />
              )}
              <span>{isSignUp ? t('login.createAccount') : t('login.signIn')}</span>
            </button>
          </form>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">{t('login.orContinueWith')}</span>
            </div>
          </div>

          {/* OAuth Buttons */}
          {/* <div className="space-y-3 mb-6">
            <button
              onClick={() => handleOAuthLogin('google')}
              disabled={userLoading}
              className="w-full flex items-center justify-center space-x-3 bg-white border-2 border-gray-200 rounded-xl py-3 px-4 hover:border-gray-300 hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Chrome className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-700">Continue with Google</span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </button>

            <button
              onClick={() => handleOAuthLogin('github')}
              disabled={userLoading}
              className="w-full flex items-center justify-center space-x-3 bg-gray-900 text-white rounded-xl py-3 px-4 hover:bg-gray-800 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Github className="w-5 h-5" />
              <span className="font-medium">Continue with GitHub</span>
              <ArrowRight className="w-4 h-4 text-gray-300" />
            </button>
          </div> */}

          {/* Toggle Sign Up/Sign In */}
          <div className="text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setLocalError(null);
                setFormData({ name: '', email: '', password: '', confirmPassword: '' });
              }}
              disabled={userLoading}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors disabled:opacity-50"
            >
              {isSignUp 
                ? 'Already have an account? Sign in' 
                : "Don't have an account? Sign up"
              }
            </button>
          </div>

          {userLoading && (
            <div className="mt-6 text-center">
              <div className="inline-flex items-center space-x-2 text-blue-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">
                  {isSignUp ? t('login.creatingAccount') : t('login.signingIn')}
                </span>
              </div>
            </div>
          )}

          <div className="mt-8 text-center text-sm text-gray-500">
            {t('login.termsAgreement', { action: isSignUp ? t('login.creatingAccountAction') : t('login.signingInAction') })}
          </div>
        </div>
      </div>
    </div>
  );
};