import Link from 'next/link';
import { User, Lock } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex font-sans overflow-hidden relative gradient-bg">
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px] pointer-events-none z-0" />

      <div className="relative z-10 w-full md:w-1/2 p-8 sm:p-12 lg:p-20 flex flex-col justify-center">
        <div className="max-w-md w-full mx-auto space-y-7">
          
          <div className="mb-8">
            <h2 className="text-[2.75rem] text-foreground mb-2 tracking-tight">
              Diagonally Task 
            </h2>
            <p className="text-lg text-muted-foreground font-medium">
              Welcome back, your daily workflow starts here.
            </p>
          </div>

          <form className="space-y-5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                <User className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type="text"
                className="pl-12 pr-6 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm"
                placeholder="Username or email"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                <Lock className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type="password"
                className="pl-12 pr-6 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm"
                placeholder="Password"
              />
            </div>

            <div className="flex items-center justify-between text-sm px-2 pt-1">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" className="rounded border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground" />
                <Label 
                  htmlFor="remember" 
                  className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer font-normal"
                >
                  Remember me
                </Label>
              </div>
              <Link href="/forgot-password" className="text-muted-foreground hover:text-foreground transition-colors">
                Forgot password?
              </Link>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full py-6 px-6 gradient-button text-foreground font-semibold rounded-full hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 text-lg border-0"
              >
                Sign In
              </Button>
            </div>
          </form>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-border" />
            <span className="flex-shrink-0 mx-4 text-muted-foreground text-sm">Or continue with</span>
            <div className="flex-grow border-t border-border" />
          </div>

          <Button 
            variant="outline" 
            className="w-full py-6 px-6 bg-white/80 hover:bg-white border-border rounded-full font-medium backdrop-blur-sm"
          >
            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google
          </Button>

          <div className="text-center mt-6 text-sm text-muted-foreground">
            New here?{' '}
            <Link href="/register" className="text-primary hover:text-primary/80 font-medium transition-colors">
              Create an Account
            </Link>
          </div>
          
        </div>
      </div>

      <div 
        className="relative z-10 hidden md:block w-1/2"
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 15%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 15%)'
        }}
      >
        <div className="w-full h-full relative overflow-hidden group">
          <Image 
            src="/images/w1.png" 
            alt="Dashboard Preview"
            fill
            priority
            className="object-cover group-hover:scale-105 transition-all duration-1000"
          />
        </div>
      </div>
    </div>
  );
}
