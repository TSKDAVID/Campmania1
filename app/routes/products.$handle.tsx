import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/products.$handle';
import {Image} from '@shopify/hydrogen';
import {PRODUCT_WITH_MODES_QUERY} from '~/graphql/campmania';
import {getLang, useT} from '~/lib/i18n';
import {BuyRentToggle} from '~/components/BuyRentToggle';
import styles from './product-handle.module.css';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `${(data as any)?.product?.title ?? 'Product'} — Campmania`},
];

export async function loader({request, params, context}: Route.LoaderArgs) {
  const {handle} = params;
  if (!handle) throw new Response('Not found', {status: 404});

  const lang = getLang(request);
  const {product} = await context.storefront.query(PRODUCT_WITH_MODES_QUERY, {
    variables: {handle},
    cache: context.storefront.CacheLong(),
  });

  if (!product) throw new Response('Product not found', {status: 404});

  return {lang, product: product as unknown as Record<string, any>};
}

export default function ProductPage() {
  const {lang, product} = useLoaderData<typeof loader>();
  const T = useT(lang);

  const firstVariant = (product as any).variants.nodes[0];
  const dailyPrice = parseFloat(firstVariant?.price.amount ?? '0');
  const canBuy = (product as any).availableToPurchase?.value === 'true';
  const purchasePriceRaw = (product as any).purchasePrice?.value;
  const purchasePrice = purchasePriceRaw
    ? parseFloat((JSON.parse(purchasePriceRaw) as {amount: string}).amount)
    : null;
  const currency = firstVariant?.price.currencyCode ?? 'GEL';
  const images = (product as any).images.nodes;

  return (
    <div className={styles.page}>
      <div className={styles.pageWrap}>
        <nav className={styles.breadcrumb}>
          <Link to="/collections/individual-gear" prefetch="intent" className={styles.breadcrumbLink}>
            {T.common.backToGear}
          </Link>
        </nav>

        <div className={styles.layout}>
          {/* Images */}
          <div className={styles.gallery}>
            <div className={styles.mainImage}>
              {(product as any).featuredImage ? (
                <Image
                  data={(product as any).featuredImage}
                  sizes="(min-width: 768px) 50vw, 95vw"
                  className={styles.mainImg}
                />
              ) : (
                <div className={styles.imagePlaceholder} />
              )}
            </div>
            {images.length > 1 && (
              <div className={styles.thumbRow}>
                {images.slice(0, 5).map((img: any) => (
                  <div key={img.id} className={styles.thumb}>
                    <Image data={img} sizes="80px" className={styles.thumbImg} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className={styles.info}>
            {/* Item type */}
            {(product as any).itemType?.value && (
              <span className={styles.typeLabel}>
                {(product as any).itemType.value}
              </span>
            )}

            <h1 className={styles.title}>{(product as any).title}</h1>

            {(product as any).descriptionHtml && (
              <div
                className={styles.description}
                dangerouslySetInnerHTML={{__html: (product as any).descriptionHtml}}
              />
            )}

            {/* Specs */}
            <div className={styles.specs}>
              {(product as any).capacityClass?.value && (
                <div className={styles.spec}>
                  <span className={styles.specKey}>{lang === 'ka' ? 'ტევადობა' : 'Capacity'}</span>
                  <span className={styles.specVal}>{(product as any).capacityClass.value}</span>
                </div>
              )}
              {(product as any).capacityLiters?.value && (
                <div className={styles.spec}>
                  <span className={styles.specKey}>{lang === 'ka' ? 'მოცულობა' : 'Volume'}</span>
                  <span className={styles.specVal}>{(product as any).capacityLiters.value} L</span>
                </div>
              )}
            </div>

            <div className={styles.divider} />

            {/* Buy/Rent toggle */}
            <BuyRentToggle
              productId={(product as any).id}
              variantId={firstVariant?.id ?? ''}
              dailyRentalPrice={dailyPrice}
              purchasePrice={purchasePrice}
              canBuy={canBuy}
              currency={currency}
              lang={lang}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
