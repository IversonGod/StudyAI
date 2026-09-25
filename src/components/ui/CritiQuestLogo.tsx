"use client";

import React from "react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

export function CritiQuestLogo({ className = "", size = "lg", showText = true }: LogoProps) {
  // Size mapping
  const sizeDimensions = {
    sm: { logo: 36, text: "text-[10px] tracking-[0.2em]" },
    md: { logo: 56, text: "text-xs tracking-[0.22em]" },
    lg: { logo: 140, text: "text-xl tracking-[0.28em]" },
    xl: { logo: 180, text: "text-3xl tracking-[0.3em]" },
  };

  const dim = sizeDimensions[size];

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* SVG Graphic Logo Mark matching exact [{}]Q symbol */}
      <svg
        width={dim.logo}
        height={dim.logo}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_30px_rgba(217,70,239,0.35)] transition-transform duration-300 hover:scale-105"
      >
        <defs>
          {/* Left Bracket Gradient (Purple to Indigo) */}
          <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>

          {/* Curly Braces & Q-Tail Gradient (Vivid Magenta to Hot Pink) */}
          <linearGradient id="pinkMagentaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="40%" stopColor="#EC4899" />
            <stop offset="80%" stopColor="#D946EF" />
            <stop offset="100%" stopColor="#C026D3" />
          </linearGradient>
        </defs>

        {/* --- LEFT SQUARE BRACKET '[' --- */}
        <path
          d="M 50 20 H 15 V 180 H 50 V 154 H 40 V 46 H 50 V 20 Z"
          fill="url(#purpleGradient)"
        />

        {/* --- CENTER LEFT CURLY BRACE '{' --- */}
        <path
          d="M 92 20 C 74 20 64 30 64 48 V 72 C 64 84 58 90 48 96 C 48 98 48 102 48 104 C 58 110 64 116 64 128 V 152 C 64 170 74 180 92 180 V 155 C 82 155 81 148 81 136 V 114 C 81 100 72 94 66 100 C 72 106 81 100 81 86 V 64 C 81 52 82 45 92 45 V 20 Z"
          fill="url(#pinkMagentaGradient)"
        />

        {/* --- CENTER RIGHT CURLY BRACE '}' --- */}
        <path
          d="M 118 20 V 45 C 128 45 129 52 129 64 V 86 C 129 100 138 106 144 100 C 138 94 129 100 129 114 V 136 C 129 148 128 155 118 155 V 180 C 136 180 146 170 146 152 V 128 C 146 116 152 110 162 104 C 162 102 162 98 162 96 C 152 90 146 84 146 72 V 48 C 146 30 136 20 118 20 Z"
          fill="url(#pinkMagentaGradient)"
        />

        {/* --- Q TAIL DIAGONAL SLASH (Attached directly at bottom right of '}') --- */}
        <path
          d="M 134 135 L 168 185 H 192 L 158 135 H 134 Z"
          fill="url(#pinkMagentaGradient)"
        />
      </svg>

      {/* Brand Text Below Logo */}
      {showText && (
        <span className={`font-mono font-black text-white uppercase mt-4 ${dim.text}`}>
          CRITIQUEST
        </span>
      )}
    </div>
  );
}
