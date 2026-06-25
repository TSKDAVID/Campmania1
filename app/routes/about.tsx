import {useRouteLoaderData} from 'react-router';
import type {Route} from './+types/about';
import type {RootLoader} from '~/root';
import {useT} from '~/lib/i18n';
import styles from './about.module.css';

export const meta: Route.MetaFunction = () => [{title: 'About — Campmania'}];

export default function About() {
  const data = useRouteLoaderData<RootLoader>('root');
  const lang = data?.lang ?? 'ka';
  const T = useT(lang);

  const pillars = [
    {
      icon: '◈',
      title: lang === 'ka' ? 'შემოწმებული ინვენტარი' : 'Inspected gear',
      text: lang === 'ka'
        ? 'ყოველი ნივთი პირადად შემოწმდება ყოველი გაქირავებამდე. ჩვენ ვინახავთ სიაში ყველაფერს, ვამოწმებთ ყველა ნივთს.'
        : 'Every item is personally inspected before every rental. We maintain a full inventory log and service record.',
    },
    {
      icon: '⊙',
      title: lang === 'ka' ? 'მეტრო სადგურიდან' : 'Metro pickup',
      text: lang === 'ka'
        ? 'ჩამოსვლა ნებისმიერ თბილისის მეტრო სადგურზე — უფასოდ. ყველა ბილიკისთვის.'
        : 'Pick up at any Tbilisi Metro station at no charge. Available for every trail.',
    },
    {
      icon: '◎',
      title: lang === 'ka' ? 'სახლამდე მიტანა' : 'Home delivery',
      text: lang === 'ka'
        ? 'თბილისში მიტანა 7 ლარად — ხვალ. დაბრუნება — იგივე სქემით.'
        : 'Delivery anywhere in Tbilisi for 7 GEL — next day. Return the same way.',
    },
  ];

  return (
    <div className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.heroTitle}>{T.about.headline}</h1>
          <p className={styles.heroSub}>{T.about.sub}</p>
        </div>
      </div>

      {/* Pillars */}
      <section className={styles.pillars}>
        <div className={styles.inner}>
          {pillars.map((p, i) => (
            <div key={i} className={styles.pillar}>
              <span className={styles.pillarIcon}>{p.icon}</span>
              <h3 className={styles.pillarTitle}>{p.title}</h3>
              <p className={styles.pillarText}>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className={styles.story}>
        <div className={styles.storyInner}>
          <div className={styles.storyText}>
            <h2 className={styles.storyTitle}>
              {lang === 'ka' ? 'ჩვენი ისტორია' : 'Our story'}
            </h2>
            <p>
              {lang === 'ka'
                ? 'Campmania დაიწყო მარტივი კითხვით: რატომ უნდა გამოიყიდო 1000 ლარიანი კარავი, რომ ერთი კვირა ტობავარჩხილზე ისეიროვო?'
                : 'Campmania started with a simple question: why buy 1,000 GEL worth of gear to spend one week on a trail?'}
            </p>
            <p>
              {lang === 'ka'
                ? 'საქართველოს ბუნება ყველასთვის ხელმისაწვდომია. ლაშქრობა — ასევე. ჩვენ უბრალოდ ვართ ხიდი ადამიანებსა და მთებს შორის, რომლებიც მათ ელოდებიან.'
                : 'Georgia\'s mountains are for everyone. Hiking should be too. We\'re simply the bridge between people and the peaks waiting for them.'}
            </p>
            <p>
              {lang === 'ka'
                ? 'ყოველი ნივთი, რომელსაც ვაქირავებთ, ჩვენ მიერ შეძენილია, ჩვენ მიერ შენახულია და ჩვენ მიერ შემოწმებულია. ჩვენ ვიცით, რომ შენს ნდობას ვიღებთ — და ამ ნდობასთან ფრთხილად ვართ.'
                : 'Every item we rent is bought, maintained, and checked by us. We know we\'re earning your trust — and we take that seriously.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
