import { Button } from '@/components/ui/button';
import { User, Home, History, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

interface NavigationProps {
  username: string;
  currentView: 'app' | 'account';
  onViewChange: (view: 'app' | 'account') => void;
}

export function Navigation({ username, currentView, onViewChange }: NavigationProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Title */}
          <div className="flex flex-col items-center space-x-2">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              SoulStream  
            </h1>
             
          </div>

          {/* Center - User Info */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
              <User className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {username}
              </span>
            </div>
          </div>

          {/* Right - Navigation & Theme */}
          <div className="flex items-center space-x-2">
            {/* Navigation Buttons */}
            <Button
              variant={currentView === 'app' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('app')}
              className="flex items-center space-x-2"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </Button>

            <Button
              variant={currentView === 'account' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('account')}
              className="flex items-center space-x-2"
            >
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">My Account</span>
            </Button>

            {/* Theme Toggle */}
            {mounted && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}