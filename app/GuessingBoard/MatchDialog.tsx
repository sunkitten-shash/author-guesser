import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { addMatch, updateMatch } from '../_lib/updaters';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/toggle-group';
import { Confidence, Strength } from '../types';
import { getTagOverlap } from '../_lib/utils';
import { useTags } from '../_lib/swrLoaders';
import TagMatchBadge from '../_components/TagMatchBadge';
import TagSelectorOld from '../_components/TagSelectorOld';

interface MatchDialogProps {
  fic: Fic | null;
  author: Author | null;
  match: FicMatch | null;
  isOpen: boolean;
  onClose: () => void;
  submitCallback: () => Promise<void>;
}

export default function MatchDialog({
  fic,
  author,
  match: matchProp,
  isOpen,
  onClose,
  submitCallback,
}: MatchDialogProps) {
  const [match, setMatch] = useState<FicMatch>({ fic_id: 0, author_id: 0 });
  const [tagMatches, setTagMatches] = useState<TagMatch[]>([]);

  const { tags, isLoading, mutate } = useTags();

  useEffect(() => {
    if (matchProp) {
      console.log('setting match prop');
      setMatch(matchProp);
      setTagMatches(matchProp.matchingTags ?? []);
    } else if (!!fic?.fic_id && !!author?.author_id) {
      console.log('resetting match');
      setMatch({ fic_id: fic.fic_id, author_id: author.author_id });
      setTagMatches([]);
    }

    if (
      !!fic?.fic_id &&
      !!author?.author_id &&
      !isLoading &&
      !matchProp?.matchingTags
    ) {
      const tagIds = getTagOverlap(fic.tags ?? [], author.tags ?? []);
      setTagMatches(
        tagIds.map((tagId) => ({
          tag: tags.find((tag) => tag.tag_id === tagId)!,
        })),
      );
    }
  }, [
    author?.author_id,
    author?.tags,
    fic?.fic_id,
    fic?.tags,
    isLoading,
    matchProp,
    tags,
  ]);

  const ficName = useMemo(() => fic?.title ?? '', [fic?.title]);
  const authorName = useMemo(() => author?.name ?? '', [author?.name]);

  const resetMatch = useCallback(() => {
    setMatch({ fic_id: 0, author_id: 0 });
    setTagMatches([]);
  }, []);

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
            await submitCallback();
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
