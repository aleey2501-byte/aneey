
"use client"

import React, { useState, useEffect } from 'react';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function LoadingScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const loadingImg = PlaceHolderImages.find(img => img.id === 'loading-courses');

  useEffect(() => {
    // Progress bar simulation - accelerated for better UX
    const duration = 2500; // Reduced from 7s to 2.5s for faster entry
    const intervalTime = 50;
    const steps = duration / intervalTime;
    const increment = 100 / steps;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + increment;
      });
    }, intervalTime);

    // Fade out after completion
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, duration);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className={cn(
      "fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-foreground transition-opacity duration-500",
      progress === 100 ? "opacity-0 pointer-events-none" : "opacity-100"
    )}>
      {/* Dynamic Background Image */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-50 scale-110 transition-transform duration-[2500ms] ease-out"
          style={{ 
            backgroundImage: `url(${loadingImg?.imageUrl})`,
            transform: `scale(${1.1 - (progress / 1000)})` 
          }}
          data-ai-hint={loadingImg?.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/40 via-foreground/20 to-foreground" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Animated Phoenix Logo */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-primary/40 rounded-full blur-2xl animate-ping scale-150 opacity-20" />
          <PhoenixLogo className="h-24 w-24 text-primary animate-float drop-shadow-[0_0_20px_rgba(230,161,38,0.5)]" />
        </div>

        {/* Brand Name */}
        <div className="text-center space-y-1 mb-8">
          <h1 className="text-2xl font-headline font-bold text-background tracking-[0.2em] uppercase">
            The Job Samaritan
          </h1>
          <p className="text-primary font-body italic text-lg tracking-widest animate-pulse">
            Rising...
          </p>
        </div>

        {/* Progress Bar Container */}
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden relative">
          <div 
            className="h-full bg-primary transition-all duration-75 ease-linear shadow-[0_0_10px_rgba(230,161,38,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
