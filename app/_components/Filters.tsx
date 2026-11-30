import { XIcon } from 'lucide-react';
import TagFilterSelector from './TagFilterSelector';
import ConfidenceFilterSelector from './ConfidenceFilterSelector';
import { useState } from 'react';

interface FiltersProps {
  filter: GenericFilter;
  setFilter: (updatedFilter: Partial<GenericFilter>) => void;
  type: string;
}

export default function Filters({ filter, setFilter, type }: FiltersProps) {
  const {
    tags,
    confidences,
    confidencesExclude,
    operator,
    unmatchedOnly,
    search,
  } = filter;

  return (
    <div className='filter-container'>
      <select
        value={operator}
        onChange={(e) =>
          setFilter({ operator: e.target.value as 'AND' | 'OR' | 'NOT' })
        }
      >
        <option value='OR'>OR</option>
        <option value='AND'>AND</option>
        <option value='NOT'>NOT</option>
      </select>
      <TagFilterSelector
        value={tags ?? []}
        setValue={(newTags) => setFilter({ tags: newTags })}
      />
      <input
        type='text'
        value={search ?? ''}
        onChange={(e) => setFilter({ search: e.target.value })}
        placeholder='Search'
      />
      <button onClick={() => setFilter({ search: '' })}>
        <XIcon size='10px' />
      </button>
      <input
        type='checkbox'
        id={`unmatched-only-${type}`}
        name={`unmatched-only-${type}`}
        checked={unmatchedOnly ?? false}
        onChange={(e) => setFilter({ unmatchedOnly: e.target.checked })}
      />
      <label htmlFor={`unmatched-only-${type}`}>Unmatched only</label>
      <ConfidenceFilterSelector
        value={confidences ?? []}
        setValue={(newConfidences) =>
          setFilter({ confidences: newConfidences })
        }
      />
      <input
        type='checkbox'
        id='confidence-exclude'
        checked={confidencesExclude ?? false}
        onChange={(e) => setFilter({ confidencesExclude: e.target.checked })}
      />{' '}
      <label htmlFor='confidence-exclude'>Exclude</label>
    </div>
  );
}
