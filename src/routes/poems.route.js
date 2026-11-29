import { Router } from 'express';
import { defineLimit, defineOffset } from '../middleware/pagination.middleware.js';
import { defineId } from '../middleware/identity.middleware.js';
import { defineEra, defineCountry, defineGender, defineQuafia, defineSea, defineTopic, definePoemType, defineLineType } from '../middleware/catalog.middleware.js';
import { defineSort, defineSearchQuery } from '../middleware/meta.middleware.js';
import { getPoemById, getPoemContext, getPoemLines, getPoemList, getRandomPoem, getPoemExplanation, getPoemAudio, getPoemVerses } from '../controllers/poems.controller.js';
import { catchWrapper } from '../utils/catchWrapper.js';
import { POEM_DETAIL_LINES_LIMIT, POEM_LINES_LIMIT, POEMS_LIST_LIMIT, POEM_VERSES_LIMIT } from '../constants/pagination.js';
import { LINE_SEARCH_QUERY_MAX_LENGTH, POEM_SEARCH_QUERY_MAX_LENGTH, VERSE_SEARCH_QUERY_MAX_LENGTH } from '../constants/validation.js';
import { LINES_SORT, POEMS_SORT, VERSES_SORT } from '../constants/sort.js';
import { defineBoolean } from '../middleware/boolean.middleware.js';
import { BOOLEAN_MIDDLEWARE } from '../constants/boolean.js';

const router = new Router();

router.get('/',
    catchWrapper(defineLimit(POEMS_LIST_LIMIT)), catchWrapper(defineOffset()), catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.META)),
    catchWrapper(defineId('poetId', 'poet_id', false)), catchWrapper(defineEra()), catchWrapper(defineCountry()), catchWrapper(defineGender()),
    catchWrapper(defineQuafia()), catchWrapper(defineSea()), catchWrapper(defineTopic()), catchWrapper(defineSort(POEMS_SORT)),
    catchWrapper(definePoemType()), catchWrapper(defineSearchQuery(POEM_SEARCH_QUERY_MAX_LENGTH)),
    catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_AUDIO)), catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_EXPLANATION)),
    catchWrapper(getPoemList),
);

router.get('/random',
    catchWrapper(defineId('poetId', 'poet_id', false)), catchWrapper(defineEra()), catchWrapper(defineCountry()), catchWrapper(defineGender()),
    catchWrapper(defineQuafia()), catchWrapper(defineSea()), catchWrapper(defineTopic()), catchWrapper(defineLimit(POEM_DETAIL_LINES_LIMIT)),
    catchWrapper(definePoemType()), catchWrapper(defineSearchQuery(POEM_SEARCH_QUERY_MAX_LENGTH)),
    catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_AUDIO)), catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_EXPLANATION)),
    catchWrapper(getRandomPoem),
);

router.get('/:id/context',
    catchWrapper(defineId('id', 'poem_id', true)),
    catchWrapper(getPoemContext),
);

router.get('/:id/lines',
    catchWrapper(defineId('id', 'poem_id', true)), catchWrapper(defineLimit(POEM_LINES_LIMIT)), catchWrapper(defineOffset()),
    catchWrapper(defineSort(LINES_SORT)), catchWrapper(defineLineType()), catchWrapper(defineSearchQuery(LINE_SEARCH_QUERY_MAX_LENGTH)),
    catchWrapper(getPoemLines),
);

router.get('/:id/verses',
    catchWrapper(defineId('id', 'poem_id', true)), catchWrapper(defineLimit(POEM_VERSES_LIMIT)), catchWrapper(defineOffset()),
    catchWrapper(defineSort(VERSES_SORT)), catchWrapper(defineSearchQuery(VERSE_SEARCH_QUERY_MAX_LENGTH)),
    catchWrapper(getPoemVerses),
);

router.get('/:id/explanation',
    catchWrapper(defineId('id', 'poem_id', true)),
    catchWrapper(getPoemExplanation),
);

router.get('/:id/audio',
    catchWrapper(defineId('id', 'poem_id', true)),
    catchWrapper(getPoemAudio),
);

router.get('/:id',
    catchWrapper(defineId('id', 'poem_id', true)), catchWrapper(defineLimit(POEM_DETAIL_LINES_LIMIT)), catchWrapper(defineOffset()),
    catchWrapper(getPoemById),
);

export default router;