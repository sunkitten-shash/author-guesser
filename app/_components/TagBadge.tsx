import { useEffect, useState } from 'react';
import { getTagString } from '../_lib/utils';
import { XIcon } from 'lucide-react';

interface TagBadgeProps {
  tag: Tag;
  selected?: boolean;
  negative?: boolean;
  showDropdown?: boolean;
  className?: string;
  onRemove?: () => void;
}

export default function TagBadge({
  tag,
  selected,
  negative,
  showDropdown = false,
  className = '',
  onRemove,
}: TagBadgeProps) {
  // TODO: is a callback needed for this?
  // const [selected, setSelected] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (selected) setDropdownOpen(true);
  }, [selected]);

  return (
    <div>
      <span
        className={`badge ${selected ? 'selected-hover' : ''} ${negative ? 'negative-hover' : ''} ${className}`}
        // onClick={() => setSelected((prev) => !prev)}
      >
        {getTagString(tag)}
      </span>
      {selected && showDropdown && <span>heemo time</span>}
      {!!onRemove && (
        <button
          className='hover-icon'
          style={{ display: 'inline' }}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          <XIcon size='10px' />
        </button>
      )}
    </div>
  );
}
