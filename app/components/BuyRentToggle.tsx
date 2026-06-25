import {useState} from 'react';
import {CartForm} from '@shopify/hydrogen';
import {useT, type Lang} from '~/lib/i18n';
import {RentalDatePicker} from '~/components/RentalDatePicker';
import styles from './BuyRentToggle.module.css';

type Mode = 'rent' | 'buy';

interface BuyRentToggleProps {
  productId: string;
  variantId: string;
  dailyRentalPrice: number;
  purchasePrice: number | null;
  canBuy: boolean;
  currency: string;
  lang: Lang;
}

export function BuyRentToggle({
  productId,
  variantId,
  dailyRentalPrice,
  purchasePrice,
  canBuy,
  currency,
  lang,
}: BuyRentToggleProps) {
  const T = useT(lang);
  const [mode, setMode] = useState<Mode>('rent');
  const [rentalStart, setRentalStart] = useState<Date | null>(null);
  const [rentalEnd, setRentalEnd] = useState<Date | null>(null);
  const [rentalNights, setRentalNights] = useState(0);

  function handleDatesChange(start: Date | null, end: Date | null, nights: number) {
    setRentalStart(start);
    setRentalEnd(end);
    setRentalNights(nights);
  }

  const rentalTotal = rentalNights * dailyRentalPrice;
  const hasDateRange = rentalStart !== null && rentalEnd !== null && rentalNights > 0;

  return (
    <div className={styles.root}>
      {/* Mode selector — only shown when buy is also available */}
      {canBuy && purchasePrice !== null && (
        <div className={styles.segmented} role="group" aria-label={T.product.chooseMode}>
          <button
            className={`${styles.segBtn}${mode === 'rent' ? ' ' + styles.active : ''}`}
            onClick={() => setMode('rent')}
          >
            {T.product.rent}
          </button>
          <button
            className={`${styles.segBtn}${mode === 'buy' ? ' ' + styles.active : ''}`}
            onClick={() => setMode('buy')}
          >
            {T.product.buy}
          </button>
        </div>
      )}

      {/* Rental panel */}
      {mode === 'rent' && (
        <div className={styles.rentalPanel}>
          <div className={styles.priceRow}>
            <span className={styles.priceAmount}>{dailyRentalPrice.toFixed(0)}</span>
            <span className={styles.priceUnit}>{currency} {T.product.perDay}</span>
          </div>

          <RentalDatePicker
            productId={productId}
            dailyPrice={dailyRentalPrice}
            currency={currency}
            lang={lang}
            onDatesChange={handleDatesChange}
          />

          {hasDateRange ? (
            <CartForm
              route="/cart"
              action={CartForm.ACTIONS.LinesAdd}
              inputs={{
                lines: [
                  {
                    merchandiseId: variantId,
                    quantity: 1,
                    attributes: [
                      {key: '_mode', value: 'rental'},
                      {key: '_rental_start', value: rentalStart!.toISOString().slice(0, 10)},
                      {key: '_rental_end', value: rentalEnd!.toISOString().slice(0, 10)},
                      {key: '_rental_nights', value: String(rentalNights)},
                      {key: '_rental_total', value: String(rentalTotal)},
                    ],
                  },
                ],
              }}
            >
              <button type="submit" className={styles.addToCartBtn}>
                {T.product.addToCart}
              </button>
            </CartForm>
          ) : (
            <div className={styles.selectDateNote}>
              ↑ {T.product.selectDatesFirst}
            </div>
          )}
        </div>
      )}

      {/* Buy panel */}
      {mode === 'buy' && canBuy && purchasePrice !== null && (
        <div className={styles.buyPanel}>
          <div>
            <div className={styles.buyPrice}>{purchasePrice.toFixed(0)} {currency}</div>
            <span className={styles.buyLabel}>{T.product.purchasePrice}</span>
          </div>
          <CartForm
            route="/cart"
            action={CartForm.ACTIONS.LinesAdd}
            inputs={{
              lines: [
                {
                  merchandiseId: variantId,
                  quantity: 1,
                  attributes: [{key: '_mode', value: 'purchase'}],
                },
              ],
            }}
          >
            <button type="submit" className={styles.buyBtn}>
              {T.product.addToCart}
            </button>
          </CartForm>
        </div>
      )}
    </div>
  );
}
