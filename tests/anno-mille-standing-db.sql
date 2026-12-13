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
\ir ../supabase/anno-mille-standing.sql
insert into public.classroom_sessions(game_key,label,join_code_hash,max_score) values
 ('anno-mille','A',sha256(convert_to('AAAAAAAAAAAAAAAA','UTF8')),100),
 ('anno-mille','B',sha256(convert_to('BBBBBBBBBBBBBBBB','UTF8')),100),
 ('feudo-ii','Q',sha256(convert_to('CCCCCCCCCCCCCCCC','UTF8')),8);
set role anon;
do $$ declare i int; r jsonb; names text[]:=array['Lupo','Volpe','Orso','Gufo','Lepre'];scores int[]:=array[80,80,65,50,50];
 p uuid[]:=array['10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000005']::uuid[];
begin
 for i in 1..5 loop
  if not public.classroom_submit('AAAAAAAAAAAAAAAA','anno-mille',p[i],names[i],scores[i]) then raise exception 'submit % failed',i; end if;
 end loop;
 if public.classroom_submit('AAAAAAAAAAAAAAAA','anno-mille',gen_random_uuid(),'Troppo',101) then raise exception 'score above max accepted'; end if;
 -- another class result must never leak into class A
 perform public.classroom_submit('BBBBBBBBBBBBBBBB','anno-mille',gen_random_uuid(),'Altra',99);
 r:=public.classroom_standing('AAAAAAAAAAAAAAAA','anno-mille',p[3]);
 if (r->>'total')::int<>5 or (r->>'position')::int<>3 or (r->>'score')::int<>65 then raise exception 'own standing wrong: %',r; end if;
 if jsonb_array_length(r->'podium')<>3 then raise exception 'podium size: %',r; end if;
 if r->'podium'->0->>'rank'<>'1' or r->'podium'->1->>'rank'<>'1' or r->'podium'->2->>'rank'<>'3' then raise exception 'ties: %',r; end if;
 if r::text like '%Altra%' then raise exception 'cross-class leak'; end if;
 if r::text like '%Gufo%' or r::text like '%Lepre%' then raise exception 'non-podium names exposed: %',r; end if;
 r:=public.classroom_standing('AAAAAAAAAAAAAAAA','anno-mille',p[5]);
 if (r->>'position')::int<>4 then raise exception 'tie position below: %',r; end if;
 r:=public.classroom_standing('AAAAAAAAAAAAAAAA','anno-mille',gen_random_uuid());
 if r->'position' is distinct from 'null'::jsonb and r->>'position' is not null then raise exception 'stranger got a position: %',r; end if;
 if public.classroom_standing('AAAAAAAAAAAAAAAA','feudo-ii',p[1]) is not null then raise exception 'wrong game accepted'; end if;
 if public.classroom_standing('DDDDDDDDDDDDDDDD','anno-mille',p[1]) is not null then raise exception 'unknown code accepted'; end if;
 if public.classroom_standing('not-a-code','anno-mille',p[1]) is not null then raise exception 'malformed code accepted'; end if;
end $$;
-- the anonymous role cannot read the tables directly
do $$ begin
 begin perform count(*) from public.classroom_results; raise exception 'direct read allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'STANDING-OK' as result;
