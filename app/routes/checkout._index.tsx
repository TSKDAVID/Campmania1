import {useState} from 'react';
import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/checkout._index';
import {getLang, useT} from '~/lib/i18n';
import {IDVerificationFlow} from '~/components/IDVerificationFlow';
import {DepositNotice} from '~/components/DepositNotice';
import styles from './checkout.module.css';

export const meta: Route.MetaFunction = () => [{title: 'Checkout — Campmania'}];

export async function loader({request, context}: Route.LoaderArgs) {
  const lang = getLang(request);
  const cart = await context.cart.get();
  const url = new URL(request.url);
  const deliveryMethod = url.searchParams.get('delivery') ?? 'metro';
  const station = url.searchParams.get('station') ?? '';
  const address = url.searchParams.get('address') ?? '';

  let isLoggedIn = false;
  let customerId = 'guest';
  try {
    isLoggedIn = await context.customerAccount.isLoggedIn();
  } catch {}

  return {
    lang,
    cart,
    deliveryMethod,
    station,
    address,
    isLoggedIn,
    customerId,
    isFirstTimeRenter: true, // TODO: check customer.metafield(namespace:"custom", key:"has_completed_rental")
  };
}

export default function CheckoutPage() {
  const {lang, cart, deliveryMethod, station, address, isFirstTimeRenter, customerId} =
    useLoaderData<typeof loader>();
  const T = useT(lang);
  const [verificationDone, setVerificationDone] = useState(false);

  const checkoutUrl = (cart as any)?.checkoutUrl;

  const deliveryDisplay = deliveryMethod === 'metro'
    ? (lang === 'ka' ? `მეტრო: ${station || '—'}` : `Metro: ${station || '—'}`)
    : (lang === 'ka' ? `სახლამდე: ${address || '—'}` : `Home delivery: ${address || '—'}`);

  return (
    <div className={styles.page}>
      <div className={styles.pageWrap}>
        <nav className={styles.breadcrumb}>
          <Link to="/cart" className={styles.breadcrumbLink}>
            ← {T.cart.title}
          </Link>
        </nav>

        <h1 className={styles.title}>{T.checkout.title}</h1>

        <div className={styles.layout}>
          <div className={styles.main}>
            {/* Delivery summary */}
            <div className={styles.deliverySummary}>
              <span className={styles.deliveryLabel}>
                {lang === 'ka' ? 'მიწოდება' : 'Delivery'}
              </span>
              <span className={styles.deliveryValue}>{deliveryDisplay}</span>
              <Link to="/cart" className={styles.changeLink} prefetch="intent">
                {lang === 'ka' ? 'შეცვლა' : 'Change'}
              </Link>
            </div>

            {/* Deposit notice */}
            <DepositNotice lang={lang} isFirstTimeRenter={isFirstTimeRenter} />

            {/* ID Verification */}
            <IDVerificationFlow
              customerId={customerId}
              lang={lang}
              onComplete={() => setVerificationDone(true)}
            />
          </div>

          <div className={styles.sidebar}>
            <div className={styles.orderCard}>
              <h3 className={styles.orderTitle}>
                {lang === 'ka' ? 'შეკვეთა' : 'Order summary'}
              </h3>
              {((cart as any)?.lines?.nodes ?? []).map((line: any) => (
                <div key={line.id} className={styles.orderLine}>
                  <span className={styles.orderLineName}>{line.merchandise.product.title}</span>
                  <span className={styles.orderLinePrice}>
                    {parseFloat(line.cost.totalAmount.amount).toFixed(0)} {line.cost.totalAmount.currencyCode}
                  </span>
                </div>
              ))}

              {isFirstTimeRenter && (
                <div className={`${styles.orderLine} ${styles.depositLine}`}>
                  <span className={styles.orderLineName}>{T.checkout.depositTitle.split(' —')[0]}</span>
                  <span className={styles.orderLinePrice}>50 GEL</span>
                </div>
              )}
            </div>

            {verificationDone && checkoutUrl ? (
              <a
                href={checkoutUrl}
                className={styles.proceedBtn}
              >
                {T.checkout.proceed}
              </a>
            ) : (
              <button className={`${styles.proceedBtn} ${styles.proceedDisabled}`} disabled>
                {verificationDone
                  ? T.checkout.proceed
                  : (lang === 'ka' ? 'ჯერ ვინაობა გაიარეთ' : 'Complete verification first')}
              </button>
            )}

            <p className={styles.secureNote}>
              🔒 {lang === 'ka' ? 'დაცული გადახდა Shopify-ის მეშვეობით' : 'Secure payment via Shopify'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
