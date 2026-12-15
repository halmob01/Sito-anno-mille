-- Disposable PostgreSQL fixture only. Never run this script on a real Supabase project.
\set ON_ERROR_STOP on
do $$ begin if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if; if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if; end $$;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to anon,authenticated;
create table public.classroom_sessions(id uuid primary key default gen_random_uuid(),teacher_id uuid,game_key text not null,label text not null,
 join_code_hash bytea not null unique,max_score integer not null,created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '8 hours',closed_at timestamptz,unique(id,max_score));
create table public.classroom_results(session_id uuid not null,player_id uuid not null,pseudonym text not null,score integer not null check(score>=0),max_score integer not null,received_at timestamptz not null default now(),
 primary key(session_id,player_id),foreign key(session_id,max_score) references public.classroom_sessions(id,max_score) on delete cascade);
\ir ../supabase/classroom-code-submission.sql
\ir ../supabase/anno-mille-save.sql
\ir ../supabase/anno-mille-test-finale.sql
-- idempotente: si può applicare due volte
\ir ../supabase/anno-mille-test-finale.sql
insert into public.classroom_sessions(id,teacher_id,game_key,label,join_code_hash,max_score) values
 ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','anno-mille','A',sha256(convert_to('AAAAAAAAAAAAAAAA','UTF8')),100),
 ('22222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','anno-mille','B',sha256(convert_to('BBBBBBBBBBBBBBBB','UTF8')),100),
 ('33333333-3333-4333-8333-333333333333','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','feudo-ii','Q',sha256(convert_to('CCCCCCCCCCCCCCCC','UTF8')),8);
insert into public.classroom_sessions(teacher_id,game_key,label,join_code_hash,max_score,closed_at) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','anno-mille','chiusa',sha256(convert_to('EEEEEEEEEEEEEEEE','UTF8')),100,now());
set role anon;
do $$ declare p1 uuid:='c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1'; p2 uuid:='c2c2c2c2-c2c2-4c2c-8c2c-c2c2c2c2c2c2'; r jsonb;
begin
 r:=public.anno_mille_test('load','AAAAAAAAAAAAAAAA',p1,'{}');
 if not (r->>'ok')::boolean or r->'answers'<>'{}'::jsonb then raise exception 'empty load %',r; end if;
 if not (public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p1,'{"alias":"Lupo","item":"T2.2","answer":"b","correct":false,"attempts":1}')->>'ok')::boolean then raise exception 'answer refused'; end if;
 perform public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p1,'{"alias":"Lupo","item":"T2.2","answer":"a","correct":true,"attempts":2,"solutionSeen":false}');
 perform public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p1,'{"alias":"Lupo","item":"R1","answer":"Ho costruito il mulino e poi il grano è aumentato."}');
 perform public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p1,'{"alias":"Lupo","item":"T2.1","answer":["a","b","c","d","e","f"],"correct":true,"attempts":1,"solutionSeen":true}');
 -- i tentativi non tornano indietro, la soluzione vista resta vista
 perform public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p1,'{"alias":"Lupo","item":"T2.1","answer":["a","b","c","d","e","f"],"correct":true,"attempts":0,"solutionSeen":false}');
 r:=public.anno_mille_test('load','AAAAAAAAAAAAAAAA',p1,'{}');
 if r->'answers'->'T2.2'->>'answer'<>'a' or (r->'answers'->'T2.2'->>'attempts')::int<>2 then raise exception 'upsert wrong %',r; end if;
 if (r->'answers'->'T2.1'->>'attempts')::int<>1 or not (r->'answers'->'T2.1'->>'solutionSeen')::boolean then raise exception 'attempts or solution lost %',r; end if;
 -- isolamento: altro studente, altra sessione, quiz, sessione chiusa
 if public.anno_mille_test('load','AAAAAAAAAAAAAAAA',p2,'{}')->'answers'<>'{}'::jsonb then raise exception 'other player sees answers'; end if;
 if public.anno_mille_test('load','BBBBBBBBBBBBBBBB',p1,'{}')->'answers'<>'{}'::jsonb then raise exception 'cross-session leak'; end if;
 if (public.anno_mille_test('answer','CCCCCCCCCCCCCCCC',p1,'{"alias":"Lupo","item":"R1","answer":"x"}')->>'ok')::boolean then raise exception 'quiz session writable'; end if;
 if (public.anno_mille_test('answer','EEEEEEEEEEEEEEEE',p1,'{"alias":"Lupo","item":"R1","answer":"x"}')->>'ok')::boolean then raise exception 'closed session writable'; end if;
 -- dati non validi
 if (public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p2,'{"alias":"Volpe","item":"R4","answer":"x"}')->>'ok')::boolean then raise exception 'bad item'; end if;
 if (public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p2,'{"alias":"","item":"R1","answer":"x"}')->>'ok')::boolean then raise exception 'empty alias'; end if;
 if (public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p2,'{"alias":"Volpe","item":"R1","answer":"   "}')->>'ok')::boolean then raise exception 'blank open answer'; end if;
 if (public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p2,'{"alias":"Volpe","item":"R1","answer":["x"]}')->>'ok')::boolean then raise exception 'open answer not text'; end if;
 if (public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p2,jsonb_build_object('alias','Volpe','item','R1','answer',repeat('x',2001)))->>'ok')::boolean then raise exception 'long answer'; end if;
 if (public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p2,'{"alias":"Volpe","item":"T1.1","answer":"land","correct":"yes"}')->>'ok')::boolean then raise exception 'bad correct'; end if;
 if (public.anno_mille_test('drop','AAAAAAAAAAAAAAAA',p2,'{}')->>'ok')::boolean then raise exception 'bad op'; end if;
 perform public.anno_mille_test('answer','AAAAAAAAAAAAAAAA',p2,'{"alias":"Volpe","item":"R2","answer":"Più grano, più persone."}');
