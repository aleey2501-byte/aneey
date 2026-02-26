"use client"

import React, { useState, useEffect } from 'react';

interface AnimatedCounterProps {
  value: string | number;
  duration?: number;
}

/**
 * A component that animates a numeric value from 0 to the target value.
 * It intelligently handles prefixes, suffixes, and comma formatting.
 */
export function AnimatedCounter({ value, duration = 1500 }: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState<string>('0');

  useEffect(() => {
    const stringValue = value.toString();
    // Regex to find the numeric part (including decimals and ignoring commas)
    const numericMatch = stringValue.match(/[\d.]+/);
    
    if (!numericMatch) {
      setDisplayValue(stringValue);
      return;
    }

    const rawNumberPart = numericMatch[0];
    const target = parseFloat(rawNumberPart.replace(/,/g, ''));
    const prefix = stringValue.split(rawNumberPart)[0] || '';
    const suffix = stringValue.split(rawNumberPart)[1] || '';
    
    // Check if the original string had commas
    const hasCommas = rawNumberPart.includes(',');
    
    let startTimestamp: number | null = null;
    
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing function for smoother finish
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentCount = Math.floor(easedProgress * target);
      
      const formatted = hasCommas ? currentCount.toLocaleString() : currentCount.toString();
      setDisplayValue(`${prefix}${formatted}${suffix}`);
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    
    window.requestAnimationFrame(step);
  }, [value, duration]);

  return <span>{displayValue}</span>;
}
