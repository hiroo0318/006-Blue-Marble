-- 여러 단말로 함께 하기: 방, 자리, 진행 상태와 이를 다루는 함수.
-- 설계는 MULTIPLAYER_DESIGN.md에 있다. 표는 직접 읽거나 쓸 수 없고 아래 함수로만 다룬다.
-- 이 저장소는 공개되어 있으므로 가족의 계정, 이메일, 이름을 이 파일에 적지 않는다.

revoke all on schema bluemarble from public;
grant usage on schema bluemarble to authenticated;

-- 표 ---------------------------------------------------------------------------

create table bluemarble.family (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 18),
  created_at timestamptz not null default now()
);

create table bluemarble.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[0-9]{6}$'),
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  config jsonb not null,
  seat_count smallint not null check (seat_count between 2 and 4),
  host_device uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index rooms_updated_at on bluemarble.rooms (updated_at);

create table bluemarble.devices (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references bluemarble.rooms (id) on delete cascade,
  user_id uuid not null references bluemarble.family (user_id) on delete cascade,
  device_key text not null check (char_length(device_key) between 16 and 80),
  kind text not null check (kind in ('pc', 'phone')),
  last_seen timestamptz not null default now(),
  unique (room_id, user_id, device_key)
);
create index devices_user on bluemarble.devices (user_id);

alter table bluemarble.rooms add constraint rooms_host_device_fkey
  foreign key (host_device) references bluemarble.devices (id) on delete set null;
create index rooms_host_device on bluemarble.rooms (host_device);

create table bluemarble.seats (
  room_id uuid not null references bluemarble.rooms (id) on delete cascade,
  seat smallint not null check (seat between 0 and 3),
  device_id uuid references bluemarble.devices (id) on delete set null,
  name text check (char_length(name) between 1 and 18),
  primary key (room_id, seat)
);
create index seats_device on bluemarble.seats (device_id);

create table bluemarble.games (
  room_id uuid primary key references bluemarble.rooms (id) on delete cascade,
  version integer not null,
  state jsonb not null,
  previous_state jsonb,
  last_action jsonb not null,
  last_device uuid references bluemarble.devices (id) on delete set null,
  actor_seats smallint[] not null
);
create index games_last_device on bluemarble.games (last_device);

alter table bluemarble.family enable row level security;
alter table bluemarble.rooms enable row level security;
alter table bluemarble.devices enable row level security;
alter table bluemarble.seats enable row level security;
alter table bluemarble.games enable row level security;
revoke all on all tables in schema bluemarble from public, anon, authenticated;

-- 안에서만 쓰는 함수 --------------------------------------------------------------
-- 오류는 화면에서 안내 문구로 바꿀 수 있게 정해진 낱말로 돌려준다.

create function bluemarble._family() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from bluemarble.family f where f.user_id = me) then
    raise exception 'NOT_FAMILY';
  end if;
  return me;
end $$;

create function bluemarble._lock_room(p_room uuid) returns bluemarble.rooms
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms;
begin
  select * into r from bluemarble.rooms where id = p_room for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  return r;
end $$;

-- 로그인한 계정과 단말 값이 모두 맞는 단말만 찾는다.
create function bluemarble._device(p_room uuid, p_key text) returns bluemarble.devices
language plpgsql security definer set search_path = '' as $$
declare d bluemarble.devices; me uuid := bluemarble._family();
begin
  select * into d from bluemarble.devices
    where room_id = p_room and user_id = me and device_key = p_key;
  if not found then raise exception 'NOT_IN_ROOM'; end if;
  if d.last_seen < now() - interval '5 seconds' then
    update bluemarble.devices set last_seen = now() where id = d.id;
  end if;
  return d;
end $$;

create function bluemarble._enter(p_room uuid, p_key text, p_kind text) returns bluemarble.devices
language plpgsql security definer set search_path = '' as $$
declare d bluemarble.devices; me uuid := bluemarble._family();
begin
  if p_kind is null or p_kind not in ('pc', 'phone') or p_key is null or char_length(p_key) not between 16 and 80 then
    raise exception 'BAD_DEVICE';
  end if;
  insert into bluemarble.devices (room_id, user_id, device_key, kind) values (p_room, me, p_key, p_kind)
    on conflict (room_id, user_id, device_key) do update set kind = excluded.kind, last_seen = now()
    returning * into d;
  return d;
