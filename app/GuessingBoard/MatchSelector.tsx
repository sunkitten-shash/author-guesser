import { useContext, useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/toggle-group';
import { EditIcon } from 'lucide-react';
import Badge from '../components/ui/badge';
import TagMatchBadge from '../_components/TagMatchBadge';
import { BoardContext } from './BoardContext';

interface MatchSelectorProps {
  matches: FicMatch[];
  isFic?: boolean;
}

export default function MatchSelector({ matches, isFic }: MatchSelectorProps) {
  const { setSelectedMatch: setMatchEditing } = useContext(BoardContext);

  const [highlightedMatch, setHighlightedMatch] = useState<FicMatch | null>(
    null,
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          flexDirection: 'row',
        }}
      >
        <span>
          <span>{`Matches: ${matches.length}`}</span>
          <ToggleGroup
            value={
              highlightedMatch ? [highlightedMatch.match_id!.toString()] : []
            }
            onValueChange={(newVals) =>
              setHighlightedMatch(
                matches.find(
                  (match) => match.match_id === parseInt(newVals[0]),
                ) ?? null,
              )
            }
            style={{ display: 'inline' }}
          >
            {matches.map((match, i) => (
              <ToggleGroupItem
                key={i}
                value={match.match_id!.toString()}
                className={`${match.strength?.split(' ')?.join('-') ?? ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setHighlightedMatch(match);
                }}
                style={{ display: 'inline' }}
              >
                {isFic ? match.authorName : match.ficName}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </span>
      </div>
      {!!highlightedMatch && (
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-start',
            flexDirection: 'column',
          }}
        >
          <EditIcon
            className='description-edit'
            onClick={(e) => {
              e.stopPropagation();
              setMatchEditing(highlightedMatch);
            }}
          />
          <Badge className={highlightedMatch.strength?.split(' ')?.join('-')}>
            {highlightedMatch.strength ?? '(no confidence)'}
          </Badge>
          <div className='tag-wrapper'>
            {highlightedMatch.matchingTags?.map((tagMatch, i) => (
              <TagMatchBadge key={i} tagMatch={tagMatch} />
            ))}
          </div>
          {!!highlightedMatch.notes && <p>{highlightedMatch.notes}</p>}
        </div>
      )}
    </div>
  );
}
