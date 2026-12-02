import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addMatch, updateMatch } from '../_lib/updaters';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/toggle-group';
import { Confidence } from '../types';
import { getTagOverlap } from '../_lib/utils';
import { useTags } from '../_lib/swrLoaders';
import TagMatchBadge from '../_components/TagMatchBadge';
import TagSelectorOld from '../_components/TagSelectorOld';
import { BoardContext } from './BoardContext';

interface MatchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MatchDialog({
  isOpen,
  onClose: onCloseProp,
}: MatchDialogProps) {
  const {
    selectedFic,
    selectedAuthor,
    selectedMatch,
    setSelectedMatch,
    setSelectedAuthor,
    setSelectedFic,
    mutateMatches,
  } = useContext(BoardContext);

  const [match, setMatch] = useState<FicMatch>({ fic_id: 0, author_id: 0 });
  const [tagMatches, setTagMatches] = useState<TagMatch[]>([]);

  const { tags, isLoading } = useTags();

  useEffect(() => {
    if (!!selectedMatch) {
      console.log('setting match prop');
      setMatch(selectedMatch);
      setTagMatches(selectedMatch.matchingTags ?? []);
    } else if (!!selectedFic?.fic_id && !!selectedAuthor?.author_id) {
      console.log('resetting match');
      setMatch({
        fic_id: selectedFic.fic_id,
        author_id: selectedAuthor.author_id,
      });
      setTagMatches([]);
    }

    if (
      !!selectedFic?.fic_id &&
      !!selectedAuthor?.author_id &&
      !isLoading &&
      !selectedMatch?.matchingTags
    ) {
      const tagIds = getTagOverlap(
        selectedFic.tags ?? [],
        selectedAuthor.tags ?? [],
      );
      setTagMatches(
        tagIds.map((tagId) => ({
          tag: tags.find((tag) => tag.tag_id === tagId)!,
        })),
      );
    }
  }, [
    isLoading,
    selectedAuthor?.author_id,
    selectedAuthor?.tags,
    selectedFic?.fic_id,
    selectedFic?.tags,
    selectedMatch,
    tags,
  ]);

  const ficName = useMemo(() => selectedFic?.title ?? '', [selectedFic?.title]);
  const authorName = useMemo(
    () => selectedAuthor?.name ?? '',
    [selectedAuthor?.name],
  );

  const resetMatch = useCallback(() => {
    setMatch({ fic_id: 0, author_id: 0 });
    setTagMatches([]);
  }, []);

  const onClose = useCallback(() => {
    setSelectedFic(null);
    setSelectedAuthor(null);
    setSelectedMatch(null);
    onCloseProp();
  }, [onCloseProp, setSelectedAuthor, setSelectedFic, setSelectedMatch]);

  useEffect(() => console.log({ tagMatches }), [tagMatches]);

  return (
    <dialog className='dialog' open={isOpen}>
      <span>
        Matching {ficName} with {authorName}
      </span>

      {/* TODO: strength selection */}
      <ToggleGroup
        value={[match.strength ?? '']}
        onValueChange={(newVals) =>
          setMatch((prev) => ({ ...prev, strength: newVals[0] }))
        }
        size='md'
        variant='outline'
      >
        {Object.values(Confidence).map((confidence) => (
          <ToggleGroupItem
            key={confidence}
            value={confidence}
            className={confidence.split(' ').join('-')}
          >
            {confidence}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <textarea
        id='match-notes'
        value={match?.notes ?? ''}
        onChange={(e) =>
          setMatch((prev) => ({ ...prev, notes: e.target.value }))
        }
        placeholder='Notes'
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '5px',
        }}
      >
        {tagMatches.map((tagMatch, i) => (
          <TagMatchBadge
            key={i}
            tagMatch={tagMatch}
            removeTagMatch={() => setTagMatches((prev) => prev.toSpliced(i, 1))}
            updateTagMatch={(newTagMatch) =>
              setTagMatches((prev) =>
                prev.map((tm, index) => (index === i ? newTagMatch : tm)),
              )
            }
          />
        ))}
      </div>
      <TagSelectorOld
        value={tagMatches.map((tagMatch) => tagMatch.tag)}
        addTagCallback={(newTag) =>
          setTagMatches((prev) => [...prev, { tag: newTag }])
        }
      />

      <input
        type='checkbox'
        name='match-archive'
        id='match-archive'
        checked={match.archived ?? false}
        onChange={(e) =>
          setMatch((prev) => ({ ...prev, archived: e.target.checked }))
        }
      />
      <label htmlFor='match-archive'>Archive</label>

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'flex-end',
        }}
      >
        <button
          onClick={() => {
            resetMatch();
            onClose();
          }}
        >
          Close
        </button>
        <button
          onClick={async () => {
            console.log({ match });
            if (match.match_id)
              await updateMatch({ ...match, matchingTags: tagMatches });
            else await addMatch({ ...match, matchingTags: tagMatches });
            await mutateMatches();
            resetMatch();
            onClose();
          }}
        >
          Submit
        </button>
      </div>
    </dialog>
  );
}
