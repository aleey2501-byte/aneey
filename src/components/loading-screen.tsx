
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
    // Progress bar simulation
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + (100 / 70); // 70 intervals of 100ms = 7 seconds
      });
    }, 100);

    // Fade out after exactly 7 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 7000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className={cn(
      "fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-foreground transition-opacity duration-1000",
      progress === 100 ? "opacity-0 pointer-events-none" : "opacity-100"
    )}>
      {/* Dynamic Background Image */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20 scale-110 transition-transform duration-[7000ms] ease-out"
          style={{ 
            backgroundImage: `url(${loadingImg?.imageUrl})`,
            transform: `scale(${1.1 - (progress / 1000)})` 
          }}
          data-ai-hint={loadingImg?.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground via-foreground/80 to-foreground" />
      </div>

      {/* Background Glow Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Animated Phoenix Logo */}
        <div className="relative mb-12">
          <div className="absolute inset-0 bg-primary/40 rounded-full blur-2xl animate-ping scale-150 opacity-20" />
          <PhoenixLogo className="h-32 w-32 text-primary animate-float drop-shadow-[0_0_25px_rgba(230,161,38,0.6)]" />
        </div>

        {/* Brand Name */}
        <div className="text-center space-y-2 mb-12">
          <h1 className="text-4xl font-headline font-bold text-background tracking-[0.2em] uppercase">
            The Job Samaritan
          </h1>
          <p className="text-primary font-body italic text-xl tracking-widest animate-pulse">
            Bridging the Gap...
          </p>
        </div>

        {/* Progress Bar Container */}
        <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden relative">
          <div 
            className="h-full bg-primary transition-all duration-100 ease-linear shadow-[0_0_15px_rgba(230,161,38,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        {/* Loading Text */}
        <span className="mt-4 text-[10px] text-muted-foreground uppercase tracking-[0.5em] font-bold">
          {progress < 30 ? 'Cataloguing Courses' : progress < 60 ? 'Analyzing Academic Paths' : progress < 90 ? 'Preparing Career Hubs' : 'Rising'}
        </span>
      </div>

      {/* Decorative Light Streaks */}
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none" />
    </div>
  );
}
