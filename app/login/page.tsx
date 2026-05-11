import Link from 'next/link';
import { User, Lock } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
  return (
    <div 
      className="min-h-screen w-full flex font-sans overflow-hidden relative"
      style={{
        background: 'linear-gradient(135deg, #F9D8EE 0%, #E5D9F2 40%, #D1E8FF 100%)'
      }}
    >
      
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px] pointer-events-none z-0"></div>

      <div className="relative z-10 w-full md:w-1/2 p-8 sm:p-12 lg:p-20 flex flex-col justify-center">
        <div className="max-w-md w-full mx-auto space-y-7">
          
          <div className="mb-8">
              <h2 className="text-[2.75rem]  text-gray-700 mb-2 tracking-tight">
                Diagonally Task 
               </h2>
                 <p className="text-lg text-gray-500 font-medium">
                    Wellcome back your daily workflow starts here.
                   </p>
                  </div>

          <form className="space-y-5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-12 pr-6 py-4 border border-white/60 rounded-full text-gray-600 placeholder-gray-400 focus:outline-none focus:border-[#D7DAF9] focus:ring-4 focus:ring-[#D7DAF9]/30 transition-all bg-white/80 backdrop-blur-sm shadow-sm"
                placeholder="Username or email"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                className="block w-full pl-12 pr-6 py-4 border border-white/60 rounded-full text-gray-600 placeholder-gray-400 focus:outline-none focus:border-[#D7DAF9] focus:ring-4 focus:ring-[#D7DAF9]/30 transition-all bg-white/80 backdrop-blur-sm shadow-sm"
                placeholder="Password"
              />
            </div>

            <div className="flex items-center justify-between text-sm px-2 pt-1">
              <label className="flex items-center space-x-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="rounded border-gray-300 text-[#a4aee8] focus:ring-[#D7DAF9] w-4 h-4 cursor-pointer" 
                />
                <span className="text-gray-500 group-hover:text-gray-700 transition-colors">
                  Remember me
                </span>
              </label>
              <Link href="/forgot-password" className="text-gray-500 hover:text-gray-700 transition-colors">
                Forgot password?
              </Link>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-4 px-6 bg-gradient-to-r from-[#D7DAF9] via-[#E3D7FF] to-[#F7CCF0] text-gray-700 font-semibold rounded-full hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#E3D7FF] text-lg"
              >
                Sign In
              </button>
            </div>
          </form>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-gray-200/80"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">Or continue with</span>
            <div className="flex-grow border-t border-gray-200/80"></div>
          </div>

          <button className="w-full flex items-center justify-center py-3.5 px-6 bg-white/80 hover:bg-white border border-gray-200 rounded-full text-gray-600 font-medium transition-all shadow-sm hover:shadow-md backdrop-blur-sm">
            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google
          </button>

          <div className="text-center mt-6 text-sm text-gray-500">
            New here?{' '}
            <Link href="/register" className="text-[#96a2e3] hover:text-[#7a88d4] font-medium transition-colors">
              Create an Account
            </Link>
          </div>
          
        </div>
      </div>

      {/* سمت راست: عکس با لبه‌ی کاملاً محو شده (بدون خط) */}
      <div 
        className="relative z-10 hidden md:block w-1/2"
        style={{
          /* این ماسک باعث می‌شود سمت چپ عکس نرم و شفاف شود و خط از بین برود */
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
            className="object-cover group-hover:scale-105 transition-all duration-1000 "
          />
        </div>
      </div>

    </div>
  );
}
