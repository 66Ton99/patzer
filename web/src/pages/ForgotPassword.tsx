import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { humanizeError } from '../lib/errors';
import AuthShell from '../components/AuthShell';
import { AuthStatus, Button, ErrorBanner, Field, Form, Stack } from '../components/ui';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError('');
    try {
      // Server always answers 200 (no account enumeration); we mirror that by
      // showing the same confirmation regardless of whether the email exists.
      await api.post('/api/auth/forgot', { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(humanizeError(err, t));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <AuthShell title={t('auth.forgotSentTitle')}>
        <AuthStatus icon="MailCheck">{t('auth.forgotSentBody')}</AuthStatus>
        <Button to="/login" variant="secondary" fullWidth justify="center">
          {t('auth.backToLogin')}
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t('auth.forgotTitle')} subtitle={t('auth.forgotSubtitle')}>
      <Form onSubmit={submit}>
        <Field
          label={t('common.email')}
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
        <Button type="submit" variant="primary" fullWidth disabled={!valid || busy} icon="Mail">
          {busy ? t('auth.sending') : t('auth.sendResetLink')}
        </Button>
        <Stack mode="block" padTop="1" textAlign="center" textSize="sm">
          <Button to="/login" variant="link-muted">{t('auth.backToLogin')}</Button>
        </Stack>
      </Form>
    </AuthShell>
  );
}
