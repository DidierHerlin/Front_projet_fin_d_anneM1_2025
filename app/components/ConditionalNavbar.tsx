'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Navbar from './Navbar';
import { useAuth } from '@/contexts/AuthContext';

const pagesWithoutNavbar = ['/login', '/register','/forgotpassword', '/forgotpassword/verify-code', '/forgotpassword/reset-password'];

const protectedPages = ['/demandes', '/admin', '/notifications', '/mes-demandes', '/profil'];

const publicPages = ['/', '/about', '/contact'];

export default function ConditionalNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const shouldShowNavbar = !pagesWithoutNavbar.includes(pathname);
  const isProtectedPage = protectedPages.some(page => pathname.startsWith(page));
  const isPublicPage = publicPages.some(page => pathname === page || pathname.startsWith(page));

  useEffect(() => {
    if (loading) return;
    if (isProtectedPage && !user) {
      console.log('🔒 Page protégée, redirection vers /login');
      router.push('/login');
      return;
    }
    if (user && pagesWithoutNavbar.includes(pathname)) {
      console.log('✅ Déjà authentifié, redirection vers /');
      router.push('/');
      return;
    }

    if (isPublicPage) {
      console.log('🌍 Page publique, accès libre');
      return;
    }

  }, [user, loading, pathname, isProtectedPage, isPublicPage, router]);

  return shouldShowNavbar ? <Navbar /> : null;
}