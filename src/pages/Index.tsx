import React, { useState, useEffect } from 'react';
import { Language, UserAccount, UserProfile } from '../types';
import Auth from '@/components/modaber/Auth';
import Onboarding from '@/components/modaber/Onboarding';
import AppShell from '@/components/modaber/AppShell';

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
    const savedProfile = localStorage.getItem('modaber_profile');
    const savedAccount = localStorage.getItem('modaber_account');
    if (savedProfile && savedAccount) {
      setProfile(JSON.parse(savedProfile));
      setAccount(JSON.parse(savedAccount));
    }
  }, []);

  const handleLogin = (acc: UserAccount) => {
    setAccount(acc);
    localStorage.setItem('modaber_account', JSON.stringify(acc));
    const emailProfile = localStorage.getItem(`modaber_profile_${acc.email}`);
    const genericProfile = localStorage.getItem('modaber_profile');
    const savedProfile = emailProfile || genericProfile;
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      parsed.account = acc;
      setProfile(parsed);
      localStorage.setItem(`modaber_profile_${acc.email}`, JSON.stringify(parsed));
    }
  };

  const handleOnboardingComplete = (data: Omit<UserProfile, 'account'>) => {
    if (!account) return;
    const fullProfile: UserProfile = { ...data, account };
    setProfile(fullProfile);
    localStorage.setItem('modaber_profile', JSON.stringify(fullProfile));
    localStorage.setItem(`modaber_profile_${account.email}`, JSON.stringify(fullProfile));
  };

  const handleLogout = () => {
    setAccount(null);
    setProfile(null);
    localStorage.removeItem('modaber_account');
    localStorage.removeItem('modaber_profile');
  };

  const handleProfileUpdate = (updated: UserProfile) => {
    setProfile(updated);
    localStorage.setItem('modaber_profile', JSON.stringify(updated));
    if (account) {
      localStorage.setItem(`modaber_profile_${account.email}`, JSON.stringify(updated));
    }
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
