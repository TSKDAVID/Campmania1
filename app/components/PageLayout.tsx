import {Await, Link} from 'react-router';
import {Suspense, useId} from 'react';
import type {CartApiQueryFragment, FooterQuery, HeaderQuery} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {SiteHeader} from '~/components/SiteHeader';
import {SiteFooter} from '~/components/SiteFooter';
import {CartMain} from '~/components/CartMain';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  isTransparent?: boolean;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  isLoggedIn,
  isTransparent = false,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      <CartAside cart={cart} />
      <SearchAside />
      <SiteHeader cart={cart} isLoggedIn={isLoggedIn} isTransparent={isTransparent} />
      {children}
      <SiteFooter />
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="CART">
      <Suspense fallback={<p style={{padding: '1rem', color: 'var(--color-ink-muted)'}}>Loading cart…</p>}>
        <Await resolve={cart}>
          {(cart) => <CartMain cart={cart} layout="aside" />}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Aside type="search" heading="SEARCH">
      <div style={{padding: '1rem 0'}}>
        <SearchFormPredictive>
          {({fetchResults, goToSearch, inputRef}) => (
            <div style={{display: 'flex', gap: '0.5rem', marginBottom: '1rem'}}>
              <input
                name="q"
                onChange={fetchResults}
                onFocus={fetchResults}
                placeholder="Search gear, trails…"
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
                style={{
                  flex: 1,
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--r-md)',
                  background: 'var(--color-bg)',
                  fontSize: 'var(--font-size-sm)',
                }}
              />
              <button
                onClick={goToSearch}
                style={{
                  padding: '0.625rem 1rem',
                  background: 'var(--color-ink)',
                  color: 'var(--color-bg)',
                  borderRadius: 'var(--r-md)',
                  fontWeight: 'var(--font-weight-medium)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                Go
              </button>
            </div>
          )}
        </SearchFormPredictive>

        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {products, collections} = items;
            if (state === 'loading' && term.current) {
              return <p style={{color: 'var(--color-ink-muted)', fontSize: 'var(--font-size-sm)'}}>Searching…</p>;
            }
            if (!total) return <SearchResultsPredictive.Empty term={term} />;
            return (
              <>
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Collections
                  collections={collections}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current && total ? (
                  <Link
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                    style={{
                      display: 'block',
                      marginTop: '1rem',
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-primary)',
                      fontWeight: 'var(--font-weight-medium)',
                    }}
                  >
                    View all results →
                  </Link>
                ) : null}
              </>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}
