import {useState, useMemo} from 'react';
import {Image, CartForm} from '@shopify/hydrogen';
import {useT, type Lang} from '~/lib/i18n';
import styles from './PackageCustomizer.module.css';

interface GearItem {
  id: string;
  handle: string;
  title: string;
  featuredImage?: {url: string; altText?: string; width?: number; height?: number} | null;
  priceRange: {minVariantPrice: {amount: string; currencyCode: string}};
  variants: {nodes: Array<{id: string; title: string; availableForSale: boolean; price: {amount: string; currencyCode: string}; selectedOptions: Array<{name: string; value: string}>}>};
  builderEnabled?: {value: string} | null;
  itemType?: {value: string} | null;
  thumbnailPriority?: {value: string} | null;
}

interface PackageCustomizerProps {
  packageProduct: {
    id: string;
    title: string;
    variants: {nodes: Array<{id: string; price: {amount: string}}>};
  };
  kitItems: GearItem[];
  alternativePool: GearItem[];
  lang: Lang;
}

const DELIVERY_FEE = 7;
const DISCOUNT_THRESHOLD_SUBTOTAL = 20;
const DISCOUNT_THRESHOLD_ITEM_PRICE = 10;
const DISCOUNT_RATE = 0.2;

function calcTotal(items: GearItem[], removed: Set<string>, replaced: Map<string, GearItem>): {subtotal: number; discount: number; total: number} {
  const activeItems = items
    .filter((item) => !removed.has(item.id))
    .map((item) => replaced.get(item.id) ?? item);

  const subtotal = activeItems.reduce((sum, item) => {
    return sum + parseFloat(item.priceRange.minVariantPrice.amount);
  }, 0);

  const qualifying = activeItems.filter(
    (item) => parseFloat(item.priceRange.minVariantPrice.amount) >= DISCOUNT_THRESHOLD_ITEM_PRICE,
  );
  const qualifyingSubtotal = qualifying.reduce(
    (sum, item) => sum + parseFloat(item.priceRange.minVariantPrice.amount), 0,
  );

  const discount = qualifyingSubtotal >= DISCOUNT_THRESHOLD_SUBTOTAL
    ? Math.round(subtotal * DISCOUNT_RATE)
    : 0;

  return {subtotal, discount, total: Math.round(subtotal - discount)};
}

