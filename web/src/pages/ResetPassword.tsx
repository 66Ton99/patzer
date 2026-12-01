import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { humanizeError } from '../lib/errors';
import AuthShell from '../components/AuthShell';
import { AuthStatus, Button, ErrorBanner, Field, Form, Text } from '../components/ui';

export default function ResetPassword() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const lengthOk = password.length >= 10;
  const matchOk = password === confirm;
  const canSubmit = !!token && lengthOk && matchOk && !busy;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError('');
    try {
      await api.post('/api/auth/reset', { token, password });
      setDone(true);
    } catch (err) {
      setError(humanizeError(err, t));
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <AuthShell title={t('auth.resetTitle')}>
        <Text size="sm" tone="bad">{t('auth.errInvalidOrExpired')}</Text>
        <Button to="/forgot-password" variant="secondary" fullWidth justify="center">
          {t('auth.requestNewLink')}
        </Button>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell title={t('auth.resetDoneTitle')}>
        <AuthStatus icon="CheckCircle2">{t('auth.resetDoneBody')}</AuthStatus>
        <Button to="/login" variant="primary" fullWidth justify="center">
          {t('login.submit')}
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t('auth.resetTitle')} subtitle={t('auth.resetSubtitle')}>
      <Form onSubmit={submit}>
        <Field
          label={t('auth.newPassword')}
          type="password"
          autoComplete="new-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          help={t('auth.passwordHint')}
          helpTone={password.length > 0 && !lengthOk ? 'bad' : 'muted'}
        />
        <Field
          label={t('auth.confirmPassword')}
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          help={confirm.length > 0 && !matchOk ? t('auth.passwordsNoMatch') : undefined}
          helpTone="bad"
        />
        {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
        <Button type="submit" variant="primary" fullWidth disabled={!canSubmit} icon="KeyRound">
          {busy ? t('auth.saving') : t('auth.setNewPassword')}
        </Button>
      </Form>
    </AuthShell>
  );
}
