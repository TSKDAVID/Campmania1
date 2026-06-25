import {useT, type Lang} from '~/lib/i18n';
import styles from './DepositNotice.module.css';

interface DepositNoticeProps {
  lang: Lang;
  isFirstTimeRenter: boolean;
}

export function DepositNotice({lang, isFirstTimeRenter}: DepositNoticeProps) {
  const T = useT(lang);

  if (!isFirstTimeRenter) return null;

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <span className={styles.icon}>◈</span>
        <h3 className={styles.title}>{T.checkout.depositTitle}</h3>
      </div>
      <p className={styles.text}>{T.checkout.depositText}</p>
      <div className={styles.badge}>
        <span className={styles.badgeIcon}>↩</span>
        {T.checkout.depositReturn}
      </div>
    </div>
  );
}
