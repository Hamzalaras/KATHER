
const META_SELECT = {
    id: true,
    name_en: true,
    name_ar: true,
};

export const POET_BASE_SELECT = {
    id: true,
    name_en: true,
    name_ar: true,
    eras: { select: META_SELECT },
    countries: { select: META_SELECT },
    gender: true,
    created_at: true,
    _count: {
        select: {
            poems: true,
        },
    },
};

export const POEM_BASE_SELECT = {
    id: true,
    name: true,
    poet_id: true,
    topics: { select: META_SELECT },
    poemsTypes: { select: META_SELECT },
    seas: { select: META_SELECT },
    quawafi: { select: META_SELECT },
    created_at: true,
    _count: {
        select: {
            poemsLines: true,
            poemsVerses: true,
        },
    },
    poemExplanations: { select: { poem_id: true, } },
    poemAudio: { select: { poem_id: true, } },
};

export const POEM_SELECT = {
    ...POEM_BASE_SELECT,
    poets: {
        select: POET_BASE_SELECT,
    },
};

export const POEM_EXPLANATION_SELECT = {
    id: true,
    poem_id: true,
    general_idea: true,
    themes: true,
    styles: true,
    summary: true,
    raw_text: true,
    created_at: true,
};

export const POEM_AUDIO_SELECT = {
    id: true,
    poem_id: true,
    audio_url: true,
    duration: true,
    created_at: true,
};

export const LINE_BASE_SELECT = {
    id: true,
    content: true,
    content_nd: true,
    line_type: true,
    order: true,
    created_at: true,
};

export const VERSE_BASE_SELECT = {
    id: true,
    verse: true,
    verse_nd: true,
    order: true,
    is_free_verse: true,
    created_at: true,
};