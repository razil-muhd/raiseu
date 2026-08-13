import AuthPage from '@/components/AuthPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign Up — RAISEU',
  description: 'Create your RAISEU account to start raising your CV with AI.',
};

export default function SignupPage() {
  return <AuthPage mode="signup" />;
}
