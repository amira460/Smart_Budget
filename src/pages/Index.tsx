import React, { useState, useEffect } from 'react';
import { Language, UserAccount, UserProfile } from '../types';
import Auth from '@/components/modaber/Auth';
import Onboarding from '@/components/modaber/Onboarding';
import AppShell from '@/components/modaber/AppShell';
import { authApi, profileApi, setAuthToken } from '@/services/apiClient';
const Index: React.FC = () => {
  const [lang, setLang] = useState<Language>('ar');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.body.className = lang === 'ar' ? 'font-ar' : '';
  }, [lang]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('modaber_auth_token');
      if (token) {
        const res = await authApi.validateToken();
        if (res.ok) {
          const profileRes = await profileApi.get();
          if (profileRes.ok && profileRes.data) {
            setProfile(profileRes.data as UserProfile);
            setAccount((profileRes.data as any).account || { name: 'User', email: '' });
          } else {
            // Need onboarding
            setAccount({ name: 'User', email: '' });
          }
        } else {
          setAuthToken(null);
          setAccount(null);
        }
      }
    };
    initAuth();
  }, []);

  const handleLogin = async (acc: UserAccount) => {
    setAccount(acc);
    const profileRes = await profileApi.get();
    if (profileRes.ok && profileRes.data) {
      setProfile(profileRes.data as UserProfile);
    }
  };

  const handleOnboardingComplete = async (data: Omit<UserProfile, 'account'>) => {
    if (!account) return;
    const fullProfile: UserProfile = { ...data, account };
    const res = await profileApi.update(data);
    if (res.ok) {
      setProfile(fullProfile);
    } else {
      // Fallback
      setProfile(fullProfile);
    }
  };

  const handleLogout = () => {
    setAccount(null);
    setProfile(null);
    setAuthToken(null);
  };

  const handleProfileUpdate = async (updated: UserProfile) => {
    setProfile(updated);
    await profileApi.update(updated);
  };

  if (!account) {
    return <Auth onLogin={handleLogin} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />;
  }

  if (!profile) {
    return <Onboarding onComplete={handleOnboardingComplete} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />;
  }

  return (
    <AppShell
      profile={profile}
      lang={lang}
      setLang={setLang}
      theme={theme}
      setTheme={setTheme}
      onLogout={handleLogout}
      onProfileUpdate={handleProfileUpdate}
    />
  );
};

export default Index;
