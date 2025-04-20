import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        caslon: ['"Libre Caslon Display"', 'serif'],
      },
      colors: {
        chat: {
          background: '#F2F0EF', // Light background for nav and main sections
          foreground: '#000000', // Dark text
          primary: '#000000',
          secondary: '#403E43',
          accent: '#6E6D70', // Soft gray for accents
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: {
          DEFAULT: '#F2F0EF', // Explicit background color
        },
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#000000', // Keep existing dark color for contrast
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#403E43', // Slightly softer dark color
          foreground: '#FFFFFF',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: '#333333',
          foreground: '#DDDDDD',
        },
        accent: {
          DEFAULT: '#242424',
          foreground: '#FFFFFF',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        purple: {
          light: '#9b87f5',
          DEFAULT: '#7E69AB',
          dark: '#6E59A5',
        },
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        typing: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%, 100%': {
            'text-shadow': '0 0 20px rgba(155, 135, 245, 0.5), 0 0 40px rgba(155, 135, 245, 0.3)',
            transform: 'scale(1)',
          },
          '50%': {
            'text-shadow': '0 0 30px rgba(155, 135, 245, 0.8), 0 0 60px rgba(155, 135, 245, 0.5)',
            transform: 'scale(1.01)',
          },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        'slide-up': {
          '0%': {
            transform: 'translateY(100%)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },
        'purple-pulse': {
          '0%, 100%': { 
            opacity: '0.4',
            transform: 'scale(1)',
          },
          '50%': { 
            opacity: '0.6',
            transform: 'scale(1.05)',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        typing: 'typing 1s infinite',
        float: 'float 6s ease-in-out infinite',
        glow: 'glow 3s ease-in-out infinite',
        marquee: 'marquee 25s linear infinite',
        'slide-up': 'slide-up 0.8s ease-out',
        'purple-pulse': 'purple-pulse 6s ease-in-out infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-pattern': 'linear-gradient(to bottom right, rgba(0, 0, 0, 0.1), rgba(50, 50, 50, 0.1))',
        'purple-glow': 'radial-gradient(circle at center, rgba(155, 135, 245, 0.15), transparent 70%)',
        'purple-glow-intense': 'radial-gradient(circle at center, rgba(155, 135, 245, 0.25), transparent 80%)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
