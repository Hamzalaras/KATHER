

CREATE MATERIALIZED VIEW poems_verses AS
SELECT
    l1.id AS id,
    CASE
        WHEN l1.line_type = 1 AND l2.id IS NOT NULL 
            THEN l1.content || ' ' || l2.content
        ELSE l1.content 
    END AS verse,
    CASE
        WHEN l1.line_type = 1 AND l2.id IS NOT NULL 
            THEN l1.content_nd || ' ' || l2.content_nd
        ELSE l1.content_nd 
    END AS verse_nd,
    (l1.line_type = 3) AS is_free_verse,
    l1.poem_id,
    l1.poet_id,
    ROW_NUMBER() OVER (PARTITION BY l1.poem_id ORDER BY l1."order")::int AS "order",
    l1.created_at
FROM "PoemsLines" l1
LEFT JOIN "PoemsLines" l2 
    ON l1.poem_id = l2.poem_id 
    AND l2."order" = l1."order" + 1 
    AND l2.line_type = 2
WHERE l1.line_type IN (1, 3);

CREATE UNIQUE INDEX idx_poems_verses_id ON poems_verses (id);

CREATE INDEX idx_poems_verses_verse_trgm ON poems_verses USING gin (verse gin_trgm_ops);
CREATE INDEX idx_poems_verses_verse_nd_trgm ON poems_verses USING gin (verse_nd gin_trgm_ops);

CREATE INDEX idx_poems_verses_poem_order ON poems_verses (poem_id, "order");
CREATE INDEX idx_poems_verses_poet_order ON poems_verses (poet_id, "order");