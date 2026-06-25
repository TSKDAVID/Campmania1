import {useState, useRef, useCallback} from 'react';
import {useT, type Lang} from '~/lib/i18n';
import styles from './IDVerificationFlow.module.css';

// ─── KYC API boundary ────────────────────────────────────────────────────────
// Replace with real Veriff / Persona / custom KYC provider.
// Expected signature:
//   submitVerification(customerId: string, docFile: File, selfieFile: File)
//     => Promise<{ sessionId: string; status: 'submitted' | 'error' }>
async function submitVerification(
  _customerId: string,
  _docFile: File,
  _selfieFile: File,
): Promise<{sessionId: string; status: 'submitted' | 'error'}> {
  await new Promise((r) => setTimeout(r, 1500)); // simulate network
  return {sessionId: 'mock-session-' + Date.now(), status: 'submitted'};
}
// ─────────────────────────────────────────────────────────────────────────────

type Step = 1 | 2 | 3;

interface IDVerificationFlowProps {
  customerId?: string;
  lang: Lang;
  onComplete?: (sessionId: string) => void;
}

export function IDVerificationFlow({customerId = 'guest', lang, onComplete}: IDVerificationFlowProps) {
  const T = useT(lang);
  const [step, setStep] = useState<Step>(1);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [docPreview, setDocPreview] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const docInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (f: File) => void,
    previewSetter: (s: string) => void,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(file);
    const reader = new FileReader();
    reader.onload = (ev) => previewSetter(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  const handleSubmit = useCallback(async () => {
    if (!docFile || !selfieFile) return;
    setSubmitting(true);
    try {
      const result = await submitVerification(customerId, docFile, selfieFile);
      if (result.status === 'submitted') {
        setStep(3);
        onComplete?.(result.sessionId);
      }
    } catch (err) {
      console.error('Verification error', err);
    } finally {
      setSubmitting(false);
    }
  }, [docFile, selfieFile, customerId, onComplete]);

  const steps = [
    {num: 1, label: T.checkout.step1},
    {num: 2, label: T.checkout.step2},
    {num: 3, label: T.checkout.step3},
  ];

  return (
    <div className={styles.root}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.shieldIcon}>🔒</div>
          <span className={styles.headerTitle}>{T.checkout.idTitle}</span>
        </div>
        <p className={styles.headerDesc}>{T.checkout.idSub}</p>
      </div>

      {/* Steps */}
      <div className={styles.steps}>
        {steps.map((s, i) => (
          <>
            <div
              key={s.num}
              className={`${styles.stepDot} ${step > s.num ? styles.done : step === s.num ? styles.active : styles.pending}`}
            >
              {step > s.num ? '✓' : s.num}
            </div>
            {i < steps.length - 1 && <div className={styles.stepConnector} />}
          </>
        ))}
      </div>

      {/* Submitted */}
      {step === 3 ? (
        <div className={styles.submitted}>
          <div className={styles.checkCircle}>✓</div>
          <h3 className={styles.submittedTitle}>{T.checkout.verifiedTitle}</h3>
          <p className={styles.submittedText}>{T.checkout.verifiedText}</p>
        </div>
      ) : (
        <div className={styles.body}>
          {/* Step 1: Document */}
          {step === 1 && (
            <>
              <input
                type="file"
                ref={docInputRef}
                className={styles.fileInput}
                accept="image/*"
                onChange={(e) => handleFileChange(e, setDocFile, setDocPreview)}
              />
              <button
                className={`${styles.uploadZone}${docFile ? ' ' + styles.hasFile : ''}`}
                onClick={() => docInputRef.current?.click()}
                type="button"
              >
                <div className={styles.uploadIcon}>{docFile ? '✓' : '📄'}</div>
                <span className={styles.uploadTitle}>{T.checkout.uploadId}</span>
                <span className={styles.uploadDesc}>{T.checkout.idInstr}</span>
              </button>
              {docPreview && (
                <div className={styles.preview}>
                  <img src={docPreview} alt="ID preview" className={styles.previewImg} />
                </div>
              )}
              <div className={styles.actions}>
                <button
                  className={styles.nextBtn}
                  onClick={() => setStep(2)}
                  disabled={!docFile}
                >
                  {lang === 'ka' ? 'შემდეგი →' : 'Next →'}
                </button>
              </div>
            </>
          )}

          {/* Step 2: Selfie */}
          {step === 2 && (
            <>
              <input
                type="file"
                ref={selfieInputRef}
                className={styles.fileInput}
                accept="image/*"
                capture="user"
                onChange={(e) => handleFileChange(e, setSelfieFile, setSelfiePreview)}
              />
              <button
                className={`${styles.uploadZone}${selfieFile ? ' ' + styles.hasFile : ''}`}
                onClick={() => selfieInputRef.current?.click()}
                type="button"
              >
                <div className={styles.uploadIcon}>{selfieFile ? '✓' : '🤳'}</div>
                <span className={styles.uploadTitle}>{T.checkout.uploadSelfie}</span>
                <span className={styles.uploadDesc}>{T.checkout.selfieInstr}</span>
              </button>
              {selfiePreview && (
                <div className={styles.preview}>
                  <img src={selfiePreview} alt="Selfie preview" className={styles.previewImg} />
                </div>
              )}
              <div className={styles.actions}>
                <button className={styles.nextBtn} onClick={() => setStep(1)} style={{flex: 'none', width: 'auto', padding: '1rem 1.5rem', background: 'none', color: 'var(--color-ink-muted)', border: '1px solid var(--color-border)', borderRadius: 'var(--r-full)'}}>
                  ←
                </button>
                <button
                  className={styles.nextBtn}
                  onClick={handleSubmit}
                  disabled={!selfieFile || submitting}
                >
                  {submitting ? T.checkout.submitting : T.checkout.proceed.replace('payment', 'submit').replace('გადახდისკენ', T.checkout.submitting)}
                  {!submitting && ' →'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
