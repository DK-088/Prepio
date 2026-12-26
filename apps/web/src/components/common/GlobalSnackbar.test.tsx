import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../app/providers/AppProviders';
import { snackbar } from '../../app/store/snackbarStore';

describe('GlobalSnackbar', () => {
  beforeEach(() => {
    snackbar.clearAll();
  });

  it('displays validation error with alert role and dismisses cleanly', () => {
    render(
      <AppProviders>
        <div>Workspace</div>
      </AppProviders>,
    );

    act(() => {
      snackbar.validation({ issues: [{ message: 'Please enter a valid email address' }] });
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Validation error');
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid email address');

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('queues sequential notifications and deduplicates identical consecutive messages', () => {
    render(
      <AppProviders>
        <div>Workspace</div>
      </AppProviders>,
    );

    act(() => {
      snackbar.success('Saved');
      snackbar.success('Saved'); // duplicate skipped
      snackbar.info('Next step ready');
    });

    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));

    expect(screen.getByRole('status')).toHaveTextContent('Next step ready');
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
