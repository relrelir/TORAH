import React from 'react';
import { useSiteTexts } from '@/hooks/useSiteTexts';

interface FormattedTextProps {
  text?: string;
  textKey?: string;
  className?: string;
}

const FormattedText: React.FC<FormattedTextProps> = ({ text, textKey, className = '' }) => {
  const { getTextWithFormatting } = useSiteTexts();
  
  let content = text || '';
  let formatting = {
    textAlign: 'right' as const,
    fontSize: '16px',
    isBold: false,
    isItalic: false,
    isUnderline: false
  };
  
  if (textKey) {
    const textData = getTextWithFormatting(textKey);
    content = textData.value;
    formatting = {
      textAlign: textData.textAlign,
      fontSize: textData.fontSize,
      isBold: textData.isBold,
      isItalic: textData.isItalic,
      isUnderline: textData.isUnderline
    };
  }
  
  // If content is empty or just the key, don't render anything
  if (!content || content === textKey) {
    return null;
  }
  
  return (
    <div 
      className={`whitespace-pre-wrap ${className}`}
      style={{ 
        whiteSpace: 'pre-wrap',
        textAlign: formatting.textAlign,
        fontSize: formatting.fontSize,
        fontWeight: formatting.isBold ? 'bold' : 'normal',
        fontStyle: formatting.isItalic ? 'italic' : 'normal',
        textDecoration: formatting.isUnderline ? 'underline' : 'none',
        display: 'block',
        visibility: 'visible',
        opacity: 1
      }}
    >
      {content}
    </div>
  );
};

export default FormattedText;