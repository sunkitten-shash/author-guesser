// or you could just. put all of it in one and you can get all of it.

import { createContext } from 'react';
import { KeyedMutator } from 'swr';
import { emptyLoader } from '../_lib/swrLoaders';

// hmm separate column & board context? bc some of it can just be reused lol
// man remember when i was just pulling stuff from localstorage? those were the days.

interface BoardContextType {
  eventId: string;
  mutateMatches: () => Promise<void>;

  dayVisible: boolean;
  weekVisible: boolean;
  wordcountVisible: boolean;

  week: number | null;
  day: number | null;

  bothColumnsVisible: boolean;

  selectedFic: Fic | null;
  setSelectedFic: (fic: Fic | null) => void;
  selectedAuthor: Author | null;
  setSelectedAuthor: (author: Author | null) => void;

  selectedMatch: FicMatch | null;
  setSelectedMatch: (match: FicMatch | null) => void;
}

export const BoardContext = createContext<BoardContextType>({
  eventId: '',
  mutateMatches: async () => {},
  dayVisible: false,
  weekVisible: false,
  wordcountVisible: true,
  week: null,
  day: null,
  bothColumnsVisible: true,
  selectedFic: null,
  setSelectedFic: () => {},
  selectedAuthor: null,
  setSelectedAuthor: () => {},
  selectedMatch: null,
  setSelectedMatch: () => {},
});

export const useBoardContext = (context: BoardContextType) => {
  return context;
};

// no it can manage its own filter
export interface ColumnContextType<T extends Fic | Author> {
  idString: 'fic_id' | 'author_id';
  useData: (includeArchivedMatches: boolean) => {
    data: T[];
    error: any;
    isLoading: boolean;
    mutate: KeyedMutator<any>;
  };
  matches: FicMatchRecord;
  exclude: boolean;
}

export const ColumnContext = createContext<ColumnContextType<Fic | Author>>({
  idString: 'fic_id',
  useData: emptyLoader,
  matches: {},
  exclude: false,
});

// export const useColumnContext = <T>(context: ColumnContextType<T></T>)

export const useColumnContextFic = (context: ColumnContextType<Fic>) => {
  return context;
};

export const useColumnContextAuthor = (context: ColumnContextType<Author>) => {
  return context;
};
