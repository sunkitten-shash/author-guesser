import { Dispatch, SetStateAction, useMemo } from 'react';
import { setAsNum, setAsNumArray } from '../_lib/utils';
import TagSelectorOld from '../_components/TagSelectorOld';
import TagBadge from '../_components/TagBadge';

interface AuthorFormProps {
  author: Author;
  setAuthor: Dispatch<SetStateAction<Author>>;
}

export default function AuthorForm({ author, setAuthor }: AuthorFormProps) {
  const daysString = useMemo(() => author.days?.join(',') ?? '', [author.days]);
  const weeksString = useMemo(
    () => author.weeks?.join(',') ?? '',
    [author.weeks],
  );

  return (
    <div>
      <div
        style={{ display: 'flex', flexDirection: 'column', flexWrap: 'wrap' }}
      >
        <label htmlFor='author-name'>Author name</label>
        <input
          id='author-name'
          type='text'
          value={author.name}
          onChange={(e) =>
            setAuthor((prev) => ({
              ...prev,
              name: e.target.value,
              link: `https://archiveofourown.org/users/${e.target.value.split(' ').join('')}/works`,
            }))
          }
        />

        <label htmlFor='author-link'>AO3 link</label>
        <input
          id='author-link'
          type='text'
          value={author.link ?? ''}
          onChange={(e) =>
            setAuthor((prev) => ({ ...prev, link: e.target.value }))
          }
        />
        <a href={author.link} target='_blank'>
          {author.link}
        </a>

        <label htmlFor='author-twitter'>Twitter</label>
        <input
          id='author-twitter'
          type='text'
          value={author.twitter ?? ''}
          onChange={(e) =>
            setAuthor((prev) => ({ ...prev, twitter: e.target.value }))
          }
        />

        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
          }}
        >
          <label htmlFor='author-week'>Weeks</label>
          <input
            id='author-week'
            type='text'
            value={weeksString}
            onChange={(e) =>
              setAuthor((prev) => ({
                ...prev,
                weeks: setAsNumArray(e.target.value),
              }))
            }
          />
          <label htmlFor='author-day'>Days</label>
          <input
            id='author-day'
            type='text'
            value={daysString}
            onChange={(e) =>
              setAuthor((prev) => ({
                ...prev,
                days: setAsNumArray(e.target.value),
              }))
            }
          />
        </div>

        <label htmlFor='author-number'>Number of fics</label>
        <input
          id='author-number'
          type='text'
          value={author.number ?? ''}
          onChange={(e) =>
            setAuthor((prev) => ({ ...prev, number: setAsNum(e.target.value) }))
          }
        />

        <label htmlFor='author-wordcount'>
          Wordcount (min. est., optional)
        </label>
        <input
          id='author-wordcount'
          type='text'
          value={author.wordcount ?? ''}
          onChange={(e) =>
            setAuthor((prev) => ({
              ...prev,
              wordcount: setAsNum(e.target.value),
            }))
          }
        />

        <label htmlFor='author-notes'>Notes</label>
        <textarea
          id='author-notes'
          value={author.notes ?? ''}
          onChange={(e) =>
            setAuthor((prev) => ({ ...prev, notes: e.target.value }))
          }
        />

        <h4>Tags</h4>
        <div className='tag-wrapper'>
          {author.tags?.map((tag, i) => (
            <TagBadge
              key={i}
              tag={tag}
              onRemove={() =>
                setAuthor((prev) => ({
                  ...prev,
                  tags: (prev.tags ?? []).toSpliced(i, 1),
                }))
              }
            />
          ))}
        </div>
        <TagSelectorOld
          value={author.tags ?? []}
          addTagCallback={(newTag) =>
            setAuthor((prev) => ({
              ...prev,
              tags: [...(prev.tags ?? []), newTag],
            }))
          }
        />
        {/* <select
          name='author-tag-select'
          id='author-tag-select'
          value=''
          onChange={(e) => addTagToAuthor(e.target.value)}
        >
          <option value=''>Select tag</option>
          {tags
            .sort((a, b) => getTagString(a).localeCompare(getTagString(b)))
            .map((tag) => (
              <option key={tag.name} value={getTagString(tag)}>
                {getTagString(tag)}
              </option>
            ))}
        </select>

        <input
          id='author-new-tag'
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
        />
        <button
          onClick={() => {
            addTagToAuthor(newTag);
            setNewTag('');
          }}
        >
          + Add New Tag
        </button> */}
      </div>
    </div>
  );
}
