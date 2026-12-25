import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../lib/env', () => ({
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  ENABLE_OAUTH: false,
  isDevMockEnabled: true,
  isSupabaseConfigured: false,
  isBackendConfigured: true,
}));

import App from '../App';
import { setBackendForTests } from '../lib/backend';
import { devMockBackend, resetMockBackendState } from '../lib/backend/devMockBackend';

describe('Cadence integration flows', () => {
  beforeEach(() => {
    resetMockBackendState();
    setBackendForTests(devMockBackend);
    window.localStorage.clear();
    window.history.pushState({}, '', '/app');
  });

  it('shows the landing page at / with Log in and Get started links for signed-out visitors', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /your tasks, in perfect cadence/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /log in/i })[0]).toHaveAttribute('href', '/login');
    expect(screen.getAllByRole('link', { name: /get started/i })[0]).toHaveAttribute(
      'href',
      '/signup',
    );
  });

  it('redirects signed-out visitors to /login and shows validation errors', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');

    // Empty fields validation
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/enter your email/i);

    // Wrong credentials validation
    await user.type(screen.getByLabelText(/^email$/i), 'judge@cadence.app');
    await user.type(screen.getByLabelText(/^password$/i), 'WrongPass999');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i);
  });

  it('shows clear duplicate account error when signing up with existing email', async () => {
    const user = userEvent.setup();
    render(<App />);

    const signupLink = await screen.findByRole('link', { name: /create an account/i });
    await user.click(signupLink);

    await user.type(screen.getByLabelText(/^email$/i), 'judge@cadence.app');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/already exists/i);
  });

  it('supports core CRUD, open counts, filters, table view, dark mode, and logout', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Sign in with seeded judge account
    await user.type(await screen.findByLabelText(/^email$/i), 'judge@cadence.app');
    await user.type(screen.getByLabelText(/^password$/i), 'CadenceJudge2026!');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    // Workspace loads active list (appears in sidebar and main header)
    expect(await screen.findAllByRole('button', { name: 'Product Launch' })).toHaveLength(2);
    expect(screen.getByText(/4 open · 2 completed/i)).toBeInTheDocument();

    // Add a task with smart tokens
    const quickInput = screen.getByLabelText(/new task title/i);
    await user.type(quickInput, 'Write release notes tomorrow !high{Enter}');
    expect(await screen.findByText('Write release notes')).toBeInTheDocument();
    expect(screen.getByText(/5 open · 2 completed/i)).toBeInTheDocument();

    // Mark the newly added task as done
    const checkbox = screen.getByRole('checkbox', { name: /mark "write release notes" as done/i });
    await user.click(checkbox);
    await waitFor(() => {
      expect(screen.getByText(/4 open · 3 completed/i)).toBeInTheDocument();
    });

    // Switch filter to Done and verify item appears
    await user.click(screen.getByRole('tab', { name: /^done/i }));
    expect(screen.getByText('Write release notes')).toBeInTheDocument();

    // Clear completed button removes done items
    await user.click(screen.getByRole('button', { name: /clear completed/i }));
    await waitFor(() => {
      expect(screen.getByText(/4 open · 0 completed/i)).toBeInTheDocument();
    });

    // Switch back to All and toggle Table view
    await user.click(screen.getByRole('tab', { name: /^all/i }));
    await user.click(screen.getByRole('button', { name: /^table$/i }));
    expect(screen.getByRole('table')).toBeInTheDocument();

    // Create a new list (sidebar has both '+' icon button and footer CTA labeled 'New list')
    await user.click(screen.getAllByRole('button', { name: /^new list$/i })[0]);
    const listNameInput = screen.getByLabelText(/new list name/i);
    await user.type(listNameInput, 'Reading List{Enter}');
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Reading List' })).toHaveLength(2);
    });

    // Delete the new list with confirmation step
    await user.click(screen.getByRole('button', { name: 'Delete list Reading List' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /delete list/i }));
    await waitFor(() => {
      expect(screen.queryAllByRole('button', { name: 'Reading List' })).toHaveLength(0);
    });

    // Toggle Dark mode
    const darkBtn = screen.getByRole('button', { name: /switch to dark mode/i });
    await user.click(darkBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Sign out redirects back to login
    await user.click(screen.getByRole('button', { name: /sign out/i }));
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  }, 30000);

  it('opens a task detail modal from the task name, with inline rename kept separate', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(await screen.findByLabelText(/^email$/i), 'judge@cadence.app');
    await user.type(screen.getByLabelText(/^password$/i), 'CadenceJudge2026!');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    const taskTitle = 'Verify Supabase RLS isolation across two user accounts';
    await user.click(await screen.findByRole('button', { name: taskTitle }));

    const dialog = await screen.findByRole('dialog', { name: new RegExp(`task details: ${taskTitle}`, 'i') });

    // Notes persist on blur
    const notes = within(dialog).getByLabelText(/task notes/i);
    await user.type(notes, 'Test with two browser profiles');
    await user.tab();
    await waitFor(() => {
      expect(within(dialog).getByLabelText(/task notes/i)).toHaveValue(
        'Test with two browser profiles',
      );
    });

    // Priority dropdown sets a value directly instead of cycling
    await user.click(within(dialog).getByRole('button', { name: /priority:/i }));
    await user.click(await screen.findByRole('button', { name: /^high$/i }));
    await waitFor(() => {
      expect(within(dialog).getByRole('button', { name: /priority: high/i })).toBeInTheDocument();
    });

    // Completing from the modal flips the task state
    await user.click(within(dialog).getByRole('button', { name: /mark complete/i }));
    expect(await within(dialog).findByRole('button', { name: /reopen task/i })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /close task details/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /task details/i })).not.toBeInTheDocument();
    });

    // The pen icon renames in place — it must not open the modal
    await user.click(screen.getByRole('button', { name: `Rename "${taskTitle}"` }));
    const inlineInput = await screen.findByLabelText(/edit task title/i);
    expect(screen.queryByRole('dialog', { name: /task details/i })).not.toBeInTheDocument();

    await user.clear(inlineInput);
    await user.type(inlineInput, 'Verify RLS isolation{Enter}');
    expect(await screen.findByRole('button', { name: 'Verify RLS isolation' })).toBeInTheDocument();
  }, 30000);

  it('renames the signed-in user from profile settings', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(await screen.findByLabelText(/^email$/i), 'judge@cadence.app');
    await user.type(screen.getByLabelText(/^password$/i), 'CadenceJudge2026!');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    await user.click((await screen.findAllByRole('button', { name: /open profile settings/i }))[0]);

    const dialog = await screen.findByRole('dialog', { name: /profile settings/i });
    const nameInput = within(dialog).getByLabelText(/display name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Ada Lovelace');
    await user.click(within(dialog).getByRole('button', { name: /^save$/i }));

    await waitFor(() => {
      expect(within(dialog).getAllByText('Ada Lovelace').length).toBeGreaterThan(0);
    });

    await user.click(within(dialog).getByRole('button', { name: /close profile settings/i }));
    await waitFor(() => {
      expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    });
  }, 30000);
});
