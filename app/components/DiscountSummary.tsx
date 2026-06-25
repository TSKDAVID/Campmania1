import {useT, type Lang} from '~/lib/i18n';
import styles from './DiscountSummary.module.css';

interface CartLineItem {
  id: string;
  quantity: number;
  attributes: Array<{key: string; value: string}>;
  cost: {
    totalAmount: {amount: string; currencyCode: string};
    amountPerQuantity: {amount: string; currencyCode: string};
  };
  merchandise: {
    price: {amount: string; currencyCode: string};
    title: string;
    product: {title: string};
  };
}

interface DiscountSummaryProps {
  lines: CartLineItem[];
  deliveryFee: number;
  lang: Lang;
  currency?: string;
}

const DISCOUNT_RATE = 0.2;
const MIN_ITEM_PRICE = 10;
const MIN_QUALIFYING_SUBTOTAL = 20;

export function calcRentalDiscount(lines: CartLineItem[]): {
  rentalSubtotal: number;
  qualifyingCount: number;
  qualifyingSubtotal: number;
  discount: number;
} {
  const rentalLines = lines.filter((line) => {
    const mode = line.attributes.find((a) => a.key === '_mode')?.value;
    return mode === 'rental' || mode == null;
  });

  const rentalSubtotal = rentalLines.reduce(
    (sum, line) => sum + parseFloat(line.cost.amountPerQuantity.amount) * line.quantity,
    0,
  );

  const qualifyingLines = rentalLines.filter(
    (line) => parseFloat(line.cost.amountPerQuantity.amount) >= MIN_ITEM_PRICE,
  );

  const qualifyingSubtotal = qualifyingLines.reduce(
    (sum, line) => sum + parseFloat(line.cost.amountPerQuantity.amount) * line.quantity,
    0,
  );

  const discount =
    qualifyingSubtotal >= MIN_QUALIFYING_SUBTOTAL
      ? Math.round(rentalSubtotal * DISCOUNT_RATE)
      : 0;

  return {rentalSubtotal, qualifyingCount: qualifyingLines.length, qualifyingSubtotal, discount};
}

export function DiscountSummary({lines, deliveryFee, lang, currency = 'GEL'}: DiscountSummaryProps) {
  const T = useT(lang);
  const {rentalSubtotal, discount} = calcRentalDiscount(lines);

  const purchaseSubtotal = lines
    .filter((l) => l.attributes.find((a) => a.key === '_mode')?.value === 'purchase')
    .reduce((sum, l) => sum + parseFloat(l.cost.amountPerQuantity.amount) * l.quantity, 0);

  const subtotal = rentalSubtotal + purchaseSubtotal;
  const total = Math.round(subtotal - discount + deliveryFee);

  return (
    <div className={styles.root}>
      <div className={styles.row}>
        <span className={styles.label}>{T.cart.subtotal}</span>
        <span className={styles.value}>{subtotal.toFixed(0)} {currency}</span>
      </div>

      {discount > 0 && (
        <div className={`${styles.row} ${styles.discountRow}`}>
          <span className={styles.discountLabel}>{T.cart.rentalDiscount}</span>
          <span className={styles.discountValue}>−{discount} {currency}</span>
        </div>
      )}

      {deliveryFee > 0 && (
        <div className={styles.row}>
          <span className={styles.label}>{T.cart.deliveryFee}</span>
          <span className={styles.value}>+{deliveryFee} {currency}</span>
        </div>
      )}

      <div className={styles.divider} />

      <div className={`${styles.row} ${styles.totalRow}`}>
        <span className={styles.totalLabel}>{T.cart.total}</span>
        <span className={styles.totalValue}>{total} {currency}</span>
      </div>

      {discount > 0 && (
        <p className={styles.discountNote}>
          {lang === 'ka'
            ? `20%-იანი ფასდაკლება გამოყენებულია ქირის ნაწილზე`
            : `20% discount applied to rental items`}
        </p>
      )}
    </div>
  );
}
