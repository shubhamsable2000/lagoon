import type { Metadata } from "next";
import { ClerkProvider } from '@clerk/nextjs';
import Script from "next/script";
import "./globals.css";
import { OnboardingGate } from "@/components/onboarding/onboarding-gate";

export const metadata: Metadata = {
  title: "Donna Law - Your AI Immigration Assistant | Visa Help & Immigration Guidance",
  description: "Get instant answers to your immigration questions. Donna is your AI-powered immigration assistant helping with visas, green cards, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-03TPC0WEXE"
            strategy="afterInteractive"
          />
          <Script id="ga-gtag" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-03TPC0WEXE');
            `}
          </Script>
        </head>
        <body className="antialiased">
          <OnboardingGate />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
