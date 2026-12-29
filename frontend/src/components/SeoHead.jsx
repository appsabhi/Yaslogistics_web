import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const SITE_URL = 'https://yaslogisticsksa.com';
const SITE_NAME = 'YAS Logistics KSA';
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.webp`;

const ROUTE_META = {
  '/': {
    en: {
      title: 'YAS Logistics | Freight & Logistics Services in Saudi Arabia',
      description:
        'YAS Logistics KSA provides road transport, sea freight, air freight, freight forwarding and customs clearance services, connecting Saudi Arabia with markets worldwide.',
    },
    ar: {
      title: 'ياس للخدمات اللوجستية | خدمات الشحن واللوجستيات في السعودية',
      description:
        'تقدم ياس للخدمات اللوجستية السعودية خدمات النقل البري والشحن البحري والشحن الجوي والتخليص الجمركي لربط المملكة بالأسواق العالمية.',
    },
    image: `${SITE_URL}/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.webp`,
    indexable: true,
  },
  '/about': {
    en: {
      title: 'About Us | YAS Logistics KSA',
      description:
        'Learn how YAS Logistics KSA connects Saudi Arabia with international trade corridors through coordinated road, sea, air freight and customs clearance.',
    },
    ar: {
      title: 'من نحن | ياس للخدمات اللوجستية السعودية',
      description:
        'تعرف على ياس للخدمات اللوجستية السعودية وكيف نربط المملكة بممرات التجارة العالمية عبر الشحن البري والبحري والجوي والتخليص الجمركي.',
    },
    image: `${SITE_URL}/images/cargo-ship-and-crane-at-port.webp`,
    indexable: true,
  },
  '/services': {
    en: {
      title: 'Freight & Customs Services | YAS Logistics KSA',
      description:
        'Explore Road Freight, Sea Freight, Air Freight and Customs Clearance services from YAS Logistics KSA for local and international cargo movement.',
    },
    ar: {
      title: 'خدمات الشحن والتخليص الجمركي | ياس للخدمات اللوجستية',
      description:
        'استكشف خدمات الشحن البري والشحن البحري والشحن الجوي والتخليص الجمركي من ياس للخدمات اللوجستية السعودية.',
    },
    image: `${SITE_URL}/images/services-cargo-hero.webp`,
    indexable: true,
  },
  '/downloads': {
    en: {
      title: 'Downloads & Resource Centre | YAS Logistics KSA',
      description:
        'Access YAS Logistics KSA company profiles, service brochures, certificates, vendor registration documents and shipment forms.',
    },
    ar: {
      title: 'مركز الموارد والتحميلات | ياس للخدمات اللوجستية',
      description:
        'اطلع على الملف التعريفي للشركة وكتيبات الخدمات والشهادات ومستندات تسجيل الموردين ونماذج الشحن من ياس للخدمات اللوجستية.',
    },
    image: DEFAULT_OG_IMAGE,
    indexable: true,
  },
  '/contact': {
    en: {
      title: 'Contact Us & Request a Freight Quote | YAS Logistics KSA',
      description:
        'Contact YAS Logistics KSA in Jeddah for freight quotes, shipment inquiries, road, sea and air cargo coordination, and customs clearance support.',
    },
    ar: {
      title: 'تواصل معنا واطلب عرض سعر | ياس للخدمات اللوجستية',
      description:
        'تواصل مع ياس للخدمات اللوجستية السعودية في جدة لطلب عروض أسعار الشحن والاستفسارات اللوجستية والتخليص الجمركي.',
    },
    image: DEFAULT_OG_IMAGE,
    indexable: true,
  },
};

const NOT_FOUND_META = {
  en: {
    title: 'Page Not Found | YAS Logistics KSA',
    description: 'The requested page could not be found on YAS Logistics KSA.',
  },
  ar: {
    title: 'الصفحة غير موجودة | ياس للخدمات اللوجستية',
    description: 'تعذر العثور على الصفحة المطلوبة في موقع ياس للخدمات اللوجستية السعودية.',
  },
  image: DEFAULT_OG_IMAGE,
  indexable: false,
};

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function buildJsonLd(pathname, pageTitle, pageDescription) {
  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/yas-logistics-logo.webp`,
    email: 'info@yaslogisticsksa.com',
    telephone: '+966-55-262-1144',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Emaar Square, Al Fayha, G653+FFC, Al Hilal 2 - Shop 19, Tower B',
      addressLocality: 'Jeddah',
      postalCode: '22241',
      addressCountry: 'SA',
    },
    areaServed: 'SA',
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  const webpage = {
    '@type': 'WebPage',
    '@id': `${SITE_URL}${pathname === '/' ? '/' : pathname}#webpage`,
    url: `${SITE_URL}${pathname === '/' ? '/' : pathname}`,
    name: pageTitle,
    description: pageDescription,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
  };

  const graph = [organization, website, webpage];

  if (pathname === '/services') {
    graph.push({
      '@type': 'ItemList',
      name: 'YAS Logistics KSA Freight & Customs Services',
      itemListElement: [
        {
          '@type': 'Service',
          position: 1,
          name: 'Customs Clearance',
          serviceType: 'Customs Clearance',
          provider: { '@id': `${SITE_URL}/#organization` },
          areaServed: 'SA',
        },
        {
          '@type': 'Service',
          position: 2,
          name: 'Road Freight',
          serviceType: 'Road Freight',
          provider: { '@id': `${SITE_URL}/#organization` },
          areaServed: 'SA',
        },
        {
          '@type': 'Service',
          position: 3,
          name: 'Sea Freight',
          serviceType: 'Sea Freight',
          provider: { '@id': `${SITE_URL}/#organization` },
          areaServed: 'SA',
        },
        {
          '@type': 'Service',
          position: 4,
          name: 'Air Freight',
          serviceType: 'Air Freight',
          provider: { '@id': `${SITE_URL}/#organization` },
          areaServed: 'SA',
        },
      ],
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export default function SeoHead({ isMaintenance = false }) {
  const { pathname } = useLocation();
  const { lang } = useLanguage();

  useEffect(() => {
    const normalizedPath =
      pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
    const isErrorRoute = isMaintenance || normalizedPath.startsWith('/error/');
    const routeEntry = isErrorRoute
      ? NOT_FOUND_META
      : ROUTE_META[normalizedPath] || NOT_FOUND_META;
    const localeCopy = routeEntry[lang] || routeEntry.en;
    const canonicalUrl = `${SITE_URL}${normalizedPath === '/' ? '/' : normalizedPath}`;

    document.title = localeCopy.title;
    upsertMeta('name', 'description', localeCopy.description);
    upsertMeta(
      'name',
      'robots',
      routeEntry.indexable ? 'index, follow' : 'noindex, nofollow'
    );
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:title', localeCopy.title);
    upsertMeta('property', 'og:description', localeCopy.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', routeEntry.image);
    upsertMeta('property', 'og:locale', lang === 'ar' ? 'ar_SA' : 'en_US');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', localeCopy.title);
    upsertMeta('name', 'twitter:description', localeCopy.description);
    upsertMeta('name', 'twitter:image', routeEntry.image);

    let ldScript = document.head.querySelector('script[data-yas-ld="true"]');
    if (routeEntry.indexable) {
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.type = 'application/ld+json';
        ldScript.setAttribute('data-yas-ld', 'true');
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = JSON.stringify(
        buildJsonLd(normalizedPath, localeCopy.title, localeCopy.description)
      );
    } else if (ldScript) {
      ldScript.remove();
    }
  }, [pathname, lang, isMaintenance]);

  return null;
}
