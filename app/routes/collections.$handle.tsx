import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/collections.$handle';
import {Image} from '@shopify/hydrogen';
import {GEAR_COLLECTION_QUERY} from '~/graphql/campmania';
import {getLang, useT} from '~/lib/i18n';
import styles from './collection-handle.module.css';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `${(data as any)?.collection?.title ?? 'Gear'} — Campmania`},
];

export async function loader({request, params, context}: Route.LoaderArgs) {
  const {handle} = params;
  if (!handle) throw new Response('Not found', {status: 404});

  const lang = getLang(request);
  const {collection} = await context.storefront.query(GEAR_COLLECTION_QUERY, {
    variables: {handle, first: 24},
    cache: context.storefront.CacheShort(),
  });

  if (!collection) throw new Response('Collection not found', {status: 404});
  return {lang, collection: collection as unknown as Record<string, any>};
}

export default function CollectionPage() {
  const {lang, collection} = useLoaderData<typeof loader>();
  const T = useT(lang);
  const products = (collection as any).products.nodes;

  return (
    <div className={styles.page}>
      <div className={styles.pageWrap}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>{(collection as any).title}</h1>
          {(collection as any).description && (
            <p className={styles.pageDesc}>{(collection as any).description}</p>
          )}
        </div>

        <div className={styles.grid}>
          {products.map((product: any) => {
            const rentalPrice = parseFloat(product.priceRange.minVariantPrice.amount);
            const canBuy = product.availableToPurchase?.value === 'true';
            const buyPriceRaw = product.purchasePrice?.value;
            const buyPrice = buyPriceRaw ? parseFloat((JSON.parse(buyPriceRaw) as {amount: string}).amount) : null;

            return (
              <Link
                key={product.id}
                to={`/products/${product.handle}`}
                prefetch="intent"
                className={styles.card}
              >
                <div className={styles.imageWrap}>
                  {product.featuredImage ? (
                    <Image
                      data={product.featuredImage}
                      sizes="(min-width: 900px) 25vw, 50vw"
                      className={styles.image}
                    />
                  ) : (
                    <div className={styles.imagePlaceholder} />
                  )}
                  {canBuy && (
                    <span className={styles.modeBadge}>
                      {T.product.rent} / {T.product.buy}
                    </span>
                  )}
                </div>
                <div className={styles.cardBody}>
                  {product.itemType?.value && (
                    <span className={styles.typeLabel}>{product.itemType.value}</span>
                  )}
                  <h3 className={styles.cardTitle}>{product.title}</h3>
                  <div className={styles.pricing}>
                    <span className={styles.rentalPrice}>
                      {rentalPrice.toFixed(0)} {product.priceRange.minVariantPrice.currencyCode}
                      <span className={styles.perDay}>{T.product.perDay}</span>
                    </span>
                    {canBuy && buyPrice && (
                      <span className={styles.buyPrice}>
                        {lang === 'ka' ? 'ან' : 'or'} {buyPrice.toFixed(0)} {product.priceRange.minVariantPrice.currencyCode}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {products.length === 0 && (
          <div className={styles.empty}>
            <p>{lang === 'ka' ? 'პროდუქტები არ არის.' : 'No products found.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
