import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api';
import { humanizeError } from '../../lib/errors';
import { copyText } from '../../lib/clipboard';
import { LANGUAGES, type Language } from '../../lib/languages';
import {
  Badge,
  Button,
  Card,
  ErrorBanner,
  Field,
  FieldGroup,
  Grid,
  Heading,
  Modal,
  Section,
  Stack,
  Text,
  type BadgeTone,
} from '../../components/ui';

type Audience = 'kid' | 'beginner' | 'intermediate' | 'advanced';
type InviteStatus = 'active' | 'revoked' | 'expired' | 'used_up';

interface Invite {
  id: number;
  code: string;
  link: string;
  note: string | null;
  max_uses: number | null;
  uses: number;
  expires_at: string | null;
  language: Language | null;
  audience: Audience | null;
  created_at: string;
  revoked_at: string | null;
  status: InviteStatus;
  used_by: string[];
}

const QUERY_KEY = ['admin', 'invites'];
const AUDIENCES: readonly Audience[] = ['kid', 'beginner', 'intermediate', 'advanced'];
const MAX_USES_CHOICES = ['1', '5', '10', '25', '100', 'unlimited'] as const;
const EXPIRY_CHOICES = ['1', '7', '30', '90', 'never'] as const;

const STATUS_BADGE: Record<InviteStatus, BadgeTone> = {
  active: 'accent',
  used_up: 'ink',
  expired: 'amber',
  revoked: 'bad',
};

