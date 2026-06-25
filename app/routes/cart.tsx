import {useState} from 'react';
import {useLoaderData, data, Link, type HeadersFunction} from 'react-router';
import type {Route} from './+types/cart';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm, Image, Money} from '@shopify/hydrogen';
import {getLang, useT} from '~/lib/i18n';
import {DeliverySelector, type DeliverySelection} from '~/components/DeliverySelector';
import {DiscountSummary} from '~/components/DiscountSummary';
import styles from './cart.module.css';

export const meta: Route.MetaFunction = () => [{title: 'Cart — Campmania'}];
export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

export async function action({request, context}: Route.ActionArgs) {
  const {cart} = context;
  const formData = await request.formData();
  const {action: cartAction, inputs} = CartForm.getFormInput(formData);
  if (!cartAction) throw new Error('No action provided');

  let result: CartQueryDataReturn;
  switch (cartAction) {
    case CartForm.ACTIONS.LinesAdd:
      result = await cart.addLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesUpdate:
      result = await cart.updateLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesRemove:
      result = await cart.removeLines(inputs.lineIds);
      break;
    case CartForm.ACTIONS.AttributesUpdateInput:
      result = await cart.updateAttributes(inputs.attributes);
      break;
    default:
      throw new Error(`${cartAction} cart action is not defined`);
  }

  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  const {cart: cartResult, errors} = result;
  const redirectTo = formData.get('redirectTo') ?? null;
  if (typeof redirectTo === 'string') {
    headers.set('Location', redirectTo);
    return data({cart: cartResult, errors, analytics: {cartId}}, {status: 303, headers});
  }
  return data({cart: cartResult, errors, analytics: {cartId}}, {headers});
}

export async function loader({request, context}: Route.LoaderArgs) {
  const lang = getLang(request);
  const cart = await context.cart.get();
  return {lang, cart};
}

export default function CartPage() {
  const {lang, cart} = useLoaderData<typeof loader>();
  const T = useT(lang);

  const [delivery, setDelivery] = useState<DeliverySelection>({
    method: 'metro',
    fee: 0,
  });

  const lines = (cart as any)?.lines?.nodes ?? [];
  const isEmpty = lines.length === 0;

  if (isEmpty) {
    return (
      <div className={styles.page}>
        <div className={styles.pageWrap}>
          <h1 className={styles.title}>{T.cart.title}</h1>
          <div className={styles.empty}>
            <p className={styles.emptyText}>{T.cart.empty}</p>
            <Link to="/collections/individual-gear" className={styles.emptyBtn} prefetch="intent">
              {T.cart.emptyAction} →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const checkoutUrl = (cart as any)?.checkoutUrl;

  return (
    <div className={styles.page}>
      <div className={styles.pageWrap}>
        <h1 className={styles.title}>{T.cart.title}</h1>

        <div className={styles.layout}>
          {/* Line items */}
          <div className={styles.lines}>
            {lines.map((line: any) => {
              const variant = line.merchandise;
              const mode = line.attributes?.find((a: any) => a.key === '_mode')?.value;
              const rentalStart = line.attributes?.find((a: any) => a.key === '_rental_start')?.value;
              const rentalEnd = line.attributes?.find((a: any) => a.key === '_rental_end')?.value;
              const nights = line.attributes?.find((a: any) => a.key === '_rental_nights')?.value;

              return (
                <div key={line.id} className={styles.lineItem}>
                  {variant.image && (
                    <div className={styles.lineImg}>
                      <Image data={variant.image} sizes="80px" className={styles.lineImgEl} />
                    </div>
                  )}
                  <div className={styles.lineInfo}>
                    <div className={styles.lineTop}>
                      <div>
                        <span className={styles.lineProduct}>{variant.product.title}</span>
                        {mode && (
                          <span className={`${styles.modePill} ${mode === 'purchase' ? styles.buyPill : styles.rentPill}`}>
                            {mode === 'purchase' ? T.cart.purchase : T.cart.rental}
                          </span>
                        )}
                      </div>
                      <span className={styles.lineTotal}>
                        <Money data={line.cost.totalAmount} />
                      </span>
                    </div>

                    {rentalStart && rentalEnd && (
                      <span className={styles.rentalDates}>
                        {rentalStart} → {rentalEnd}
                        {nights && ` (${nights} ${T.product.days})`}
                      </span>
                    )}

                    <div className={styles.lineActions}>
                      <CartForm
                        route="/cart"
                        action={CartForm.ACTIONS.LinesRemove}
                        inputs={{lineIds: [line.id]}}
                      >
                        <button type="submit" className={styles.removeBtn}>
                          {T.cart.remove}
                        </button>
                      </CartForm>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sidebar */}
          <div className={styles.sidebar}>
            <DeliverySelector lang={lang} value={delivery} onChange={setDelivery} />

            <div className={styles.divider} />

            <DiscountSummary lines={lines} deliveryFee={delivery.fee} lang={lang} currency="GEL" />

            <Link
              to={`/checkout?delivery=${delivery.method}&station=${encodeURIComponent(delivery.station ?? '')}&address=${encodeURIComponent(delivery.address ?? '')}`}
              prefetch="intent"
              className={styles.checkoutBtn}
            >
              {T.cart.toCheckout}
            </Link>

            <p className={styles.checkoutNote}>
              {lang === 'ka'
                ? 'გაგრძელებით ეთანხმებით ჩვენს პირობებს'
                : 'By continuing you agree to our terms'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
