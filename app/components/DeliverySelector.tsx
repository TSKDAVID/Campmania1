import {useState, useMemo} from 'react';
import {TBILISI_METRO_STATIONS, useT, type Lang} from '~/lib/i18n';
import styles from './DeliverySelector.module.css';

export type DeliveryMethod = 'metro' | 'home';

export interface DeliverySelection {
  method: DeliveryMethod;
  station?: string;
  address?: string;
  fee: number;
}

interface DeliverySelectorProps {
  lang: Lang;
  value: DeliverySelection;
  onChange: (v: DeliverySelection) => void;
}

export function DeliverySelector({lang, value, onChange}: DeliverySelectorProps) {
  const T = useT(lang);
  const [stationSearch, setStationSearch] = useState('');

  const filteredStations = useMemo(() => {
    const q = stationSearch.toLowerCase();
    return TBILISI_METRO_STATIONS.filter(
      (s) =>
        s.ka.toLowerCase().includes(q) || s.en.toLowerCase().includes(q),
    );
  }, [stationSearch]);

  function selectMethod(method: DeliveryMethod) {
    onChange({
      method,
      station: method === 'metro' ? value.station : undefined,
      address: method === 'home' ? value.address : undefined,
      fee: method === 'home' ? 7 : 0,
    });
  }

  function selectStation(name: string) {
    onChange({...value, station: name, fee: 0});
    setStationSearch('');
  }

  function setAddress(addr: string) {
    onChange({...value, address: addr, fee: 7});
  }

  const stationLabel = lang === 'ka'
    ? value.station?.split(' / ')[0]
    : value.station?.split(' / ')[1] ?? value.station;

  return (
    <div className={styles.root}>
      <p className={styles.label}>{T.delivery.title}</p>

      <div className={styles.options}>
        {/* Metro pickup */}
        <div
          className={`${styles.option}${value.method === 'metro' ? ' ' + styles.selected : ''}`}
          onClick={() => selectMethod('metro')}
        >
          <div className={styles.optionTop}>
            <div className={styles.radio}>
              <div className={styles.radioDot} />
            </div>
            <div className={styles.optionText}>
              <span className={styles.optionTitle}>{T.delivery.metro}</span>
              <span className={styles.optionDesc}>{T.delivery.metroDesc}</span>
            </div>
            <span className={styles.feeTag}>{lang === 'ka' ? 'უფასოდ' : 'Free'}</span>
          </div>

          {value.method === 'metro' && (
            <div className={styles.metroExpand}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder={T.delivery.searchStation}
                value={stationSearch}
                onChange={(e) => setStationSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
              <div className={styles.stationList}>
                {filteredStations.map((station) => {
                  const display = `${station.ka} / ${station.en}`;
                  return (
                    <button
                      key={display}
                      className={`${styles.stationBtn}${value.station === display ? ' ' + styles.stationSelected : ''}`}
                      onClick={(e) => { e.stopPropagation(); selectStation(display); }}
                    >
                      {lang === 'ka' ? station.ka : station.en}
                    </button>
                  );
                })}
              </div>
              {value.station && (
                <p className={styles.selectedInfo}>
                  ✓ {lang === 'ka' ? 'არჩეულია' : 'Selected'}: {stationLabel}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Home delivery */}
        <div
          className={`${styles.option}${value.method === 'home' ? ' ' + styles.selected : ''}`}
          onClick={() => selectMethod('home')}
        >
          <div className={styles.optionTop}>
            <div className={styles.radio}>
              <div className={styles.radioDot} />
            </div>
            <div className={styles.optionText}>
              <span className={styles.optionTitle}>{T.delivery.home}</span>
              <span className={styles.optionDesc}>{T.delivery.homeDesc}</span>
            </div>
            <span className={styles.feeTag}>+7 {T.common.gel}</span>
          </div>

          {value.method === 'home' && (
            <div className={styles.addressExpand} onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                className={styles.addressInput}
                placeholder={T.delivery.addressPlaceholder}
                value={value.address ?? ''}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
