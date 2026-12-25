import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
    locales: ['tr', 'en'],
    defaultLocale: 'en',
    // "/" opens in the language chosen last on the site, else in the device's language, else in English
    localeDetection: true
});