// Invite-only signup (#26): the invite list and the "new invite" dialog on
// Admin → Users.
export default function InvitesSection() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);

  const { data } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => api.get<{ invites: Invite[]; signup_mode: 'open' | 'invite' | 'closed' }>('/api/admin/invites'),
  });
  const refresh = () => qc.invalidateQueries({ queryKey: QUERY_KEY });

  const revoke = useMutation({
    mutationFn: (id: number) => api.post(`/api/admin/invites/${id}/revoke`),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.del(`/api/admin/invites/${id}`),
    // The users list names the invite each account came from.
    onSuccess: () => {
      void refresh();
      void qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });

  const date = (iso: string) =>
    new Date(iso).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short', year: 'numeric' });
  const invites = data?.invites ?? [];

  return (
    <Section variant="bare" topMargin="lg">
      <Stack direction="row" wrap align="end" justify="between" gap={3} bottomMargin="3">
        <Stack mode="block">
          <Heading level={2} size="xl">{t('admin.invites')}</Heading>
          <Text size="sm" tone="ink-500">{t('admin.invitesIntro')}</Text>
        </Stack>
        <Button variant="primary" size="sm" icon="Plus" onClick={() => setShowCreate(true)}>
          {t('admin.newInvite')}
        </Button>
      </Stack>

      {data?.signup_mode === 'closed' && (
        <ErrorBanner tone="amber" icon="AlertCircle" bottomMargin={3}>
          <Text as="span">
            {t('admin.invitesClosedWarning')}{' '}
            <Button to="/admin/system" variant="link">{t('admin.system')}</Button>
          </Text>
        </ErrorBanner>
      )}
      {data?.signup_mode === 'open' && (
        <Text size="xs" tone="ink-400" bottomMargin="3">
          {t('admin.invitesOpenHint')}
        </Text>
      )}

      <Card divide>
        {invites.length === 0 && (
          <Text size="sm" tone="ink-400" align="center" pad="empty-row">
            {t('admin.noInvites')}
          </Text>
        )}
        {invites.map((inv) => (
          <Stack key={inv.id} direction="row" wrap align="start" gap={3} pad="row">
            <Stack mode="block" minW0 flex1 dimmed={inv.status !== 'active'}>
              <Stack direction="row" wrap align="center" gap={2}>
                <Text as="span" mono size="sm" weight="semibold" tracking="wider">
                  {inv.code}
                </Text>
                <Badge tone={STATUS_BADGE[inv.status]}>{t(`admin.inviteStatus.${inv.status}`)}</Badge>
              </Stack>
              {inv.note && (
                <Text as="div" size="sm" topMargin="0.5">{inv.note}</Text>
              )}
              <Stack direction="row" wrap gapX={3} topMargin="0.5" textSize="xs" tone="ink-500">
                <Text as="span">
                  {inv.max_uses === null
                    ? t('admin.inviteUsesUnlimited', { uses: inv.uses })
                    : t('admin.inviteUses', { uses: inv.uses, max: inv.max_uses })}
                </Text>
                <Text as="span">
                  {!inv.expires_at
                    ? t('admin.inviteNoExpiry')
                    : t(inv.status === 'expired' ? 'admin.inviteExpiredOn' : 'admin.inviteExpiresOn', {
                        date: date(inv.expires_at),
                      })}
                </Text>
                {inv.language && (
                  <Text as="span">
                    {LANGUAGES.find((l) => l.code === inv.language)?.native ?? inv.language}
                  </Text>
                )}
                {inv.audience && (
                  <Text as="span">{t(`settings.audienceLevel.${inv.audience}`)}</Text>
                )}
              </Stack>
              {inv.used_by.length > 0 && (
                <Text as="div" size="xs" tone="ink-400" topMargin="0.5">
                  {t('admin.inviteUsedBy', { names: inv.used_by.map((n) => `@${n}`).join(', ') })}
                </Text>
              )}
            </Stack>
            <Stack direction="row" align="center" gap={1}>
              {inv.status === 'active' ? (
                <>
                  <CopyButton text={inv.link} label={t('admin.copyLink')} />
                  <Button
                    variant="ghost"
                    size="icon"
                    tone="bad"
                    icon="Ban"
                    title={t('admin.revokeInvite')}
                    aria-label={t('admin.revokeInvite')}
                    onClick={() => {
                      if (confirm(t('admin.revokeInviteConfirm'))) revoke.mutate(inv.id);
                    }}
                  />
                </>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  tone="ink-muted"
                  icon="Trash2"
                  title={t('admin.deleteInvite')}
                  aria-label={t('admin.deleteInvite')}
                  onClick={() => remove.mutate(inv.id)}
                />
              )}
            </Stack>
          </Stack>
        ))}
      </Card>

      {showCreate && <CreateInviteModal onClose={() => setShowCreate(false)} onCreated={refresh} />}
    </Section>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  async function copy() {
    if (!(await copyText(text))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <Button
      type="button"
      variant="secondary"
      size="xs"
      nowrap
      icon={copied ? 'Check' : 'Copy'}
      onClick={() => void copy()}
    >
      {copied ? t('common.copied') : label}
    </Button>
  );
}

function CreateInviteModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    note: '',
    max_uses: '1' as (typeof MAX_USES_CHOICES)[number],
    expires_in_days: '7' as (typeof EXPIRY_CHOICES)[number],
    language: '' as Language | '',
    audience: '' as Audience | '',
  });
  const [created, setCreated] = useState<Invite | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit() {
    setBusy(true);
    setErr('');
    try {
      const r = await api.post<{ invite: Invite }>('/api/admin/invites', {
        note: form.note,
        max_uses: form.max_uses === 'unlimited' ? null : Number(form.max_uses),
        expires_in_days: form.expires_in_days === 'never' ? null : Number(form.expires_in_days),
        language: form.language || null,
        audience: form.audience || null,
      });
      setCreated(r.invite);
      onCreated();
    } catch (e) {
      setErr(humanizeError(e, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={created ? t('admin.inviteCreatedTitle') : t('admin.newInvite')}
      onClose={onClose}
      closeLabel={t('common.close')}
      scrollable
    >
      {created ? (
        <Grid gap={4}>
          <Text size="sm" tone="ink-500">{t('admin.inviteCreatedBody')}</Text>
          <Field
            id="invite-link"
            label={t('admin.inviteLink')}
            mono
            size="xs"
            readOnly
            value={created.link}
            onFocus={(e) => e.target.select()}
            addon={<CopyButton text={created.link} label={t('common.copy')} />}
          />
          <FieldGroup label={t('auth.inviteCode')}>
            <Stack direction="row" align="center" gap={2}>
              <Text as="span" flex1 mono size="lg" weight="semibold" tracking="wider">
                {created.code}
              </Text>
              <CopyButton text={created.code} label={t('common.copy')} />
            </Stack>
          </FieldGroup>
          <Stack direction="row" justify="end" padTop="2">
            <Button variant="primary" onClick={onClose}>{t('common.close')}</Button>
          </Stack>
        </Grid>
      ) : (
        <Grid gap={3}>
          <Field
            id="invite-note"
            label={t('admin.inviteNote')}
            maxLength={80}
            placeholder={t('admin.inviteNotePlaceholder')}
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
          <Grid explicitCols1 cols="1-sm-2" gap={3}>
            <Field
              id="invite-max-uses"
              as="select"
              label={t('admin.inviteMaxUses')}
              value={form.max_uses}
              onChange={(e) => setForm({ ...form, max_uses: e.target.value as never })}
              options={MAX_USES_CHOICES.map((v) => ({
                value: v,
                label: v === 'unlimited' ? t('admin.inviteUnlimited') : t('admin.inviteAccounts', { count: Number(v) }),
              }))}
            />
            <Field
              id="invite-expires"
              as="select"
              label={t('admin.inviteExpires')}
              value={form.expires_in_days}
              onChange={(e) => setForm({ ...form, expires_in_days: e.target.value as never })}
              options={EXPIRY_CHOICES.map((v) => ({
                value: v,
                label: v === 'never' ? t('admin.inviteNever') : t('admin.inviteDays', { count: Number(v) }),
              }))}
            />
            <Field
              id="invite-language"
              as="select"
              label={t('common.language')}
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value as Language | '' })}
              options={[
                { value: '', label: t('admin.invitePresetNone') },
                ...LANGUAGES.map((l) => ({ value: l.code, label: l.native, lang: l.code })),
              ]}
            />
            <Field
              id="invite-audience"
              as="select"
              label={t('admin.audience')}
              value={form.audience}
              onChange={(e) => setForm({ ...form, audience: e.target.value as Audience | '' })}
              options={[
                { value: '', label: t('admin.invitePresetNone') },
                ...AUDIENCES.map((a) => ({ value: a, label: t(`settings.audienceLevel.${a}`) })),
              ]}
            />
          </Grid>
          <Text size="xs" tone="ink-400">{t('admin.invitePresetHint')}</Text>
          {err && (
            <Text as="div" size="sm" tone="bad">{err}</Text>
          )}
          <Stack direction="row" justify="end" gap={2} padTop="2">
            <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
            <Button variant="primary" onClick={() => void submit()} disabled={busy}>
              {t('admin.createInvite')}
            </Button>
          </Stack>
        </Grid>
      )}
    </Modal>
  );
}