end $$;
do $$ begin begin perform count(*) from classroom_private.anno_mille_answers; raise exception 'direct read allowed'; exception when insufficient_privilege then null; end; end $$;
do $$ begin begin perform public.anno_mille_test_teacher('answers','{"id":"11111111-1111-4111-8111-111111111111"}'); raise exception 'anon reads teacher view'; exception when insufficient_privilege then null; end; end $$;
reset role;
-- docente proprietario
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);
do $$ declare r jsonb;
begin
 r:=public.anno_mille_test_teacher('answers','{"id":"11111111-1111-4111-8111-111111111111"}');
 if jsonb_array_length(r->'rows')<>2 or r->'rows'->0->>'alias'<>'Lupo' or r->'rows'->0->'answers'->'R1'->>'answer' not like 'Ho costruito%' then raise exception 'teacher view %',r; end if;
 if not (public.anno_mille_test_teacher('grade','{"id":"11111111-1111-4111-8111-111111111111","player":"c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1","item":"R1","grade":"7","comment":"Buon esempio."}')->>'ok')::boolean then raise exception 'grade refused'; end if;
 if (public.anno_mille_test_teacher('grade','{"id":"11111111-1111-4111-8111-111111111111","player":"c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1","item":"T2.2","grade":"7"}')->>'ok')::boolean then raise exception 'closed item graded'; end if;
 if (public.anno_mille_test_teacher('grade','{"id":"11111111-1111-4111-8111-111111111111","player":"dddddddd-dddd-4ddd-8ddd-dddddddddddd","item":"R1","grade":"7"}')->>'ok')::boolean then raise exception 'unknown player graded'; end if;
 r:=public.anno_mille_test_teacher('answers','{"id":"11111111-1111-4111-8111-111111111111"}');
 if r->'rows'->0->'grades'->'R1'->>'grade'<>'7' then raise exception 'grade not saved %',r; end if;
 -- sessione di un altro docente e sessione del quiz: niente
 if (public.anno_mille_test_teacher('answers','{"id":"22222222-2222-4222-8222-222222222222"}')->>'ok')::boolean then raise exception 'other teacher session'; end if;
 if (public.anno_mille_test_teacher('answers','{"id":"33333333-3333-4333-8333-333333333333"}')->>'ok')::boolean then raise exception 'quiz session'; end if;
end $$;
reset role;
-- lo studente vede il commento
set role anon;
select set_config('request.jwt.claim.sub','',false);
do $$ begin
 if public.anno_mille_test('load','AAAAAAAAAAAAAAAA','c1c1c1c1-c1c1-4c1c-8c1c-c1c1c1c1c1c1','{}')->'comments'->>'R1'<>'Buon esempio.' then raise exception 'comment not visible'; end if;
end $$;
reset role;
-- un altro docente non cancella; il proprietario sì
set role authenticated;
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',false);
do $$ begin if (public.anno_mille_test_teacher('clear','{"id":"11111111-1111-4111-8111-111111111111"}')->>'ok')::boolean then raise exception 'other teacher cleared'; end if; end $$;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);
do $$ begin
 if not (public.anno_mille_test_teacher('clear','{"id":"11111111-1111-4111-8111-111111111111"}')->>'ok')::boolean then raise exception 'clear refused'; end if;
 if jsonb_array_length(public.anno_mille_test_teacher('answers','{"id":"11111111-1111-4111-8111-111111111111"}')->'rows')<>0 then raise exception 'not cleared'; end if;
end $$;
reset role;
-- cancellando la sessione si cancellano le risposte
insert into classroom_private.anno_mille_answers(session_id,player_id,alias,item,answer) values('22222222-2222-4222-8222-222222222222',gen_random_uuid(),'X','R1','"x"');
delete from public.classroom_sessions where id='22222222-2222-4222-8222-222222222222';
do $$ begin if exists(select 1 from classroom_private.anno_mille_answers where session_id='22222222-2222-4222-8222-222222222222') then raise exception 'cascade failed'; end if; end $$;
select 'TEST-FINALE-OK' as result;
