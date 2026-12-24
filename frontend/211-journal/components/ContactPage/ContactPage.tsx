import { getLocale } from 'next-intl/server';
import { getContent, Locale } from '@/i18n/getContent';

import contactPageContent from './contactPageContent.json';
import ContactIndex from './ContactIndex';

export default async function ContactPage() {
    const locale = await getLocale();
    const t = getContent(contactPageContent, locale as Locale);

    return <ContactIndex t={t}/>;
}
