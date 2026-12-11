import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { CompareBar } from '../components/common/CompareBar';
import { CompareModal } from '../components/common/CompareModal';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { StoreFooter } from '../components/navigation/StoreFooter';
import { StoreHeader } from '../components/navigation/StoreHeader';

export function StorefrontLayout() {
  useEffect(() => {
    document.body.classList.add('has-bottom-nav');
    return () => document.body.classList.remove('has-bottom-nav');
  }, []);

  return (
    <div className="flex-col" style={{ minHeight: '100vh' }}>
      <StoreHeader />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <StoreFooter />
      <CompareBar />
      <CompareModal />
      <MobileBottomNav />
    </div>
  );
}
