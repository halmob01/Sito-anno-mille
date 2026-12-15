-- Anno Mille a 30 turni (5 capitoli da 6): il salvataggio in classe accetta fino a 30 turni invece di 20.
-- Da applicare dopo anno-mille-save.sql. Idempotente: cambia solo il limite sul numero di turni; tabella, permessi e
-- funzioni pubbliche restano gli stessi. I salvataggi esistenti (al massimo 20 turni) restano validi.
alter table classroom_private.anno_mille_saves drop constraint if exists anno_mille_saves_turns_check;
alter table classroom_private.anno_mille_saves add constraint anno_mille_saves_turns_check check(turns between 0 and 30);
create or replace function classroom_private.save_game(p_code text,p_game text,p_player uuid,p_data jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare s public.classroom_sessions%rowtype; cmds jsonb; n integer; seed_value integer; old integer; restart boolean;
begin
 if auth.uid() is not null or p_game is distinct from 'anno-mille' or p_code is null or p_code !~ '^[0-9A-Fa-f]{16}$' or p_player is null
  or p_data is null or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>7000 then return false; end if;
 cmds:=p_data->'commands';
 if cmds is null or jsonb_typeof(cmds)<>'array' or jsonb_typeof(p_data->'seed')<>'number' then return false; end if;
 n:=jsonb_array_length(cmds);
 if n>30 then return false; end if;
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
comment on function public.classroom_save_game(text,text,uuid,jsonb) is 'Capability-scoped save of the move list of an Anno Mille game (seed + at most 30 turns); only while the session is open; never goes back unless restart is set.';
