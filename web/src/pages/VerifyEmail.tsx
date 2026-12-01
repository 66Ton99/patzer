import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import AuthShell from '../components/AuthShell';
import { AuthStatus, Button, Field, Form, Stack } from '../components/ui';

// Two modes in one page:
//  • with ?token=...  → confirm the email immediately (link clicked from inbox)
//  • without a token  → "resend verification" form (reached from the login
//    page when an account is still unverified)
export default function VerifyEmail() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';

  const [state, setState] = useState<'verifying' | 'ok' | 'fail'>('verifying');

  useEffect(() => {
    if (!token) return;
    let alive = true;
    api
      .post('/api/auth/verify', { token })
      .then(() => {
        if (alive) setState('ok');
      })
      .catch(() => {
        if (alive) setState('fail');
      });
    return () => {
      alive = false;
    };
  }, [token]);

  if (token) {
    return (
      <AuthShell title={t('auth.verifyTitle')}>
        {state === 'verifying' && (
          <AuthStatus variant="verifying">{t('auth.verifying')}</AuthStatus>
        )}
        {state === 'ok' && (
          <>
            <AuthStatus icon="CheckCircle2">{t('auth.verifyOk')}</AuthStatus>
            <Button to="/login" variant="primary" fullWidth justify="center">
              {t('login.submit')}
            </Button>
          </>
        )}
        {state === 'fail' && (
          <>
            <AuthStatus icon="AlertCircle" tone="bad">{t('auth.verifyFail')}</AuthStatus>
            <Button to="/verify-email" variant="secondary" fullWidth justify="center">
              {t('auth.resendVerification')}
            </Button>
          </>
        )}
      </AuthShell>
    );
  }

  return <ResendForm />;
}

function ResendForm() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    try {
      // Generic confirmation regardless of result (no account enumeration).
      await api.post('/api/auth/resend-verification', { email: email.trim() });
    } catch {
      /* still show the generic confirmation */
    }
    setSent(true);
    setBusy(false);
  }

  if (sent) {
    return (
      <AuthShell title={t('auth.resendSentTitle')}>
        <AuthStatus icon="MailCheck">{t('auth.resendSentBody')}</AuthStatus>
        <Button to="/login" variant="secondary" fullWidth justify="center">
          {t('auth.backToLogin')}
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t('auth.resendTitle')} subtitle={t('auth.resendSubtitle')}>
      <Form onSubmit={submit}>
        <Field
          label={t('common.email')}
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" variant="primary" fullWidth disabled={!valid || busy} icon="Mail">
          {busy ? t('auth.sending') : t('auth.resendVerification')}
        </Button>
        <Stack mode="block" padTop="1" textAlign="center" textSize="sm">
          <Button to="/login" variant="link-muted">{t('auth.backToLogin')}</Button>
        </Stack>
      </Form>
    </AuthShell>
  );
}
