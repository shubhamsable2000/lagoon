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
        sans: ['"Noto Sans JP"', 'sans-serif'],
        caslon: ['"Libre Caslon Display"', 'serif'],
      },
      colors: {
        classic: {
          primary: '#7D7D71',
          secondary: '#DDDDCC',
          background: '#FFFFFF',
        },
        chat: {
          background: '#221F26',
          foreground: '#FFFFFF',
          primary: '#7D7D71',
          secondary: '#DDDDCC',
          accent: '#D0B88F',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#D0B88F',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#DDDDCC',
          foreground: '#000000',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: '#DDDDCC',
          foreground: '#000000',
        },
        accent: {
          DEFAULT: '#D0B88F',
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
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-pattern': 'linear-gradient(to bottom right, rgba(155, 135, 245, 0.1), rgba(126, 105, 171, 0.1))',
        'dark-purple': 'linear-gradient(to bottom right, #1a1625, #2d1f3f)',
        'purple-accent': 'linear-gradient(135deg, rgba(74, 47, 189, 0.05) 0%, rgba(130, 89, 219, 0.05) 100%)',
        'card-gradient': 'linear-gradient(to bottom right, rgba(41, 31, 63, 0.5), rgba(74, 47, 189, 0.1))',
        'header-gradient': 'linear-gradient(to bottom, rgba(26, 22, 37, 0.95), rgba(45, 31, 63, 0.95))',
        'footer-gradient': 'linear-gradient(to top, rgba(26, 22, 37, 1), rgba(45, 31, 63, 0.95))',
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
            'text-shadow':
              '0 0 20px rgba(155, 135, 245, 0.5), 0 0 40px rgba(155, 135, 245, 0.3)',
            transform: 'scale(1)',
          },
          '50%': {
            'text-shadow':
              '0 0 30px rgba(155, 135, 245, 0.8), 0 0 60px rgba(155, 135, 245, 0.5)',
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
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        typing: 'typing 1s infinite',
        float: 'float 6s ease-in-out infinite',
        glow: 'glow 3s ease-in-out infinite',
        marquee: 'marquee 25s linear infinite',
        'slide-up': 'slide-up 0.8s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
