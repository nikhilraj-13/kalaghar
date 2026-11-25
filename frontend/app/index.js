import React from 'react';
import { Redirect } from 'expo-router';
import { useApp } from '../context/AppContext';
import { SplashView } from '../components/SplashView';

export default function IndexRedirect() {
  const { session, ready } = useApp();

  if (!ready) {
    return <SplashView />;
  }
  if (!session) {
    return <Redirect href="/auth" />;
  }
  return (
    <Redirect
      href={session.user?.role === 'seller' ? '/(seller)' : '/(buyer)'}
    />
  );
}
