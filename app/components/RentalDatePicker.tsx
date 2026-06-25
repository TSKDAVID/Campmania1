import {useState, useCallback, useMemo} from 'react';
import {useT, type Lang} from '~/lib/i18n';
import styles from './RentalDatePicker.module.css';

// ─── Availability API boundary ───────────────────────────────────────────────
// Replace this with a real call to your booking backend.
// Expected signature:
//   checkAvailability(productId: string, start: Date, end: Date)
//     => Promise<{ unavailableDates: string[] }>  // ISO date strings: "2026-07-04"
async function checkAvailability(
  _productId: string,
  _start: Date,
  _end: Date,
): Promise<{unavailableDates: string[]}> {
  // MOCK: returns a few blocked dates for demo purposes
  const today = new Date();
  const mock: string[] = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + 5 + i * 4);
    mock.push(d.toISOString().slice(0, 10));
  }
  return {unavailableDates: mock};
}
// ─────────────────────────────────────────────────────────────────────────────

const WEEKDAYS_KA = ['კვ', 'ორ', 'სა', 'ოთ', 'ხუ', 'პა', 'შა'];
const WEEKDAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS_KA = ['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function toISO(d: Date) { return d.toISOString().slice(0, 10); }
function sameDay(a: Date, b: Date) { return toISO(a) === toISO(b); }
function isBefore(a: Date, b: Date) { return toISO(a) < toISO(b); }

interface RentalDatePickerProps {
  productId: string;
  dailyPrice: number;
  currency: string;
  lang: Lang;
  onDatesChange?: (start: Date | null, end: Date | null, nights: number) => void;
}

export function RentalDatePicker({productId, dailyPrice, currency, lang, onDatesChange}: RentalDatePickerProps) {
  const T = useT(lang);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [selecting, setSelecting] = useState<'start' | 'end'>('start');

  useMemo(() => {
    checkAvailability(productId, today, new Date(today.getTime() + 60 * 86400000))
      .then(({unavailableDates}) => setUnavailable(new Set(unavailableDates)));
  }, [productId, today]);

  const nights = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return Math.round((endDate.getTime() - startDate.getTime()) / 86400000);
  }, [startDate, endDate]);

  const total = nights * dailyPrice;

  const daysInMonth = useMemo(() => {
    return new Date(viewYear, viewMonth + 1, 0).getDate();
  }, [viewYear, viewMonth]);

  const firstDayOfWeek = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).getDay();
  }, [viewYear, viewMonth]);

  function prevMonth() {
    if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
    else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
    else setViewMonth((m) => m + 1);
  }

  const handleDayClick = useCallback((day: Date) => {
    if (isBefore(day, today)) return;
    if (unavailable.has(toISO(day))) return;

    if (selecting === 'start' || !startDate) {
      setStartDate(day);
      setEndDate(null);
      setSelecting('end');
    } else {
      if (isBefore(day, startDate) || sameDay(day, startDate)) {
        setStartDate(day);
        setEndDate(null);
        setSelecting('end');
      } else {
        setEndDate(day);
        setSelecting('start');
        onDatesChange?.(startDate, day, Math.round((day.getTime() - startDate!.getTime()) / 86400000));
      }
    }
  }, [selecting, startDate, unavailable, today, onDatesChange]);

  const previewEnd = selecting === 'end' && hoveredDate && startDate && !isBefore(hoveredDate, startDate)
    ? hoveredDate : endDate;

  const weekdays = lang === 'ka' ? WEEKDAYS_KA : WEEKDAYS_EN;
  const months = lang === 'ka' ? MONTHS_KA : MONTHS_EN;

  return (
    <div className={styles.root}>
      <p className={styles.label}>{T.product.selectDates}</p>

      <div className={styles.calendar}>
        <div className={styles.calNav}>
          <button className={styles.calNavBtn} onClick={prevMonth}>‹</button>
          <span className={styles.calMonth}>{months[viewMonth]} {viewYear}</span>
          <button className={styles.calNavBtn} onClick={nextMonth}>›</button>
        </div>

        <div className={styles.calGrid}>
          <div className={styles.calWeekdays}>
            {weekdays.map((d) => (
              <div key={d} className={styles.calWeekday}>{d}</div>
            ))}
          </div>

          <div className={styles.calDays}>
            {/* Empty cells before first day */}
            {Array.from({length: firstDayOfWeek}).map((_, i) => (
              <div key={`e-${i}`} className={`${styles.calDay} ${styles.empty}`} />
            ))}

            {Array.from({length: daysInMonth}).map((_, i) => {
              const day = new Date(viewYear, viewMonth, i + 1);
              const iso = toISO(day);
              const isPast = isBefore(day, today);
              const isUnavail = unavailable.has(iso);
              const isStart = startDate && sameDay(day, startDate);
              const isEnd = endDate && sameDay(day, endDate);
              const isPreviewEnd = previewEnd && sameDay(day, previewEnd);
              const isToday = sameDay(day, today);

              const isInRange = startDate && previewEnd && !isBefore(day, startDate) && isBefore(day, previewEnd);

              let cls = styles.calDay;
              if (isPast) cls += ' ' + styles.past;
              else if (isUnavail) cls += ' ' + styles.unavailable;
              else {
                if (isStart) cls += ' ' + styles.start;
                if (isEnd || isPreviewEnd) cls += ' ' + styles.end;
                if (isInRange) cls += ' ' + styles.inRange;
              }
              if (isToday) cls += ' ' + styles.today;

              return (
                <button
                  key={iso}
                  className={cls}
                  onClick={() => handleDayClick(day)}
                  onMouseEnter={() => setHoveredDate(day)}
                  onMouseLeave={() => setHoveredDate(null)}
                  disabled={isPast || isUnavail}
                  aria-label={iso}
                  aria-pressed={!!(isStart || isEnd)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {unavailable.size > 0 && (
        <p className={styles.unavailableNote}>
          ⚠ {lang === 'ka' ? 'გადახაზული თარიღები დაკავებულია' : 'Strikethrough dates are unavailable'}
        </p>
      )}

      {nights > 0 && (
        <div className={styles.summary}>
          <div className={styles.summaryLeft}>
            <span className={styles.durationLabel}>{T.product.duration}</span>
            <span className={styles.durationValue}>
              {nights} {T.product.days}
            </span>
          </div>
          <div>
            <span className={styles.totalLabel}>{T.product.rentalTotal}</span>
            <div className={styles.totalValue}>
              {total.toFixed(0)} {currency}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
