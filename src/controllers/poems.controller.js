import {
    getPoemsList as getPoemListServices,
    getPoemWithLines,
    getPoemContext as getPoemContextServices,
    getRandomPoem as getRandomPoemServices,
    getPoemExplanation as getPoemExplanationServices,
    getPoemAudio as getPoemAudioServices,
    getPoemWithVerses,
} from '../services/poem.service.js';
import { NotFoundError } from '../utils/errors/index.js';
import { ERROR_CODES, NOT_FOUND_MESSAGES } from '../constants/errors.js';
import { RESPONSE_STATUS, V1_RESOURCE_PATHS } from '../constants/http.js';
import { buildQuery } from '../utils/builders/buildMeta.js';
import { buildPoemFilters, buildLineFilters, buildPoemRawFilters, buildLineRawFilters, buildVerseRawFilters, buildVerseFilters } from '../utils/builders/buildFilter.js';

export const getPoemList = async (req, res) => {
    const { limit, offset } = res.locals.dbParams;
    const dbFilters = buildPoemFilters(res.locals.dbParams);
    const rawFilters = buildPoemRawFilters(res.locals.rawParams);
    const result = await getPoemListServices({ ...dbFilters, limit, offset });

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: result.data,
        pagination: result.pagination,
        links: {
            self: `${req.baseUrl}${buildQuery({ ...rawFilters, limit, offset })}`,
            next: result.pagination.has_more ? `${req.baseUrl}${buildQuery({ ...rawFilters, limit, offset: offset + limit })}` : null,
            prev: offset > 0 ? `${req.baseUrl}${buildQuery({ ...rawFilters, limit, offset: Math.max(offset - limit, 0) })}` : null,
            random: `${req.baseUrl}/random${buildQuery(rawFilters)}`,
        },
        meta: {
            filters: {
                ...rawFilters,
            },
        },
    });
};

export const getPoemById = async (req, res) => {
    const { poem_id, limit, offset } = res.locals.dbParams;
    const lineDbFilters = buildLineFilters(res.locals.dbParams);
    const lineRawFilters = buildLineRawFilters(res.locals.rawParams);
    const result = await getPoemWithLines({ limit, offset, ...lineDbFilters });

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.POEM, ERROR_CODES.POEM_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: {
            poem: result.poem,
            lines: result.lines,
        },
        pagination: result.pagination,
        links: {
            self: `${req.baseUrl}/${poem_id}${buildQuery({ limit, offset, ...lineRawFilters })}`,
            lines: `${req.baseUrl}/${poem_id}/lines${buildQuery({ limit, offset, ...lineRawFilters })}`,
            verses: `${req.baseUrl}/${poem_id}/verses`,
            context: `${req.baseUrl}/${poem_id}/context`,
            explanation: result.poem.has_explanation ? `${req.baseUrl}/${poem_id}/explanation` : null,
            audio: result.poem.has_audio ? `${req.baseUrl}/${poem_id}/audio` : null,
            poet: `${V1_RESOURCE_PATHS.POETS}/${result.poem.poet_id}`,
        },
        meta: {
            filters: {
                ...lineRawFilters,
                poem_id: undefined,
            },
        },
    });
};

export const getPoemLines = async (req, res) => {
    const { poem_id, limit, offset } = res.locals.dbParams;    
    const lineDbFilters = buildLineFilters(res.locals.dbParams);
    const lineRawFilters = buildLineRawFilters(res.locals.rawParams);
    const result = await getPoemWithLines({ limit, offset, ...lineDbFilters });
    const nextOffset = offset + limit;
    const prevOffset = Math.max(offset - limit, 0);

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.POEM, ERROR_CODES.POEM_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        poem: result.poem,
        data: result.lines,
        pagination: result.pagination,
        links: {
            self: `${req.baseUrl}/${poem_id}/lines${buildQuery({ limit, offset, ...lineRawFilters })}`,
            next: result.pagination.has_more ? `${req.baseUrl}/${poem_id}/lines${buildQuery({ limit, offset: nextOffset, ...lineRawFilters })}` : null,
            prev: offset > 0 ? `${req.baseUrl}/${poem_id}/lines${buildQuery({ limit, offset: prevOffset, ...lineRawFilters })}` : null,
            poem: `${req.baseUrl}/${poem_id}`,
            context: `${req.baseUrl}/${poem_id}/context`,
            explanation: result.poem.has_explanation ? `${req.baseUrl}/${poem_id}/explanation` : null,
            audio: result.poem.has_audio ? `${req.baseUrl}/${poem_id}/audio` : null,
            verses: `${req.baseUrl}/${poem_id}/verses`,
        },
        meta: {
            filters: {
                ...lineRawFilters,
            },
        },
    });
};

