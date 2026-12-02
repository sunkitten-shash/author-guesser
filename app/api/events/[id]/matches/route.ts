import { getDB } from '@/app/_lib/db';
import { NextRequest, NextResponse } from 'next/server';

const { db } = await getDB();

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const id = (await context.params).id;
  const searchParams = request.nextUrl.searchParams;
  const includeArchivedMatches =
    searchParams.get('include_archived_matches') === 'true';

  const matches = await db.any<FicMatch>(
    `SELECT match.match_id,match.fic_id,match.author_id, match.strength, match.notes, match.archived,fic.title as "ficName",author.name as "authorName",
      (select to_json(array_agg(row_to_json(tm)))
        from (select tag_match.strength,tag_match.notes,
          (select to_json(row_to_json(tg))
            from (select tag.tag_id, tag.name, tag.category from tag where tag.tag_id = tag_match.tag_id) tg)
            as tag
          from tag_match
          where tag_match.match_id = match.match_id)
        tm) as "matchingTags"
    from match
      left join fic on match.fic_id = fic.fic_id
      left join author on match.author_id = author.author_id
    where fic.event = $1${!includeArchivedMatches ? ' and match.archived is not true' : ''};`,
    [id],
  );

  return NextResponse.json<FicMatch[]>(matches);
}
