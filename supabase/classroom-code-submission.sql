
create schema if not exists classroom_private;
revoke all on schema classroom_private from public, anon, authenticated;
grant usage on schema classroom_private to anon;

create unique index classroom_results_alias_idx on public.classroom_results(session_id, lower(btrim(pseudonym)));

create function classroom_private.check_session(p_code text,p_game text)
returns boolean language sql stable security definer set search_path = '' as $$
 select auth.uid() is null and coalesce(p_code ~ '^[0-9A-Fa-f]{16}$',false) and exists (
 select 1 from public.classroom_sessions s
 where s.join_code_hash=pg_catalog.sha256(pg_catalog.convert_to(upper(p_code),'UTF8'))
 and s.game_key=p_game and s.closed_at is null and s.expires_at>now()
 );
$$;
create function classroom_private.submit_result(p_code text,p_game text,p_player uuid,p_alias text,p_score integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare s public.classroom_sessions%rowtype;
begin
 if auth.uid() is not null or p_code is null or p_code !~ '^[0-9A-Fa-f]{16}$'
 or p_player is null or p_alias is null or char_length(btrim(p_alias)) not between 1 and 24
 or p_alias ~ '[[:cntrl:]]' or p_score is null or p_score<0 then return false; end if;
 select * into s from public.classroom_sessions
 where join_code_hash=pg_catalog.sha256(pg_catalog.convert_to(upper(p_code),'UTF8'))
 and game_key=p_game for update;
 if not found or p_score>s.max_score then return false; end if;
 if exists(select 1 from public.classroom_results r where r.session_id=s.id and r.player_id=p_player
 and r.pseudonym=btrim(p_alias) and r.score=p_score) then return true; end if;
 if s.closed_at is not null or s.expires_at<=now() then return false; end if;
 if (select count(*) from public.classroom_results r where r.session_id=s.id)>=60 then return false; end if;
 insert into public.classroom_results(session_id,player_id,pseudonym,score,max_score)
 values(s.id,p_player,btrim(p_alias),p_score,s.max_score) on conflict do nothing;
 return found;
end;
$$;
revoke all on function classroom_private.check_session(text,text), classroom_private.submit_result(text,text,uuid,text,integer) from public, anon, authenticated;
grant execute on function classroom_private.check_session(text,text), classroom_private.submit_result(text,text,uuid,text,integer) to anon;

create function public.classroom_check(p_code text,p_game text)
returns boolean language sql stable security invoker set search_path='' as $$
 select classroom_private.check_session(p_code,p_game);
$$;
create function public.classroom_submit(p_code text,p_game text,p_player uuid,p_alias text,p_score integer)
returns boolean language sql volatile security invoker set search_path='' as $$
 select classroom_private.submit_result(p_code,p_game,p_player,p_alias,p_score);
$$;
revoke all on function public.classroom_check(text,text),public.classroom_submit(text,text,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.classroom_check(text,text),public.classroom_submit(text,text,uuid,text,integer) to anon;
comment on function public.classroom_submit(text,text,uuid,text,integer) is 'Capability-scoped submission: 64-bit random session code, one immutable result per player and alias, at most 60 results, expiration. Client-reported formative score, not tamper-proof.';
