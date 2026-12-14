-- Anno Mille: salvataggio della partita in classe (riprendere da un altro dispositivo, o ricominciare).
-- Stesso schema di classroom_check / classroom_submit: tabella nello schema chiuso, funzione privata security definer,
-- wrapper pubblico security invoker solo per anon. Si conserva solo la sequenza delle scelte (seme + ordini), che basta a
-- ricostruire la partita; niente nomi, niente dati personali. L'accesso è legato al codice della sessione e all'identità
-- derivata da pseudonimo e PIN: con un PIN di 4 cifre protegge dagli errori e dagli scherzi, non da un attacco deciso.
create table classroom_private.anno_mille_saves(
 session_id uuid not null references public.classroom_sessions(id) on delete cascade,
 player_id uuid not null,
 seed integer not null check(seed between 1 and 2147483647),
 turns integer not null check(turns between 0 and 20),
 commands jsonb not null check(jsonb_typeof(commands)='array' and octet_length(commands::text)<=6000),
 updated_at timestamptz not null default now(),
 primary key(session_id,player_id)
);
alter table classroom_private.anno_mille_saves enable row level security;
revoke all on classroom_private.anno_mille_saves from public,anon,authenticated;

create function classroom_private.save_game(p_code text,p_game text,p_player uuid,p_data jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare s public.classroom_sessions%rowtype; cmds jsonb; n integer; seed_value integer; old integer; restart boolean;
begin
 if auth.uid() is not null or p_game is distinct from 'anno-mille' or p_code is null or p_code !~ '^[0-9A-Fa-f]{16}$' or p_player is null
  or p_data is null or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>7000 then return false; end if;
 cmds:=p_data->'commands';
 if cmds is null or jsonb_typeof(cmds)<>'array' or jsonb_typeof(p_data->'seed')<>'number' then return false; end if;
 n:=jsonb_array_length(cmds);
 if n>20 then return false; end if;
 if exists(select 1 from jsonb_array_elements(cmds) c where jsonb_typeof(c)<>'object' or jsonb_typeof(c->'ids')<>'array' or jsonb_array_length(c->'ids')>3) then return false; end if;
 seed_value:=(p_data->>'seed')::integer;
 restart:=coalesce((p_data->>'restart')::boolean,false);
 select * into s from public.classroom_sessions
 where join_code_hash=pg_catalog.sha256(pg_catalog.convert_to(upper(p_code),'UTF8')) and game_key=p_game
 and closed_at is null and expires_at>now() for update;
 if not found then return false; end if;
 select turns into old from classroom_private.anno_mille_saves where session_id=s.id and player_id=p_player;
 if old is null and (select count(*) from classroom_private.anno_mille_saves where session_id=s.id)>=100 then return false; end if;
 if old is not null and not restart and n<old then return false; end if;
 insert into classroom_private.anno_mille_saves(session_id,player_id,seed,turns,commands)
 values(s.id,p_player,seed_value,n,cmds)
 on conflict(session_id,player_id) do update set seed=excluded.seed,turns=excluded.turns,commands=excluded.commands,updated_at=now();
 return true;
end;
$$;
create function classroom_private.load_game(p_code text,p_game text,p_player uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s public.classroom_sessions%rowtype; r classroom_private.anno_mille_saves%rowtype;
begin
 if auth.uid() is not null or p_game is distinct from 'anno-mille' or p_code is null or p_code !~ '^[0-9A-Fa-f]{16}$' or p_player is null then return null; end if;
 select * into s from public.classroom_sessions
 where join_code_hash=pg_catalog.sha256(pg_catalog.convert_to(upper(p_code),'UTF8')) and game_key=p_game
 and closed_at is null and expires_at>now();
 if not found then return null; end if;
 select * into r from classroom_private.anno_mille_saves where session_id=s.id and player_id=p_player;
 if not found then return null; end if;
 return jsonb_build_object('seed',r.seed,'turns',r.turns,'commands',r.commands,'updated',r.updated_at);
end;
$$;
revoke all on function classroom_private.save_game(text,text,uuid,jsonb),classroom_private.load_game(text,text,uuid) from public,anon,authenticated;
grant execute on function classroom_private.save_game(text,text,uuid,jsonb),classroom_private.load_game(text,text,uuid) to anon;
create function public.classroom_save_game(p_code text,p_game text,p_player uuid,p_data jsonb)
returns boolean language sql volatile security invoker set search_path='' as $$
 select classroom_private.save_game(p_code,p_game,p_player,p_data);
$$;
create function public.classroom_load_game(p_code text,p_game text,p_player uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select classroom_private.load_game(p_code,p_game,p_player);
$$;
revoke all on function public.classroom_save_game(text,text,uuid,jsonb),public.classroom_load_game(text,text,uuid) from public,anon,authenticated;
grant execute on function public.classroom_save_game(text,text,uuid,jsonb),public.classroom_load_game(text,text,uuid) to anon;
comment on function public.classroom_save_game(text,text,uuid,jsonb) is 'Capability-scoped save of the move list of an Anno Mille game (seed + at most 20 turns); only while the session is open; never goes back unless restart is set.';