end $$;

create function bluemarble._check_phone(p_device bluemarble.devices) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_device.kind = 'phone' and
     (select count(*) from bluemarble.seats where device_id = p_device.id) > 1 then
    raise exception 'PHONE_ONE_SEAT';
  end if;
end $$;

-- 빈 자리를 맡는다. 게임이 시작된 뒤에는 게임에 쓰는 이름을 바꾸지 않는다.
create function bluemarble._claim(p_room bluemarble.rooms, p_device bluemarble.devices, p_seats jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare item jsonb; v_name text;
begin
  if p_seats is null or jsonb_typeof(p_seats) <> 'array' or jsonb_array_length(p_seats) > 4 then
    raise exception 'BAD_SEAT';
  end if;
  for item in select value from jsonb_array_elements(p_seats) loop
    if coalesce(item ->> 'seat', '') !~ '^[0-3]$' or (item ->> 'seat')::int >= p_room.seat_count then
      raise exception 'BAD_SEAT';
    end if;
    v_name := nullif(btrim(coalesce(item ->> 'name', '')), '');
    if char_length(v_name) > 18 then raise exception 'BAD_NAME'; end if;
    update bluemarble.seats s
      set device_id = p_device.id, name = case when p_room.status = 'waiting' then v_name else s.name end
      where s.room_id = p_room.id and s.seat = (item ->> 'seat')::int and s.device_id is null;
    if not found then raise exception 'SEAT_TAKEN'; end if;
  end loop;
  perform bluemarble._check_phone(p_device);
end $$;

-- 아는 설정만 골라 저장한다.
create function bluemarble._config(p jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare team boolean; n int; minutes int; names jsonb;
begin
  if p is null or jsonb_typeof(p) <> 'object' or coalesce(p ->> 'mode', '') not in ('solo', 'team') then
    raise exception 'BAD_CONFIG';
  end if;
  team := p ->> 'mode' = 'team';
  if not team and coalesce(p ->> 'count', '') !~ '^[2-4]$' then raise exception 'BAD_CONFIG'; end if;
  n := case when team then 4 else (p ->> 'count')::int end;
  if coalesce(p ->> 'timeLimitMinutes', '20') !~ '^[0-9]{1,3}$' then raise exception 'BAD_CONFIG'; end if;
  minutes := coalesce(p ->> 'timeLimitMinutes', '20')::int;
  names := jsonb_build_array(left(btrim(coalesce(p #>> '{teamNames,0}', '')), 8), left(btrim(coalesce(p #>> '{teamNames,1}', '')), 8));
  return jsonb_build_object('mode', p ->> 'mode', 'count', n, 'teamNames', names,
    'allowTakeover', p -> 'allowTakeover' is distinct from 'false'::jsonb,
    'allowAttackCards', p -> 'allowAttackCards' is distinct from 'false'::jsonb,
    'monopolyVictory', p -> 'monopolyVictory' is distinct from 'false'::jsonb,
    'useTimeLimit', p -> 'useTimeLimit' is not distinct from 'true'::jsonb,
    'timeLimitMinutes', minutes);
end $$;

-- 지금 조작할 수 있는 자리. 방어는 공격받은 땅의 주인, 나머지는 차례인 사람이다.
create function bluemarble._actors(p_state jsonb) returns smallint[]
language plpgsql immutable set search_path = '' as $$
declare result smallint[];
begin
  if p_state ->> 'phase' = 'won' then return '{}'; end if;
  if p_state ->> 'phase' = 'defend' then
    select array_agg((ord - 1)::smallint order by ord) into result
      from jsonb_array_elements(p_state -> 'players') with ordinality as t(player, ord)
      where player -> 'account' = p_state #> '{attack,owner}';
  else
    result := array[(p_state -> 'order' ->> (p_state ->> 'cursor')::int)::smallint];
  end if;
  if result is null or result[1] is null or result[1] not between 0 and jsonb_array_length(p_state -> 'players') - 1 then
    raise exception 'BAD_STATE';
  end if;
  return result;
end $$;

create function bluemarble._check_state(p_state jsonb, p_room bluemarble.rooms) returns void
language plpgsql stable set search_path = '' as $$
begin
  if p_state is null or jsonb_typeof(p_state) <> 'object'
     or octet_length(p_state::text) > 524288
     or jsonb_typeof(p_state -> 'phase') is distinct from 'string'
     or jsonb_typeof(p_state -> 'players') is distinct from 'array'
     or jsonb_typeof(p_state -> 'accounts') is distinct from 'array'
     or jsonb_typeof(p_state -> 'order') is distinct from 'array'
     or coalesce(p_state ->> 'cursor', '') !~ '^[0-3]$' then
    raise exception 'BAD_STATE';
  end if;
  if jsonb_array_length(p_state -> 'players') <> p_room.seat_count
     or jsonb_array_length(p_state -> 'order') <> p_room.seat_count
     or jsonb_array_length(p_state -> 'accounts') <> (case when p_room.config ->> 'mode' = 'team' then 2 else p_room.seat_count end) then
    raise exception 'BAD_STATE';
  end if;
end $$;

-- 신호에는 버전만 넣는다. 이름과 돈은 각 단말이 get_room으로 받아 간다.
create function bluemarble._notify(p_room uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(
    jsonb_build_object('version', coalesce((select version from bluemarble.games where room_id = p_room), 0)),
    'changed', 'bluemarble:' || p_room::text, true);
end $$;

create function bluemarble._touch(p_room uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update bluemarble.rooms set updated_at = now() where id = p_room;
  perform bluemarble._notify(p_room);
end $$;

create function bluemarble._seats(p_room uuid, p_user uuid, p_device uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'seat', s.seat, 'name', s.name, 'taken', s.device_id is not null, 'kind', d.kind,
    'here', coalesce(d.id = p_device, false), 'same_account', coalesce(d.user_id = p_user, false),
    'online', coalesce(d.last_seen > now() - interval '30 seconds', false),
    'away', coalesce(d.last_seen < now() - interval '2 minutes', false)
  ) order by s.seat), '[]'::jsonb)
  from bluemarble.seats s left join bluemarble.devices d on d.id = s.device_id where s.room_id = p_room
$$;

create function bluemarble._snapshot(p_room uuid, p_device bluemarble.devices, p_known integer) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r bluemarble.rooms; g bluemarble.games; host_seen timestamptz; result jsonb;
begin
  select * into r from bluemarble.rooms where id = p_room;
  select * into g from bluemarble.games where room_id = p_room;
  select last_seen into host_seen from bluemarble.devices where id = r.host_device;
  result := jsonb_build_object(
    'room', jsonb_build_object('id', r.id, 'code', r.code, 'status', r.status, 'config', r.config, 'seat_count', r.seat_count,
      'host_away', host_seen is null or host_seen < now() - interval '2 minutes'),
    'me', jsonb_build_object('kind', p_device.kind, 'is_host', r.host_device is not distinct from p_device.id),
    'seats', bluemarble._seats(r.id, p_device.user_id, p_device.id),
    'now', floor(extract(epoch from clock_timestamp()) * 1000)::bigint,
    'game', null);
  if g.room_id is not null then
    result := jsonb_set(result, '{game}', jsonb_build_object('version', g.version, 'actor_seats', to_jsonb(g.actor_seats),
      'last_action', g.last_action, 'can_undo', g.previous_state is not null and g.last_device is not distinct from p_device.id,
      'state', case when p_known is distinct from g.version then g.state end));
  end if;
  return result;
end $$;

create function bluemarble._require_host(p_room bluemarble.rooms, p_device bluemarble.devices) returns void
language plpgsql immutable set search_path = '' as $$
begin
  if p_room.host_device is distinct from p_device.id then raise exception 'NOT_HOST'; end if;
end $$;

revoke all on all functions in schema bluemarble from public, anon, authenticated;
