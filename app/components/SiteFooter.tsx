import {Link, useRouteLoaderData} from 'react-router';
import type {RootLoader} from '~/root';
import {useT} from '~/lib/i18n';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  const data = useRouteLoaderData<RootLoader>('root');
  const lang = data?.lang ?? 'ka';
  const T = useT(lang);

  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <h3>Campmania</h3>
          <p>
            {lang === 'ka'
              ? 'პრემიუმ სალაშქრო ინვენტარის გაქირავება საქართველოში. ჩამოდი ცარიელი ხელებით.'
              : 'Premium camping gear rental in Georgia. Show up empty-handed.'}
          </p>
        </div>

        <div className={styles.col}>
          <h4>{lang === 'ka' ? 'ბილიკები' : 'Trails'}</h4>
          <ul>
            <li><Link to="/packages" prefetch="intent">{T.nav.packages}</Link></li>
            <li><Link to="/packages/tobavarchkhili" prefetch="intent">Tobavarchkhili</Link></li>
            <li><Link to="/packages/birtvisi-package" prefetch="intent">Birtvisi</Link></li>
            <li><Link to="/packages/borjomi-package" prefetch="intent">Borjomi</Link></li>
          </ul>
        </div>

        <div className={styles.col}>
          <h4>{lang === 'ka' ? 'ინვენტარი' : 'Gear'}</h4>
          <ul>
            <li><Link to="/collections/individual-gear" prefetch="intent">{T.nav.gear}</Link></li>
            <li><Link to="/collections/tents" prefetch="intent">{lang === 'ka' ? 'კარვები' : 'Tents'}</Link></li>
            <li><Link to="/collections/%E1%83%A9%E1%83%90%E1%83%9C%E1%83%97%E1%83%94%E1%83%91%E1%83%98" prefetch="intent">{lang === 'ka' ? 'ჩანთები' : 'Backpacks'}</Link></li>
            <li><Link to="/collections/%E1%83%A4%E1%83%94%E1%83%AE%E1%83%A1%E1%83%90%E1%83%AA%E1%83%9B%E1%83%9A%E1%83%94%E1%83%91%E1%83%98" prefetch="intent">{lang === 'ka' ? 'ფეხსაცმლები' : 'Shoes'}</Link></li>
          </ul>
        </div>

        <div className={styles.col}>
          <h4>{lang === 'ka' ? 'კომპანია' : 'Company'}</h4>
          <ul>
            <li><Link to="/about" prefetch="intent">{T.nav.about}</Link></li>
            <li><Link to="/contact" prefetch="intent">{T.nav.contact}</Link></li>
            <li><Link to="/blogs/journal" prefetch="intent">{T.nav.blog}</Link></li>
            <li><Link to="/policies/privacy-policy" prefetch="intent">{lang === 'ka' ? 'კონფიდენციალურობა' : 'Privacy'}</Link></li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <span className={styles.copy}>© {year} Campmania</span>
        <nav className={styles.legal} aria-label="Legal">
          <Link to="/policies/terms-of-service">
            {lang === 'ka' ? 'პირობები' : 'Terms'}
          </Link>
          <Link to="/policies/privacy-policy">
            {lang === 'ka' ? 'პირადი მონაცემები' : 'Privacy'}
          </Link>
          <Link to="/policies/refund-policy">
            {lang === 'ka' ? 'დაბრუნება' : 'Returns'}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
