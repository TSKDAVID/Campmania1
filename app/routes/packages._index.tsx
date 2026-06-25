import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/packages._index';
import {Image} from '@shopify/hydrogen';
import {ALL_PACKAGES_QUERY} from '~/graphql/campmania';
import {getLang, useT} from '~/lib/i18n';
import styles from './packages.module.css';

export const meta: Route.MetaFunction = () => [{title: 'Trail Packages — Campmania'}];

export async function loader({request, context}: Route.LoaderArgs) {
  const lang = getLang(request);
  const data = await context.storefront.query(ALL_PACKAGES_QUERY, {
    cache: context.storefront.CacheShort(),
  });
  return {lang, packages: data.collection?.products.nodes ?? []};
}

function getDifficulty(tags: string[], T: ReturnType<typeof useT>) {
  if (tags.includes('difficulty-easy')) return {label: T.packages.easy, level: 1};
  if (tags.includes('difficulty-hard')) return {label: T.packages.hard, level: 3};
  return {label: T.packages.moderate, level: 2};
}

function getDuration(tags: string[]) {
  const d = tags.find((t) => t.startsWith('duration-'));
  if (!d) return null;
  return d.replace('duration-', '').replace('-day', '');
}

function getTrail(tags: string[]) {
  const t = tags.find((tag) => tag.startsWith('trek-'));
  return t ? t.replace('trek-', '') : null;
}

export default function PackagesIndex() {
  const {lang, packages} = useLoaderData<typeof loader>();
  const T = useT(lang);

  return (
    <div className={styles.page}>
      <div className={styles.pageWrap}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>{T.home.packagesTitle}</h1>
          <p className={styles.pageDesc}>{T.home.packagesSub}</p>
        </div>

        {/* Package grid */}
        <div className={styles.grid}>
          {packages.map((pkg: any) => {
            const diff = getDifficulty(pkg.tags, T);
            const dur = getDuration(pkg.tags);
            const trail = getTrail(pkg.tags);

            return (
              <Link
                key={pkg.id}
                to={`/packages/${pkg.handle}`}
                prefetch="intent"
                className={styles.card}
              >
                <div className={styles.imageWrap}>
                  {pkg.featuredImage ? (
                    <Image
                      data={pkg.featuredImage}
                      sizes="(min-width: 900px) 50vw, 95vw"
                      className={styles.image}
                    />
                  ) : (
                    <div className={styles.imagePlaceholder} />
                  )}
                  <div className={styles.imageOverlay} />
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.cardMeta}>
                    {trail && (
                      <span className={styles.trailTag}>{trail}</span>
                    )}
                    <div className={styles.badges}>
                      <span className={`${styles.diffBadge} ${styles[`diff${diff.level}`]}`}>
                        {diff.label}
                      </span>
                      {dur && (
                        <span className={styles.durBadge}>{dur} {T.packages.days}</span>
                      )}
                    </div>
                  </div>

                  <h2 className={styles.cardTitle}>{pkg.title}</h2>

                  {pkg.kitSummary?.value && (
                    <p className={styles.cardDesc}>{pkg.kitSummary.value}</p>
                  )}

                  {pkg.includedItems?.value && (() => {
                    try {
                      const items = JSON.parse(pkg.includedItems.value) as string[];
                      return (
                        <ul className={styles.itemList}>
                          {items.slice(0, 4).map((item: string, i: number) => (
                            <li key={i} className={styles.itemChip}>{item}</li>
                          ))}
                          {items.length > 4 && (
                            <li className={styles.itemMore}>+{items.length - 4}</li>
                          )}
                        </ul>
                      );
                    } catch { return null; }
                  })()}

                  <div className={styles.cardFooter}>
                    <div className={styles.priceBlock}>
                      <span className={styles.fromLabel}>{T.common.from}</span>
                      <span className={styles.price}>
                        {parseFloat(pkg.priceRange.minVariantPrice.amount).toFixed(0)} {T.common.gel}
                      </span>
                    </div>
                    <span className={styles.bookBtn}>{T.packages.book} →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
