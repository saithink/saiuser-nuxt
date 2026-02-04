<template>
  <svg width="900" height="200" viewBox="0 0 900 200">
    <defs>
      <linearGradient id="neonG" x1="0" x2="1">
        <stop offset="0" stop-color="#00f7ff"/>
        <stop offset="1" stop-color="#7a00ff"/>
      </linearGradient>
      <filter id="neon">
        <feGaussianBlur stdDeviation="6" result="b"/>
        <feMerge>
          <feMergeNode in="b"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect width="100%" height="100%" fill="transparent"/>
    <text x="45%" y="90%" text-anchor="middle" font-size="180" fill="url(#neonG)" filter="url(#neon)">SaiAdmin</text>
  </svg>
</template>
