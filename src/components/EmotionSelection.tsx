import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EMOTIONS } from '@/constants/emotions';
import { Emotion } from '@/types';
import { ArrowLeft, CheckCircle } from 'lucide-react';

interface EmotionSelectionProps {
  onEmotionsSelected: (emotions: Emotion[]) => void;
  onBack: () => void;
}

export function EmotionSelection({ onEmotionsSelected, onBack }: EmotionSelectionProps) {
  const [selectedEmotions, setSelectedEmotions] = useState<Set<string>>(new Set());

  const toggleEmotion = (emotionId: string) => {
    const newSelected = new Set(selectedEmotions);
    if (newSelected.has(emotionId)) {
      newSelected.delete(emotionId);
    } else {
      newSelected.add(emotionId);
    }
    setSelectedEmotions(newSelected);
  };

  const handleConfirm = () => {
    const selected = EMOTIONS.filter(emotion => selectedEmotions.has(emotion.id));
    onEmotionsSelected(selected);
  };

  const getTextColor = (bgColor: string): string => {
    // Convert hex to RGB
    const hex = bgColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // Calculate brightness
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    // Return black for light colors, white for dark colors
    return brightness > 155 ? '#000000' : '#ffffff';
  };

  return (
    <div className="min-h-screen w-screen p-4 flex items-center justify-center  bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-indigo-900 dark:to-purple-900">
      <div className="max-w-6xl mx-auto">
        <Card className="shadow-2xl border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
          <CardHeader className="text-center pb-6">
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
              
              {selectedEmotions.size > 0 && (
                <Badge variant="secondary" className="px-3 py-1">
                  {selectedEmotions.size} selected
                </Badge>
              )}
            </div>
            
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              How are you feeling?
            </CardTitle>
            
            <CardDescription className="text-lg text-gray-600 dark:text-gray-300">
              Select one or more emotions that describe your current mood. The more you select, the better we can personalize your recommendations.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Emotions Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3">
              {EMOTIONS.map((emotion) => {
                const isSelected = selectedEmotions.has(emotion.id);
                const textColor = getTextColor(emotion.color);
                
                return (
                  <button
                    key={emotion.id}
                    onClick={() => toggleEmotion(emotion.id)}
                    className={`
                      relative p-3 rounded-lg font-medium text-sm transition-all duration-200 
                      transform hover:scale-105 hover:shadow-lg
                      ${isSelected ? 'ring-2 ring-offset-2 ring-gray-400 scale-105 shadow-lg' : 'hover:shadow-md'}
                    `}
                    style={{
                      backgroundColor: emotion.color,
                      color: textColor,
                    }}
                  >
                    <div className="flex flex-col items-center space-y-1">
                      {isSelected && (
                        <CheckCircle className="h-4 w-4 mb-1" />
                      )}
                      <span className="text-center leading-tight">
                        {emotion.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t">
              <Button
                onClick={handleConfirm}
                disabled={selectedEmotions.size === 0}
                size="lg"
                className="px-8 py-3 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 shadow-lg"
              >
                Get My Recommendations ({selectedEmotions.size})
              </Button>
              
              {selectedEmotions.size > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setSelectedEmotions(new Set())}
                  className="px-6 py-2"
                >
                  Clear All
                </Button>
              )}
            </div>

            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              Don't worry, you can always come back and select different emotions for new recommendations.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}