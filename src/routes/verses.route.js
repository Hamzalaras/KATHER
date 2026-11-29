import { Router } from 'express';
import { defineLimit, defineOffset } from '../middleware/pagination.middleware.js';
import { defineId } from '../middleware/identity.middleware.js';
import { defineCountry, defineEra, defineGender, defineQuafia, defineSea, defineTopic, definePoemType } from '../middleware/catalog.middleware.js';
import { defineSearchQuery, defineSort } from '../middleware/meta.middleware.js';
import { getVerseList, getVerseById, getRandomVerse } from '../controllers/verses.controller.js';
import { catchWrapper } from '../utils/catchWrapper.js';
import { VERSES_LIST_LIMIT } from '../constants/pagination.js';
import { VERSE_SEARCH_QUERY_MAX_LENGTH } from '../constants/validation.js';
import { VERSES_SORT } from '../constants/sort.js';
import { defineBoolean } from '../middleware/boolean.middleware.js';
import { BOOLEAN_MIDDLEWARE } from '../constants/boolean.js';

const router = new Router();

router.get('/',
    catchWrapper(defineOffset()), catchWrapper(defineLimit(VERSES_LIST_LIMIT)), catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.META)),
    catchWrapper(defineId('poetId', 'poet_id', false)), catchWrapper(defineId('poemId', 'poem_id', false)),catchWrapper(defineSort(VERSES_SORT)),
    catchWrapper(defineEra()), catchWrapper(defineCountry()), catchWrapper(defineGender()),
    catchWrapper(defineQuafia()), catchWrapper(defineSea()), catchWrapper(defineTopic()), 
    catchWrapper(definePoemType()), catchWrapper(defineSearchQuery(VERSE_SEARCH_QUERY_MAX_LENGTH)),
    catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_AUDIO)), catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_EXPLANATION)),
    catchWrapper(getVerseList),
);

router.get('/random',
    catchWrapper(defineId('poetId', 'poet_id', false)), catchWrapper(defineId('poemId', 'poem_id', false)),
    catchWrapper(defineEra()), catchWrapper(defineCountry()), catchWrapper(defineGender()),
    catchWrapper(defineQuafia()), catchWrapper(defineSea()), catchWrapper(defineTopic()), 
    catchWrapper(definePoemType()), catchWrapper(defineSearchQuery(VERSE_SEARCH_QUERY_MAX_LENGTH)),
    catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_AUDIO)), catchWrapper(defineBoolean(BOOLEAN_MIDDLEWARE.HAS_EXPLANATION)),
    catchWrapper(getRandomVerse),
);

router.get('/:id',
    catchWrapper(defineId('id', 'verse_id', true)),
    catchWrapper(getVerseById),
);


export default router;