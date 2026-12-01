import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { useAuthConfig } from '../lib/useAuthConfig';
import { humanizeError } from '../lib/errors';
import AuthShell from '../components/AuthShell';
import { Button, Divider, ErrorBanner, Field, Form, Heading, Stack, Text } from '../components/ui';

// /login?sso_error=<code> after a failed single sign-on (see server/src/auth/oidc.ts).
const SSO_ERROR_KEYS: Record<string, string> = {
  unavailable: 'sso.errUnavailable',
  expired: 'sso.errExpired',
  denied: 'sso.errDenied',
  not_provisioned: 'sso.errNotProvisioned',
  conflict: 'sso.errConflict',
  admin_first: 'sso.errAdminFirst',
  rate_limited: 'auth.errRateLimited',
};

export default function Login() {
  const { t } = useTranslation();
  const { refresh } = useAuth();
  const { config, loaded } = useAuthConfig();
  const [params] = useSearchParams();
  const ssoError = params.get('sso_error');
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [unverified, setUnverified] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setUnverified(false);
    try {
      await api.post('/api/auth/login', { username, password });
      await refresh();
      nav('/');
    } catch (err) {
      const code = (err as { data?: { error?: string } })?.data?.error;
      if (code === 'email_unverified') {
        setUnverified(true);
        setError(t('auth.errEmailUnverified'));
      } else if (code && code !== 'invalid_credentials') {
        setError(humanizeError(err, t));
      } else {
        setError(t('login.invalid'));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell cardVariant="bare" showGitHubStar={false}>
      {/* Wait for /api/auth/config, so SSO-only servers never flash the password form. */}
      {loaded && (
        <Form variant="card" onSubmit={submit}>
          <Heading level={2} size="lg">{t('login.title')}</Heading>
          {ssoError && (
            <ErrorBanner role="alert">
              {t(SSO_ERROR_KEYS[ssoError] ?? 'sso.errFailed')}
            </ErrorBanner>
          )}

          {config.oidc_enabled && (
            // A plain link, not fetch: the server answers with a redirect to the provider.
            <Button
              href="/api/auth/oidc/start"
              variant={config.oidc_only ? 'primary' : 'secondary'}
              fullWidth
              icon="KeyRound"
            >
              {config.oidc_button_text || t('sso.signIn')}
            </Button>
          )}
          {config.oidc_enabled && !config.oidc_only && <Divider label={t('sso.or')} />}

          {!config.oidc_only && (
            <>
              <Field
                id="login-username"
                label={t('common.username')}
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <Field
                id="login-password"
                label={t('common.password')}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && (
                <ErrorBanner role="alert" live="assertive">
                  {error}
                  {unverified && (
                    <Button to="/verify-email" variant="link-block">
                      {t('auth.resendVerification')}
                    </Button>
                  )}
                </ErrorBanner>
              )}
              <Button
                type="submit"
                variant="primary"
                fullWidth
                disabled={busy || !username || !password}
                icon="LogIn"
              >
                {busy ? t('login.submitting') : t('login.submit')}
              </Button>

              {(config.signup_enabled || config.email_enabled) && (
                <Stack direction="row" align="center" justify="between" padTop="1" textSize="sm">
                  {config.signup_enabled ? (
                    <Button to="/signup" variant="link-accent">
                      {config.signup_mode === 'invite' ? t('auth.haveInvite') : t('auth.createAccount')}
                    </Button>
                  ) : (
                    <Text as="span" />
                  )}
                  {config.email_enabled && (
                    <Button to="/forgot-password" variant="link-muted">
                      {t('auth.forgotPassword')}
                    </Button>
                  )}
                </Stack>
              )}
            </>
          )}
        </Form>
      )}
    </AuthShell>
  );
}
