import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { api } from '../../api';
import {
  Badge,
  Button,
  Card,
  DataTable,
  ErrorBanner,
  Field,
  FieldGroup,
  Grid,
  GridCell,
  LoadingBox,
  Page,
  RadioCardGroup,
  Section,
  SegmentedControl,
  Stack,
  StatusLine,
  StickyBar,
  TableCell,
  TableRow,
  Text,
  ToggleRow,
} from '../../components/ui';

interface SysSettings {
  llm_provider?: 'ollama' | 'vllm' | 'deepseek' | 'lmstudio' | 'gemini';
  ollama_url: string | null;
  ollama_model: string | null;
  vllm_url?: string | null;
  vllm_model?: string | null;
  lmstudio_url?: string | null;
  lmstudio_model?: string | null;
  deepseek_url?: string | null;
  deepseek_model?: string | null;
  deepseek_key_set?: boolean;
  deepseek_env_override?: boolean;
  gemini_url?: string | null;
  gemini_model?: string | null;
  gemini_key_set?: boolean;
  gemini_env_override?: boolean;
  gemini_reasoning_effort?: 'none' | 'low' | 'medium' | 'high';
  gemini_reasoning_effort_env_override?: boolean;
  stockfish_path: string | null;
  last_model_used?: string | null;
  last_error?: string | null;
  p95_ms?: number | null;
  call_count?: number;
  // signup + email (v7.7.0)
  update_check_enabled?: boolean;
  signup_mode?: SignupMode;
  require_email_verification?: boolean;
  notify_admin_on_signup?: boolean;
  public_base_url?: string;
  smtp_host?: string;
  smtp_port?: string | number;
  smtp_secure?: boolean;
  smtp_user?: string;
  smtp_from?: string;
  smtp_pass_set?: boolean;
  smtp_env_override?: boolean;
  email_enabled?: boolean;
}

type SignupMode = 'open' | 'invite' | 'closed';
const SIGNUP_MODES: readonly SignupMode[] = ['open', 'invite', 'closed'];

interface MailState {
  update_check_enabled: boolean;
  signup_mode: SignupMode;
  require_email_verification: boolean;
  notify_admin_on_signup: boolean;
  public_base_url: string;
  smtp_host: string;
  smtp_port: string;
  smtp_secure: boolean;
  smtp_user: string;
  smtp_from: string;
}

