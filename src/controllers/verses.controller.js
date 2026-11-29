import { getVersesList as getVersesListServices,
         getVerseById as getVerseByIdServices,
         getRandomVerse as getRandomVerseServices,
        } from '../services/verses.service.js';
import { NotFoundError } from '../utils/errors/index.js';
import { ERROR_CODES, NOT_FOUND_MESSAGES } from '../constants/errors.js';
import { RESPONSE_STATUS, V1_RESOURCE_PATHS } from '../constants/http.js';
import { buildQuery } from '../utils/builders/buildMeta.js';
import { buildVerseFilters, buildVerseRawFilters } from '../utils/builders/buildFilter.js';

export const getVerseList = async (req, res) => {

    const { limit, offset } = res.locals.dbParams;
    const dbFilters = buildVerseFilters(res.locals.dbParams);
    const rawFilters = buildVerseRawFilters(res.locals.rawParams);
    const result = await getVersesListServices({ ...dbFilters, offset, limit });
    const nextOffset = offset + limit;
    const prevOffset = Math.max(offset - limit, 0);

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: result.data,
        pagination: result.pagination,
        links: {
            self: `${req.baseUrl}${buildQuery({ ...rawFilters, limit, offset })}`,
            next: result.pagination.has_more ? `${req.baseUrl}${buildQuery({ ...rawFilters, limit, offset: nextOffset })}` : null,
            prev: offset > 0 ? `${req.baseUrl}${buildQuery({ ...rawFilters, limit, offset: prevOffset })}` : null,
            random: `${req.baseUrl}/random${buildQuery(rawFilters)}`,
        },
        meta: {
            filters: {
                ...rawFilters,
            },
        },
    });

};

export const getVerseById = async (req, res) => {

    const { verse_id } = res.locals.dbParams;
    const result = await getVerseByIdServices(verse_id);

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.VERSE, ERROR_CODES.VERSE_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: result,
        links: {
            self: `${req.baseUrl}/${verse_id}`,
            poem: `${V1_RESOURCE_PATHS.POEMS}/${result.poem.id}`,
            poet: `${V1_RESOURCE_PATHS.POETS}/${result.poet.id}`,
            random: `${req.baseUrl}/random`,
        },
    });

};

export const getRandomVerse = async (req, res) => {
    const dbFilters = buildVerseFilters(res.locals.dbParams);
    const rawFilters = buildVerseRawFilters(res.locals.rawParams);
    const result = await getRandomVerseServices(dbFilters);

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.VERSE_NO_MATCH, ERROR_CODES.VERSE_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: result,
        links: {
            self: `${req.baseUrl}/random${buildQuery(rawFilters)}`,
            verse: `${req.baseUrl}/${result.id}`,
            poem: `${V1_RESOURCE_PATHS.POEMS}/${result.poem.id}`,
            poet: `${V1_RESOURCE_PATHS.POETS}/${result.poet.id}`,
        },
        meta: {
            filters: {
                ...rawFilters,
            },
        },
    });

};
