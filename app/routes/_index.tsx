import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/_index';
import {Image} from '@shopify/hydrogen';
import {HOMEPAGE_QUERY} from '~/graphql/campmania';
import {getLang, useT} from '~/lib/i18n';
import styles from './index.module.css';

export const meta: Route.MetaFunction = () => [{title: 'Campmania — Gear Rental Georgia'}];

export async function loader({request, context}: Route.LoaderArgs) {
  const lang = getLang(request);
  const {storefront} = context;
  const data = await storefront.query(HOMEPAGE_QUERY, {
    cache: storefront.CacheShort(),
  });
  return {lang, packages: data.packages?.products.nodes ?? [], gear: data.gear?.products.nodes ?? []};
}

function difficultyLabel(tags: string[], T: ReturnType<typeof useT>) {
  if (tags.includes('difficulty-easy')) return T.packages.easy;
  if (tags.includes('difficulty-hard')) return T.packages.hard;
  return T.packages.moderate;
}

function durationLabel(tags: string[], T: ReturnType<typeof useT>) {
  const d = tags.find((t) => t.startsWith('duration-'));
  if (!d) return '';
  const n = d.replace('duration-', '').replace('-day', '');
  return `${n} ${T.packages.days}`;
}

export default function Homepage() {
  const {lang, packages, gear} = useLoaderData<typeof loader>();
  const T = useT(lang);

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>Tbilisi → Mountains</p>
          <h1 className={styles.heroHeadline}>
            {T.home.heroHeadline.split('\n').map((line, i) => (
              <span key={i}>{line}{i === 0 && <br />}</span>
            ))}
          </h1>
          <p className={styles.heroSub}>{T.home.heroSub}</p>
          <div className={styles.heroCtas}>
            <Link to="/packages" prefetch="intent" className={styles.ctaPrimary}>
              {T.home.heroCta}
            </Link>
            <Link to="/collections/individual-gear" prefetch="intent" className={styles.ctaSecondary}>
              {T.home.heroCtaSecondary}
            </Link>
          </div>
        </div>
        <div className={styles.heroScroll}>
          <div className={styles.scrollDot} />
        </div>
      </section>

      {/* Trust strip */}
      <section className={styles.trust}>
        <div className={styles.trustInner}>
          <div className={styles.trustItem}>
            <span className={styles.trustIcon}>◈</span>
            <div>
              <strong>{T.home.trust1Title}</strong>
              <p>{T.home.trust1Text}</p>
            </div>
          </div>
          <div className={styles.trustDivider} />
          <div className={styles.trustItem}>
            <span className={styles.trustIcon}>⊙</span>
            <div>
              <strong>{T.home.trust2Title}</strong>
              <p>{T.home.trust2Text}</p>
            </div>
          </div>
          <div className={styles.trustDivider} />
          <div className={styles.trustItem}>
            <span className={styles.trustIcon}>◎</span>
            <div>
              <strong>{T.home.trust3Title}</strong>
              <p>{T.home.trust3Text}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trail Packages */}
      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>{T.home.packagesTitle}</h2>
              <p className={styles.sectionSub}>{T.home.packagesSub}</p>
            </div>
            <Link to="/packages" className={styles.viewAll} prefetch="intent">
              {T.common.viewAll}
            </Link>
          </div>

          <div className={styles.packagesGrid}>
            {packages.map((pkg: any) => (
              <Link
                key={pkg.id}
                to={`/packages/${pkg.handle}`}
                prefetch="intent"
                className={styles.packageCard}
              >
                <div className={styles.packageImage}>
                  {pkg.featuredImage ? (
                    <Image
                      data={pkg.featuredImage}
                      sizes="(min-width: 768px) 33vw, 90vw"
                      className={styles.packageImg}
                    />
                  ) : (
                    <div className={styles.packageImgPlaceholder} />
                  )}
                  <div className={styles.packageOverlay} />
                  <div className={styles.packageBadges}>
                    <span className={styles.diffBadge}>{difficultyLabel(pkg.tags, T)}</span>
                    {durationLabel(pkg.tags, T) && (
                      <span className={styles.durBadge}>{durationLabel(pkg.tags, T)}</span>
                    )}
                  </div>
                </div>
                <div className={styles.packageBody}>
                  <h3 className={styles.packageTitle}>{pkg.title}</h3>
                  {pkg.kitSummary?.value && (
                    <p className={styles.packageSub}>{pkg.kitSummary.value}</p>
                  )}
                  <div className={styles.packageFooter}>
                    <span className={styles.packagePrice}>
                      {T.common.from} {parseFloat(pkg.priceRange.minVariantPrice.amount).toFixed(0)} {T.common.gel}
                    </span>
                    <span className={styles.packageArrow}>→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Individual Gear Preview */}
      <section className={styles.gearSection}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>{T.home.gearTitle}</h2>
              <p className={styles.sectionSub}>{T.home.gearSub}</p>
            </div>
            <Link to="/collections/individual-gear" className={styles.viewAll} prefetch="intent">
              {T.common.viewAll}
            </Link>
          </div>

          <div className={styles.gearGrid}>
            {gear.slice(0, 6).map((item: any) => (
              <Link
                key={item.id}
                to={`/products/${item.handle}`}
                prefetch="intent"
                className={styles.gearCard}
              >
                <div className={styles.gearImage}>
                  {item.featuredImage ? (
                    <Image
                      data={item.featuredImage}
                      sizes="(min-width: 768px) 16vw, 50vw"
                      className={styles.gearImg}
                    />
                  ) : (
                    <div className={styles.gearImgPlaceholder} />
                  )}
                  {item.availableToPurchase?.value === 'true' && (
                    <span className={styles.buyBadge}>
                      {lang === 'ka' ? 'შეძენა' : 'Buy'}
                    </span>
                  )}
                </div>
                <div className={styles.gearBody}>
                  <span className={styles.gearType}>{item.itemType?.value ?? ''}</span>
                  <h4 className={styles.gearTitle}>{item.title}</h4>
                  <span className={styles.gearPrice}>
                    {parseFloat(item.priceRange.minVariantPrice.amount).toFixed(0)} {T.common.gel}{T.product.perDay}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA banner */}
      <section className={styles.ctaBanner}>
        <div className={styles.ctaBannerInner}>
          <h2 className={styles.ctaBannerTitle}>{T.home.trustHeadline}</h2>
          <Link to="/packages" prefetch="intent" className={styles.ctaBannerBtn}>
            {T.home.heroCta}
          </Link>
        </div>
      </section>
    </div>
  );
}
