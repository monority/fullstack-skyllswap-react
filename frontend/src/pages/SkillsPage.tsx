import { useMemo, useState } from 'react';
import { SkillsList } from '../components';
import { useAppData } from '../context/AppDataContext';
import { useDebounce } from '../hooks/useDebounce';

export default function SkillsPage() {
  const { skills, isLoading } = useAppData();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  const visibleSkills = useMemo(() => {
    const normalized = debouncedQuery.trim().toLowerCase();
    if (!normalized) return skills;
    return skills.filter(
      skill =>
        skill.label.toLowerCase().includes(normalized) ||
        skill.slug.includes(normalized.replace(/\s+/g, '-'))
    );
  }, [skills, debouncedQuery]);

  return (
    <div className="main-section">
      <div className="main-section__header">Compétences</div>
      <div className="main-section__body">
        <SkillsList
          skills={visibleSkills}
          query={query}
          onQueryChange={setQuery}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
