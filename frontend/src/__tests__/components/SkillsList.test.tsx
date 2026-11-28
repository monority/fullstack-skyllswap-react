import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SkillsList from '../../components/Skills/SkillsList';
import type { Skill } from '../../types';

const mockSkills: Skill[] = [
  { id: 1, slug: 'react', label: 'React', usageCount: 5 },
  { id: 2, slug: 'design-ui', label: 'Design UI', usageCount: 3 },
  { id: 3, slug: 'python', label: 'Python', usageCount: 1 },
];

describe('SkillsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render skills list', () => {
    render(
      <SkillsList
        skills={mockSkills}
        query=""
        onQueryChange={vi.fn()}
        isLoading={false}
      />
    );
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Design UI')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
  });

  it('should display member usage badges', () => {
    render(
      <SkillsList
        skills={mockSkills}
        query=""
        onQueryChange={vi.fn()}
        isLoading={false}
      />
    );
    expect(screen.getByText('5 membres')).toBeInTheDocument();
    expect(screen.getByText('3 membres')).toBeInTheDocument();
    expect(screen.getByText('1 membre')).toBeInTheDocument();
  });

  it('should show loading state', () => {
    render(
      <SkillsList
        skills={[]}
        query=""
        onQueryChange={vi.fn()}
        isLoading={true}
      />
    );
    expect(screen.getByText(/chargement/i)).toBeInTheDocument();
  });

  it('should show empty state when no skills', () => {
    render(
      <SkillsList
        skills={[]}
        query=""
        onQueryChange={vi.fn()}
        isLoading={false}
      />
    );
    expect(screen.getByText(/aucune compétence/i)).toBeInTheDocument();
  });

  it('should call onQueryChange when input changes', () => {
    const onQueryChange = vi.fn();
    render(
      <SkillsList
        skills={mockSkills}
        query=""
        onQueryChange={onQueryChange}
        isLoading={false}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Java' },
    });

    expect(onQueryChange).toHaveBeenCalledWith('Java');
  });
});
