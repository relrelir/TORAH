import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-card/80 backdrop-blur-sm border-t border-border py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center items-center hebrew-text">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-accent-green rounded-full opacity-60"></div>
            <div className="w-2 h-2 bg-accent-red rounded-full opacity-60"></div>
            <div className="w-2 h-2 bg-accent-blue rounded-full opacity-60"></div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;