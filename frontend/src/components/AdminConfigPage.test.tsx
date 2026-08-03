import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import AdminConfigPage from './AdminConfigPage';
import { SemesterProvider } from '../context/SemesterContext';

describe('AdminConfigPage Component Tests', () => {
  it('renders settings sliders and updates values', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string) => {
      if (url.includes('/api/admin/config')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            semester: 'Spring 2026',
            weights: {
              gpa: 0.1,
              seniority: 0.3,
              experience: 0.7,
              keywords: 0.4,
              professor_preference: 0.6,
              enable_schedule_conflict_check: false
            }
          })
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => []
      });
    }));

    render(
      <SemesterProvider>
        <AdminConfigPage />
      </SemesterProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Algorithm Configuration')).toBeInTheDocument();
      expect(screen.getByText('Matching Feature Weights')).toBeInTheDocument();
    });

    const gpaWeightDisplay = screen.getByText('0.10');
    expect(gpaWeightDisplay).toBeInTheDocument();

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });
});
