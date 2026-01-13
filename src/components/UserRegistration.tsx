import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { User, UserPlus, Sparkles } from 'lucide-react';
import { SQLiteService } from '@/services/sqliteService';
import { toast } from 'sonner';

interface UserRegistrationProps {
  onUserCreated: (userId: string, username: string) => void;
}

export function UserRegistration({ onUserCreated }: UserRegistrationProps) {
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isReturningUser, setIsReturningUser] = useState(false);

  const sqliteService = SQLiteService.getInstance();

  const handleCreateUser = async () => {
    if (!username.trim()) {
      toast.error('Please enter a username');
      return;
    }

    if (username.length < 3) {
      toast.error('Username must be at least 3 characters long');
      return;
    }

    setIsLoading(true);

    try {
      const user = await sqliteService.createUser(username.trim());
      toast.success(`Welcome, ${user.username}! Your account has been created.`);
      onUserCreated(user.user_id, user.username);
    } catch (error) {
      console.error('Error creating user:', error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('Failed to create account. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReturningUser = async () => {
    if (!username.trim()) {
      toast.error('Please enter your username');
      return;
    }

    setIsLoading(true);

    try {
      const user = await sqliteService.getUserByUsername(username.trim());
      if (user) {
        toast.success(`Welcome back, ${user.username}!`);
        onUserCreated(user.user_id, user.username);
      } else {
        toast.error('Username not found. Please check your username or create a new account.');
      }
    } catch (error) {
      console.error('Error finding user:', error);
      toast.error('Failed to find account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReturningUser) {
      handleReturningUser();
    } else {
      handleCreateUser();
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-indigo-900 dark:to-purple-900">
      <Card className="w-full max-w-md mx-auto shadow-2xl border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center items-center space-x-2 mb-4">
            <User className="h-8 w-8 text-indigo-600" />
            <Sparkles className="h-6 w-6 text-pink-500" />
          </div>
          
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            {isReturningUser ? 'Welcome Back!' : 'Create Your Account'}
          </CardTitle>
          
          <CardDescription className="text-base text-gray-600 dark:text-gray-300">
            {isReturningUser 
              ? 'Enter your username to access your movie history and favorites'
              : 'Create an account to save your preferences, favorites, and viewing history'
            }
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                placeholder={isReturningUser ? "Enter your username" : "Choose a username"}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="text-center"
                maxLength={30}
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                {isReturningUser 
                  ? 'This should be the username you created before'
                  : 'Must be at least 3 characters long'
                }
              </p>
            </div>

            <Button
              type="submit"
              disabled={!username.trim() || username.length < 3 || isLoading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transform hover:scale-105 transition-all duration-200 shadow-lg"
              size="lg"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>{isReturningUser ? 'Signing In...' : 'Creating Account...'}</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  {isReturningUser ? <User className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                  <span>{isReturningUser ? 'Sign In' : 'Create Account'}</span>
                </div>
              )}
            </Button>
          </form>

          <div className="text-center space-y-2">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-gray-800 text-gray-500">or</span>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => setIsReturningUser(!isReturningUser)}
              className="w-full"
              disabled={isLoading}
            >
              {isReturningUser 
                ? 'Create New Account' 
                : 'I Already Have an Account'
              }
            </Button>
          </div>

          <div className="text-center space-y-2">
            <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
              <p>🎬 Track your movie preferences</p>
              <p>❤️ Save up to 10 favorite movies</p>
              <p>📊 View your recommendation history</p>
              <p>🧠 Help AI learn your taste</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}