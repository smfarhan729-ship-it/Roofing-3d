import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const siteUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
  ? process.env.APP_URL
  : 'https://vanguardroofing.example.com';

export const metadata: Metadata = {
  title: 'Vanguard Roofing – Architectural Roof Systems & 3D Roof Lab',
  description:
    'Explore engineered multi-layer roof assemblies in interactive 3D, simulate storm resistance, calculate instant estimates, and book a free inspection.',
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Vanguard Roofing – Architectural Roof Systems & 3D Roof Lab',
    description:
      'Explore engineered multi-layer roof assemblies in interactive 3D, simulate storm resistance, calculate instant estimates, and book a free inspection.',
    type: 'website',
    siteName: 'Vanguard Roofing',
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vanguard Roofing – Architectural Roof Systems & 3D Roof Lab',
    description:
      'Engineered to outlast every storm. Inspect our 5-layer roof assembly in 3D and calculate an instant itemized estimate.',
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'RoofingContractor',
  name: 'Vanguard Roofing',
  description:
    'Architectural residential and commercial roofing contractor specializing in standing seam metal, architectural shingles, clay terracotta tile, natural slate, and storm restoration.',
  url: siteUrl,
  telephone: '+1-800-555-0194',
  email: 'inspections@vanguardroofing.example.com',
  priceRange: '$$$',
  areaServed: {
    '@type': 'GeoCircle',
    geoMidpoint: {
      '@type': 'GeoCoordinates',
      latitude: 39.7392,
      longitude: -104.9903,
    },
    geoRadius: '120000',
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '1420 Industrial Ridge Blvd, Suite 200',
    addressLocality: 'Denver',
    addressRegion: 'CO',
    postalCode: '80202',
    addressCountry: 'US',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '07:00',
      closes: '19:00',
    },
  ],
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    reviewCount: '342',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body suppressHydrationWarning className="bg-[#0F172A] text-[#F8FAFC] antialiased">
        {children}
      </body>
    </html>
  );
}
