import { useState } from 'react';
import type { Skill } from '../../types';

interface SkillsPickerProps {
  label: string;
  id: string;
  values: string[];
  onChange: (values: string[]) => void;
  suggestions: Skill[];
  placeholder?: string;
}

function SkillsPicker({
  label,
  id,
  values,
  onChange,
  suggestions,
  placeholder,
}: SkillsPickerProps) {
  const [draft, setDraft] = useState('');
  const normalizedDraft = draft.trim().toLowerCase();

  const matches = suggestions
    .filter(
      skill =>
        !values.some(value => value.toLowerCase() === skill.label.toLowerCase())
    )
    .filter(
      skill =>
        !normalizedDraft ||
        skill.label.toLowerCase().includes(normalizedDraft) ||
        skill.slug.includes(normalizedDraft.replace(/\s+/g, '-'))
    )
    .slice(0, 6);

  const add = (value: string) => {
    const clean = value.trim().slice(0, 40);
    if (!clean) return;
    if (
      values.some(existing => existing.toLowerCase() === clean.toLowerCase())
    ) {
      setDraft('');
      return;
    }
    onChange([...values, clean]);
    setDraft('');
  };

  const remove = (value: string) => {
    onChange(values.filter(existing => existing !== value));
  };

  return (
    <div className="form-field skills-picker">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <div className="skills-picker__field">
        {values.map(value => (
          <span key={value} className="skills-picker__chip">
            {value}
            <button
              type="button"
              className="skills-picker__remove"
              aria-label={`Retirer ${value}`}
              onClick={() => remove(value)}
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          className="skills-picker__input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add(draft);
            }
          }}
          placeholder={values.length === 0 ? placeholder : 'Ajouter...'}
          maxLength={40}
          aria-label={label}
        />
      </div>
      {normalizedDraft && matches.length > 0 && (
        <ul
          className="skills-picker__suggestions"
          role="listbox"
          aria-label={`${label} — suggestions`}
        >
          {matches.map(skill => (
            <li key={skill.id}>
              <button type="button" onClick={() => add(skill.label)}>
                {skill.label}
                <span className="skills-picker__usage">
                  {skill.usageCount} membre{skill.usageCount > 1 ? 's' : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <span className="form-hint">
        Entrée pour ajouter — une nouvelle compétence rejoint le catalogue
        commun.
      </span>
    </div>
  );
}

export default SkillsPicker;