export const getPoemContext = async (req, res) => {
    const { poem_id } = res.locals.dbParams;
    const result = await getPoemContextServices(poem_id);

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.POEM, ERROR_CODES.POEM_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: result,
        links: {
            self: `${req.baseUrl}/${poem_id}/context`,
            poem: `${req.baseUrl}/${poem_id}`,
            lines: `${req.baseUrl}/${poem_id}/lines`,
            verses: `${req.baseUrl}/${poem_id}/verses`,
            explanation: result.poem.has_explanation ? `${req.baseUrl}/${poem_id}/explanation` : null,
            audio: result.poem.has_audio ? `${req.baseUrl}/${poem_id}/audio` : null,
            poet: `${V1_RESOURCE_PATHS.POETS}/${result.poet.id}`,
        },
    });
};

export const getRandomPoem = async (req, res) => {
    const { limit } = res.locals.dbParams;
    const dbFilters = buildPoemFilters(res.locals.dbParams);
    const rawFilters = buildPoemRawFilters(res.locals.rawParams);
    const result = await getRandomPoemServices({ ...dbFilters, limit });

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.POEM_NO_MATCH, ERROR_CODES.POEM_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: {
            poem: result.poem,
            lines: result.lines,
        },
        links: {
            self: `${req.baseUrl}/random${buildQuery(rawFilters)}`,
            poem: `${req.baseUrl}/${result.poem.id}`,
            lines: `${req.baseUrl}/${result.poem.id}/lines`,
            verses: `${req.baseUrl}/${result.poem.id}/verses`,
            context: `${req.baseUrl}/${result.poem.id}/context`,
            explanation: result.poem.has_explanation ? `${req.baseUrl}/${result.poem.id}/explanation` : null,
            audio: result.poem.has_audio ? `${req.baseUrl}/${result.poem.id}/audio` : null,
            poet: `${V1_RESOURCE_PATHS.POETS}/${result.poem.poet_id}`,
        },
        meta: {
            filters: {
                ...rawFilters,
            }, 
        },
    });
};

export const getPoemExplanation = async (req, res) => {
    const { poem_id } = res.locals.dbParams;
    const result = await getPoemExplanationServices(poem_id);

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.POEM, ERROR_CODES.POEM_NOT_FOUND);
    }

    if (!result.explanation) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.EXPLANATION, ERROR_CODES.EXPLANATION_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: result.explanation,
        links: {
            self: `${req.baseUrl}/${poem_id}/explanation`,
            poem: `${req.baseUrl}/${poem_id}`,
            lines: `${req.baseUrl}/${poem_id}/lines`,
            verses: `${req.baseUrl}/${poem_id}/verses`,
            context: `${req.baseUrl}/${poem_id}/context`,
            audio: result.has_audio ? `${req.baseUrl}/${poem_id}/audio` : null,
        },
    });
};

export const getPoemAudio = async (req, res) => {
    const { poem_id } = res.locals.dbParams;
    const result = await getPoemAudioServices(poem_id);

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.POEM, ERROR_CODES.POEM_NOT_FOUND);
    }

    if (!result.audio) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.AUDIO, ERROR_CODES.AUDIO_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        data: result.audio,
        links: {
            self: `${req.baseUrl}/${poem_id}/audio`,
            poem: `${req.baseUrl}/${poem_id}`,
            lines: `${req.baseUrl}/${poem_id}/lines`,
            verses: `${req.baseUrl}/${poem_id}/verses`,
            context: `${req.baseUrl}/${poem_id}/context`,
            explanation: result.has_explanation ? `${req.baseUrl}/${poem_id}/explanation` : null,
        },
    });

};

export const getPoemVerses = async (req, res) => {
    const { poem_id, limit, offset } = res.locals.dbParams;
    const verseDbFilters = buildVerseFilters(res.locals.dbParams);
    const verseRawFilters = buildVerseRawFilters(res.locals.rawParams);
    const result = await getPoemWithVerses({ ...verseDbFilters, limit, offset });

    if (!result) {
        throw new NotFoundError(NOT_FOUND_MESSAGES.POEM, ERROR_CODES.POEM_NOT_FOUND);
    }

    res.json({
        status: RESPONSE_STATUS.SUCCESS,
        poem: result.poem,
        data: result.verses,
        pagination: result.pagination,
        links: {
            self: `${req.baseUrl}/${poem_id}/verses${buildQuery({ ...verseRawFilters, limit, offset })}`,
            next: result.pagination.has_more ? `${req.baseUrl}/${poem_id}/verses${buildQuery({ ...verseRawFilters, limit, offset: offset + limit })}` : null,
            prev: offset > 0 ? `${req.baseUrl}/${poem_id}/verses${buildQuery({ ...verseRawFilters, limit, offset: Math.max(offset - limit, 0) })}` : null,
            poem: `${req.baseUrl}/${poem_id}`,
            lines: `${req.baseUrl}/${poem_id}/lines`,
            context: `${req.baseUrl}/${poem_id}/context`,
            explanation: result.poem.has_explanation ? `${req.baseUrl}/${poem_id}/explanation` : null,
            audio: result.poem.has_audio ? `${req.baseUrl}/${poem_id}/audio` : null,
        },
        meta: {
            filters: {
                ...verseRawFilters,
            },
        },
    });
};