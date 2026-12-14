-- Disposable PostgreSQL fixture only. Never run this script on a real Supabase project.
\set ON_ERROR_STOP on
do $$ begin if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if; if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if; end $$;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to anon,authenticated;
grant usage on schema public to anon,authenticated;
create table public.classroom_teachers(user_id uuid primary key references auth.users(id));
grant select on public.classroom_teachers to authenticated;
create table public.classroom_sessions(id uuid primary key default gen_random_uuid(),teacher_id uuid not null default auth.uid() references public.classroom_teachers(user_id),game_key text not null,label text not null,
 join_code_hash bytea not null unique,max_score integer not null,created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '8 hours',closed_at timestamptz);
alter table public.classroom_sessions enable row level security;
grant select,insert on public.classroom_sessions to authenticated;
create policy s_read on public.classroom_sessions for select to authenticated using (teacher_id=(select auth.uid()));
create policy s_ins on public.classroom_sessions for insert to authenticated with check (teacher_id=(select auth.uid()));
insert into auth.users values ('00000000-0000-4000-8000-00000000000a'),('00000000-0000-4000-8000-00000000000b'),('00000000-0000-4000-8000-00000000000c');
insert into public.classroom_teachers values ('00000000-0000-4000-8000-00000000000a'),('00000000-0000-4000-8000-00000000000b');
\ir ../supabase/anno-mille-classes.sql
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000a',false);
do $$ declare c uuid; s uuid; n int; begin
 insert into public.classroom_classes(name) values('2B') returning id into c;
 insert into public.classroom_classes(name) values('3C');
 begin insert into public.classroom_classes(name) values('2B'); raise exception 'duplicate class accepted'; exception when unique_violation then null; end;
 begin insert into public.classroom_classes(name) values('   '); raise exception 'blank name accepted'; exception when check_violation then null; end;
 begin insert into public.classroom_classes(name,teacher_id) values('X','00000000-0000-4000-8000-00000000000b'); raise exception 'forged teacher_id accepted'; exception when insufficient_privilege then null; end;
 insert into public.classroom_sessions(game_key,label,join_code_hash,max_score) values('anno-mille','2B — lezione 1',sha256('a'),100) returning id into s;
 insert into public.classroom_class_sessions(session_id,class_id) values(s,c);
 update public.classroom_classes set archived_at=now() where id=c;
 select count(*) into n from public.classroom_classes; if n<>2 then raise exception 'own classes %',n; end if;
 begin update public.classroom_classes set teacher_id='00000000-0000-4000-8000-00000000000b' where id=c; raise exception 'teacher_id update accepted'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000b',false);
do $$ declare n int; c uuid; mine uuid; foreign_s uuid; begin
 select count(*) into n from public.classroom_classes; if n<>0 then raise exception 'teacher B sees A classes'; end if;
 select count(*) into n from public.classroom_class_sessions; if n<>0 then raise exception 'teacher B sees A links'; end if;
 update public.classroom_classes set archived_at=null; get diagnostics n=row_count; if n<>0 then raise exception 'B updated A classes'; end if;
 insert into public.classroom_classes(name) values('2B') returning id into mine; -- stesso nome, altro docente: ammesso
 insert into public.classroom_sessions(game_key,label,join_code_hash,max_score) values('anno-mille','B',sha256('b'),100) returning id into foreign_s;
 -- B non può collegare la propria sessione alla classe di A, né una sessione di A alla propria classe
 begin insert into public.classroom_class_sessions(session_id,class_id) select foreign_s,id from (select '00000000-0000-4000-8000-000000000000'::uuid id) x; raise exception 'link to nonexistent class'; exception when foreign_key_violation or insufficient_privilege then null; end;
 reset role; select id into c from public.classroom_classes where name='3C'; set role authenticated;
 perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000b',false);
 begin insert into public.classroom_class_sessions(session_id,class_id) values(foreign_s,c); raise exception 'linked to another teacher class'; exception when insufficient_privilege then null; end;
 begin insert into public.classroom_class_sessions(session_id,class_id) select s.id,mine from (select id from public.classroom_sessions) s limit 1; exception when others then raise exception 'own link failed: %',sqlerrm; end;
end $$;
-- un utente non docente non crea classi
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000c',false);
do $$ begin begin insert into public.classroom_classes(name) values('Z'); raise exception 'non-teacher created class'; exception when insufficient_privilege or foreign_key_violation then null; end; end $$;
reset role;
-- anon non vede nulla
set role anon;
do $$ begin begin perform count(*) from public.classroom_classes; raise exception 'anon reads classes'; exception when insufficient_privilege then null; end;
 begin perform count(*) from public.classroom_class_sessions; raise exception 'anon reads links'; exception when insufficient_privilege then null; end; end $$;
reset role;
-- eliminando la sessione sparisce il collegamento; eliminando la classe anche
delete from public.classroom_sessions where label='2B — lezione 1';
do $$ begin if exists(select 1 from public.classroom_class_sessions where class_id in (select id from public.classroom_classes where teacher_id='00000000-0000-4000-8000-00000000000a')) then raise exception 'link not cascaded'; end if; end $$;
select 'CLASSES-OK' as result;
