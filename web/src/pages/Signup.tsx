import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../state/auth';
import { useAuthConfig } from '../lib/useAuthConfig';
import { humanizeError } from '../lib/errors';
import AuthShell from '../components/AuthShell';
import { isLanguage, normalizeLanguage } from '../lib/languages';
import { AuthStatus, Button, ErrorBanner, Field, Form, Stack, Text } from '../components/ui';

type InviteProblem = 'invalid' | 'revoked' | 'expired' | 'used_up';
type InviteCheck =
  | { state: 'checking' }
  | { state: 'valid' }
  | { state: 'invalid'; reason: InviteProblem };

const INVITE_PROBLEM_KEYS: Record<InviteProblem, string> = {
  invalid: 'auth.errInviteInvalid',
  revoked: 'auth.errInviteRevoked',
  expired: 'auth.errInviteExpired',
  used_up: 'auth.errInviteUsedUp',
};

// Same rule as normalizeInviteCode() on the server: case, dashes and spaces
// don't matter.
const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
const CODE_LENGTH = 12;

export default function Signup() {
  const { t, i18n } = useTranslation();
  const { refresh } = useAuth();
  const { config, loaded } = useAuthConfig();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const linkCode = params.get('invite') ?? '';

  const [form, setForm] = useState({ username: '', password: '', display_name: '', email: '' });
  const [invite, setInvite] = useState(linkCode);
  const [check, setCheck] = useState<InviteCheck | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false); // verification-required state

  const inviteOnly = config.signup_mode === 'invite';
  // With open signup the field only appears for someone who came via a link.
  const showInvite = inviteOnly || !!linkCode;
  const code = normalizeCode(invite);

  // Check the code as soon as it is complete — straight away when it came in
  // the link — so a dead invite is reported before anyone fills in the form.
  useEffect(() => {
    if (code.length !== CODE_LENGTH) {
      setCheck(null);
      return;
    }
    let alive = true;
    setCheck({ state: 'checking' });
    api
      .get<{ valid: boolean; reason?: InviteProblem; language?: string | null }>(`/api/auth/invite?code=${code}`)
      .then((r) => {
        if (!alive) return;
        if (!r.valid) {
          setCheck({ state: 'invalid', reason: r.reason ?? 'invalid' });
          return;
        }
        setCheck({ state: 'valid' });
        // The account will be created in the invite's language; show the
        // page in it too, so a Spanish class link reads Spanish from here on.
        if (isLanguage(r.language) && normalizeLanguage(i18n.language) !== r.language) {
          void i18n.changeLanguage(r.language);
        }
      })
      // The server checks again on submit; a failed probe just shows nothing.
      .catch(() => {
        if (alive) setCheck(null);
      });
    return () => {
      alive = false;
    };
  }, [code, i18n]);

  const inviteOk = !inviteOnly || (code.length === CODE_LENGTH && check?.state !== 'invalid');

  const emailLooksValid = !form.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const canSubmit =
    form.username.trim().length >= 2 &&
    form.password.length >= 10 &&
    form.display_name.trim().length >= 1 &&
    emailLooksValid &&
    inviteOk &&
    !busy;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError('');
    try {
      const res = await api.post<{ user?: unknown; verification_required?: boolean }>('/api/auth/register', {
        ...form,
        language: normalizeLanguage(i18n.language),
        // With open signup a dead invite is dropped rather than blocking a
        // signup that needs no invite at all.
        ...(inviteOnly || check?.state === 'valid' ? { invite: code } : {}),
      });
      if (res.verification_required) {
        setDone(true);
        return;
      }
      // Logged straight in — hydrate auth state and go home.
      await refresh();
      nav('/');
    } catch (err) {
      setError(humanizeError(err, t));
    } finally {
      setBusy(false);
    }
  }

  // Signup turned off server-side: don't show a form that will only 403.
  if (loaded && !config.signup_enabled) {
    return (
      <AuthShell title={t('auth.signupTitle')}>
        <Text size="sm" tone="ink-500">{t('auth.signupDisabledNotice')}</Text>
        <Button to="/login" variant="secondary" fullWidth justify="center">
          {t('auth.backToLogin')}
        </Button>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell title={t('auth.checkInboxTitle')}>
        <AuthStatus icon="MailCheck">{t('auth.checkInboxBody', { email: form.email })}</AuthStatus>
        <Button to="/login" variant="secondary" fullWidth justify="center">
          {t('auth.backToLogin')}
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t('auth.signupTitle')} subtitle={inviteOnly ? t('auth.signupSubtitleInvite') : t('auth.signupSubtitle')}>
      <Form onSubmit={submit}>
        {showInvite && (
          <Field
            id="invite-code"
            label={t('auth.inviteCode')}
            mono
            uppercase
            autoComplete="off"
            spellCheck={false}
            placeholder="ABCD-EFGH-JKLM"
            autoFocus={!linkCode}
            value={invite}
            onChange={(e) => setInvite(e.target.value)}
            help={
              check?.state === 'checking'
                ? t('auth.inviteChecking')
                : check?.state === 'valid'
                ? t('auth.inviteValid')
                : undefined
            }
            helpTone={check?.state === 'valid' ? 'accent' : 'muted'}
            helpIcon={check?.state === 'valid' ? 'CheckCircle2' : undefined}
            error={
              check?.state === 'invalid'
                ? inviteOnly
                  ? t(INVITE_PROBLEM_KEYS[check.reason])
                  : t('auth.inviteOpenFallback')
                : undefined
            }
            errorIcon={check?.state === 'invalid' ? 'AlertCircle' : undefined}
          />
        )}
        <Field
          label={t('common.username')}
          autoComplete="username"
          autoFocus={!showInvite || !!linkCode}
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <Field
          label={t('common.displayName')}
          value={form.display_name}
          onChange={(e) => setForm({ ...form, display_name: e.target.value })}
        />
        <Field
          label={
            <>
              {t('common.email')}{' '}
              <Text as="span" tone="ink-400">
                {config.email_enabled ? t('auth.emailRecommended') : t('common.optional')}
              </Text>
            </>
          }
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          help={config.email_enabled ? t('auth.emailWhy') : undefined}
        />
        <Field
          label={t('common.password')}
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          help={t('auth.passwordHint')}
          helpTone={form.password.length > 0 && form.password.length < 10 ? 'bad' : 'muted'}
        />
        {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
        <Button type="submit" variant="primary" fullWidth disabled={!canSubmit} icon="UserPlus">
          {busy ? t('auth.creating') : t('auth.createAccount')}
        </Button>
        <Stack mode="block" padTop="1" textAlign="center" textSize="sm" tone="ink-500">
          {t('auth.haveAccount')}{' '}
          <Button to="/login" variant="link-accent">{t('login.submit')}</Button>
        </Stack>
      </Form>
    </AuthShell>
  );
}
