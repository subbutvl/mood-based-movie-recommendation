import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Film, Heart, Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
  userId: string;
}

export function WelcomeScreen({ onStart, userId }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen w-screen flex items-center justify-center p-4 bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      <Card className="w-full max-w-2xl mx-auto shadow-2xl border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
        <CardHeader className="text-center space-y-6 pb-8">
          <div className="flex justify-center items-center space-x-2 mb-4">
            <Film className="h-8 w-8 text-purple-600" />
            <Sparkles className="h-6 w-6 text-pink-500" />
            <Heart className="h-6 w-6 text-red-500" />
          </div>
          
          <CardTitle className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
            SoulStream - mood based content recommendation
          </CardTitle>
          
          <CardDescription className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            Discover your next favorite movie or TV show based on how you're feeling right now. 
            Our intelligent recommendation engine learns from your preferences to suggest content that matches your mood perfectly.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="text-center p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20">
              <Heart className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <h3 className="font-semibold text-sm">Mood-Based</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">Select emotions that describe your current state</p>
            </div>
            
            <div className="text-center p-4 rounded-lg bg-pink-50 dark:bg-pink-900/20">
              <Sparkles className="h-8 w-8 mx-auto mb-2 text-pink-600" />
              <h3 className="font-semibold text-sm">AI-Powered</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">Get 10 movies and 5 TV shows tailored for you</p>
            </div>
            
            <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <Film className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <h3 className="font-semibold text-sm">Evolving</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">Recommendations improve with your feedback</p>
            </div>
          </div>

          <div className="text-center">
            <Button 
              onClick={onStart}
              size="lg"
              className="px-8 py-3 text-lg font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
            >
              Find Your Next Watch
            </Button>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              User ID: <span className="font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{userId}</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}