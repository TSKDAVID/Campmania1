import {Suspense, useEffect, useState} from 'react';
import {Await, Form, Link, NavLink, useAsyncValue, useRouteLoaderData} from 'react-router';
import {useAnalytics, useOptimisticCart} from '@shopify/hydrogen';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import type {RootLoader} from '~/root';
import {useT} from '~/lib/i18n';
import styles from './SiteHeader.module.css';

function IconCart() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h10a2 2 0 002-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="17" y2="6"/>
      <path d="M13 10a3 3 0 01-6 0"/>
    </svg>
  );
}

function IconUser() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}

function IconMenu() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <line x1="3" y1="6" x2="17" y2="6"/>
      <line x1="3" y1="12" x2="17" y2="12"/>
      <line x1="3" y1="18" x2="17" y2="18"/>
    </svg>
  );
}

function CartCount({cart}: {cart: Promise<CartApiQueryFragment | null>}) {
  const {open} = useAside();
  const {publish, shop, cart: analyticsCart, prevCart} = useAnalytics();

  function CartBadgeInner() {
    const original = useAsyncValue() as CartApiQueryFragment | null;
    const optimistic = useOptimisticCart(original);
    const count = optimistic?.totalQuantity ?? 0;
    return (
      <button
        className={styles.iconBtn}
        onClick={() => {
          open('cart');
          publish('cart_viewed', {cart: analyticsCart, prevCart, shop, url: window.location.href} as any);
        }}
        aria-label={`Cart (${count})`}
      >
        <IconCart />
        {count > 0 && <span className={styles.cartBadge}>{count}</span>}
      </button>
    );
  }

  return (
    <Suspense fallback={
      <button className={styles.iconBtn} aria-label="Cart">
        <IconCart />
      </button>
    }>
      <Await resolve={cart}>
        <CartBadgeInner />
      </Await>
    </Suspense>
  );
}

interface SiteHeaderProps {
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  isTransparent?: boolean;
}

export function SiteHeader({cart, isLoggedIn, isTransparent = false}: SiteHeaderProps) {
  const data = useRouteLoaderData<RootLoader>('root');
  const lang = data?.lang ?? 'ka';
  const T = useT(lang);
  const {open} = useAside();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isTransparent) return;
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, {passive: true});
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, [isTransparent]);

  const solid = !isTransparent || scrolled;

  return (
    <header className={`${styles.header} ${solid ? styles.solid : styles.transparent}`}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo} prefetch="intent">
          Campmania
        </Link>

        <nav className={styles.nav} aria-label="Main navigation">
          <NavLink
            to="/packages"
            prefetch="intent"
            className={({isActive}) => `${styles.navLink}${isActive ? ' ' + styles.active : ''}`}
          >
            {T.nav.packages}
          </NavLink>
          <NavLink
            to="/collections/individual-gear"
            prefetch="intent"
            className={({isActive}) => `${styles.navLink}${isActive ? ' ' + styles.active : ''}`}
          >
            {T.nav.gear}
          </NavLink>
          <NavLink
            to="/about"
            prefetch="intent"
            className={({isActive}) => `${styles.navLink}${isActive ? ' ' + styles.active : ''}`}
          >
            {T.nav.about}
          </NavLink>
          <NavLink
            to="/blogs/journal"
            prefetch="intent"
            className={({isActive}) => `${styles.navLink}${isActive ? ' ' + styles.active : ''}`}
          >
            {T.nav.blog}
          </NavLink>
        </nav>

        <div className={styles.actions}>
          {/* Language toggle */}
          <div className={styles.langToggle}>
            <Form method="post" action="/api/lang" replace>
              <input type="hidden" name="lang" value="ka" />
              <button
                type="submit"
                className={`${styles.langBtn}${lang === 'ka' ? ' ' + styles.current : ''}`}
              >
                KA
              </button>
            </Form>
            <Form method="post" action="/api/lang" replace>
              <input type="hidden" name="lang" value="en" />
              <button
                type="submit"
                className={`${styles.langBtn}${lang === 'en' ? ' ' + styles.current : ''}`}
              >
                EN
              </button>
            </Form>
          </div>

          {/* Search */}
          <button
            className={styles.iconBtn}
            onClick={() => open('search')}
            aria-label={T.nav.search}
          >
            <IconSearch />
          </button>

          {/* Account */}
          <Suspense fallback={
            <Link to="/account/login" className={styles.iconBtn} aria-label={T.nav.signIn}>
              <IconUser />
            </Link>
          }>
            <Await resolve={isLoggedIn}>
              {(loggedIn) => (
                <Link
                  to={loggedIn ? '/account' : '/account/login'}
                  className={styles.iconBtn}
                  prefetch="intent"
                  aria-label={loggedIn ? T.nav.account : T.nav.signIn}
                >
                  <IconUser />
                </Link>
              )}
            </Await>
          </Suspense>

          {/* Cart */}
          <CartCount cart={cart} />

          {/* Mobile menu */}
          <button
            className={styles.menuToggle}
            onClick={() => open('mobile')}
            aria-label="Menu"
          >
            <IconMenu />
          </button>
        </div>
      </div>
    </header>
  );
}
