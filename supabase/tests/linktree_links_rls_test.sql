BEGIN;
SELECT plan(20);

INSERT INTO public.linktree_links (id, title, url, is_active, sort_order)
VALUES (
	'00000000-0000-4000-8000-000000000099',
	'Hidden test link',
	'https://example.com/hidden',
	false,
	99
);

SELECT ok(has_table_privilege('anon', 'public.linktree_links', 'SELECT'), 'anon can read linktree');
SELECT ok(NOT has_table_privilege('anon', 'public.linktree_links', 'INSERT'), 'anon cannot insert links');
SELECT ok(NOT has_table_privilege('anon', 'public.linktree_links', 'UPDATE'), 'anon cannot update links');
SELECT ok(NOT has_table_privilege('anon', 'public.linktree_links', 'DELETE'), 'anon cannot delete links');
SELECT ok(has_table_privilege('authenticated', 'public.linktree_links', 'SELECT'), 'authenticated can read links');
SELECT ok(has_table_privilege('authenticated', 'public.linktree_links', 'INSERT'), 'authenticated has insert grant for RLS to control');
SELECT ok(has_table_privilege('authenticated', 'public.linktree_links', 'UPDATE'), 'authenticated has update grant for RLS to control');
SELECT ok(has_table_privilege('authenticated', 'public.linktree_links', 'DELETE'), 'authenticated has delete grant for RLS to control');

SET LOCAL ROLE anon;
SELECT results_eq(
	$$SELECT title FROM public.linktree_links WHERE id = '00000000-0000-4000-8000-000000000001'$$,
	ARRAY['Website']::text[],
	'anon can read the seeded website link'
);
SELECT is_empty(
	$$SELECT id FROM public.linktree_links WHERE id = '00000000-0000-4000-8000-000000000099'$$,
	'anon cannot read inactive links'
);
SELECT throws_ok(
	$$INSERT INTO public.linktree_links (title, url) VALUES ('Anon link', 'https://example.com')$$,
	'42501', NULL, 'anon cannot insert links'
);
SELECT is_empty(
	$$UPDATE public.linktree_links SET title = 'Changed by anon' WHERE id = '00000000-0000-4000-8000-000000000001' RETURNING id$$,
	'anon cannot update links'
);
SELECT results_eq(
	$$SELECT title FROM public.linktree_links WHERE id = '00000000-0000-4000-8000-000000000001'$$,
	ARRAY['Website']::text[],
	'anon update leaves the website link unchanged'
);
SELECT is_empty(
	$$DELETE FROM public.linktree_links WHERE id = '00000000-0000-4000-8000-000000000001' RETURNING id$$,
	'anon cannot delete links'
);
SELECT results_eq(
	$$SELECT title FROM public.linktree_links WHERE id = '00000000-0000-4000-8000-000000000001'$$,
	ARRAY['Website']::text[],
	'anon delete leaves the website link unchanged'
);

RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT results_eq(
	$$SELECT title FROM public.linktree_links WHERE id = '00000000-0000-4000-8000-000000000001'$$,
	ARRAY['Website']::text[],
	'signed-in non-admin can read public links'
);
SELECT throws_ok(
	$$INSERT INTO public.linktree_links (title, url) VALUES ('Member link', 'https://example.com')$$,
	'42501', NULL, 'signed-in non-admin cannot insert links'
);
SELECT is_empty(
	$$UPDATE public.linktree_links SET title = 'Changed by member' WHERE id = '00000000-0000-4000-8000-000000000001' RETURNING id$$,
	'signed-in non-admin cannot update links'
);
SELECT is_empty(
	$$DELETE FROM public.linktree_links WHERE id = '00000000-0000-4000-8000-000000000001' RETURNING id$$,
	'signed-in non-admin cannot delete links'
);

RESET ROLE;
SELECT ok(
	EXISTS (
		SELECT 1 FROM pg_policies
		WHERE schemaname = 'public'
			AND tablename = 'linktree_links'
			AND policyname = 'admins manage linktree links'
			AND cmd = 'ALL'
	),
	'an admin-only management policy exists'
);

SELECT * FROM finish();
ROLLBACK;
