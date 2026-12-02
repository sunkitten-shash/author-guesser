import { useContext, useState } from 'react';
import TagBadge from './TagBadge';
import { EditIcon } from 'lucide-react';
import HoverBlocker from './HoverBlocker';
import { tagSort } from '../_lib/utils';
import MatchSelector from '../GuessingBoard/MatchSelector';
import { BoardContext } from '../GuessingBoard/BoardContext';

interface DescriptionProps {
  item: Fic | Author;
  matches?: FicMatch[];
  setEditing: () => void;
  isSelected: boolean;
  toggleSelected: () => void;
  toggleHighlighted: () => void;
  tagOverlap: number[];
  negativeTagOverlap: number[];
}

export default function Description({
  item,
  matches,
  setEditing,
  isSelected,
  toggleSelected,
  toggleHighlighted,
  tagOverlap,
  negativeTagOverlap,
}: DescriptionProps) {
  const { dayVisible, weekVisible, wordcountVisible } =
    useContext(BoardContext);

  const [childHover, setChildHover] = useState(false);

  return (
    <div
      className={`description ${isSelected ? 'selected' : ''} ${childHover ? 'childHover' : ''}`}
      onClick={() => {
        toggleSelected();
      }}
      onDoubleClick={() => toggleHighlighted()}
    >
      <EditIcon
        className='description-edit'
        onClick={(e) => {
          e.stopPropagation();
          setEditing();
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-around',
        }}
      >
        {weekVisible && (
          <span>{`Week ${'weeks' in item ? (item.weeks?.join(',') ?? '') : 'week' in item ? (item.week ?? '') : ''}`}</span>
        )}
        {dayVisible && (
          <span>{`Day ${'days' in item ? (item.days?.join(',') ?? '') : 'day' in item ? (item.day ?? '') : ''}`}</span>
        )}
        <span>
          <a
            href={item.link ?? ''}
            target='_blank'
            onClick={(e) => e.stopPropagation()}
          >
            {'title' in item ? item.title : 'name' in item ? item.name : ''}
          </a>
        </span>
        {wordcountVisible && (
          <span>{(item.wordcount ?? 0).toLocaleString()}</span>
        )}
      </div>
      <div className='tag-wrapper'>
        {item.tags
          ?.sort((a, b) => tagSort(a, b))
          ?.map((tag, i) => (
            <TagBadge
              key={i}
              tag={tag}
              selected={!!tag.tag_id && tagOverlap.includes(tag.tag_id)}
              negative={!!tag.tag_id && negativeTagOverlap.includes(tag.tag_id)}
            />
          ))}
      </div>
      {!!item.notes && <p>{item.notes}</p>}
      <HoverBlocker setChildHover={setChildHover}>
        <MatchSelector
          matches={matches ?? []}
          isFic={'fic_id' in item ? true : false}
        />
      </HoverBlocker>
    </div>
  );
}
