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
\ir ../supabase/anno-mille-save-30.sql
\ir ../supabase/anno-mille-save-30.sql
insert into public.classroom_sessions(game_key,label,join_code_hash,max_score) values
 ('anno-mille','A',sha256(convert_to('AAAAAAAAAAAAAAAA','UTF8')),100),
 ('anno-mille','B',sha256(convert_to('BBBBBBBBBBBBBBBB','UTF8')),100),
 ('feudo-ii','Q',sha256(convert_to('CCCCCCCCCCCCCCCC','UTF8')),8);
insert into public.classroom_sessions(game_key,label,join_code_hash,max_score,closed_at) values ('anno-mille','chiusa',sha256(convert_to('EEEEEEEEEEEEEEEE','UTF8')),100,now());
set role anon;
do $$ declare p1 uuid:=gen_random_uuid(); p2 uuid:=gen_random_uuid(); r jsonb; c3 jsonb:='[{"ids":["sell","feast"],"decision":null},{"ids":["sell","guard"],"decision":"keep"},{"ids":["build-rotation","sell"],"decision":null}]'; c2 jsonb:='[{"ids":["sell","feast"],"decision":null},{"ids":["sell","guard"],"decision":"keep"}]';
begin
 if public.classroom_load_game('AAAAAAAAAAAAAAAA','anno-mille',p1) is not null then raise exception 'load before save'; end if;
 if not public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p1,jsonb_build_object('seed',123,'commands',c3)) then raise exception 'save failed'; end if;
 r:=public.classroom_load_game('AAAAAAAAAAAAAAAA','anno-mille',p1);
 if (r->>'turns')::int<>3 or (r->>'seed')::int<>123 or jsonb_array_length(r->'commands')<>3 then raise exception 'load wrong %',r; end if;
 -- un salvataggio più corto (dispositivo vecchio) non cancella i progressi; con restart si
 if public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p1,jsonb_build_object('seed',123,'commands',c2)) then raise exception 'rollback of progress accepted'; end if;
 if (public.classroom_load_game('AAAAAAAAAAAAAAAA','anno-mille',p1)->>'turns')::int<>3 then raise exception 'progress lost'; end if;
 if not public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p1,jsonb_build_object('seed',123,'commands','[]'::jsonb,'restart',true)) then raise exception 'restart refused'; end if;
 if (public.classroom_load_game('AAAAAAAAAAAAAAAA','anno-mille',p1)->>'turns')::int<>0 then raise exception 'restart not applied'; end if;
 -- isolamento: altro giocatore, altra classe, altro gioco, codice sbagliato
 if public.classroom_load_game('AAAAAAAAAAAAAAAA','anno-mille',p2) is not null then raise exception 'other player sees save'; end if;
 perform public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p1,jsonb_build_object('seed',123,'commands',c3));
 if public.classroom_load_game('BBBBBBBBBBBBBBBB','anno-mille',p1) is not null then raise exception 'cross-class leak'; end if;
 if public.classroom_load_game('AAAAAAAAAAAAAAAA','feudo-ii',p1) is not null then raise exception 'wrong game'; end if;
 if public.classroom_load_game('not-a-code','anno-mille',p1) is not null then raise exception 'malformed code'; end if;
 if public.classroom_save_game('CCCCCCCCCCCCCCCC','feudo-ii',p1,jsonb_build_object('seed',1,'commands','[]'::jsonb)) then raise exception 'quiz session writable'; end if;
 -- sessione chiusa: niente salvataggi né letture
 if public.classroom_save_game('EEEEEEEEEEEEEEEE','anno-mille',p1,jsonb_build_object('seed',1,'commands','[]'::jsonb)) then raise exception 'closed session writable'; end if;
 -- dati non validi
 if public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p2,jsonb_build_object('seed',1,'commands',(select jsonb_agg(jsonb_build_object('ids','[]'::jsonb)) from generate_series(1,31)))) then raise exception '31 turns accepted'; end if;
 -- partita completa di 30 turni (5 capitoli da 6), con ordini dai nomi lunghi
 if not public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p2,jsonb_build_object('seed',2147483000,'commands',(select jsonb_agg(jsonb_build_object('ids',jsonb_build_array('build-housing2','merchants'),'decision','welcome')) from generate_series(1,30)))) then raise exception '30 turns refused'; end if;
 if (public.classroom_load_game('AAAAAAAAAAAAAAAA','anno-mille',p2)->>'turns')::int<>30 then raise exception '30 turns not stored'; end if;
 if public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p2,'{"seed":1,"commands":[{"ids":"x"}]}') then raise exception 'bad ids accepted'; end if;
 if public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p2,'{"seed":"x","commands":[]}') then raise exception 'bad seed accepted'; end if;
 if public.classroom_save_game('AAAAAAAAAAAAAAAA','anno-mille',p2,jsonb_build_object('seed',1,'commands','[]'::jsonb,'pad',repeat('x',8000))) then raise exception 'oversized accepted'; end if;
end $$;
do $$ begin begin perform count(*) from classroom_private.anno_mille_saves; raise exception 'direct read allowed'; exception when insufficient_privilege then null; end; end $$;
reset role;
select 'SAVE-OK' as result;
