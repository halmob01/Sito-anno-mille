-- Anno Mille: posizione dello studente e podio, visibili a chi conosce il codice della sessione.
-- Applicato alla produzione il 14 dicembre 2026 con l'autorizzazione del docente (migrazione anno_mille_classroom_standing).
-- Stesso schema di classroom_check / classroom_submit: funzione privata security definer, wrapper pubblico security invoker.
-- Espone solo pseudonimo e punteggio dei primi tre e la posizione del chiamante; niente elenco completo.
create function classroom_private.standing(p_code text,p_game text,p_player uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s public.classroom_sessions%rowtype; mine integer; pos integer; total integer; podium jsonb;
begin
 if auth.uid() is not null or p_code is null or p_code !~ '^[0-9A-Fa-f]{16}$' or p_player is null then return null; end if;
 select * into s from public.classroom_sessions
 where join_code_hash=pg_catalog.sha256(pg_catalog.convert_to(upper(p_code),'UTF8')) and game_key=p_game;
 if not found then return null; end if;
 select count(*) into total from public.classroom_results where session_id=s.id;
 select score into mine from public.classroom_results where session_id=s.id and player_id=p_player;
 if mine is not null then
  select 1+count(*) into pos from public.classroom_results where session_id=s.id and score>mine;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('rank',q.rank,'alias',q.pseudonym,'score',q.score) order by q.rank,q.pseudonym),'[]'::jsonb) into podium
 from (select pseudonym,score,rank() over (order by score desc) as rank from public.classroom_results where session_id=s.id) q
 where q.rank<=3;
 return jsonb_build_object('total',total,'position',pos,'score',mine,'podium',podium,'open',s.closed_at is null and s.expires_at>now());
end;
$$;
revoke all on function classroom_private.standing(text,text,uuid) from public,anon,authenticated;
grant execute on function classroom_private.standing(text,text,uuid) to anon;
create function public.classroom_standing(p_code text,p_game text,p_player uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select classroom_private.standing(p_code,p_game,p_player);
$$;
revoke all on function public.classroom_standing(text,text,uuid) from public,anon,authenticated;
grant execute on function public.classroom_standing(text,text,uuid) to anon;
comment on function public.classroom_standing(text,text,uuid) is 'Capability-scoped: given the session code, returns the caller own rank and the top three (rank, pseudonym, score). Pseudonyms of the podium are visible to anyone holding the class code.';
