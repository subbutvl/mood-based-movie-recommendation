import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorScreenProps {
  error: string;
  onRetry: () => void;
  onBack: () => void;
}

export function ErrorScreen({ error, onRetry, onBack }: ErrorScreenProps) {
  return (
    <div className="min-h-screen w-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-red-900 dark:to-orange-900">
      <Card className="w-full max-w-md mx-auto shadow-2xl border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AlertTriangle className="h-12 w-12 text-red-500" />
          </div>
          
          <CardTitle className="text-2xl font-bold text-red-600 dark:text-red-400">
            Oops! Something went wrong
          </CardTitle>
          
          <CardDescription className="text-gray-600 dark:text-gray-300">
            {error}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Button 
              onClick={onRetry}
              className="w-full bg-red-600 hover:bg-red-700"
              size="lg"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            
            <Button 
              onClick={onBack}
              variant="outline"
              className="w-full"
              size="lg"
            >
              Go Back
            </Button>
          </div>
          
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center space-y-1">
            <p>💡 Common issues:</p>
            <p>• Check your TMDB API key in the code</p>
            <p>• Ensure you have internet connection</p>
            <p>• Try selecting different emotions</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}