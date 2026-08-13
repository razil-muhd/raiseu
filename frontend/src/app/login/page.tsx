import AuthPage from '@/components/AuthPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login — RAISEU',
  description: 'Log in to your RAISEU account to continue where you left off.',
};

export default function LoginPage() {
  return <AuthPage mode="login" />;
}
