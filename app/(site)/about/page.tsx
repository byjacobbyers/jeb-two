// Tools
import { sanityFetch } from "@/sanity/lib/live";
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

// Queries
import { AboutQuery } from '@/sanity/queries/documents/page-query'
import { SiteQuery } from '@/sanity/queries/documents/site-query'

// Components
import AboutPage from "@/components/about-single"
import { urlFor } from "@/components/sanity-image/url"
import { metadata as defaultMetadata } from '@/app/(site)/layout';
import JsonLd from "@/components/json-ld"
import { aboutGraph } from "@/lib/json-ld"

export const generateMetadata = async (): Promise<Metadata> => {
  try {
    const { data: global } = await sanityFetch({ query: SiteQuery });
    const { data: page } = await sanityFetch({ query: AboutQuery });

    // Check if seo exists
    if (global[0]?.seo) {
      const seoImage = page.seo.shareGraphic?.asset.url || global[0].seo.shareGraphic.asset.url;
      const result = {
        title: page.seo.metaTitle || global[0].seo.metaTitle || defaultMetadata.title,
        description: page.seo.metaDesc || global[0].seo.metaDesc || defaultMetadata.description,
        image: urlFor(seoImage).width(1200).height(630).url(),
      };

      return {
        metadataBase: defaultMetadata.metadataBase,
        generator: 'Next.js',
        applicationName: 'Jacob Byers',
        publisher: 'Jacob Byers',
        title: `${result.title} | Jacob Byers`,
        description: result.description,
        openGraph: {
          title: `${result.title} | Jacob Byers`,
          description: result.description,
          images: [
            {
              url: result.image,
              width: 1200,
              height: 630,
              alt: result.title,
            },
          ],
        },
        alternates: {
          canonical: '/about',
        },
      };
    }

    // Fallback to default metadata if no SEO data exists
    return defaultMetadata;
  } catch (error) {
    return notFound();
  }
};

export default async function About() {
  try {
    const { data: page } = await sanityFetch({
      query: AboutQuery,
    });

    if (!page) {
      return notFound()
    }

    const { data: global } = await sanityFetch({ query: SiteQuery });

    return (
      <>
        <JsonLd id="about-ld-json" data={aboutGraph(global?.[0], page)} />
        <AboutPage page={page} />
      </>
    );
  } catch (error) {
    notFound()
  }
}
