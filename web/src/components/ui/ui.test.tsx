// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  Button,
  Card,
  ErrorBanner,
  Field,
  Heading,
  Icon,
  Page,
  Section,
  Stack,
  Text,
} from './index';

afterEach(cleanup);

describe('components/ui design-system layer', () => {
  it('renders Stack in flex and space modes with semantic gap and alignment', () => {
    const { container } = render(
      <Stack direction="row" gap={3} align="center" justify="between">
        <Stack mode="space" gap={2}>
          <Text as="span">Item</Text>
        </Stack>
      </Stack>,
    );
    const outer = container.firstElementChild!;
    expect(outer.classList.contains('flex')).toBe(true);
    expect(outer.classList.contains('gap-3')).toBe(true);
    expect(outer.classList.contains('items-center')).toBe(true);
    expect(outer.classList.contains('justify-between')).toBe(true);
    expect(outer.firstElementChild!.classList.contains('space-y-2')).toBe(true);
  });

  it('renders Page with page-h1, page-sub, width, and actions', () => {
    const { container } = render(
      <Page
        width="5xl"
        gap={5}
        title="Improvement plan"
        titleIcon="ListChecks"
        subtitle="Weekly goals"
        actions={<Button variant="secondary" size="sm">Regenerate</Button>}
      >
        <Text>Body</Text>
      </Page>,
    );
    const root = container.firstElementChild!;
    expect(root.className).toContain('mx-auto max-w-5xl');
    expect(root.className).toContain('space-y-5');
    expect(screen.getByRole('heading', { level: 1 }).className).toContain('page-h1');
    expect(screen.getByText('Weekly goals').className).toBe('page-sub');
    expect(screen.getByRole('button', { name: 'Regenerate' }).className).toContain('btn-secondary');
  });

  it('renders Card and Section with index.css component classes', () => {
    const { container } = render(
      <Section
        title="Coach LLM"
        description="Configure provider"
        icon="Sparkles"
        iconTone="accent"
        badge={<Text as="span" size="xs">ON</Text>}
      >
        <Card variant="hover" padding="md">
          <Text>Card body</Text>
        </Card>
      </Section>,
    );
    const sec = container.querySelector('section')!;
    expect(sec.className).toContain('card');
    expect(sec.querySelector('.section-header')).toBeTruthy();
    expect(sec.querySelector('.section-icon')).toBeTruthy();
    expect(sec.querySelector('.section-title')?.textContent).toBe('Coach LLM');
    expect(sec.querySelector('.section-desc')?.textContent).toBe('Configure provider');
    expect(sec.querySelector('.card-hover')).toBeTruthy();
  });

  it('renders Button variants (primary/secondary/ghost/danger) and router Link', () => {
    const onClick = vi.fn();
    render(
      <MemoryRouter>
        <Button variant="primary" icon="Check" onClick={onClick}>Save</Button>
        <Button variant="secondary" to="/login">Back</Button>
        <Button variant="ghost" size="icon" aria-label="Close" icon="X" />
        <Button variant="danger">Delete</Button>
      </MemoryRouter>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save.className).toContain('btn-primary');
    fireEvent.click(save);
    expect(onClick).toHaveBeenCalledTimes(1);

    const link = screen.getByRole('link', { name: 'Back' });
    expect(link.getAttribute('href')).toBe('/login');
    expect(link.className).toContain('btn-secondary');
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('btn-ghost');
    expect(screen.getByRole('button', { name: 'Delete' }).className).toContain('btn-danger');
  });

  it('renders Field for input and select with label, help, and alert error', () => {
    const onChange = vi.fn();
    render(
      <Stack gap={2}>
        <Field
          id="f-email"
          label="Email"
          type="email"
          value="a@b.c"
          onChange={onChange}
          help="Optional address"
          error="Invalid email"
        />
        <Field
          id="f-role"
          as="select"
          label="Role"
          value="user"
          onChange={onChange}
          options={[
            { value: 'user', label: 'User' },
            { value: 'admin', label: 'Admin' },
          ]}
        />
      </Stack>,
    );
    const emailInput = screen.getByLabelText('Email') as HTMLInputElement;
    expect(emailInput.className).toContain('input');
    expect(emailInput.value).toBe('a@b.c');
    expect(screen.getByText('Optional address')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('Invalid email');

    const roleSelect = screen.getByLabelText('Role') as HTMLSelectElement;
    expect(roleSelect.tagName).toBe('SELECT');
    expect(roleSelect.options.length).toBe(2);
  });

  it('renders Text, Heading, ErrorBanner, and Icon with fallback', () => {
    const { container } = render(
      <Stack gap={2}>
        <Heading level={2} size="sm" uppercase tracking="wider" tone="muted">Active</Heading>
        <Text as="span" mono tabular size="xs" tone="secondary">12 / 20</Text>
        <ErrorBanner role="alert" live="assertive">Invalid credentials</ErrorBanner>
        <Icon name="NonExistentIcon" fallback="Target" size="lg" tone="board" />
      </Stack>,
    );
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Active');
    const banner = screen.getByRole('alert');
    expect(banner.className).toContain('border-bad/30');
    expect(banner.className).toContain('bg-bad/10');
    expect(banner.className).toContain('text-bad');
    expect(banner.getAttribute('aria-live')).toBe('assertive');
    expect(container.querySelector('svg')?.getAttribute('class')).toContain('h-5 w-5');
  });

  it('forbids className prop on every components/ui primitive at the type level', () => {
    // Compile-time guard: if anyone adds `className?: string` to a ui prop type,
    // the ts-expect-error directives below will fail `npm run typecheck`.
    const typeChecks = () => (
      <>
        {/* @ts-expect-error className is forbidden on Stack */}
        <Stack className="p-4" />
        {/* @ts-expect-error className is forbidden on Page */}
        <Page className="p-4">x</Page>
        {/* @ts-expect-error className is forbidden on Card */}
        <Card className="p-4" />
        {/* @ts-expect-error className is forbidden on Section */}
        <Section className="p-4">x</Section>
        {/* @ts-expect-error className is forbidden on Button */}
        <Button className="p-4">x</Button>
        {/* @ts-expect-error className is forbidden on Field */}
        <Field value="" className="p-4" />
        {/* @ts-expect-error className is forbidden on Text */}
        <Text className="p-4">x</Text>
        {/* @ts-expect-error className is forbidden on Heading */}
        <Heading className="p-4">x</Heading>
        {/* @ts-expect-error className is forbidden on ErrorBanner */}
        <ErrorBanner className="p-4">x</ErrorBanner>
        {/* @ts-expect-error className is forbidden on Icon */}
        <Icon name="Check" className="p-4" />
      </>
    );
    expect(typeof typeChecks).toBe('function');
  });
});
