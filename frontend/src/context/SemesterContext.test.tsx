import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SemesterProvider, useSemester } from './SemesterContext';

const TestComponent = () => {
  const { season, year, setSeason, setYear, addSemester, createdSemesters } = useSemester();
  return (
    <div>
      <span data-testid="semester">{season} {year}</span>
      <span data-testid="count">{createdSemesters.length}</span>
      <button onClick={() => setSeason('Fall')}>Set Fall</button>
      <button onClick={() => setYear('2026')}>Set 2026</button>
      <button onClick={() => addSemester('Spring 2027')}>Add Semester</button>
    </div>
  );
};

describe('SemesterContext Component Tests', () => {
  it('provides default semester state and allows updating season and year', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      json: async () => ['Spring 2026']
    }));

    render(
      <SemesterProvider>
        <TestComponent />
      </SemesterProvider>
    );

    expect(screen.getByTestId('semester')).toHaveTextContent(/Spring \d{4}/);

    await act(async () => {
      screen.getByText('Set Fall').click();
      screen.getByText('Set 2026').click();
    });

    expect(screen.getByTestId('semester')).toHaveTextContent('Fall 2026');
  });

  it('allows adding a new semester', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      json: async () => []
    }));

    render(
      <SemesterProvider>
        <TestComponent />
      </SemesterProvider>
    );

    const initialCount = parseInt(screen.getByTestId('count').textContent || '0', 10);

    await act(async () => {
      screen.getByText('Add Semester').click();
    });

    const newCount = parseInt(screen.getByTestId('count').textContent || '0', 10);
    expect(newCount).toBe(initialCount + 1);
  });
});