export function PackageCustomizer({packageProduct, kitItems, alternativePool, lang}: PackageCustomizerProps) {
  const T = useT(lang);
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [replaced, setReplaced] = useState<Map<string, GearItem>>(new Map());
  const [replaceTarget, setReplaceTarget] = useState<GearItem | null>(null);
  const [addingExtra, setAddingExtra] = useState(false);

  const {subtotal, discount, total} = useMemo(
    () => calcTotal(kitItems, removed, replaced),
    [kitItems, removed, replaced],
  );

  function toggleRemove(id: string) {
    setRemoved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function doReplace(target: GearItem, alt: GearItem) {
    setReplaced((prev) => new Map(prev).set(target.id, alt));
    setReplaceTarget(null);
  }

  const activeVariantId = packageProduct.variants.nodes[0]?.id;

  return (
    <div className={styles.root}>
      {/* Item list */}
      <div>
        <p className={styles.sectionLabel}>{T.packages.included}</p>
        <div className={styles.items}>
          {kitItems.map((item) => {
            const isRemoved = removed.has(item.id);
            const active = replaced.get(item.id) ?? item;
            const price = parseFloat(active.priceRange.minVariantPrice.amount);

            return (
              <div key={item.id} className={`${styles.item}${isRemoved ? ' ' + styles.removed : ''}`}>
                <div className={styles.itemImg}>
                  {active.featuredImage ? (
                    <Image data={active.featuredImage} sizes="56px" style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                  ) : (
                    <div className={styles.itemImgPlaceholder} />
                  )}
                </div>
                <div className={styles.itemInfo}>
                  <span className={styles.itemType}>{active.itemType?.value ?? ''}</span>
                  <span className={styles.itemName}>{active.title}</span>
                  <span className={styles.itemPrice}>{price.toFixed(0)} {T.common.gel}{T.product.perDay}</span>
                </div>
                <div className={styles.itemActions}>
                  {!isRemoved ? (
                    <>
                      <button
                        className={styles.actionBtn}
                        onClick={() => setReplaceTarget(item)}
                      >
                        {T.packages.replace}
                      </button>
                      <button
                        className={styles.actionBtn}
                        onClick={() => toggleRemove(item.id)}
                      >
                        {T.packages.remove}
                      </button>
                    </>
                  ) : (
                    <button
                      className={`${styles.actionBtn} ${styles.restore}`}
                      onClick={() => toggleRemove(item.id)}
                    >
                      + {lang === 'ka' ? 'დაბრუნება' : 'Restore'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add extra item */}
        <div className={styles.addSection}>
          <button className={styles.addBtn} onClick={() => setAddingExtra(true)}>
            + {T.packages.add}
          </button>
        </div>
      </div>

      {/* Summary panel */}
      <div className={styles.summary}>
        <p className={styles.summaryTitle}>{T.packages.packageDiscount.replace(' (20%)', '')}</p>

        <div className={styles.summaryLines}>
          {kitItems.map((item) => {
            const isRemoved = removed.has(item.id);
            const active = replaced.get(item.id) ?? item;
            const price = parseFloat(active.priceRange.minVariantPrice.amount);
            return (
              <div key={item.id} className={styles.summaryLine}>
                <span className={`${styles.summaryLineLabel}${isRemoved ? ' ' + styles.removed : ''}`}>
                  {active.title}
                </span>
                <span className={`${styles.summaryLinePrice}${isRemoved ? ' ' + styles.removed : ''}`}>
                  {price.toFixed(0)} {T.common.gel}
                </span>
              </div>
            );
          })}
        </div>

        {discount > 0 && (
          <div className={styles.discount}>
            <span className={styles.discountLabel}>{T.packages.packageDiscount}</span>
            <span className={styles.discountAmount}>−{discount} {T.common.gel}</span>
          </div>
        )}

        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>{T.packages.total}</span>
          <span className={styles.totalPrice}>{total} {T.common.gel}</span>
        </div>

        {activeVariantId && (
          <CartForm
            route="/cart"
            action={CartForm.ACTIONS.LinesAdd}
            inputs={{
              lines: [
                {
                  merchandiseId: activeVariantId,
                  quantity: 1,
                  attributes: [
                    {key: '_removedItems', value: Array.from(removed).join(',')},
                    {key: '_replacedItems', value: JSON.stringify(Object.fromEntries(Array.from(replaced.entries()).map(([k, v]) => [k, v.handle])))},
                  ],
                },
              ],
            }}
          >
            <button type="submit" className={styles.bookBtn}>
              {T.packages.book}
            </button>
          </CartForm>
        )}

        <p className={styles.customizeNote}>{T.packages.customize_note}</p>
      </div>

      {/* Replace panel */}
      {replaceTarget && (
        <div className={styles.replacerOverlay} onClick={() => setReplaceTarget(null)}>
          <div className={styles.replacerPanel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.replacerHeader}>
              <h3 className={styles.replacerTitle}>{T.packages.alternatives}</h3>
              <button className={styles.closeBtn} onClick={() => setReplaceTarget(null)}>×</button>
            </div>
            <div className={styles.altGrid}>
              {alternativePool
                .filter((a) => a.builderEnabled?.value === 'true' && a.id !== replaceTarget.id)
                .map((alt) => {
                  const current = replaced.get(replaceTarget.id);
                  const isSelected = current?.id === alt.id;
                  return (
                    <button
                      key={alt.id}
                      className={`${styles.altItem}${isSelected ? ' ' + styles.selected : ''}`}
                      onClick={() => doReplace(replaceTarget, alt)}
                    >
                      {alt.featuredImage ? (
                        <Image data={alt.featuredImage} sizes="120px" className={styles.altImg} />
                      ) : (
                        <div className={`${styles.altImg}`} style={{background: 'var(--color-bg-sunken)'}} />
                      )}
                      <span className={styles.altName}>{alt.title}</span>
                      <span className={styles.altPrice}>
                        {parseFloat(alt.priceRange.minVariantPrice.amount).toFixed(0)} {T.common.gel}{T.product.perDay}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Add extra panel */}
      {addingExtra && (
        <div className={styles.replacerOverlay} onClick={() => setAddingExtra(false)}>
          <div className={styles.replacerPanel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.replacerHeader}>
              <h3 className={styles.replacerTitle}>{T.packages.add}</h3>
              <button className={styles.closeBtn} onClick={() => setAddingExtra(false)}>×</button>
            </div>
            <div className={styles.altGrid}>
              {alternativePool
                .filter((a) => a.builderEnabled?.value === 'true' && !kitItems.find((k) => k.id === a.id))
                .map((alt) => (
                  <button
                    key={alt.id}
                    className={styles.altItem}
                    onClick={() => setAddingExtra(false)}
                  >
                    {alt.featuredImage ? (
                      <Image data={alt.featuredImage} sizes="120px" className={styles.altImg} />
                    ) : (
                      <div className={styles.altImg} style={{background: 'var(--color-bg-sunken)'}} />
                    )}
                    <span className={styles.altName}>{alt.title}</span>
                    <span className={styles.altPrice}>
                      {parseFloat(alt.priceRange.minVariantPrice.amount).toFixed(0)} {T.common.gel}{T.product.perDay}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
