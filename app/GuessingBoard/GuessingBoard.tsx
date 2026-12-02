'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  useAuthors,
  useAuthorsGeneric,
  useFics,
  useFicsGeneric,
  useMatches,
} from '../_lib/swrLoaders';
import { setAsNum } from '../_lib/utils';
import MatchDialog from './MatchDialog';
import {
  BoardContext,
  ColumnContext,
  useBoardContext,
  useColumnContextAuthor,
  useColumnContextFic,
} from './BoardContext';
import Column from './Column';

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
  const { fics } = useFics(eventId, includeArchivedFicMatches);
  const { authors } = useAuthors(eventId, includeArchivedAuthorMatches);
  const { matches, mutate: mutateMatches } = useMatches(eventId);

  const [ficsVisible, setFicsVisible] = useState(true);
  const [authorsVisible, setAuthorsVisible] = useState(true);
  const bothColumnsVisible = useMemo(
    () => ficsVisible && authorsVisible,
    [authorsVisible, ficsVisible],
  );
  const [dayVisible, setDayVisible] = useState(false);
  const [weekVisible, setWeekVisible] = useState(true);
  const [wordcountVisible, setWordcountVisible] = useState(true);
  // const [hideArchived, setHideArchived] = useState(true);

  const [selectedFic, setSelectedFic] = useState<Fic | null>(null);
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);

  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<FicMatch | null>(null);

  const [generalFilter, setGeneralFilter] = useState<GeneralFilter>({});
  const [ficFilter, setFicFilter] = useState<GenericFilter>({});
  const [authorFilter, setAuthorFilter] = useState<GenericFilter>({});

  const { week, day, excludeAuthors, excludeFics } = generalFilter;

  // TODO: fix how this is done so you don't need to get the data here? or just only get the data here and give up.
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

  useEffect(
    () => console.log({ generalFilter, ficFilter, authorFilter }),
    [authorFilter, ficFilter, generalFilter],
  );

  useEffect(() => {
    if (!!selectedFic && !!selectedAuthor) {
      console.log('match found!');
      console.log(selectedFic, selectedAuthor);
      setMatchDialogOpen(true);
    }
    // otherwise do nothing
  }, [selectedFic, selectedAuthor]);

  useEffect(() => {
    if (!!selectedMatch) {
      console.log('match selected!');
      setMatchDialogOpen(true);
    }
  }, [selectedMatch]);

  useEffect(
    () => console.log({ selectedFic, selectedAuthor }),
    [selectedFic, selectedAuthor],
  );

  const { ficMatches, authorMatches } = useMemo(() => {
    return matches.reduce(
      (acc: FicMatchResult, match) => {
        if (!!match.fic_id) {
          const existingMatches = acc.ficMatches[match.fic_id];
          if (!!existingMatches)
            acc.ficMatches[match.fic_id] = [...existingMatches, match];
          else acc.ficMatches[match.fic_id] = [match];
        }

        if (!!match.author_id) {
          const existingMatches = acc.authorMatches[match.author_id];
          if (!!existingMatches)
            acc.authorMatches[match.author_id] = [...existingMatches, match];
          else acc.authorMatches[match.author_id] = [match];
        }
        return acc;
      },
      { ficMatches: {}, authorMatches: {} },
    );
  }, [matches]);

  const columnContextFic = useColumnContextFic({
    idString: 'fic_id',
    useData: (includeArchivedMatches) =>
      useFicsGeneric(eventId, includeArchivedMatches),
    matches: ficMatches,
    exclude: excludeFics ?? false,
  });

  const columnContextAuthor = useColumnContextAuthor({
    idString: 'author_id',
    useData: (includeArchivedMatches) =>
      useAuthorsGeneric(eventId, includeArchivedMatches),
    matches: authorMatches,
    exclude: excludeAuthors ?? false,
  });

  const boardContext = useBoardContext({
    mutateMatches,
    dayVisible,
    weekVisible,
    wordcountVisible,
    week: week ?? null,
    day: day ?? null,
    bothColumnsVisible,
    eventId,
    selectedFic,
    setSelectedFic,
    selectedAuthor,
    setSelectedAuthor,
    selectedMatch,
    setSelectedMatch,
  });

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
      <BoardContext.Provider value={boardContext}>
        <MatchDialog
          isOpen={matchDialogOpen}
          onClose={() => {
            setMatchDialogOpen(false);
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
            <ColumnContext.Provider value={columnContextFic}>
              <Column<Fic> />
            </ColumnContext.Provider>
          )}
          {authorsVisible && (
            <ColumnContext.Provider value={columnContextAuthor}>
              <Column<Author> />
            </ColumnContext.Provider>
          )}
        </div>
      </BoardContext.Provider>
    </div>
  );
}
