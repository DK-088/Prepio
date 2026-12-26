import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from './app/providers/AppProviders';
import { useAuthStore } from './app/store/authStore';
import { snackbar } from './app/store/snackbarStore';
import App from './App';

describe('App Auth & Protected Routes', () => {
  beforeEach(() => {
    localStorage.clear();
    snackbar.clearAll();
    useAuthStore.setState({
      accessToken: null,
      user: null,
      workspace: null,
      profile: null,
      isInitialized: false,
    });
    window.history.pushState({}, '', '/dashboard');
    vi.restoreAllMocks();
  });

  it('redirects unauthenticated visitors from /dashboard to /login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          error: { code: 'AUTHENTICATION_REQUIRED', message: 'Refresh token missing' },
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('Welcome back')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    });
  });

  it('signs in and navigates to the protected dashboard shell', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return new Response(
          JSON.stringify({
            success: false,
            error: { code: 'AUTHENTICATION_REQUIRED', message: 'Missing' },
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.endsWith('/dashboard/summary')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              activeLearningPaths: 1,
              topicsCompleted: 2,
              topicsInProgress: 1,
              problemsSolved: 3,
              pendingTasksToday: 0,
              overdueTasks: 0,
              revisionTasksDue: 0,
              studyMinutesToday: 45,
              studyMinutesThisWeek: 120,
              currentStreak: 4,
              weeklyActivity: [],
              todayTasks: [],
              upcomingRevisions: [],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            accessToken: 'test-access-token',
            user: {
              id: '507f1f77bcf86cd799439011',
              name: 'Ada Lovelace',
              email: 'ada@example.com',
              role: 'user',
              status: 'active',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            workspace: {
              id: '507f1f77bcf86cd799439012',
              name: "Ada Lovelace's Workspace",
              slug: 'ada-lovelace-1234',
              type: 'personal',
              role: 'owner',
            },
            profile: {
              id: '507f1f77bcf86cd799439013',
              userId: '507f1f77bcf86cd799439011',
              displayName: 'Ada Lovelace',
              timezone: 'Asia/Kolkata',
              preferences: {
                theme: 'dark',
                dailyStudyGoalMinutes: 90,
                preferredStudyDays: [1, 2, 3, 4, 5],
              },
              updatedAt: new Date().toISOString(),
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText('Welcome back')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'StrongPassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByText('Active Paths')).toBeInTheDocument();
      expect(screen.getByText('Current Streak')).toBeInTheDocument();
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
  });

  it('triggers global snackbar on invalid login form submission', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          error: { code: 'AUTHENTICATION_REQUIRED', message: 'Missing' },
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'invalid-email' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid email address');
    });
  });
});
