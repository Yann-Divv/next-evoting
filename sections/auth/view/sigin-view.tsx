'use client';

import { useState } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Mail, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Progress } from '@/components/ui/progress';
import { Icons } from '@/components/icons';
import { Checkbox } from '@/components/ui/checkbox';

export const metadata: Metadata = {
  title: 'Authentication',
  description: 'Authentication forms built using the components.'
};

export default function SignInViewPage() {
  const router = useRouter();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await signIn('credentials', {
        redirect: false,
        email: loginEmail,
        password: loginPassword,
        rememberMe: rememberMe
      });

      if (result?.error) {
        toast({
          title: 'Login Failed',
          description:
            result?.error === 'CredentialsSignin'
              ? 'Invalid email or password.'
              : result?.error || 'Invalid credentials. Please try again.',
          variant: 'destructive'
        });
        return;
      }

      try {
        const sessionRes = await fetch('/api/auth/session');
        let redirectPath = '/';

        if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          const role = sessionData?.user?.role;
          if (role === 'admin') {
            redirectPath = '/admin';
          } else if (role === 'user') {
            redirectPath = '/dashboard';
          }
        }

        toast({
          title: 'Login Successful',
          description: 'Welcome to ChainVote!'
        });

        if (typeof window !== 'undefined') {
          window.location.href = redirectPath;
        } else {
          router.push(redirectPath);
        }
        return;
      } catch {
        toast({
          title: 'Login Successful',
          description: 'Redirecting to dashboard...'
        });
        if (typeof window !== 'undefined') {
          window.location.href = '/dashboard';
        } else {
          router.push('/dashboard');
        }
        return;
      }
    } catch (error) {
      toast({
        title: 'Login Error',
        description: 'Something went wrong while logging in. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    signIn(
      'google',
      { callbackUrl: '/dashboard' },
      { prompt: 'select_account' }
    );
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* <div className="text-center mb-6">
          <h1 className="text-3xl font-bold">Welcome to E-Voting Chain</h1>
          <p className="text-muted-foreground mt-1">
            Your voice matters, secure and transparent digital voting starts here.
          </p>
        </div> */}

        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl font-bold">
              Welcome to ChainVote
            </CardTitle>
            <CardDescription className="text-center">
              Login to access the app
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      placeholder="Enter email"
                      type="email"
                      className="pl-8"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      placeholder="Enter password"
                      type={showLoginPassword ? 'text' : 'password'}
                      className="pl-8 pr-8"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-2 top-2.5 text-sm text-muted-foreground"
                    >
                      {showLoginPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rememberMe"
                    checked={rememberMe}
                    onCheckedChange={(checked) =>
                      setRememberMe(checked as boolean)
                    }
                  />
                  <Label
                    htmlFor="rememberMe"
                    className="cursor-pointer text-sm font-medium leading-none"
                  >
                    Remember me
                  </Label>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Please wait
                    </>
                  ) : (
                    'Login'
                  )}
                </Button>
              </div>
            </form>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              type="button"
              className="w-full"
              onClick={handleGoogleLogin}
              disabled={isLoading}
            >
              <Icons.google className="mr-2 h-4 w-4" />
              Login with Google
            </Button>
          </CardContent>
        </Card>
      </div>

      {isLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
          <Loader2 className="h-10 w-10 animate-spin text-white" />
        </div>
      )}
    </main>
  );
}
