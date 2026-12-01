import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { LANGUAGES, normalizeLanguage, type Language } from '../lib/languages';
import { api } from '../api';
import { useAuth } from '../state/auth';
import AuthShell from '../components/AuthShell';
import {
  Button,
  ErrorBanner,
  Field,
  FieldGroup,
  Grid,
  Heading,
  MotionBox,
  Stack,
  StatusLine,
  Stepper,
  Text,
} from '../components/ui';

export default function Setup() {
  const { t, i18n } = useTranslation();
  const { refresh } = useAuth();
  const nav = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [language, setLanguage] = useState<Language>(normalizeLanguage(i18n.language));
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState('');
  const [models, setModels] = useState<string[]>([]);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'fail'>('idle');
  const [testError, setTestError] = useState('');
  const [testHint, setTestHint] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function testOllama() {
    setTestStatus('testing');
    setTestError('');
    setTestHint(undefined);
    setModels([]);
    try {
      const res = await fetch('/api/setup/test-ollama', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'patzer' },
        body: JSON.stringify({ url: ollamaUrl }),
      });
      const data = await res.json();
      if (data.ok) {
        const names = (data.models ?? []).map((m: { name: string }) => m.name);
        setModels(names);
        if (names.length && !ollamaModel) setOllamaModel(names[0]);
        setTestStatus('ok');
      } else {
        setTestStatus('fail');
        setTestError(data.error ?? 'unknown');
        setTestHint(data.hint);
      }
    } catch (err) {
      setTestStatus('fail');
      setTestError((err as Error).message);
    }
  }

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await api.post('/api/setup/init', {
        username,
        password,
        display_name: displayName || username,
        language,
        ollama_url: ollamaUrl || '',
        ollama_model: ollamaModel || '',
      });
      await i18n.changeLanguage(language);
      await refresh();
      nav('/');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      width="xl"
      headerTitle={t('setup.title')}
      headerSubtitle={t('setup.subtitle')}
      cardVariant="setup"
      showLanguagePicker={false}
      showGitHubStar={false}
    >
      <Stepper steps={2} current={step} />

      <AnimatePresence mode="wait">
        {step === 1 && (
          <MotionBox key="s1" preset="step-left">
            <Heading level={2} size="lg">{t('setup.step1')}</Heading>
            <FieldGroup label={t('common.language')}>
              <Grid cols="2-sm-3" gap={2}>
                {LANGUAGES.map((l) => (
                  <Button
                    key={l.code}
                    type="button"
                    btnBase
                    variant={language === l.code ? 'primary' : 'secondary'}
                    flex={1}
                    lang={l.code}
                    onClick={() => {
                      setLanguage(l.code);
                      void i18n.changeLanguage(l.code);
                    }}
                  >
                    {l.native}
                  </Button>
                ))}
              </Grid>
            </FieldGroup>
            <Grid cols="1-sm-2" gap={3}>
              <Field
                label={t('common.username')}
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <Field
                label={t('common.displayName')}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={username}
              />
            </Grid>
            <Field
              label={t('common.password')}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              help={t('setup.passwordHint')}
            />
            <Button
              variant="primary"
              fullWidth
              disabled={!username || password.length < 10}
              onClick={() => setStep(2)}
              iconRight="ChevronRight"
            >
              {t('setup.next')}
            </Button>
          </MotionBox>
        )}

        {step === 2 && (
          <MotionBox key="s2" preset="step-right">
            <Heading level={2} size="lg">{t('setup.step2')}</Heading>
            <Text size="sm" tone="ink-500">{t('setup.ollamaSkip')}</Text>
            <Field
              label={t('setup.ollamaUrl')}
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              placeholder="http://localhost:11434"
              help={t('setup.ollamaUrlHelp')}
              addon={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={testOllama}
                  disabled={!ollamaUrl || testStatus === 'testing'}
                  loading={testStatus === 'testing'}
                >
                  {testStatus !== 'testing' && 'Test'}
                </Button>
              }
            />
            {testStatus === 'ok' && (
              <StatusLine ok>{t('setup.ollamaConnected', { count: models.length })}</StatusLine>
            )}
            {testStatus === 'fail' && (
              <ErrorBanner icon="AlertCircle" inlineIcon>
                {' '}{t('setup.ollamaFailed', { error: testError })}
                {testHint && (
                  <Text size="xs" tone="ink-600" topMargin="1">
                    {t(`setup.llmHint.${testHint}`)}
                  </Text>
                )}
              </ErrorBanner>
            )}
            {models.length > 0 && (
              <Field
                as="select"
                label={t('setup.ollamaModel')}
                value={ollamaModel}
                onChange={(e) => setOllamaModel(e.target.value)}
                options={models.map((m) => ({ value: m, label: m }))}
              />
            )}
            {error && <ErrorBanner>{error}</ErrorBanner>}
            <Stack direction="row" gap={2}>
              <Button variant="ghost" flex={1} icon="ChevronLeft" onClick={() => setStep(1)}>
                {t('common.back')}
              </Button>
              <Button variant="primary" flex={2} icon="Sparkles" disabled={busy} onClick={submit}>
                {busy ? t('setup.creating') : t('setup.finish')}
              </Button>
            </Stack>
          </MotionBox>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}
