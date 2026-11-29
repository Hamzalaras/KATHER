export const ENTITY_KEYS = {
	POETS: 'poets',
	POEMS: 'poems',
	POEMS_LINES: 'poemsLines',
	POEMS_VERSES: 'poemsVerses',
};

export const GENDERS = new Set([
	'male', 'female',
]);

export const LINE_TYPE_VALUES = new Set([
	0, 1, 2, 3,
]);

export const UNSET_VALUES = new Set([
	'unset', 'null', 'undefined', 'false', '',
]);

export const SET_VALUES = new Set([
	'full', 'all', 'true', 'any',
]);

export const RELATED_ITEMS_LIMIT = 5;
