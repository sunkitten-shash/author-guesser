'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import FicAdd from './FicAdd';
import AuthorAdd from './AuthorAdd';
import { useAuthors, useFics } from '../_lib/swrLoaders';
import {
  getNegativeTagOverlap,
  getTagOverlap,
  getTagString,
  setAsNum,
} from '../_lib/utils';
import Filters from '../_components/Filters';
import MatchDialog from './MatchDialog';
import Description from '../_components/Description';

interface GuessingBoardProps {
  event: EventRecord;
}

export default function GuessingBoard({ event }: GuessingBoardProps) {
  const [includeArchivedFicMatches, setIncludeArchivedFicMatches] =
    useState(false);
  const [includeArchivedAuthorMatches, setIncludeArchivedAuthorMatches] =
    useState(false);

  const { event_id: eventId = '', name, link } = event;

  // const { fics, authors, matches } = eventRecord;
  const {
    fics,
    isLoading: ficsLoading,
    mutate: mutateFics,
  } = useFics(eventId, includeArchivedFicMatches);
  const {
    authors,
    isLoading: authorsLoading,
    mutate: mutateAuthors,
  } = useAuthors(eventId, includeArchivedAuthorMatches);

  const [ficsVisible, setFicsVisible] = useState(true);
  const [authorsVisible, setAuthorsVisible] = useState(true);
  const bothVisible = useMemo(
    () => ficsVisible && authorsVisible,
    [authorsVisible, ficsVisible],
  );
  const [dayVisible, setDayVisible] = useState(false);
  const [weekVisible, setWeekVisible] = useState(true);
  const [wordcountVisible, setWordcountVisible] = useState(true);
  const [hideArchived, setHideArchived] = useState(true);

  const [selectedFic, setSelectedFic] = useState<Fic | null>(null);
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);

  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<FicMatch | null>(null);

  const [editingFic, setEditingFic] = useState<Fic | null>(null);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);

  const [generalFilter, setGeneralFilter] = useState<GeneralFilter>({});
  const [ficFilter, setFicFilter] = useState<GenericFilter>({});
  const [authorFilter, setAuthorFilter] = useState<GenericFilter>({});

  const { week, day, excludeAuthors, excludeFics, fic, author } = generalFilter;
  const {
    tags: ficTags,
    confidences: ficConfidences,
    confidencesExclude: ficConfidencesExclude,
    operator: ficOperator,
    unmatchedOnly: ficUnmatchedOnly,
    search: ficSearch,
  } = ficFilter;
  const {
    tags: authorTags,
    confidences: authorConfidences,
    confidencesExclude: authorConfidencesExclude,
    operator: authorOperator,
    unmatchedOnly: authorUnmatchedOnly,
    search: authorSearch,
  } = authorFilter;

  const availableWeeks = useMemo(() => {
    let weeks = fics.map((fic) => fic.week);
    weeks = weeks.concat(authors.flatMap((author) => author.weeks));
    weeks = weeks.filter(Boolean);
    return Array.from(new Set(weeks)).toSorted() as number[];
  }, [authors, fics]);

  const availableDays = useMemo(() => {
    let days = fics.map((fic) => fic.day);
    days = days.concat(authors.flatMap((author) => author.days));
    days = days.filter(Boolean);
    return Array.from(new Set(days)).toSorted() as number[];
  }, [authors, fics]);

  const filteredFics = useMemo(() => {
    if (fic) return [fic];
    // TODO: hey babe you may be wrong maybe this should just be part of the query man
    let filtered = fics.map(
      (fic) =>
        ({
          ...fic,
          matches: fic.matches?.map((match) => ({
            ...match,
            authorName: authors.find(
              (author) => author.author_id === match.author_id,
            )?.name,
          })),
        }) as Fic,
    );

    // TODO: more optimization? not super worried about it rn it's like. max 20 or 30 tbh
    if (!excludeFics) {
      if (week) filtered = filtered.filter((fic) => fic.week === week);
      if (day) filtered = filtered.filter((fic) => fic.day === day);
    }

    if (ficUnmatchedOnly)
      filtered = filtered.filter((fic) => !fic.matches?.length);

    if (ficTags?.length) {
      if (ficOperator === 'AND') {
        filtered = filtered.filter(
          (fic) =>
            getTagOverlap(ficTags, fic.tags ?? []).length === ficTags.length,
        );
      } else if (ficOperator === 'OR' || !ficOperator) {
        filtered = filtered.filter(
          (fic) => !!getTagOverlap(ficTags, fic.tags ?? []).length,
        );
      } else if (ficOperator === 'NOT') {
        filtered = filtered.filter(
          (fic) => !getTagOverlap(ficTags, fic.tags ?? []).length,
        );
      }
    }

    if (ficConfidences?.length) {
      if (ficConfidencesExclude) {
        filtered = filtered.filter(
          (fic) =>
            !fic.matches?.length ||
            fic.matches?.every(
              (match) =>
                !(ficConfidences as string[]).includes(match.strength ?? ''),
            ),
        );
      } else {
        filtered = filtered.filter(
          (fic) =>
            !!fic.matches?.length &&
            fic.matches?.some((match) =>
              (ficConfidences as string[]).includes(match.strength ?? ''),
            ),
        );
      }
    }

    if (!!ficSearch) {
      filtered = filtered.filter(
        (fic) =>
          fic.title.toLowerCase().includes(ficSearch) ||
          fic.notes?.toLowerCase()?.includes(ficSearch) ||
          fic.matches
            ?.map((match) => `${match.authorName} ${match.notes}`.toLowerCase())
            ?.join(', ')
            ?.includes(ficSearch) ||
          fic.tags
            ?.map((tag) => getTagString(tag).toLowerCase())
            ?.join(', ')
            ?.includes(ficSearch),
      );
    }

    return filtered;
  }, [
    fic,
    fics,
    excludeFics,
    ficUnmatchedOnly,
    ficTags,
    ficConfidences,
    ficSearch,
    authors,
    week,
    day,
    ficOperator,
    ficConfidencesExclude,
  ]);

  const filteredAuthors = useMemo(() => {
    if (author) return [author];
    let filtered = authors.map(
      (author) =>
        ({
          ...author,
          matches: author.matches?.map((match) => ({
            ...match,
            ficName: fics.find((fic) => fic.fic_id === match.fic_id)?.title,
          })),
        }) as Author,
    );

    if (!excludeAuthors) {
      if (week)
        filtered = filtered.filter((author) => author.weeks?.includes(week));
      if (day)
        filtered = filtered.filter((author) => author.days?.includes(day));
    }

    if (authorUnmatchedOnly)
      filtered = filtered.filter((author) => !author.matches?.length);

    if (authorTags?.length) {
      if (authorOperator === 'AND') {
        filtered = filtered.filter(
          (author) =>
            getTagOverlap(authorTags, author.tags ?? []).length ===
            authorTags.length,
        );
      } else if (authorOperator === 'OR' || !authorOperator) {
        filtered = filtered.filter(
          (author) => !!getTagOverlap(authorTags, author.tags ?? []).length,
        );
      } else if (authorOperator === 'NOT') {
        filtered = filtered.filter(
          (author) => !getTagOverlap(authorTags, author.tags ?? []).length,
        );
      }
    }

    if (hideArchived) filtered = filtered.filter((author) => !author.archived);

    if (authorConfidences?.length) {
      if (authorConfidencesExclude) {
        filtered = filtered.filter(
          (author) =>
            !author.matches?.length ||
            author.matches?.every(
              (match) =>
                !(authorConfidences as string[]).includes(match.strength ?? ''),
            ),
        );
      } else {
        filtered = filtered.filter(
          (author) =>
            !!author.matches?.length &&
            author.matches?.some((match) =>
              (authorConfidences as string[]).includes(match.strength ?? ''),
            ),
        );
      }
    }

    if (!!authorSearch) {
      filtered = filtered.filter(
        (author) =>
          author.name.toLowerCase().includes(authorSearch) ||
          author.notes?.toLowerCase()?.includes(authorSearch) ||
          author.twitter?.toLowerCase().includes(authorSearch),
      );
    }

    return filtered;
  }, [
    author,
    authors,
    excludeAuthors,
    authorUnmatchedOnly,
    authorTags,
    hideArchived,
    authorConfidences,
    authorSearch,
    fics,
    week,
    day,
    authorOperator,
    authorConfidencesExclude,
  ]);

  const ficTagOverlap = useMemo(() => {
    return fics.reduce((acc: Record<number, number[]>, fic) => {
      if (!!fic.fic_id) {
        acc[fic.fic_id] = !!selectedAuthor
          ? getTagOverlap(fic.tags ?? [], selectedAuthor.tags ?? [])
          : [];
      }
      return acc;
    }, {});
  }, [fics, selectedAuthor]);

  const ficNegativeTagOverlap = useMemo(() => {
    return fics.reduce((acc: Record<number, number[]>, fic) => {
      if (!!fic.fic_id) {
        acc[fic.fic_id] = !!selectedAuthor
          ? getNegativeTagOverlap(fic.tags ?? [], selectedAuthor.tags ?? [])
          : [];
      }
      return acc;
    }, {});
  }, [fics, selectedAuthor]);

  const authorTagOverlap = useMemo(() => {
    return authors.reduce((acc: Record<number, number[]>, author) => {
      if (!!author.author_id) {
        acc[author.author_id] = !!selectedFic
          ? getTagOverlap(author.tags ?? [], selectedFic.tags ?? [])
          : [];
      }
      return acc;
    }, {});
  }, [authors, selectedFic]);

  const authorNegativeTagOverlap = useMemo(() => {
    return authors.reduce((acc: Record<number, number[]>, author) => {
      if (!!author.author_id) {
        acc[author.author_id] = !!selectedFic
          ? getNegativeTagOverlap(author.tags ?? [], selectedFic.tags ?? [])
          : [];
      }
      return acc;
    }, {});
  }, [authors, selectedFic]);

  // useEffect(
  //   () => console.log({ fics, authors, matches }),
  //   [fics, authors, matches],
  // );

  useEffect(
    () => console.log({ generalFilter, ficFilter, authorFilter }),
    [authorFilter, ficFilter, generalFilter],
  );

  useEffect(() => {
    if (!!selectedFic && !!selectedAuthor) {
      console.log('match found!');
      console.log(selectedFic, selectedAuthor);
      setMatchDialogOpen(true);
      // setSelectedFic(null);
      // setSelectedAuthor(null);
    }
    // otherwise do nothing
  }, [selectedFic, selectedAuthor]);

  useEffect(
    () => console.log({ selectedFic, selectedAuthor }),
    [selectedFic, selectedAuthor],
  );

  const updateMatches = useCallback(async () => {
    await mutateFics();
    await mutateAuthors();
  }, [mutateAuthors, mutateFics]);

  return (
    <div>
      {name}
      {/* column visibility */}
      <div>
        <input
          type='checkbox'
          name='fics-visible'
          checked={ficsVisible}
          onChange={(e) => setFicsVisible(e.target.checked)}
        />
        <label htmlFor='fics-visible'>Show fics</label>
        <br />

        <input
          type='checkbox'
          name='authors-visible'
          checked={authorsVisible}
          onChange={(e) => setAuthorsVisible(e.target.checked)}
        />
        <label htmlFor='authors-visible'>Show authors</label>
        <br />

        <input
          type='checkbox'
          name='day-visible'
          checked={dayVisible}
          onChange={(e) => setDayVisible(e.target.checked)}
        />
        <label htmlFor='day-visible'>Show day</label>
        <input
          type='checkbox'
          name='week-visible'
          checked={weekVisible}
          onChange={(e) => setWeekVisible(e.target.checked)}
        />
        <label htmlFor='week-visible'>Show week</label>
        <input
          type='checkbox'
          name='wordcount-visible'
          checked={wordcountVisible}
          onChange={(e) => setWordcountVisible(e.target.checked)}
        />
        <label htmlFor='wordcount-visible'>Show wordcount</label>
      </div>
      <br />
      <h3>Filters</h3>
      <label htmlFor='filter-week'>Week:</label>
      <select
        id='filter-week'
        value={week?.toString() ?? ''}
        onChange={(e) =>
          setGeneralFilter((prev) => ({
            ...prev,
            week: setAsNum(e.target.value),
          }))
        }
      >
        <option value=''>{`(none)`}</option>
        {availableWeeks.map((w) => (
          <option key={w} value={w.toString()}>
            {w.toString()}
          </option>
        ))}
      </select>
      &nbsp;
      <label htmlFor='filter-day'>Day:</label>
      <select
        id='filter-day'
        value={day?.toString() ?? ''}
        onChange={(e) =>
          setGeneralFilter((prev) => ({
            ...prev,
            day: setAsNum(e.target.value),
          }))
        }
      >
        <option value=''>{`(none)`}</option>
        {availableDays.map((d) => (
          <option key={d} value={d.toString()}>
            {d.toString()}
          </option>
        ))}
      </select>
      &nbsp;
      <input
        type='checkbox'
        name='exclude-fics'
        checked={!excludeFics}
        onChange={(e) =>
          setGeneralFilter((prev) => ({
            ...prev,
            excludeFics: !e.target.checked,
          }))
        }
      />
      <label htmlFor='exclude-fics'>For fics</label>
      &nbsp;
      <input
        type='checkbox'
        name='exclude-authors'
        checked={!excludeAuthors}
        onChange={(e) =>
          setGeneralFilter((prev) => ({
            ...prev,
            excludeAuthors: !e.target.checked,
          }))
        }
      />
      <label htmlFor='exclude-authors'>For authors</label>
      &nbsp;
      <button
        onClick={() => {
          setGeneralFilter({});
          setFicFilter({});
          setAuthorFilter({});
        }}
      >
        Clear all filters
      </button>
      <br />
      <MatchDialog
        isOpen={matchDialogOpen}
        onClose={() => {
          setMatchDialogOpen(false);
          setSelectedFic(null);
          setSelectedAuthor(null);
          setSelectedMatch(null);
        }}
        fic={selectedFic}
        author={selectedAuthor}
        match={selectedMatch}
        submitCallback={async () => {
          await mutateFics();
          await mutateAuthors();
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-around',
        }}
      >
        {ficsVisible && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '5px',
              ...(bothVisible ? { width: '45%' } : {}),
            }}
          >
            <h3>
              Fics&nbsp;
              <input
                name='fics-include-archived-matches'
                type='checkbox'
                checked={includeArchivedFicMatches}
                onChange={(e) => setIncludeArchivedFicMatches(e.target.checked)}
              />
              <label htmlFor='fics-include-archived-matches'>
                <span style={{ fontSize: '0.5em' }}>
                  {' '}
                  Include archived matches
                </span>
              </label>
            </h3>
            <Filters
              filter={ficFilter}
              setFilter={(updatedFilter) =>
                setFicFilter((prev) => ({ ...prev, ...updatedFilter }))
              }
              type='fics'
            />
            <FicAdd
              eventId={event.event_id!}
              editingFic={editingFic}
              closeCallback={() => setEditingFic(null)}
              addFicCallback={async () => {
                await mutateFics();
              }}
            />
            {(generalFilter.fic ? [generalFilter.fic] : filteredFics)?.map(
              (fic) => (
                <Description
                  key={fic.title}
                  item={fic}
                  setEditing={() => setEditingFic(fic)}
                  dayVisible={dayVisible}
                  weekVisible={weekVisible}
                  wordcountVisible={wordcountVisible}
                  isSelected={fic.fic_id === selectedFic?.fic_id}
                  toggleSelected={() =>
                    fic.fic_id === selectedFic?.fic_id
                      ? setSelectedFic(null)
                      : setSelectedFic(fic)
                  }
                  toggleHighlighted={() => {
                    if (fic.fic_id === generalFilter.fic?.fic_id) {
                      setGeneralFilter((prev) => ({ ...prev, fic: null }));
                      setSelectedFic(null);
                    } else {
                      setGeneralFilter((prev) => ({ ...prev, fic }));
                      setSelectedFic(fic);
                    }
                  }}
                  tagOverlap={ficTagOverlap[fic.fic_id!]}
                  negativeTagOverlap={ficNegativeTagOverlap[fic.fic_id!]}
                  setMatchEditing={(match) => {
                    setSelectedMatch(match);
                    setMatchDialogOpen(true);
                  }}
                  matchMutate={async () => await updateMatches()}
                />
              ),
            )}
            <p>Count: {filteredFics.length}</p>
          </div>
        )}
        {authorsVisible && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '5px',
              ...(bothVisible ? { width: '45%' } : {}),
            }}
          >
            <h3>
              Authors&nbsp;
              <input
                name='authors-include-archived-matches'
                type='checkbox'
                checked={includeArchivedAuthorMatches}
                onChange={(e) =>
                  setIncludeArchivedAuthorMatches(e.target.checked)
                }
              />
              <label htmlFor='authors-include-archived-matches'>
                <span style={{ fontSize: '0.5em' }}>
                  {' '}
                  Include archived matches
                </span>
              </label>
            </h3>
            {/* <button onClick={fetchAuthorMetadata}>
              Get all author metadata
            </button> */}
            <Filters
              filter={authorFilter}
              setFilter={(updatedFilter) =>
                setAuthorFilter((prev) => ({ ...prev, ...updatedFilter }))
              }
              type='authors'
            />
            <AuthorAdd
              eventId={event.event_id!}
              editingAuthor={editingAuthor}
              closeCallback={() => setEditingAuthor(null)}
              submitCallback={async () => {
                await mutateAuthors();
              }}
            />
            {filteredAuthors.map((author) => (
              <Description
                key={author.name}
                item={author}
                setEditing={() => setEditingAuthor(author)}
                dayVisible={dayVisible}
                weekVisible={weekVisible}
                wordcountVisible={wordcountVisible}
                isSelected={author.author_id === selectedAuthor?.author_id}
                toggleSelected={() =>
                  author.author_id === selectedAuthor?.author_id
                    ? setSelectedAuthor(null)
                    : setSelectedAuthor(author)
                }
                toggleHighlighted={() => {
                  if (author.author_id === generalFilter.author?.author_id) {
                    setGeneralFilter((prev) => ({ ...prev, author: null }));
                    setSelectedAuthor(null);
                  } else {
                    setGeneralFilter((prev) => ({ ...prev, author }));
                    setSelectedAuthor(author);
                  }
                }}
                tagOverlap={authorTagOverlap[author.author_id!]}
                negativeTagOverlap={authorNegativeTagOverlap[author.author_id!]}
                setMatchEditing={(match) => {
                  setSelectedMatch(match);
                  setMatchDialogOpen(true);
                }}
                matchMutate={async () => await updateMatches()}
              />
            ))}
            <p>Count: {filteredAuthors.length}</p>
          </div>
        )}
      </div>
    </div>
  );
}
