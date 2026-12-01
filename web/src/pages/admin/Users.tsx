import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api';
import { useAuth } from '../../state/auth';
import { humanizeError } from '../../lib/errors';
import { LANGUAGES, type Language } from '../../lib/languages';
import InvitesSection from './Invites';
import {
  Badge,
  Button,
  CheckboxField,
  DataTable,
  Field,
  Grid,
  Modal,
  Page,
  Stack,
  TableCell,
  TableRow,
  Text,
} from '../../components/ui';

interface UserRow {
  id: number;
  username: string;
  role: 'admin' | 'user';
  created_at: string;
  display_name: string;
  avatar_emoji: string;
  language: Language;
  audience: string;
  email: string | null;
  email_verified: number;
  invite_code: string | null;
  invite_note: string | null;
  // How the account was created, and whether a single sign-on identity is linked to it.
  created_via: 'password' | 'sso';
  sso_linked: number;
}

export default function AdminUsers() {
  const { t } = useTranslation();
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);

  const { data } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => api.get<{ users: UserRow[] }>('/api/admin/users'),
  });

  const del = useMutation({
    mutationFn: (id: number) => api.del(`/api/admin/users/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      // The invite list names the accounts made with each invite.
      void qc.invalidateQueries({ queryKey: ['admin', 'invites'] });
    },
  });

  const columns = [
    { key: 'user', label: t('admin.colUser'), align: 'left' as const },
    { key: 'role', label: t('admin.role'), align: 'left' as const },
    { key: 'signin', label: t('admin.colSignIn'), align: 'left' as const },
    { key: 'lang', label: t('common.language'), align: 'left' as const },
    { key: 'audience', label: t('admin.audience'), align: 'left' as const },
    { key: 'actions' },
  ];

  return (
    <Page
      width="4xl"
      gap={0}
      headerStyle="admin"
      title={t('admin.users')}
      actions={
        <Button variant="primary" size="sm" icon="Plus" onClick={() => setShowCreate(true)}>
          {t('admin.newUser')}
        </Button>
      }
    >
      <DataTable variant="users" columns={columns}>
        {(data?.users ?? []).map((u) => (
          <TableRow key={u.id}>
            <TableCell>
              <Stack direction="row" align="center" gap={2}>
                <Text as="span" size="lg">{u.avatar_emoji}</Text>
                <Stack mode="block">
                  <Text as="div" weight="medium">{u.display_name}</Text>
                  <Text as="div" size="xs" tone="ink-500">@{u.username}</Text>
                  {u.email && (
                    <Text as="div" size="xs" tone="ink-400">
                      {u.email}
                      {!u.email_verified && (
                        <Badge tone="amber-tag">{t('admin.unverified')}</Badge>
                      )}
                    </Text>
                  )}
                  {u.invite_code && (
                    <Text as="div" size="xs" tone="ink-400">
                      {t('admin.invitedVia', { label: u.invite_note || u.invite_code })}
                    </Text>
                  )}
                </Stack>
              </Stack>
            </TableCell>
            <TableCell>
              <Badge tone={u.role === 'admin' ? 'accent' : 'ink'}>
                {t(u.role === 'admin' ? 'admin.roleAdmin' : 'admin.roleUser')}
              </Badge>
            </TableCell>
            <TableCell>
              {u.created_via === 'sso' ? (
                <Badge tone="sky" title={t('admin.signInSsoHint')}>
                  {t('admin.signInSso')}
                </Badge>
              ) : (
                <Badge tone="ink" title={t('admin.signInPasswordHint')}>
                  {t('admin.signInPassword')}
                </Badge>
              )}
              {u.created_via !== 'sso' && !!u.sso_linked && (
                <Text as="div" size="xs" tone="ink-400" topMargin="0.5">
                  {t('admin.ssoLinked')}
                </Text>
              )}
            </TableCell>
            <TableCell uppercase size="xs">{u.language}</TableCell>
            <TableCell capitalize>{u.audience}</TableCell>
            <TableCell align="right">
              {me?.id !== u.id && (
                <Button
                  variant="ghost"
                  size="icon"
                  tone="bad"
                  icon="Trash2"
                  onClick={() => {
                    if (confirm(t('admin.deleteConfirm', { name: u.display_name }))) del.mutate(u.id);
                  }}
                />
              )}
            </TableCell>
          </TableRow>
        ))}
      </DataTable>

      <InvitesSection />

      {showCreate && (
        <CreateUserModal
          onClose={() => setShowCreate(false)}
          onCreated={() => qc.invalidateQueries({ queryKey: ['admin', 'users'] })}
        />
      )}
    </Page>
  );
}

function CreateUserModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    username: '',
    password: '',
    display_name: '',
    email: '',
    role: 'user' as 'user' | 'admin',
    language: 'en' as Language,
    audience: 'beginner' as 'kid' | 'beginner' | 'intermediate' | 'advanced',
    coach_behavior: 'on_demand' as 'silent' | 'on_demand' | 'always_on_pedagogical',
    avatar_emoji: '♟',
    tts_enabled: false,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Mirror the server schema (admin.ts createUserSchema) so the form can't
  // submit a payload that will only bounce as `invalid_input`.
  const usernameOk = form.username.trim().length >= 2;
  const passwordOk = form.password.length >= 10;
  const displayOk = form.display_name.trim().length >= 1;
  const canSubmit = usernameOk && passwordOk && displayOk && !busy;

  async function submit() {
    if (!canSubmit) return;
    setBusy(true);
    setErr('');
    try {
      await api.post('/api/admin/users', form);
      onCreated();
      onClose();
    } catch (e) {
      setErr(humanizeError(e, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={t('admin.newUser')} onClose={onClose}>
      <Grid gap={3}>
        <Field
          placeholder={t('common.username')}
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <Field
          type="password"
          placeholder={t('common.password')}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          help={t('auth.passwordHint')}
          helpTone={form.password.length > 0 && !passwordOk ? 'bad' : 'muted'}
        />
        <Field
          placeholder={t('common.displayName')}
          value={form.display_name}
          onChange={(e) => setForm({ ...form, display_name: e.target.value })}
        />
        <Field
          type="email"
          placeholder={`${t('common.email')} ${t('common.optional')}`}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Grid explicitCols1 cols="1-sm-2" gap={3}>
          <Field
            as="select"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value as never })}
            options={[
              { value: 'user', label: t('admin.roleUser') },
              { value: 'admin', label: t('admin.roleAdmin') },
            ]}
          />
          <Field
            as="select"
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value as Language })}
            options={LANGUAGES.map((l) => ({ value: l.code, label: l.native, lang: l.code }))}
          />
          <Field
            as="select"
            value={form.audience}
            onChange={(e) => setForm({ ...form, audience: e.target.value as never })}
            options={(['kid', 'beginner', 'intermediate', 'advanced'] as const).map((a) => ({
              value: a,
              label: t(`settings.audienceLevel.${a}`),
            }))}
          />
          <Field
            as="select"
            value={form.coach_behavior}
            onChange={(e) => setForm({ ...form, coach_behavior: e.target.value as never })}
            options={(['silent', 'on_demand', 'always_on_pedagogical'] as const).map((b) => ({
              value: b,
              label: t(`coach.behavior.${b}`),
            }))}
          />
        </Grid>
        <CheckboxField
          checked={form.tts_enabled}
          onChange={(checked) => setForm({ ...form, tts_enabled: checked })}
          label={t('settings.ttsEnable')}
        />
        {err && (
          <Text as="div" size="sm" tone="bad">
            {err}
          </Text>
        )}
        <Stack direction="row" justify="end" gap={2} padTop="2">
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" onClick={submit} disabled={!canSubmit}>
            {t('admin.createUser')}
          </Button>
        </Stack>
      </Grid>
    </Modal>
  );
}
