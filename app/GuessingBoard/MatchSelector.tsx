import { useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/toggle-group';
import { EditIcon } from 'lucide-react';
import Badge from '../components/ui/badge';
import TagMatchBadge from '../_components/TagMatchBadge';

interface MatchSelectorProps {
  matches: FicMatch[];
  setMatchEditing: (match: FicMatch) => void;
  submitCallback: () => Promise<void>;
}

export default function MatchSelector({
  matches,
  setMatchEditing,
  submitCallback,
}: MatchSelectorProps) {
  const [selectedMatch, setSelectedMatch] = useState<FicMatch | null>(null);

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
            value={selectedMatch ? [selectedMatch.match_id!.toString()] : []}
            onValueChange={(newVals) =>
              setSelectedMatch(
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
                  setSelectedMatch(match);
                }}
                style={{ display: 'inline' }}
              >
                {match.ficName ?? match.authorName ?? '(unknown)'}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </span>
      </div>
      {!!selectedMatch && (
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
              setMatchEditing(selectedMatch);
            }}
          />
          <Badge className={selectedMatch.strength?.split(' ')?.join('-')}>
            {selectedMatch.strength ?? '(no confidence)'}
          </Badge>
          <div className='tag-wrapper'>
            {selectedMatch.matchingTags?.map((tagMatch, i) => (
              <TagMatchBadge key={i} tagMatch={tagMatch} />
            ))}
          </div>
          {!!selectedMatch.notes && <p>{selectedMatch.notes}</p>}
        </div>
      )}
    </div>
  );
}