export default function AdminSystem() {
  const { t } = useTranslation();
  const [s, setS] = useState<SysSettings>({
    llm_provider: 'ollama',
    ollama_url: '',
    ollama_model: '',
    vllm_url: '',
    vllm_model: '',
    gemini_reasoning_effort: 'none',
    stockfish_path: '',
  });
  const [runtime, setRuntime] = useState<{
    last_model_used: string | null;
    last_error: string | null;
    p95_ms: number | null;
    call_count: number;
  } | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [ollamaStatus, setOllamaStatus] = useState<{ ok: boolean; msg: string; hint?: string } | null>(null);
  const [stockfishStatus, setStockfishStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [allTesting, setAllTesting] = useState(false);
  const [allResults, setAllResults] = useState<Array<{
    model: string;
    ok: boolean;
    latencyMs: number;
    sample?: string;
    error?: string;
  }> | null>(null);

  // Signup + email (v7.7.0)
  const [mail, setMail] = useState<MailState>({
    update_check_enabled: true,
    signup_mode: 'open',
    require_email_verification: false,
    notify_admin_on_signup: true,
    public_base_url: '',
    smtp_host: '',
    smtp_port: '',
    smtp_secure: false,
    smtp_user: '',
    smtp_from: '',
  });
  const [smtpPass, setSmtpPass] = useState('');
  const [smtpPassSet, setSmtpPassSet] = useState(false);
  const [smtpEnvOverride, setSmtpEnvOverride] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [mailSaved, setMailSaved] = useState(false);
  const [mailBusy, setMailBusy] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [testStatus, setTestStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [deepseekKey, setDeepseekKey] = useState('');
  const [deepseekKeySet, setDeepseekKeySet] = useState(false);
  const [deepseekEnvOverride, setDeepseekEnvOverride] = useState(false);
  const [geminiKey, setGeminiKey] = useState('');
  const [geminiKeySet, setGeminiKeySet] = useState(false);
  const [geminiEnvOverride, setGeminiEnvOverride] = useState(false);

  function loadSettings() {
    return api.get<SysSettings>('/api/admin/system').then((d) => {
      setS({
        llm_provider:
          d.llm_provider === 'vllm'
            ? 'vllm'
            : d.llm_provider === 'deepseek'
            ? 'deepseek'
            : d.llm_provider === 'lmstudio'
            ? 'lmstudio'
            : d.llm_provider === 'gemini'
            ? 'gemini'
            : 'ollama',
        ollama_url: d.ollama_url ?? '',
        ollama_model: d.ollama_model ?? '',
        vllm_url: d.vllm_url ?? '',
        vllm_model: d.vllm_model ?? '',
        lmstudio_url: d.lmstudio_url ?? '',
        lmstudio_model: d.lmstudio_model ?? '',
        deepseek_url: d.deepseek_url ?? '',
        deepseek_model: d.deepseek_model ?? '',
        deepseek_key_set: !!d.deepseek_key_set,
        deepseek_env_override: !!d.deepseek_env_override,
        gemini_url: d.gemini_url ?? '',
        gemini_model: d.gemini_model ?? '',
        gemini_key_set: !!d.gemini_key_set,
        gemini_env_override: !!d.gemini_env_override,
        gemini_reasoning_effort: d.gemini_reasoning_effort ?? 'none',
        gemini_reasoning_effort_env_override: !!d.gemini_reasoning_effort_env_override,
        stockfish_path: d.stockfish_path ?? '',
      });
      setRuntime({
        last_model_used: d.last_model_used ?? null,
        last_error: d.last_error ?? null,
        p95_ms: d.p95_ms ?? null,
        call_count: d.call_count ?? 0,
      });
      setMail({
        update_check_enabled: d.update_check_enabled ?? true,
        signup_mode: d.signup_mode ?? 'open',
        require_email_verification: d.require_email_verification ?? false,
        notify_admin_on_signup: d.notify_admin_on_signup ?? true,
        public_base_url: d.public_base_url ?? '',
        smtp_host: d.smtp_host ?? '',
        smtp_port: d.smtp_port != null ? String(d.smtp_port) : '',
        smtp_secure: d.smtp_secure ?? false,
        smtp_user: d.smtp_user ?? '',
        smtp_from: d.smtp_from ?? '',
      });
      setSmtpPassSet(!!d.smtp_pass_set);
      setSmtpEnvOverride(!!d.smtp_env_override);
      setEmailEnabled(!!d.email_enabled);
      setSmtpPass('');
      setDeepseekKeySet(!!d.deepseek_key_set);
      setDeepseekEnvOverride(!!d.deepseek_env_override);
      setDeepseekKey('');
      setGeminiKeySet(!!d.gemini_key_set);
      setGeminiEnvOverride(!!d.gemini_env_override);
      setGeminiKey('');
      setHydrated(true);
    });
  }

  async function saveMail() {
    setMailBusy(true);
    try {
      await api.patch('/api/admin/system', {
        update_check_enabled: mail.update_check_enabled,
        signup_mode: mail.signup_mode,
        require_email_verification: mail.require_email_verification,
        notify_admin_on_signup: mail.notify_admin_on_signup,
        public_base_url: mail.public_base_url,
        smtp_host: mail.smtp_host,
        smtp_user: mail.smtp_user,
        smtp_from: mail.smtp_from,
        smtp_secure: mail.smtp_secure,
        smtp_port: mail.smtp_port === '' ? '' : Number(mail.smtp_port),
        ...(smtpPass ? { smtp_pass: smtpPass } : {}),
      });
      setMailSaved(true);
      setTimeout(() => setMailSaved(false), 1500);
      await loadSettings();
    } finally {
      setMailBusy(false);
    }
  }

  async function sendTestEmail() {
    setTesting(true);
    setTestStatus(null);
    try {
      const r = await api.post<{ ok: boolean; error?: string }>('/api/admin/test/email', { to: testTo });
      setTestStatus({ ok: r.ok, msg: r.ok ? t('admin.testEmailSent') : (r.error ?? t('admin.failed')) });
    } catch (e) {
      setTestStatus({ ok: false, msg: (e as Error).message });
    } finally {
      setTesting(false);
    }
  }

  const provider = s.llm_provider ?? 'ollama';
  const activeUrl =
    provider === 'vllm'
      ? (s.vllm_url ?? '')
      : provider === 'lmstudio'
      ? (s.lmstudio_url ?? '')
      : provider === 'deepseek'
      ? (s.deepseek_url ?? '')
      : provider === 'gemini'
      ? (s.gemini_url ?? '')
      : (s.ollama_url ?? '');
  const activeModel =
    provider === 'vllm'
      ? (s.vllm_model ?? '')
      : provider === 'lmstudio'
      ? (s.lmstudio_model ?? '')
      : provider === 'deepseek'
      ? (s.deepseek_model ?? '')
      : provider === 'gemini'
      ? (s.gemini_model ?? '')
      : (s.ollama_model ?? '');
  const activeUrlForTest =
    provider === 'deepseek' || provider === 'gemini'
      ? activeUrl ||
        (provider === 'gemini'
          ? 'https://generativelanguage.googleapis.com/v1beta/openai'
          : 'https://api.deepseek.com')
      : activeUrl;
  const providerLabel = (p: string) =>
    p === 'ollama' ? 'Ollama' : p === 'vllm' ? 'vLLM' : p === 'lmstudio' ? 'LM Studio' : p === 'deepseek' ? 'DeepSeek' : 'Google Gemini';
  const urlLabel =
    provider === 'vllm'
      ? t('admin.vllmUrl')
      : provider === 'lmstudio'
      ? t('admin.lmstudioUrl')
      : provider === 'deepseek'
      ? t('admin.deepseekUrl')
      : provider === 'gemini'
      ? t('admin.geminiUrl')
      : t('admin.ollamaUrl');
  const urlPlaceholder =
    provider === 'vllm'
      ? 'http://localhost:8000'
      : provider === 'lmstudio'
      ? 'http://localhost:1234'
      : provider === 'deepseek'
      ? 'https://api.deepseek.com'
      : provider === 'gemini'
      ? 'https://generativelanguage.googleapis.com/v1beta/openai'
      : 'http://localhost:11434';
  const modelLabel =
    provider === 'vllm'
      ? t('admin.vllmModel')
      : provider === 'lmstudio'
      ? t('admin.lmstudioModel')
      : provider === 'deepseek'
      ? t('admin.deepseekModel')
      : provider === 'gemini'
      ? t('admin.geminiModel')
      : t('admin.ollamaModel');
  const modelPlaceholder =
    provider === 'vllm'
      ? 'Qwen3.8-27B'
      : provider === 'lmstudio'
      ? 'qwen2.5-7b-instruct'
      : provider === 'deepseek'
      ? 'deepseek-chat'
      : provider === 'gemini'
      ? 'gemini-3.8-flash'
      : 'gemma3:27b';

  function setActiveUrl(v: string) {
    setS((cur) =>
      provider === 'vllm'
        ? { ...cur, vllm_url: v }
        : provider === 'lmstudio'
        ? { ...cur, lmstudio_url: v }
        : provider === 'deepseek'
        ? { ...cur, deepseek_url: v }
        : provider === 'gemini'
        ? { ...cur, gemini_url: v }
        : { ...cur, ollama_url: v },
    );
  }
  function setActiveModel(v: string) {
    setS((cur) =>
      provider === 'vllm'
        ? { ...cur, vllm_model: v }
        : provider === 'lmstudio'
        ? { ...cur, lmstudio_model: v }
        : provider === 'deepseek'
        ? { ...cur, deepseek_model: v }
        : provider === 'gemini'
        ? { ...cur, gemini_model: v }
        : { ...cur, ollama_model: v },
    );
  }

  useEffect(() => {
    void loadSettings();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setModels([]);
    setOllamaStatus(null);
    setAllResults(null);
    if (activeUrlForTest) void fetchModels(activeUrlForTest, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, provider, activeUrlForTest]);

  async function fetchModels(url: string, silent = false) {
    if (!url) return;
    setLoadingModels(true);
    if (!silent) setOllamaStatus(null);
    try {
      const activeKey = provider === 'gemini' ? geminiKey : provider === 'deepseek' ? deepseekKey : undefined;
      const r = await api.post<{ ok: boolean; models?: { name: string }[]; error?: string; hint?: string }>(
        '/api/admin/test/ollama',
        { url, provider, ...(activeKey ? { api_key: activeKey } : {}) },
      );
      if (r.ok) {
        const ns = (r.models ?? []).map((m) => m.name).sort();
        setModels(ns);
        setOllamaStatus({ ok: true, msg: t('admin.modelsFound', { count: ns.length }) });
        const preferredDefault =
          provider === 'gemini' ? 'gemini-3.8-flash' : provider === 'deepseek' ? 'deepseek-chat' : undefined;
        const picked = preferredDefault && ns.includes(preferredDefault) ? preferredDefault : ns[0];
        if (!activeModel && picked) setActiveModel(picked);
      } else {
        setModels([]);
        const errorMsg =
          r.error === 'gemini_api_key_missing'
            ? t('admin.geminiKeyMissing')
            : r.error === 'deepseek_api_key_missing'
            ? t('admin.deepseekKeyMissing')
            : (r.error ?? t('admin.connectionFailed'));
        setOllamaStatus({ ok: false, msg: errorMsg, hint: r.hint });
      }
    } catch (e) {
      setModels([]);
      setOllamaStatus({ ok: false, msg: (e as Error).message });
    } finally {
      setLoadingModels(false);
    }
  }

  async function testStockfish() {
    setStockfishStatus(null);
    const r = await api.post<{ ok: boolean; name?: string; error?: string }>('/api/admin/test/stockfish', {
      path: s.stockfish_path,
    });
    setStockfishStatus({ ok: r.ok, msg: r.ok ? (r.name ?? t('admin.ok')) : (r.error ?? t('admin.failed')) });
  }

  async function save() {
    const payload: Record<string, unknown> = {
      ...s,
      ...(deepseekKey ? { deepseek_api_key: deepseekKey } : {}),
      ...(geminiKey ? { gemini_api_key: geminiKey } : {}),
    };
    if (s.gemini_reasoning_effort_env_override) delete payload.gemini_reasoning_effort;
    await api.patch('/api/admin/system', payload);
    if (deepseekKey) {
      setDeepseekKeySet(true);
      setDeepseekKey('');
    }
    if (geminiKey) {
      setGeminiKeySet(true);
      setGeminiKey('');
    }
    await saveMail();
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  async function testAllModels() {
    if (!activeUrlForTest) return;
    if (provider === 'deepseek' || provider === 'gemini') {
      const warning = models.length
        ? t('admin.testAllModelsConfirm', { models: models.length, provider: providerLabel(provider) })
        : t('admin.testAllModelsConfirmUnknown', { provider: providerLabel(provider) });
      if (!confirm(warning)) return;
    }
    setAllTesting(true);
    setAllResults(null);
    try {
      const activeKey = provider === 'gemini' ? geminiKey : provider === 'deepseek' ? deepseekKey : undefined;
      const r = await api.post<{
        ok: boolean;
        results?: Array<{ model: string; ok: boolean; latencyMs: number; sample?: string; error?: string }>;
        error?: string;
      }>('/api/admin/test/ollama-models', {
        url: activeUrlForTest,
        provider,
        ...(activeKey ? { api_key: activeKey } : {}),
        ...(provider === 'gemini' ? { reasoning_effort: s.gemini_reasoning_effort ?? 'none' } : {}),
      });
      if (r.ok && r.results) setAllResults(r.results);
      else {
        const errorMsg =
          r.error === 'gemini_api_key_missing'
            ? t('admin.geminiKeyMissing')
            : r.error === 'deepseek_api_key_missing'
            ? t('admin.deepseekKeyMissing')
            : (r.error ?? 'failed');
        setAllResults([{ model: 'all', ok: false, latencyMs: 0, error: errorMsg }]);
      }
    } finally {
      setAllTesting(false);
    }
  }

  const providerOptions = (['ollama', 'lmstudio', 'vllm', 'deepseek', 'gemini'] as const).map((p) => ({
    value: p,
    label: providerLabel(p),
  }));

  const modelOptions = [
    ...(activeModel && !models.includes(activeModel)
      ? [{ value: activeModel, label: t('admin.modelMissing', { model: activeModel }) }]
      : []),
    ...models.map((m) => ({ value: m, label: m })),
  ];

  const allResultColumns = [
    { key: 'model', label: t('admin.colModel'), align: 'left' as const },
    { key: 'status', label: t('admin.colStatus'), align: 'left' as const },
    { key: 'latency', label: t('admin.colLatency'), align: 'right' as const },
    { key: 'sample', label: t('admin.colSample'), align: 'left' as const },
  ];

  return (
    <Page
      width="3xl"
      gap={6}
      bottomPad
      headerStyle="large"
      title={t('admin.system')}
      subtitle={t('admin.system_intro')}
    >
      <Section
        headerVariant="admin"
        icon="Sparkles"
        iconTone="accent"
        title={t('admin.ollamaConfig')}
        description={t('admin.llmDesc')}
      >
        <SegmentedControl
          variant="provider-bar"
          value={provider}
          options={providerOptions}
          onChange={(p) => setS({ ...s, llm_provider: p })}
        />

        <Field
          label={urlLabel}
          value={activeUrl}
          onChange={(e) => setActiveUrl(e.target.value)}
          placeholder={urlPlaceholder}
          addon={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fetchModels(activeUrlForTest)}
              disabled={!activeUrlForTest || loadingModels}
              loading={loadingModels}
            >
              {!loadingModels && t('common.test')}
            </Button>
          }
          footer={
            <>
              {ollamaStatus && (
                <StatusLine ok={ollamaStatus.ok} topMargin={2}>
                  {ollamaStatus.msg}
                </StatusLine>
              )}
              {ollamaStatus?.hint && (
                <Text size="xs" tone="ink-500" topMargin="1">
                  {t(`setup.llmHint.${ollamaStatus.hint}`)}
                </Text>
              )}
            </>
          }
        />

        {provider === 'deepseek' && (
          <Field
            label={t('admin.deepseekKey')}
            type="password"
            autoComplete="new-password"
            value={deepseekKey}
            onChange={(e) => {
              setDeepseekKey(e.target.value);
              if (ollamaStatus && !ollamaStatus.ok) setOllamaStatus(null);
            }}
            placeholder={deepseekKeySet ? '••••••••' : 'sk-…'}
            help={
              deepseekEnvOverride
                ? t('admin.deepseekKeyEnv')
                : deepseekKeySet && !deepseekKey
                ? t('admin.deepseekKeySaved')
                : t('admin.deepseekKeyHint')
            }
            helpTone={deepseekEnvOverride ? 'amber' : 'muted'}
            helpIcon={deepseekEnvOverride ? 'AlertCircle' : undefined}
          />
        )}

        {provider === 'gemini' && (
          <>
            <Field
              label={t('admin.geminiKey')}
              labelRight={
                <Button
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="link-accent-xs"
                >
                  {t('admin.getGeminiKey')} ↗
                </Button>
              }
              type="password"
              autoComplete="new-password"
              value={geminiKey}
              onChange={(e) => {
                setGeminiKey(e.target.value);
                if (ollamaStatus && !ollamaStatus.ok) setOllamaStatus(null);
              }}
              placeholder={geminiKeySet ? '••••••••' : 'AIza…'}
              help={
                geminiEnvOverride
                  ? t('admin.geminiKeyEnv')
                  : geminiKeySet && !geminiKey
                  ? t('admin.geminiKeySaved')
                  : t('admin.geminiKeyHint')
              }
              helpTone={geminiEnvOverride ? 'amber' : 'muted'}
              helpIcon={geminiEnvOverride ? 'AlertCircle' : undefined}
            />
            <Field
              as="select"
              label={t('admin.geminiReasoningEffort')}
              value={s.gemini_reasoning_effort ?? 'none'}
              onChange={(e) =>
                setS({ ...s, gemini_reasoning_effort: e.target.value as 'none' | 'low' | 'medium' | 'high' })
              }
              disabled={s.gemini_reasoning_effort_env_override}
              options={[
                { value: 'none', label: t('admin.geminiReasoningEffortNone') },
                { value: 'low', label: t('admin.geminiReasoningEffortLow') },
                { value: 'medium', label: t('admin.geminiReasoningEffortMedium') },
                { value: 'high', label: t('admin.geminiReasoningEffortHigh') },
              ]}
              help={
                s.gemini_reasoning_effort_env_override
                  ? t('admin.geminiReasoningEffortEnv')
                  : t('admin.geminiReasoningEffortHelp')
              }
              helpTone={s.gemini_reasoning_effort_env_override ? 'amber' : 'muted'}
              helpIcon={s.gemini_reasoning_effort_env_override ? 'AlertCircle' : undefined}
              helpRelaxed={!s.gemini_reasoning_effort_env_override}
            />
          </>
        )}

        <FieldGroup label={modelLabel}>
          <Button
            variant="secondary"
            size="xs"
            onClick={testAllModels}
            disabled={!activeUrlForTest || allTesting}
            loading={allTesting}
            icon="FlaskConical"
          >
            {t('admin.testAllModels')}
          </Button>
          {allResults && (
            <DataTable variant="models" columns={allResultColumns}>
              {allResults.map((r) => (
                <TableRow key={r.model}>
                  <TableCell pad="models" mono>{r.model}</TableCell>
                  <TableCell pad="models">
                    <StatusLine ok={r.ok} size="xs" inline>
                      {r.ok ? t('admin.ok') : t('admin.fail')}
                    </StatusLine>
                  </TableCell>
                  <TableCell pad="models" align="right" mono tone="ink-500">
                    {r.latencyMs}ms
                  </TableCell>
                  <TableCell pad="models" truncate tone="ink-500" title={r.sample ?? r.error ?? ''}>
                    {r.sample ?? r.error ?? ''}
                  </TableCell>
                </TableRow>
              ))}
            </DataTable>
          )}
          {loadingModels ? (
            <LoadingBox>{t('admin.loadingModels', { provider: providerLabel(provider) })}</LoadingBox>
          ) : models.length > 0 ? (
            <Field
              as="select"
              value={activeModel}
              onChange={(e) => setActiveModel(e.target.value)}
              options={modelOptions}
            />
          ) : (
            <Stack mode="space" gap={1}>
              <Field
                value={activeModel}
                onChange={(e) => setActiveModel(e.target.value)}
                placeholder={modelPlaceholder}
              />
              <Text size="xs" tone="ink-400">{t('admin.noModels')}</Text>
            </Stack>
          )}
        </FieldGroup>

        {runtime && (
          <Card variant="subtle" padding="sm" textSize="xs">
            <Stack direction="row" align="center" justify="between" bottomMargin="2">
              <Text as="span" weight="semibold" uppercase tracking="wide" tone="ink-500">
                {t('admin.runtime')}
              </Text>
              <Button variant="link-subtle" onClick={() => void loadSettings()}>
                {t('admin.refresh')}
              </Button>
            </Stack>
            <Grid cols="runtime">
              <Text as="span" tone="ink-500">{t('admin.lastModel')}</Text>
              <Text as="span" mono>
                {runtime.last_model_used ?? (
                  <Text as="span" tone="ink-400">{t('admin.noCoachCall')}</Text>
                )}
              </Text>
              <Text as="span" tone="ink-500">{t('admin.coachCalls')}</Text>
              <Text as="span" mono>
                {runtime.call_count}{' '}
                {runtime.p95_ms != null && (
                  <Text as="span" tone="ink-400">(p95 {runtime.p95_ms}ms)</Text>
                )}
              </Text>
              {runtime.last_error && (
                <>
                  <Text as="span" tone="ink-500">{t('admin.lastError')}</Text>
                  <Text as="span" mono tone="bad">{runtime.last_error}</Text>
                </>
              )}
            </Grid>
          </Card>
        )}
      </Section>

      <Section
        headerVariant="admin"
        icon="Cpu"
        iconTone="amber"
        title={t('admin.stockfishConfig')}
        description={t('admin.stockfishDesc')}
      >
        <Text size="xs" tone="ink-400">
          <Trans i18nKey="admin.engineBackendNote" components={{ code: <Text as="code" mono /> }} />
        </Text>
        <Field
          label={t('admin.stockfishPath')}
          value={s.stockfish_path ?? ''}
          onChange={(e) => setS({ ...s, stockfish_path: e.target.value })}
          placeholder={t('admin.autoDetect')}
          help={t('admin.stockfishPathHelp')}
          addon={
            <Button variant="secondary" size="sm" onClick={testStockfish}>
              {t('common.test')}
            </Button>
          }
          footer={
            stockfishStatus && (
              <StatusLine ok={stockfishStatus.ok} topMargin={2}>
                {t('admin.engineFound', { name: stockfishStatus.msg })}
              </StatusLine>
            )
          }
        />
      </Section>

      <Section
        headerVariant="admin"
        icon="UserPlus"
        iconTone="emerald"
        title={t('admin.signupConfig')}
        description={t('admin.signupConfigIntro')}
      >
        <ToggleRow
          checked={mail.update_check_enabled}
          onChange={(v) => setMail({ ...mail, update_check_enabled: v })}
          label={t('update.checkTitle', { defaultValue: 'Check for updates' })}
          hint={t('update.checkHelp', {
            defaultValue: 'Once every six hours, Patzer asks GitHub whether a newer release exists.',
          })}
        />
        <RadioCardGroup
          name="signup_mode"
          legend={t('admin.signupMode')}
          value={mail.signup_mode}
          onChange={(m) => setMail({ ...mail, signup_mode: m })}
          options={SIGNUP_MODES.map((m) => ({
            value: m,
            label: t(`admin.signupModes.${m}`),
            hint: t(`admin.signupModes.${m}Hint`),
          }))}
        />
        <ToggleRow
          checked={mail.require_email_verification}
          onChange={(v) => setMail({ ...mail, require_email_verification: v })}
          label={t('admin.requireVerification')}
          hint={emailEnabled ? t('admin.requireVerificationHint') : t('admin.requireVerificationNeedsSmtp')}
          disabled={!emailEnabled}
        />
        <ToggleRow
          checked={mail.notify_admin_on_signup}
          onChange={(v) => setMail({ ...mail, notify_admin_on_signup: v })}
          label={t('admin.notifyAdmins')}
          hint={t('admin.notifyAdminsHint')}
          disabled={!emailEnabled}
        />
        <Field
          label={t('admin.publicBaseUrl')}
          value={mail.public_base_url}
          onChange={(e) => setMail({ ...mail, public_base_url: e.target.value })}
          placeholder="http://ardi:8800"
          help={t('admin.publicBaseUrlHint')}
        />
      </Section>

      <Section
        headerVariant="admin"
        icon="Mail"
        iconTone="sky"
        title={t('admin.smtpConfig')}
        description={t('admin.smtpConfigIntro')}
        badge={
          <Badge tone={emailEnabled ? 'accent' : 'ink-muted'}>
            {emailEnabled ? t('admin.smtpOn') : t('admin.smtpOff')}
          </Badge>
        }
      >
        {smtpEnvOverride && (
          <ErrorBanner tone="amber-sm" icon="AlertCircle">
            {t('admin.smtpEnvOverride')}
          </ErrorBanner>
        )}
        <Grid cols="1-sm-3" gap={3}>
          <GridCell colSpan="sm-2">
            <Field
              unwrap
              label={t('admin.smtpHost')}
              value={mail.smtp_host}
              onChange={(e) => setMail({ ...mail, smtp_host: e.target.value })}
              placeholder="smtp.gmail.com"
            />
          </GridCell>
          <Field
            label={t('admin.smtpPort')}
            inputMode="numeric"
            value={mail.smtp_port}
            onChange={(e) => setMail({ ...mail, smtp_port: e.target.value.replace(/[^0-9]/g, '') })}
            placeholder="587"
          />
        </Grid>
        <ToggleRow
          checked={mail.smtp_secure}
          onChange={(v) => setMail({ ...mail, smtp_secure: v })}
          label={t('admin.smtpSecure')}
          hint={t('admin.smtpSecureHint')}
        />
        <Grid explicitCols1 cols="1-sm-2" gap={3}>
          <Field
            label={t('admin.smtpUser')}
            autoComplete="off"
            value={mail.smtp_user}
            onChange={(e) => setMail({ ...mail, smtp_user: e.target.value })}
          />
          <Field
            label={t('admin.smtpPass')}
            type="password"
            autoComplete="new-password"
            value={smtpPass}
            onChange={(e) => setSmtpPass(e.target.value)}
            placeholder={smtpPassSet ? '••••••••' : ''}
            help={smtpPassSet && !smtpPass ? t('admin.smtpPassKept') : undefined}
          />
        </Grid>
        <Field
          label={t('admin.smtpFrom')}
          value={mail.smtp_from}
          onChange={(e) => setMail({ ...mail, smtp_from: e.target.value })}
          placeholder="Patzer <chess@example.com>"
        />

        <Stack direction="row" justify="end">
          <Button variant="primary" icon="Save" onClick={saveMail} disabled={mailBusy}>
            {mailSaved ? t('settings.saved') : t('admin.saveEmailSettings')}
          </Button>
        </Stack>

        <Card variant="subtle" padding="sm">
          <Field
            unwrap
            label={t('admin.sendTestEmail')}
            type="email"
            value={testTo}
            onChange={(e) => setTestTo(e.target.value)}
            placeholder="you@example.com"
            help={t('admin.sendTestEmailHint')}
            addon={
              <Button
                variant="secondary"
                size="sm"
                nowrap
                onClick={sendTestEmail}
                disabled={testing || !testTo}
                loading={testing}
                icon="Send"
              >
                {t('admin.send')}
              </Button>
            }
            footer={
              testStatus && (
                <StatusLine ok={testStatus.ok} topMargin={2}>
                  {testStatus.msg}
                </StatusLine>
              )
            }
          />
        </Card>
      </Section>

      <StickyBar>
        <Button variant="primary" shadow="lg" icon="Save" onClick={save}>
          {saved ? t('settings.saved') : t('common.save')}
        </Button>
      </StickyBar>
    </Page>
  );
}
