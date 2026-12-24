// Builders for the site's structured data (schema.org JSON-LD).
// One Person and one WebSite node carry stable @ids; every page links to them.

export const SITE_URL = 'https://www.jacobbyers.me'
export const PERSON_ID = `${SITE_URL}/#person`
export const WEBSITE_ID = `${SITE_URL}/#website`
const OHMNI_URL = 'https://www.ohmni.tech/'

type Json = Record<string, unknown>

/* eslint-disable @typescript-eslint/no-explicit-any */
type SiteData = any
type AboutData = any
type WorkData = any
/* eslint-enable @typescript-eslint/no-explicit-any */

// Drop undefined, null, empty strings and empty arrays so the output stays valid.
function clean<T extends Json>(node: T): T {
  return Object.fromEntries(
    Object.entries(node).filter(([, value]) => {
      if (value === undefined || value === null || value === '') return false
      if (Array.isArray(value) && value.length === 0) return false
      return true
    }),
  ) as T
}

function toIsoDate(value: unknown): string | undefined {
  if (!value) return undefined
  const date = new Date(value as string)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export function personNode(site: SiteData, about?: AboutData): Json {
  const social = site?.social || {}

  return clean({
    '@type': 'Person',
    '@id': PERSON_ID,
    name: site?.title || 'Jacob Byers',
    alternateName: site?.altTitle,
    givenName: 'Jacob',
    familyName: 'Byers',
    url: `${SITE_URL}/`,
    image: about?.heroImage?.asset?.url || site?.seo?.shareGraphic?.asset?.url,
    jobTitle: 'Full-Stack Developer',
    description: site?.seo?.metaDesc,
    email: site?.email,
    worksFor: {
      '@type': 'Organization',
      '@id': `${OHMNI_URL}#organization`,
      name: 'Ohmni Web Technologies',
      url: OHMNI_URL,
    },
    address: clean({
      '@type': 'PostalAddress',
      addressLocality: site?.addressLocality,
      addressRegion: site?.addressRegion,
      addressCountry: site?.addressCountry,
    }),
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Arizona State University',
    },
    knowsAbout: [
      'Next.js',
      'React',
      'TypeScript',
      'Sanity CMS',
      'Headless CMS architecture',
      'Marketing technology',
      'Web analytics',
      'CRM and email automation',
      'Technical SEO',
    ],
    sameAs: [
      social.linkedin,
      social.github,
      social.twitter,
      social.instagram,
      social.facebook,
      social.youtube,
      social.tiktok,
      social.pinterest,
      social.reddit,
      social.patreon,
      social.twitch,
      social.threads,
    ].filter(Boolean),
  })
}

export function websiteNode(site: SiteData): Json {
  return clean({
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: site?.title || 'Jacob Byers',
    alternateName: site?.altTitle,
    url: `${SITE_URL}/`,
    description: site?.seo?.metaDesc,
    inLanguage: 'en-US',
    publisher: { '@id': PERSON_ID },
  })
}

function breadcrumbNode(id: string, trail: { name: string; path: string }[]): Json {
  return {
    '@type': 'BreadcrumbList',
    '@id': id,
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

export function homeGraph(site: SiteData, works: WorkData[]): Json {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      websiteNode(site),
      personNode(site),
      clean({
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: site?.seo?.metaTitle
          ? `${site.seo.metaTitle} | Jacob Byers`
          : 'Jacob Byers',
        description: site?.seo?.metaDesc,
        inLanguage: 'en-US',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PERSON_ID },
        mainEntity: { '@id': `${SITE_URL}/#projects` },
      }),
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#projects`,
        name: 'Projects',
        itemListElement: (works || []).map((work, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: work.title,
          url: `${SITE_URL}/work/${work.slug}`,
        })),
      },
    ],
  }
}

export function aboutGraph(site: SiteData, about: AboutData): Json {
  const pageUrl = `${SITE_URL}/about`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      websiteNode(site),
      personNode(site, about),
      clean({
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: 'About Jacob Byers',
        description: about?.seo?.metaDesc || site?.seo?.metaDesc,
        inLanguage: 'en-US',
        dateCreated: toIsoDate(about?._createdAt),
        dateModified: toIsoDate(about?._updatedAt),
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': PERSON_ID },
        breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      }),
      breadcrumbNode(`${pageUrl}#breadcrumb`, [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ]),
    ],
  }
}

export function workGraph(work: WorkData): Json {
  const pageUrl = `${SITE_URL}/work/${work.slug}`
  const image =
    work.seo?.shareGraphic?.asset?.url || work.defaultImage?.asset?.url

  return {
    '@context': 'https://schema.org',
    '@graph': [
      clean({
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${work.seo?.metaTitle || work.title} | Jacob Byers`,
        description: work.seo?.metaDesc,
        inLanguage: 'en-US',
        dateModified: toIsoDate(work._updatedAt),
        isPartOf: { '@id': WEBSITE_ID },
        primaryImageOfPage: image,
        mainEntity: { '@id': `${pageUrl}#project` },
        breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      }),
      // The project itself: a website Jacob built for the client.
      clean({
        '@type': 'CreativeWork',
        '@id': `${pageUrl}#project`,
        name: work.title,
        description: work.seo?.metaDesc,
        url: pageUrl,
        sameAs: work.url,
        image,
        datePublished: toIsoDate(work.releaseDate || work._createdAt),
        inLanguage: 'en-US',
        creator: { '@id': PERSON_ID },
        keywords: (work.stack || [])
          .map((item: { title?: string }) => item.title)
          .filter(Boolean)
          .join(', '),
      }),
      breadcrumbNode(`${pageUrl}#breadcrumb`, [
        { name: 'Home', path: '/' },
        { name: work.title, path: `/work/${work.slug}` },
      ]),
      { '@type': 'Person', '@id': PERSON_ID, name: 'Jacob Byers', url: `${SITE_URL}/` },
      { '@type': 'WebSite', '@id': WEBSITE_ID, name: 'Jacob Byers', url: `${SITE_URL}/` },
    ],
  }
}
