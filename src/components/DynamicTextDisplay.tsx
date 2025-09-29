import React from 'react';
import { useSiteTexts } from '@/hooks/useSiteTexts';
import FormattedText from '@/components/FormattedText';

interface DynamicTextDisplayProps {
  section: 'header' | 'home' | 'about' | 'contact';
  className?: string;
}

const DynamicTextDisplay: React.FC<DynamicTextDisplayProps> = ({ section, className = '' }) => {
  const { texts, loading } = useSiteTexts();

  if (loading) {
    return null;
  }

  // Filter texts for custom fields in this section
  const sectionTexts = texts.filter(text => {
    if (!text || !text.key) return false;
    
    // Check if it's a custom field for this section (starts with section.custom_)
    const isCustomField = text.key.startsWith(`${section}.custom_`);
    const hasContent = text.value && text.value.trim() !== '' && text.value !== text.key;
    
    return isCustomField && hasContent;
  });

  if (sectionTexts.length === 0) {
    return null;
  }

  return (
    <div className={`dynamic-text-container space-y-4 ${className}`}>
      {sectionTexts.map((text, index) => {
        return (
          <div 
            key={text.id || `${text.key}-${index}`} 
            className="dynamic-text-item"
          >
            <FormattedText 
              textKey={text.key}
              className="text-foreground dynamic-formatted-text"
            />
          </div>
        );
      })}
    </div>
  );
};

export default DynamicTextDisplay;