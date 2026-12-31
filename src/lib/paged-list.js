/**
 * Lit toutes les pages d'une liste d'entités.
 *
 * Le serveur ne renvoie jamais plus d'une page (100 enregistrements au plus) :
 * sans curseur, les suivants seraient perdus en silence. Les écrans qui ont
 * besoin de la liste complète (grille des émissions, bannières, replays,
 * émissions suivies) enchaînent donc les pages ici.
 *
 * `fetchPage` reçoit les options d'une page ({ limit, cursor }) et renvoie
 * soit une page ({ items, next_cursor, has_more }), soit un tableau.
 */
const PAGE_SIZE = 100;
const MAX_PAGES = 50; // 5 000 enregistrements : plafond d'une lecture d'entité

export async function readAllPages(fetchPage, { limit = PAGE_SIZE, maxPages = MAX_PAGES } = {}) {
  const rows = [];
  let cursor;

  for (let page = 0; page < maxPages; page += 1) {
    const result = await fetchPage(cursor ? { limit, cursor } : { limit });

    if (Array.isArray(result)) {
      rows.push(...result);
      break;
    }

    rows.push(...(result?.items || []));
    cursor = result?.next_cursor;
    if (!(result?.has_more ?? Boolean(cursor)) || !cursor) break;
  }

  return rows;
}