import { useEffect, useState } from 'react';
import { getTagString } from '../_lib/utils';
import { ChevronDown, NotebookIcon, XIcon } from 'lucide-react';
import { Strength } from '../types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Menu, Popover as PopoverBase } from '@base-ui/react';
import Button from '../components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../components/ui/popover';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/toggle-group';

interface TagMatchBadgeProps {
  tagMatch: TagMatch;
  removeTagMatch?: () => void;
  updateTagMatch?: (newTagMatch: TagMatch) => void;
}

export default function TagMatchBadge({
  tagMatch,
  removeTagMatch,
  updateTagMatch,
}: TagMatchBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { tag, strength, notes: origNotes } = tagMatch;

  const [notes, setNotes] = useState(origNotes);

  const [strengthIndex, setStrengthIndex] = useState(
    Math.max(Object.values(Strength).indexOf(strength as Strength), 0),
  );

  useEffect(() => setNotes(origNotes), [origNotes]);

  useEffect(
    () =>
      updateTagMatch?.({
        ...tagMatch,
        strength: Object.values(Strength)[strengthIndex],
      }),
    [strengthIndex],
  );

  const handle = PopoverBase.createHandle();

  // ok so a dropdown menu, with the title for the hover, but only triggers on double click, to add notes. otherwise click cycles through the strengths
  // TODO: show strength on hover when disabled?
  return (
    <>
      <span
        className={`badge ${strength} ${isOpen ? 'selected' : ''}`}
        onClick={() => setStrengthIndex((prev) => (prev >= 2 ? 0 : prev + 1))}
        // that throws an error okay cool
        // onDoubleClick={() => setIsOpen((prev) => !prev)}
        title={notes}
      >
        {!!notes && <NotebookIcon className='tag-match-note' size='12px' />}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {getTagString(tag)}
          {!!updateTagMatch && (
            <PopoverTrigger
              handle={handle}
              render={
                <button className='hover-icon' style={{ display: 'inline' }} />
              }
              onClick={(e) => e.stopPropagation()}
            >
              <ChevronDown size='10px' />
            </PopoverTrigger>
          )}
          {!!removeTagMatch && (
            <button
              className='hover-icon'
              style={{ display: 'inline' }}
              onClick={(e) => {
                e.stopPropagation();
                removeTagMatch();
              }}
            >
              <XIcon size='10px' />
            </button>
          )}
        </div>
      </span>
      <Popover
        open={isOpen}
        onOpenChange={(open) => setIsOpen(open)}
        handle={handle}
      >
        <PopoverContent>
          <ToggleGroup
            disabled={!updateTagMatch}
            value={[strength ?? '']}
            onValueChange={(newVals) =>
              updateTagMatch?.({ ...tagMatch, strength: newVals[0] })
            }
            size='sm'
            variant='outline'
          >
            {Object.values(Strength).map((strength) => (
              <ToggleGroupItem
                key={strength}
                value={strength}
                className={strength}
              >
                {strength}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <label htmlFor='tag-match-notes'>Notes</label>
          <input
            type='text'
            value={notes ?? ''}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => {
              console.log('updating tag match');
              updateTagMatch?.({ ...tagMatch, notes });
            }}
          />
        </PopoverContent>
      </Popover>
    </>
  );
}
