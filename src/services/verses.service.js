import { prismaClient } from '../database/prismaClient.js';
import { getCachedCount } from '../utils/cache/count.js';
import { randomSkip } from '../utils/randomSkip.js';
import { ValidationError } from '../utils/errors/ApiError.js';
import { DEFAULT_COUNT_TTL_SECONDS } from '../constants/cache.js';
import { ENTITY_KEYS } from '../constants/domain.js';
import { VERSES_SORT } from '../constants/sort.js';
import { VERSE_BASE_SELECT, POEM_BASE_SELECT, POET_BASE_SELECT } from '../constants/select.js';
import { mapPoemBase, mapPoemVerseBase, mapPoetBase } from '../utils/mappers.js';
import { buildPagination } from '../utils/builders/buildMeta.js';
import { buildVerseWhere } from '../utils/builders/buildWhere.js';
import { ERROR_CODES, NOT_FOUND_MESSAGES } from '../constants/errors.js';

const VERSE_SELECT = {
    ...VERSE_BASE_SELECT,
    poems: {
        select: POEM_BASE_SELECT,
    },
    poets: {
        select: POET_BASE_SELECT,
    },
};

const mapPoemVerse = (line) => ({
    ...mapPoemVerseBase(line),
    poem: mapPoemBase(line.poems),
    poet: mapPoetBase(line.poets),
});

export const getVersesList = async ({ limit, offset, meta, q, sort, ...filters }) => {
    const where = buildVerseWhere({ q, ...filters });

    const shouldRunCount = !q || meta;
    const total = shouldRunCount ? await getCachedCount(ENTITY_KEYS.POEMS_VERSES, DEFAULT_COUNT_TTL_SECONDS, where) : null;

    if (total !== null && total > 0 && offset >= total) {
        throw new ValidationError(NOT_FOUND_MESSAGES.OFFSET_NOT_FOUND, ERROR_CODES.OFFSET_EXCEEDS_TOTAL);
    }

    const fetchLimit = shouldRunCount ? limit : limit + 1;
    const data = total === 0 ? [] : await prismaClient.poemsVerses.findMany({
        where,
        orderBy: [(VERSES_SORT.get(sort) ?? VERSES_SORT.get('poem_id')), VERSES_SORT.get('id')],
        skip: offset,
        take: fetchLimit,
        select: VERSE_SELECT,
    });

    let hasMore = null;
    let resultData = data;
    if (!shouldRunCount && data.length > limit) {
        hasMore = true;
        resultData = data.slice(0, limit);
    } else if (!shouldRunCount) {
        hasMore = false;
    }

    const pagination = buildPagination(offset, limit, total);
    if (!shouldRunCount) {
        pagination.has_more = hasMore;
    }

    return {
        data: resultData.map(mapPoemVerse),
        pagination,
    };
};

export const getVerseById = async (verse_id) => {
    const verse = await prismaClient.poemsVerses.findUnique({
        where: { id: verse_id },
        select: VERSE_SELECT,
    });
    return verse ? mapPoemVerse(verse) : null;
};

export const getRandomVerse = async (filters) => {

    const where = buildVerseWhere(filters);
    const total = await getCachedCount(ENTITY_KEYS.POEMS_VERSES, DEFAULT_COUNT_TTL_SECONDS, where);

    if (total === 0) return null;

    const verse = await prismaClient.poemsVerses.findFirst({
        where,
        skip: randomSkip(total),
        orderBy: VERSES_SORT.get('id'),
        select: VERSE_SELECT,
    });

    return verse ? mapPoemVerse(verse) : null;
};