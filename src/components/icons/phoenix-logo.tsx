import React from 'react';

export function PhoenixLogo({ className }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      <path 
        d="M12 2C12 2 8 6 8 10C8 14 12 18 12 18C12 18 16 14 16 10C16 6 12 2 12 2Z" 
        fill="currentColor" 
        fillOpacity="0.2"
      />
      <path 
        d="M12 4C14 6 18 10 18 14C18 17.3137 15.3137 20 12 20C8.68629 20 6 17.3137 6 14C6 10 10 6 12 4Z" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <path 
        d="M12 8C13 9 15 11 15 13C15 14.6569 13.6569 16 12 16C10.3431 16 9 14.6569 9 13C9 11 11 9 12 8Z" 
        fill="currentColor"
      />
      <path 
        d="M4 12C2 13 2 16 4 18M20 12C22 13 22 16 20 18M8 20L12 22L16 20" 
        stroke="currentColor" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </svg>
  );
}
