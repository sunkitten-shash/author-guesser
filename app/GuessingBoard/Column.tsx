import { useContext, useMemo, useState } from 'react';
import { BoardContext, ColumnContext } from './BoardContext';
import Filters from '../_components/Filters';
import FicAdd from './FicAdd';
import Description from '../_components/Description';
import {
  getNegativeTagOverlap,
  getTagOverlap,
  getTagString,
} from '../_lib/utils';
import AuthorAdd from './AuthorAdd';

/* consider this. it hates me for doing this. but could be convenient?
export default function Column<T extends Fic | Author>() {
  const { useData, selectedItem, matches, exclude, idString } =
    useContext<ColumnContextType<T>>(ColumnContext);
*/

export default function Column<T extends Fic | Author>() {
  const { useData, matches, exclude, idString } = useContext(ColumnContext);
  const {
    bothColumnsVisible,
    week,
    day,
    selectedFic,
    setSelectedFic,
    selectedAuthor,
    setSelectedAuthor,
  } = useContext(BoardContext);

  const [includeArchivedMatches, setIncludeArchivedMatches] = useState(false);

  const { data, mutate } = useData(includeArchivedMatches);

  const [filter, setFilter] = useState<GenericFilter>({});
  const {
    tags,
    operator,
    confidences,
    confidencesExclude,
    unmatchedOnly,
    search,
  } = filter;
  const [editingItem, setEditingItem] = useState<(Fic | Author) | null>(null);
  const [soloItem, setSoloItem] = useState<Fic | Author | null>(null);

  const filteredData = useMemo(() => {
    if (soloItem) return [soloItem];
    let filtered = data;
    console.log({ filtered });
    // const id: keyof typeof data[0] = idString;

    if (!exclude) {
      if (week)
        filtered = filtered.filter((item) =>
          'weeks' in item
            ? item.weeks?.includes(week)
            : (item as Fic).week === week,
        );
      if (day)
        filtered = filtered.filter((item) =>
          'days' in item ? item.days?.includes(day) : (item as Fic).day === day,
        );
    }

    if (unmatchedOnly) {
      // TODO: fix this to be accurate
      // also maybe find a better method. everything evil.
      // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
      filtered = filtered.filter((item) => !matches[item[idString]]?.length);
    }

    // TODO: fix this for multiple sets of tags
    if (tags?.length) {
      if (operator === 'AND') {
        filtered = filtered.filter(
          (item) => getTagOverlap(tags, item.tags ?? []).length === tags.length,
        );
      } else if (operator === 'OR' || !operator) {
        filtered = filtered.filter(
          (item) => !!getTagOverlap(tags, item.tags ?? []).length,
        );
      } else if (operator === 'NOT') {
        filtered = filtered.filter(
          (item) => !getTagOverlap(tags, item.tags ?? []).length,
        );
      }
    }

    if (confidences?.length) {
      if (confidencesExclude) {
        filtered = filtered.filter(
          (item) =>
            // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
            !!matches[item[idString]]?.length ||
            // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
            matches[item[idString]]?.every(
              (match) =>
                !(confidences as string[]).includes(match.strength ?? ''),
            ),
        );
      } else {
        filtered = filtered.filter(
          (item) =>
            // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
            !!matches[item[idString]]?.length &&
            // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
            matches[item[idString]]?.some((match) =>
              (confidences as string[]).includes(match.strength ?? ''),
            ),
        );
      }
    }

    if (!!search) {
      filtered = filtered.filter((item) => {
        // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
        const matchList = matches[item[idString]];

        return (
          ('title' in item && item.title.toLowerCase().includes(search)) ||
          ('name' in item && item.name.toLowerCase().includes(search)) ||
          item.notes?.toLowerCase()?.includes(search) ||
          matchList
            ?.map((match) =>
              `${match.ficName ?? match.authorName} ${match.notes}`.toLowerCase(),
            )
            ?.join(', ')
            ?.includes(search) ||
          item.tags
            ?.map((tag) => getTagString(tag).toLowerCase())
            ?.join(', ')
            ?.includes(search)
        );
      });
    }

    return filtered;
  }, [
    confidences,
    confidencesExclude,
    data,
    day,
    exclude,
    idString,
    matches,
    operator,
    search,
    soloItem,
    tags,
    unmatchedOnly,
    week,
  ]);

  const tagOverlap = useMemo(() => {
    return data.reduce((acc: Record<number, number[]>, item) => {
      const selectedOpposite =
        idString === 'fic_id' ? selectedAuthor : selectedFic;
      // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
      acc[item[idString]] = !!selectedOpposite
        ? getTagOverlap(item.tags ?? [], selectedOpposite.tags ?? [])
        : [];
      return acc;
    }, {});
  }, [data, idString, selectedAuthor, selectedFic]);

  const negativeTagOverlap = useMemo(() => {
    return data.reduce((acc: Record<number, number[]>, item) => {
      const selectedOpposite =
        idString === 'fic_id' ? selectedAuthor : selectedFic;
      // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
      acc[item[idString]] = !!selectedOpposite
        ? getNegativeTagOverlap(item.tags ?? [], selectedOpposite.tags ?? [])
        : [];
      return acc;
    }, {});
  }, [data, idString, selectedAuthor, selectedFic]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        ...(bothColumnsVisible ? { width: '45%' } : {}),
      }}
    >
      <h3>
        {idString === 'fic_id' ? 'Fics' : 'Authors'}&nbsp;
        <input
          id={`${idString}-include-archived-matches`}
          type='checkbox'
          checked={includeArchivedMatches}
          onChange={(e) => setIncludeArchivedMatches(e.target.checked)}
        />
        <label htmlFor={`${idString}-include-archived-matches`}>
          <span style={{ fontSize: '0.5em' }}> Include archived matches</span>
        </label>
      </h3>
      <Filters
        filter={filter}
        setFilter={(updatedFilter) =>
          setFilter((prev) => ({ ...prev, ...updatedFilter }))
        }
        type={idString}
      />
      {idString === 'fic_id' ? (
        <FicAdd
          editingFic={editingItem as Fic | null}
          closeCallback={() => setEditingItem(null)}
          addFicCallback={async () => {
            await mutate();
          }}
        />
      ) : (
        <AuthorAdd
          editingAuthor={editingItem as Author | null}
          closeCallback={() => setEditingItem(null)}
          submitCallback={async () => await mutate()}
        />
      )}
      {(soloItem ? [soloItem] : filteredData)?.map((item) => (
        <Description
          key={'title' in item ? item.title : 'name' in item ? item.name : ''}
          item={item}
          // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
          matches={matches[item[idString]]}
          setEditing={() => setEditingItem(item as T)}
          isSelected={
            idString === 'fic_id'
              ? (item as Fic).fic_id === selectedFic?.fic_id
              : (item as Author).author_id === selectedAuthor?.author_id
          }
          toggleSelected={() => {
            if (idString === 'fic_id') {
              if ((item as Fic).fic_id === selectedFic?.fic_id)
                setSelectedFic(null);
              else setSelectedFic(item as Fic);
            } else {
              if ((item as Author).author_id === selectedAuthor?.author_id)
                setSelectedAuthor(null);
              else setSelectedAuthor(item as Author);
            }
          }}
          toggleHighlighted={() => {
            // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
            if (item[idString] === soloItem?.[idString]) {
              setSoloItem(null);
              setSelectedFic(null);
            } else {
              setSoloItem(item);
              if (idString === 'fic_id') setSelectedFic(item as Fic);
              else setSelectedAuthor(item as Author);
            }
          }}
          // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
          tagOverlap={tagOverlap[item[idString]]}
          // @ts-expect-error Parameter 'name' implicitly has an 'any' type.ts(7006)
          negativeTagOverlap={negativeTagOverlap[item[idString]]}
        />
      ))}
      <p>Count: {filteredData.length}</p>
    </div>
  );
}
