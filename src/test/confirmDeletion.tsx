import { screen, within } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';
import { expect, vi } from 'vitest';

type User = ReturnType<typeof userEvent.setup>;

/** Stubs window.confirm so a page test fails if it still opens the browser dialog. */
export const stubNativeConfirm = () => {
  const nativeConfirm = vi.fn(() => true);
  vi.stubGlobal('confirm', nativeConfirm);
  return nativeConfirm;
};

/**
 * Clicks a delete button and checks the in-page dialog guards it: nothing is deleted
 * until "Eliminar" is pressed inside the dialog, and the browser confirm is never used.
 */
export const deleteThroughDialog = async (user: User, buttonName: string | RegExp, title: string, remove: ReturnType<typeof vi.fn>, nativeConfirm: ReturnType<typeof vi.fn>) => {
  await user.click(await screen.findByRole('button', { name: buttonName }));
  expect(nativeConfirm).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
  const dialog = screen.getByRole('dialog', { name: title });
  await user.click(within(dialog).getByRole('button', { name: 'Eliminar' }));
};
