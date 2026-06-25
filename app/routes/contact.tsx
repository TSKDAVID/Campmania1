import {useState} from 'react';
import {useRouteLoaderData} from 'react-router';
import type {Route} from './+types/contact';
import type {RootLoader} from '~/root';
import {useT} from '~/lib/i18n';
import styles from './contact.module.css';

export const meta: Route.MetaFunction = () => [{title: 'Contact — Campmania'}];

export default function Contact() {
  const data = useRouteLoaderData<RootLoader>('root');
  const lang = data?.lang ?? 'ka';
  const T = useT(lang);
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageWrap}>
        <div className={styles.header}>
          <h1 className={styles.title}>{T.contact.title}</h1>
          <p className={styles.sub}>
            {lang === 'ka'
              ? 'კითხვები, პრეტენზიები, მეგობრული პრივეტი — ყველაფრისთვის.'
              : 'Questions, feedback, or just saying hi — we read everything.'}
          </p>
        </div>

        <div className={styles.layout}>
          <div className={styles.formWrap}>
            {sent ? (
              <div className={styles.success}>
                <span className={styles.successIcon}>✓</span>
                <h3>{T.contact.sent}</h3>
                <p>{lang === 'ka' ? 'მალე დაგიკავშირდებით.' : "We'll be in touch soon."}</p>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>{T.contact.name}</label>
                  <input
                    type="text"
                    name="name"
                    required
                    className={styles.input}
                    placeholder={lang === 'ka' ? 'გიორგი' : 'Your name'}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>{T.contact.email}</label>
                  <input
                    type="email"
                    name="email"
                    required
                    className={styles.input}
                    placeholder="hello@example.com"
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>{T.contact.message}</label>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    className={styles.textarea}
                    placeholder={lang === 'ka' ? 'შეტყობინება...' : 'Your message...'}
                  />
                </div>
                <button type="submit" className={styles.submitBtn}>
                  {T.contact.send}
                </button>
              </form>
            )}
          </div>

          <div className={styles.info}>
            <div className={styles.infoItem}>
              <span className={styles.infoIcon}>📍</span>
              <div>
                <strong>{lang === 'ka' ? 'მდებარეობა' : 'Location'}</strong>
                <p>Tbilisi, Georgia</p>
              </div>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoIcon}>📱</span>
              <div>
                <strong>{lang === 'ka' ? 'სოციალური ქსელები' : 'Social'}</strong>
                <p>@campmania.ge</p>
              </div>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoIcon}>⚡</span>
              <div>
                <strong>{lang === 'ka' ? 'სამუშაო საათები' : 'Hours'}</strong>
                <p>{lang === 'ka' ? 'ყოველდღე 9:00–20:00' : 'Every day 9:00–20:00'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
