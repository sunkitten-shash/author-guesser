'use server';

import { writeFileSync } from 'fs';
import { getDB } from './db';

export const addEvent = async (event: EventRecord) => {
  const { db } = await getDB();
  const newEvent = await db.one<EventRecord>(
    'INSERT INTO event (name, link, archived) VALUES ($1, $2, $3) RETURNING *',
    [event.name, event.link, event.archived],
  );
  return newEvent.event_id;
};

export const archiveEvent = async (eventId: string) => {
  const { db } = await getDB();
  await db.none('UPDATE event SET archived = true WHERE event_id = $1', [
    eventId,
  ]);
};

export const unarchiveEvent = async (eventId: string) => {
  const { db } = await getDB();
  await db.none('UPDATE event SET archived = false WHERE event_id = $1', [
    eventId,
  ]);
};

export const addTag = async (tag: Tag): Promise<number> => {
  if (tag.tag_id) return tag.tag_id;

  const { db } = await getDB();
  const newTag = await db.one<Tag>(
    `INSERT INTO
    tag (name, category)
  VALUES ($1, $2)
  ON CONFLICT (name, category) DO UPDATE
    SET name=$1
  RETURNING *`,
    [tag.name, tag.category ?? null],
  );

  return newTag.tag_id!;
};

export const linkTagToFic = async (tagId: number, ficId: number) => {
  const { db } = await getDB();
  await db.none(
    'INSERT INTO tag_fic (tag_id, fic_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [tagId, ficId],
  );
};

// TODO: transaction this baby
export const addFic = async (fic: Fic) => {
  let tags = fic.tags ?? [];
  const tagIds = await Promise.all(tags.map((tag) => addTag(tag)));
  tags = tags.map((tag, i) => ({ ...tag, tag_id: tagIds[i] }));

  const { db } = await getDB();
  const newFic = await db.one<Fic>(
    `INSERT INTO
      fic (title, link, day, week, notes, wordcount, event, date_added)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      fic.title,
      fic.link,
      fic.day,
      fic.week,
      fic.notes,
      fic.wordcount,
      fic.event_id,
      new Date(),
    ],
  );

  await Promise.all(tagIds.map((tagId) => linkTagToFic(tagId, newFic.fic_id!)));
};

export const updateFic = async (fic: Fic) => {
  let tags = fic.tags ?? [];
  const tagIds = await Promise.all(tags.map((tag) => addTag(tag)));
  tags = tags.map((tag, i) => ({ ...tag, tag_id: tagIds[i] }));

  const { db } = await getDB();

  const updatedFic = await db.one<Fic>(
    `UPDATE fic SET
      title = $1,
      link = $2,
      day = $3,
      week = $4,
      notes = $5,
      wordcount = $6
    WHERE fic_id = $7
    RETURNING *`,
    [
      fic.title,
      fic.link,
      fic.day,
      fic.week,
      fic.notes,
      fic.wordcount,
      fic.fic_id,
    ],
  );

  await Promise.all(
    tagIds.map((tagId) => linkTagToFic(tagId, updatedFic.fic_id!)),
  );
};

export const linkTagToAuthor = async (tagId: number, authorId: number) => {
  const { db } = await getDB();
  await db.none(
    'INSERT INTO tag_author (tag_id, author_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [tagId, authorId],
  );
};

export const addAuthor = async (author: Author) => {
  let tags = author.tags ?? [];
  const tagIds = await Promise.all(tags.map((tag) => addTag(tag)));
  tags = tags.map((tag, i) => ({ ...tag, tag_id: tagIds[i] }));

  const { db } = await getDB();
  const newAuthor = await db.one<Author>(
    `INSERT INTO
      author (name, link, twitter, notes, days, weeks, wordcount, number, event)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *`,
    [
      author.name,
      author.link,
      author.twitter,
      author.notes,
      author.days,
      author.weeks,
      author.wordcount,
      author.number,
      author.event_id,
    ],
  );

  await Promise.all(
    tagIds.map((tagId) => linkTagToAuthor(tagId, newAuthor.author_id!)),
  );
};

export const updateAuthor = async (author: Author) => {
  const { db } = await getDB();

  const updatedAuthor = await db.one<Author>(
    `UPDATE author SET
      name = $1,
      link = $2,
      twitter = $3,
      notes = $4,
      days = $5,
      weeks = $6,
      wordcount = $7,
      number = $8
    WHERE author_id = $9
    RETURNING *`,
    [
      author.name,
      author.link,
      author.twitter,
      author.notes,
      author.days,
      author.weeks,
      author.wordcount,
      author.number,
      author.author_id,
    ],
  );

  let tags = author.tags ?? [];
  const tagIds = await Promise.all(tags.map((tag) => addTag(tag)));
  tags = tags.map((tag, i) => ({ ...tag, tag_id: tagIds[i] }));

  await Promise.all(
    tagIds.map((tagId) => linkTagToAuthor(tagId, updatedAuthor.author_id!)),
  );
};

export const addMatch = async (match: FicMatch) => {
  const { db } = await getDB();

  const newMatch = await db.one<FicMatch>(
    'INSERT INTO match (fic_id, author_id, strength, notes, archived) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING RETURNING *',
    [
      match.fic_id,
      match.author_id,
      match.strength,
      match.notes,
      match.archived,
    ],
  );
  const matchId = newMatch.match_id!;

  const matchingTags = match.matchingTags ?? [];
  await Promise.all(
    matchingTags.map((tagMatch) => addTagMatch(matchId, tagMatch)),
  );
};

export const addTagMatch = async (matchId: number, tagMatch: TagMatch) => {
  const { db } = await getDB();

  await db.none(
    'INSERT INTO tag_match (match_id, tag_id, strength, notes) VALUES ($1, $2, $3, $4) ON CONFLICT (match_id, tag_id) DO UPDATE SET strength=$3,notes=$4',
    [matchId, tagMatch.tag.tag_id!, tagMatch.strength, tagMatch.notes],
  );
};

export const updateMatch = async (match: FicMatch) => {
  const { db } = await getDB();

  const updatedMatch = await db.one<FicMatch>(
    `UPDATE match SET
    strength = $1,
    notes = $2,
    archived = $3
  WHERE match_id = $4
  RETURNING match_id`,
    [match.strength, match.notes, match.archived, match.match_id],
  );
  const matchId = updatedMatch.match_id!;

  const matchingTags = match.matchingTags ?? [];
  await Promise.all(
    matchingTags.map((tagMatch) => addTagMatch(matchId, tagMatch)),
  );
};

export const updateShipMappings = async (
  shipMappings: Record<string, string>,
) => {
  writeFileSync('./app/_data/ship_mappings.json', JSON.stringify(shipMappings));
};
