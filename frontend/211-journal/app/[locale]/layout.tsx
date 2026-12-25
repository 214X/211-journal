import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { notFound } from 'next/navigation';
import Providers from "@/app/providers";
import ThemeScript from "@/app/theme-script";
import "../globals.css";

// COMPONENTS
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";

import { 
    Geist,
    Geist_Mono,
    Inter,
    Bricolage_Grotesque,
    Caveat
} from "next/font/google";


// ----- FONTS STARTS ------------------------------------------------
const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin", "latin-ext"],
    display: "swap",
});

const bricolage = Bricolage_Grotesque({
    variable: "--font-bricolage",
    subsets: ["latin", "latin-ext"],
    axes: ["wdth"],   // the narrow letters of the home page's title on phones
    display: "swap",
});
// handwriting, only for the note above the globe on the home page
const caveat = Caveat({
    variable: "--font-caveat",
    subsets: ["latin", "latin-ext"],
    display: "swap",
    preload: false,
});
// ----- FONTS ENDS ------------------------------------------------

export const metadata: Metadata = {
    title: "211 Journal",
    description: "Burak Kuruçay's journal",
    // The site has its own languages. Chrome's translation swaps the text nodes React holds on to,
    // and the page crashes when React removes one of them.
    other: { google: "notranslate" },
};

export const viewport = {
    width: 'device-width',
    initialScale: 1,
}

export default async function LocaleLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{locale: string}>;
}) {
    const {locale} = await params;

    if (!routing.locales.includes(locale as any)) {
        notFound();
    }

    return (
        <html
            lang={locale}
            translate="no"   // see metadata above
            // Next 16: turn smooth scrolling off during page changes, keep it for #anchors
            data-scroll-behavior="smooth"
            suppressHydrationWarning
            className={`${inter.variable} ${bricolage.variable} ${geistMono.variable} ${caveat.variable}`}
        >
            <head>
                <ThemeScript/>
            </head>
            <body>
                <Providers>
                    <NextIntlClientProvider locale={locale} messages={{}}>
                        <Navbar/>
                        {children}
                        <Footer/>
                    </NextIntlClientProvider>
                </Providers>
            </body>
        </html>
    );
}