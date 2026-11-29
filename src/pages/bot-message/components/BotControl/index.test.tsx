import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BotControl } from './index';
import { formatResumeAt } from './format';
import type { BotControlProps } from './types';

const renderControl = (props: Partial<BotControlProps>) => {
  const onChange = vi.fn();
  render(<BotControl control={null} status="ready" saving={false} onChange={onChange} {...props} />);
  return onChange;
};

describe('BotControl', () => {
  it('says the bot answers and offers to take the conversation', async () => {
    const onChange = renderControl({ control: { mode: 'bot', resumeAt: null } });

    expect(screen.getByRole('status')).toHaveTextContent('Mila responde esta conversación');
    await userEvent.click(screen.getByRole('button', { name: 'Tomar control' }));
    expect(onChange).toHaveBeenCalledWith('human');
  });

  it('says a person answers, when the bot comes back, and offers to give it back', async () => {
    const resumeAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const onChange = renderControl({ control: { mode: 'human', resumeAt } });

    expect(screen.getByRole('status')).toHaveTextContent(`Estás respondiendo vos. Mila vuelve ${formatResumeAt(resumeAt, new Date())}`);
    await userEvent.click(screen.getByRole('button', { name: 'Devolver a Mila' }));
    expect(onChange).toHaveBeenCalledWith('bot');
  });

  it('blocks the button while the change is saved', () => {
    renderControl({ control: { mode: 'bot', resumeAt: null }, saving: true });

    expect(screen.getByRole('button', { name: 'Tomar control' })).toBeDisabled();
  });

  it('still lets the admin take the conversation when the state could not be read', async () => {
    const onChange = renderControl({ status: 'error' });

    expect(screen.getByRole('status')).toHaveTextContent('No se pudo saber si Mila está respondiendo');
    await userEvent.click(screen.getByRole('button', { name: 'Tomar control' }));
    expect(onChange).toHaveBeenCalledWith('human');
  });

  it('shows nothing to click while the first answer is loading', () => {
    renderControl({ status: 'loading' });

    expect(screen.getByRole('status')).toHaveTextContent('Consultando quién responde');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('formatResumeAt', () => {
  const now = new Date(2026, 10, 28, 15, 0);

  it.each([
    [new Date(2026, 10, 28, 21, 5), 'hoy a las 21:05'],
    [new Date(2026, 10, 29, 3, 0), 'mañana a las 03:00'],
    [new Date(2026, 11, 2, 9, 30), 'el 02/12 a las 09:30'],
  ])('%s', (date, text) => {
    expect(formatResumeAt(date.toISOString(), now)).toBe(text);
  });
});
