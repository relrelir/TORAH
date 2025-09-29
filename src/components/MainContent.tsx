import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, BookOpen, Heart, Gavel, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MainContent: React.FC = () => {
  const navigate = useNavigate();

  const handleAdminClick = () => {
    navigate('/admin');
  };

  const handleMikraClick = () => {
    navigate('/mikra');
  };

  const handleMidrashClick = () => {
    navigate('/midrash');
  };

  const handleHalakhaClick = () => {
    navigate('/halakha');
  };

  const categories = [
    {
      title: 'מקרא',
      description: 'פרשנויות ופירושים על התנ"ך',
      icon: BookOpen,
      accent: 'accent-green',
      borderAccent: 'border-accent-green',
      onClick: handleMikraClick
    },
    {
      title: 'מדרש ואגדה',
      description: 'אוסף מדרשים ואגדות חז"ל',
      icon: Heart,
      accent: 'accent-red',
      borderAccent: 'border-accent-red',
      onClick: handleMidrashClick
    },
    {
      title: 'הלכה',
      description: 'פסיקות הלכתיות ומקורות',
      icon: Gavel,
      accent: 'accent-blue',
      borderAccent: 'border-accent-blue',
      onClick: handleHalakhaClick
    }
  ];

  return (
    <main className="flex-1 p-6 bg-gradient-to-br from-gray-50 to-gray-100/50">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-8 elegant-shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Sparkles className="h-8 w-8 accent-blue" />
              <CardTitle className="text-3xl font-bold text-gray-900 tracking-tight">
                ברוכים הבאים לארכיון התוכן התורני
              </CardTitle>
              <Sparkles className="h-8 w-8 accent-green" />
            </div>
          </CardHeader>
          <CardContent className="text-center space-y-6 px-8">
            <p className="text-lg text-gray-700 leading-relaxed font-medium">
             אתר זה נועד להציג ולהנגיש תכנים תורניים איכותיים במגוון תחומים. כאן תוכלו למצוא חומרי לימוד וחקר בנושאי מקרא, מדרש ואגדה, ועקרונות הלכתיים.
            </p>
            <p className="text-gray-600 leading-relaxed">
    כל התכנים מוצגים בפורמט PDF נוח לקריאה ולהורדה, ומסודרים בקטגוריות ברורות למציאה קלה ומהירה של החומר הרצוי.
            </p>
            <div className="flex justify-center">
              <div className="w-16 h-1 bg-gradient-to-r from-green-500 via-red-500 to-blue-500 rounded-full opacity-60"></div>
            </div>
            <p className="text-sm text-gray-500 font-medium">
              השתמשו בתפריט הניווט כדי לגלוש בין הקטגוריות השונות ולמצוא את החומר המתאים לכם.
            </p>
          </CardContent>
        </Card>
        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <Card 
                key={index}
                className="group hover:elegant-shadow-lg transition-all duration-300 cursor-pointer border-2 border-gray-200 hover:border-gray-300 bg-white/90 backdrop-blur-sm hover:bg-white" 
                onClick={category.onClick}
              >
                <CardHeader className="text-center pb-3">
                  <div className="flex justify-center mb-3">
                    <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-white transition-colors elegant-shadow">
                      <Icon className={`h-6 w-6 ${category.accent} transition-colors`} />
                    </div>
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-gray-800 transition-colors">
                    {category.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600 group-hover:text-gray-700 transition-colors leading-relaxed">
                    {category.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Admin Access Button */}
        <div className="flex justify-center mt-12">
          <Button 
            onClick={handleAdminClick}
            variant="outline"
            size="sm"
            className="text-gray-500 hover:text-gray-700 border-gray-300 hover:border-gray-400 bg-white/80 backdrop-blur-sm elegant-shadow hover:elegant-shadow-lg transition-all duration-200"
          >
            <Settings className="w-4 h-4 mr-2" />
            ניהול האתר
          </Button>
        </div>
      </div>
    </main>
  );
};

export default MainContent;