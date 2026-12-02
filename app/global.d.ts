interface Tag {
  tag_id?: number;
  name: string;
  category?: string;
}

interface Fic {
  fic_id?: number;
  event_id?: number | string;
  title: string;
  link: string;
  day?: number;
  week?: number;
  // TODO: make sure newlines get recorded accurately?
  notes?: string;
  wordcount?: number;
  tags?: Tag[];
  realAuthor?: Author;
  correct?: boolean;
  matches?: FicMatch[];
}

interface FicMetadata {
  title: string;
  rating: string;
  category: string;
  relationshipList: string[];
  wordcount?: number;
  chapterCount?: number;
  chaptered: boolean;
}

interface Author {
  author_id?: number;
  event_id?: number | string;
  name: string;
  link?: string;
  hasValidLink?: boolean;
  twitter?: string;
  notes?: string;
  tags?: Tag[];
  days?: number[];
  weeks?: number[];
  wordcount?: number;
  number?: number;
  archived?: boolean;
  matches?: FicMatch[];
}

interface TagMatch {
  // tagName: string;
  match_id?: number;
  tag: Tag;
  // TODO: consider enum
  strength?: string;
  // TODO: do these as a tooltip?
  notes?: string;
}

interface FicMatch {
  match_id?: number;
  fic_id: number;
  author_id: number;
  ficName?: string;
  authorName?: string;
  // TODO: should these like auto-update? or button to update them.....?
  matchingTags?: TagMatch[];
  strength?: string;
  notes?: string;
  archived?: boolean;
}
// TODO: needs fic, author, AND event id

interface FicMatchRecord {
  [id: string]: FicMatch[];
}

interface FicMatchResult {
  ficMatches: FicMatchRecord;
  authorMatches: AuthorMatchRecord;
}

// interface EventRecord {
//   fics?: Fic[];
//   authors?: Author[];
//   matches?: FicMatchRecord;
// }

interface EventRecord {
  event_id?: string;
  name: string;
  link: string;
  archived?: boolean;
}

interface GeneralFilter {
  week?: number | null;
  day?: number | null;
  excludeFics?: boolean;
  excludeAuthors?: boolean;
  fic?: Fic | null;
  author?: Author | null;
}

interface GenericFilter {
  tags?: Tag[];
  confidences?: Confidence[];
  confidencesExclude?: boolean;
  operator?: 'OR' | 'AND' | 'NOT';
  unmatchedOnly?: boolean;
  search?: string;
}

enum Confidence {
  CERTAIN = 'certain',
  FAIRLY_SURE = 'fairly sure',
  GOING_FOR_IT = 'going for it',
  SOLID_IDEA = 'solid idea',
  NOT_SURE = 'not sure',
}

enum Strength {
  WEAK = 'weak',
  MEDIUM = 'medium',
  STRONG = 'strong',
}
