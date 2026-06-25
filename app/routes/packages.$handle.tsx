import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/packages.$handle';
import {Image} from '@shopify/hydrogen';
import {PACKAGE_QUERY, KIT_ITEMS_QUERY} from '~/graphql/campmania';
import {getLang, useT} from '~/lib/i18n';
import {PackageCustomizer} from '~/components/PackageCustomizer';
import styles from './package-handle.module.css';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `${(data as any)?.product?.title ?? 'Package'} — Campmania`},
];

export async function loader({request, params, context}: Route.LoaderArgs) {
  const {handle} = params;
  if (!handle) throw new Response('Not found', {status: 404});

  const lang = getLang(request);
  const data = await context.storefront.query(PACKAGE_QUERY, {
    variables: {handle},
    cache: context.storefront.CacheShort(),
  });

  if (!data.product) throw new Response('Package not found', {status: 404});

  const product = data.product as any;

  // Fetch kit items by handle
  let kitItems: any[] = [];
  let alternativePool: any[] = [];
  const handlesRaw = product.includedHandles?.value;
  if (handlesRaw) {
    try {
      const handles: string[] = JSON.parse(handlesRaw);
      if (handles.length > 0) {
        const query = handles.map((h) => `handle:${h}`).join(' OR ');
        const kitData = await context.storefront.query(KIT_ITEMS_QUERY, {
          variables: {query},
          cache: context.storefront.CacheShort(),
        });
        kitItems = (kitData as any).products?.nodes ?? [];
      }
    } catch {}
  }

  // Also fetch the full gear collection as an alternative pool for swapping
  const poolData = await context.storefront.query(KIT_ITEMS_QUERY, {
    variables: {query: 'tag:gear-tent OR tag:gear-backpack OR tag:gear-sleeping OR tag:gear-shoes OR tag:gear-poles'},
    cache: context.storefront.CacheLong(),
  });
  alternativePool = (poolData as any).products?.nodes ?? [];

  return {lang, product, kitItems, alternativePool};
}

function getDifficulty(tags: string[], T: ReturnType<typeof useT>) {
  if (tags.includes('difficulty-easy')) return T.packages.easy;
  if (tags.includes('difficulty-hard')) return T.packages.hard;
  return T.packages.moderate;
}

function getDuration(tags: string[]) {
  const d = tags.find((t) => t.startsWith('duration-'));
  return d ? d.replace('duration-', '').replace('-day', '') : null;
}

export default function PackagePage() {
  const {lang, product, kitItems, alternativePool} = useLoaderData<typeof loader>();
  const T = useT(lang);

  const tags = product.tags ?? [];
  const diff = getDifficulty(tags, T);
  const dur = getDuration(tags);

  return (
    <div className={styles.page}>
      <div className={styles.pageWrap}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/packages" prefetch="intent" className={styles.breadcrumbLink}>
            {T.common.backToPackages}
          </Link>
        </nav>

        {/* Hero */}
        <div className={styles.hero}>
          <div className={styles.heroText}>
            <div className={styles.heroBadges}>
              <span className={styles.diffBadge}>{diff}</span>
              {dur && <span className={styles.durBadge}>{dur} {T.packages.days}</span>}
            </div>
            <h1 className={styles.heroTitle}>{product.title}</h1>
            {product.kitSummary?.value && (
              <p className={styles.heroDesc}>{product.kitSummary.value}</p>
            )}
          </div>
          {product.featuredImage && (
            <div className={styles.heroImage}>
              <Image
                data={product.featuredImage}
                sizes="(min-width: 900px) 40vw, 90vw"
                className={styles.heroImg}
              />
            </div>
          )}
        </div>

        {/* Customizer */}
        <div className={styles.customizerSection}>
          <h2 className={styles.customizerTitle}>{T.packages.customize}</h2>
          <PackageCustomizer
            packageProduct={product}
            kitItems={kitItems}
            alternativePool={alternativePool}
            lang={lang}
          />
        </div>
      </div>
    </div>
  );
}
