import { Card, CardContent } from '@/components/ui/card';
import { Film, Sparkles } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen w-screen flex items-center justify-center p-4 bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      <Card className="w-full max-w-md mx-auto shadow-2xl border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
        <CardContent className="p-8 text-center space-y-6">
          <div className="relative">
            <div className="flex justify-center items-center space-x-2 mb-4">
              <Film className="h-8 w-8 text-purple-600 animate-bounce" style={{ animationDelay: '0ms' }} />
              <Sparkles className="h-6 w-6 text-pink-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <Film className="h-8 w-8 text-blue-600 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
              Finding Perfect Matches
            </h2>
            
            <div className="space-y-2">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Analyzing your mood and fetching personalized recommendations...
              </p>
            </div>
          </div>
          
          <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
            <p>✨ Discovering trending movies</p>
            <p>📺 Finding popular TV shows</p>
            <p>🎯 Matching your emotions</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}