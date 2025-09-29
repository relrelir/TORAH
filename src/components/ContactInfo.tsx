import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, MessageCircle, QrCode } from 'lucide-react';

const ContactInfo: React.FC = () => {
  const email = 'yk.harel.2@gmail.com';
  const phone = '+972585011200';
  const whatsappNumber = '972585011200';
  
  const handleEmailClick = () => {
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${email}`, '_blank');
  };
  
  const handleWhatsAppClick = () => {
    window.open(`https://wa.me/${whatsappNumber}`, '_blank');
  };
  
  const generateQRCode = (text: string) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(text)}`;
  };
  
  return (
    <Card className="elegant-card">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-center text-foreground hebrew-text">
          פרטי יצירת קשר
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Email Section */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            <span className="hebrew-text font-medium">דוא"ל:</span>
          </div>
          <div className="text-lg font-mono">{email}</div>
          <Button 
            onClick={handleEmailClick}
            className="bg-red-600 hover:bg-red-700 text-white"
            size="sm"
          >
            שלח דוא"ל ב-Gmail
          </Button>
          <div className="mt-3">
            <img 
              src={generateQRCode(`mailto:${email}`)} 
              alt="QR Code for email" 
              className="mx-auto border rounded"
            />
          </div>
        </div>
        
        {/* WhatsApp Section */}
        <div className="text-center space-y-3 border-t pt-6">
          <div className="flex items-center justify-center gap-2">
            <MessageCircle className="h-5 w-5 text-green-600" />
            <span className="hebrew-text font-medium">WhatsApp:</span>
          </div>
          <div className="text-lg font-mono">{phone}</div>
          <Button 
            onClick={handleWhatsAppClick}
            className="bg-green-600 hover:bg-green-700 text-white"
            size="sm"
          >
            שלח הודעה ב-WhatsApp
          </Button>
          <div className="mt-3">
            <img 
              src={generateQRCode(`https://wa.me/${whatsappNumber}`)} 
              alt="QR Code for WhatsApp" 
              className="mx-auto border rounded"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ContactInfo;