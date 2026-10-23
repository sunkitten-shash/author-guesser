import { useState } from 'react';
import TagBadge from '../_components/TagBadge';
import HoverBlocker from '../_components/HoverBlocker';
import { EditIcon } from 'lucide-react';
import { tagSort } from '../_lib/utils';
import MatchSelector from './MatchSelector';

interface FicDescriptionProps {
  fic: Fic;
  setFicEditing: () => void;
  dayVisible: boolean;
  weekVisible: boolean;
  wordcountVisible: boolean;
  isSelected: boolean;
  toggleSelected: () => void;
  toggleHighlighted: () => void;
  tagOverlap: number[];
  setMatchEditing: (match: FicMatch) => void;
}

export default function FicDescription({
  fic,
  setFicEditing,
  dayVisible,
  weekVisible,
  wordcountVisible,
  isSelected,
  toggleSelected,
  toggleHighlighted,
  tagOverlap,
  setMatchEditing,
}: FicDescriptionProps) {
  const [childHover, setChildHover] = useState(false);

  return (
    <div
      className={`description ${isSelected ? 'selected' : ''} ${childHover ? 'childHover' : ''}`}
      // TODO: there needs to be some kind of callback to set it as the one being selected for a match
      onClick={() => {
        toggleSelected();
      }}
      onDoubleClick={() => toggleHighlighted()}
    >
      <EditIcon
        className='description-edit'
        onClick={(e) => {
          e.stopPropagation();
          setFicEditing();
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-around',
        }}
      >
        {weekVisible && <span>{`Week ${fic.week ?? ''}`}</span>}
        {dayVisible && <span>{`Day ${fic.day ?? ''}`}</span>}
        <span>
          <a
            href={fic.link}
            target='_blank'
            onClick={(e) => e.stopPropagation()}
          >
            {fic.title}
          </a>
        </span>
        {wordcountVisible && (
          <span>{(fic.wordcount ?? 0).toLocaleString()}</span>
        )}
      </div>
      {/* TODO: tag adding & removal */}
      <div className='tag-wrapper'>
        {fic.tags
          ?.sort((a, b) => tagSort(a, b))
          ?.map((tag, i) => (
            <TagBadge
              key={i}
              tag={tag}
              selected={!!tag.tag_id && tagOverlap.includes(tag.tag_id)}
            />
          ))}
      </div>
      {!!fic.notes && <p>{fic.notes}</p>}
      <HoverBlocker setChildHover={setChildHover}>
        <MatchSelector
          matches={fic.matches ?? []}
          submitCallback={async () => console.log('should mutate')}
          setMatchEditing={setMatchEditing}
        />
      </HoverBlocker>
    </div>
  );
}
