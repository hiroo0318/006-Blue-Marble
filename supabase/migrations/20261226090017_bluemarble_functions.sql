-- 20261226085920_bluemarble_tables.sql 다음에 적용한다.

-- 화면에서 부르는 함수 -------------------------------------------------------------

create function bluemarble.get_me(p_device_key text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare f bluemarble.family;
begin
  select * into f from bluemarble.family where user_id = auth.uid();
  if not found then return jsonb_build_object('family', false); end if;
  return jsonb_build_object('family', true, 'name', f.name, 'rooms', coalesce((
    select jsonb_agg(jsonb_build_object('id', r.id, 'code', r.code, 'status', r.status,
        'here', x.here, 'seats', x.seats) order by r.updated_at desc)
    from (
      select d.room_id, bool_or(d.device_key is not distinct from p_device_key) as here, count(s.seat) as seats
      from bluemarble.devices d left join bluemarble.seats s on s.device_id = d.id
      where d.user_id = f.user_id group by d.room_id
    ) x join bluemarble.rooms r on r.id = x.room_id where r.status <> 'finished'), '[]'::jsonb));
end $$;

create function bluemarble.create_room(p_config jsonb, p_seats jsonb, p_device_key text, p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; c jsonb;
begin
  perform bluemarble._family();
  c := bluemarble._config(p_config);
  for attempt in 1..30 loop
    insert into bluemarble.rooms (code, config, seat_count)
      values (lpad(floor(random() * 1000000)::int::text, 6, '0'), c, (c ->> 'count')::smallint)
      on conflict (code) do nothing returning * into r;
    exit when r.id is not null;
  end loop;
  if r.id is null then raise exception 'NO_CODE'; end if;
  insert into bluemarble.seats (room_id, seat) select r.id, n from generate_series(0, r.seat_count - 1) n;
  d := bluemarble._enter(r.id, p_device_key, p_kind);
  update bluemarble.rooms set host_device = d.id where id = r.id;
  perform bluemarble._claim(r, d, p_seats);
  if d.kind = 'phone' and not exists (select 1 from bluemarble.seats where device_id = d.id) then
    raise exception 'BAD_SEAT';
  end if;
  return bluemarble._snapshot(r.id, d, null);
end $$;

create function bluemarble.find_room(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r bluemarble.rooms; me uuid := bluemarble._family();
begin
  select * into r from bluemarble.rooms where code = p_code and status <> 'finished';
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  return jsonb_build_object('id', r.id, 'code', r.code, 'status', r.status, 'config', r.config,
    'seat_count', r.seat_count, 'seats', bluemarble._seats(r.id, me, null));
end $$;

create function bluemarble.join_room(p_code text, p_seats jsonb, p_device_key text, p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices;
begin
  perform bluemarble._family();
  select * into r from bluemarble.rooms where code = p_code and status <> 'finished' for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if p_seats is null or jsonb_typeof(p_seats) <> 'array' or jsonb_array_length(p_seats) = 0 then raise exception 'BAD_SEAT'; end if;
  d := bluemarble._enter(r.id, p_device_key, p_kind);
  perform bluemarble._claim(r, d, p_seats);
  if r.host_device is null then update bluemarble.rooms set host_device = d.id where id = r.id; end if;
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, null);
end $$;

-- 같은 계정의 다른 단말에서 하던 자리를 이 단말로 옮긴다.
create function bluemarble.move_seats(p_room uuid, p_device_key text, p_kind text, p_seats integer[] default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; me uuid := bluemarble._family(); moved int; old_id uuid;
begin
  r := bluemarble._lock_room(p_room);
  if not exists (select 1 from bluemarble.devices where room_id = r.id and user_id = me) then raise exception 'NOT_IN_ROOM'; end if;
  d := bluemarble._enter(r.id, p_device_key, p_kind);
  update bluemarble.seats s set device_id = d.id from bluemarble.devices o
    where s.room_id = r.id and o.id = s.device_id and o.user_id = me and o.id <> d.id
      and (p_seats is null or s.seat = any (p_seats));
  get diagnostics moved = row_count;
  if moved = 0 then raise exception 'BAD_SEAT'; end if;
  perform bluemarble._check_phone(d);
  -- 자리가 남지 않은 이전 단말은 내보내고, 하던 역할과 되돌리기를 이 단말이 이어받는다.
  for old_id in select o.id from bluemarble.devices o where o.room_id = r.id and o.user_id = me and o.id <> d.id
      and not exists (select 1 from bluemarble.seats s where s.device_id = o.id) loop
    update bluemarble.rooms set host_device = d.id where id = r.id and host_device = old_id;
    update bluemarble.games set last_device = d.id where room_id = r.id and last_device = old_id;
    delete from bluemarble.devices where id = old_id;
  end loop;
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, null);
end $$;

create function bluemarble.take_seat(p_room uuid, p_device_key text, p_seat integer, p_name text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  perform bluemarble._require_host(r, d);
  if d.kind <> 'pc' then raise exception 'PHONE_ONE_SEAT'; end if;
  perform bluemarble._claim(r, d, jsonb_build_array(jsonb_build_object('seat', p_seat, 'name', p_name)));
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, null);
end $$;

create function bluemarble.release_seat(p_room uuid, p_device_key text, p_seat integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; o bluemarble.devices;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  perform bluemarble._require_host(r, d);
  select dev.* into o from bluemarble.seats s join bluemarble.devices dev on dev.id = s.device_id
    where s.room_id = r.id and s.seat = p_seat;
  if not found then raise exception 'BAD_SEAT'; end if;
  if o.id = d.id or o.last_seen >= now() - interval '2 minutes' then raise exception 'STILL_HERE'; end if;
  update bluemarble.seats set device_id = null, name = case when r.status = 'waiting' then null else name end
    where room_id = r.id and seat = p_seat;
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, null);
end $$;

create function bluemarble.leave_room(p_room uuid, p_device_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; next_host uuid;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  if r.status = 'waiting' then update bluemarble.seats set name = null where device_id = d.id; end if;
  delete from bluemarble.devices where id = d.id;
  if r.host_device = d.id then
    select id into next_host from bluemarble.devices where room_id = r.id order by last_seen desc limit 1;
    if next_host is null and r.status = 'waiting' then
      delete from bluemarble.rooms where id = r.id;
      return;
    end if;
    update bluemarble.rooms set host_device = next_host where id = r.id;
  end if;
  perform bluemarble._touch(r.id);
end $$;

create function bluemarble.claim_host(p_room uuid, p_device_key text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  if r.host_device is distinct from d.id then
    if exists (select 1 from bluemarble.devices where id = r.host_device and last_seen >= now() - interval '2 minutes') then
      raise exception 'STILL_HERE';
    end if;
    update bluemarble.rooms set host_device = d.id where id = r.id;
    perform bluemarble._touch(r.id);
  end if;
  return bluemarble._snapshot(r.id, d, null);
end $$;

-- 처음 시작과 같은 방의 새 게임에 함께 쓴다. 처음에는 p_version이 0이다.
create function bluemarble.start_game(p_room uuid, p_device_key text, p_version integer, p_state jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; v integer;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  perform bluemarble._require_host(r, d);
  if exists (select 1 from bluemarble.seats where room_id = r.id and device_id is null) then raise exception 'SEAT_EMPTY'; end if;
  v := coalesce((select version from bluemarble.games where room_id = r.id), 0);
  if p_version is distinct from v then raise exception 'VERSION_CONFLICT'; end if;
  perform bluemarble._check_state(p_state, r);
  if p_state ->> 'phase' <> 'roll' or p_state ->> 'turn' is distinct from '1' then raise exception 'BAD_STATE'; end if;
  insert into bluemarble.games (room_id, version, state, last_action, last_device, actor_seats)
    values (r.id, v + 1, p_state, '{"action":"start"}', d.id, bluemarble._actors(p_state))
    on conflict (room_id) do update set version = excluded.version, state = excluded.state, previous_state = null,
      last_action = excluded.last_action, last_device = excluded.last_device, actor_seats = excluded.actor_seats;
  update bluemarble.rooms set status = 'playing' where id = r.id;
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, v + 1);
end $$;

create function bluemarble.get_room(p_room uuid, p_device_key text, p_known_version integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  return bluemarble._snapshot(p_room, bluemarble._device(p_room, p_device_key), p_known_version);
end $$;

create function bluemarble.submit_action(p_room uuid, p_device_key text, p_version integer, p_action jsonb, p_state jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; g bluemarble.games;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  if r.status <> 'playing' then raise exception 'NOT_PLAYING'; end if;
  select * into g from bluemarble.games where room_id = r.id;
  if p_version is distinct from g.version then raise exception 'VERSION_CONFLICT'; end if;
  if not exists (select 1 from bluemarble.seats where room_id = r.id and device_id = d.id and seat = any (g.actor_seats)) then
    raise exception 'NOT_YOUR_TURN';
  end if;
  if p_action is null or jsonb_typeof(p_action) <> 'object' or jsonb_typeof(p_action -> 'action') is distinct from 'string'
     or octet_length(p_action::text) > 4096 then
    raise exception 'BAD_ACTION';
  end if;
  perform bluemarble._check_state(p_state, r);
  -- 끝내기는 set_ending으로만 바꾸고, 정해진 제한 시간은 바꾸지 못한다.
  if coalesce(p_state -> 'endCalled', 'false') <> coalesce(g.state -> 'endCalled', 'false')
     or p_state -> 'deadline' is distinct from g.state -> 'deadline' then
    raise exception 'BAD_STATE';
  end if;
  update bluemarble.games set version = g.version + 1, state = p_state, previous_state = g.state,
    last_action = p_action, last_device = d.id, actor_seats = bluemarble._actors(p_state) where room_id = r.id;
  if p_state ->> 'phase' = 'won' then update bluemarble.rooms set status = 'finished' where id = r.id; end if;
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, g.version + 1);
end $$;

create function bluemarble.undo_action(p_room uuid, p_device_key text, p_version integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; g bluemarble.games;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  select * into g from bluemarble.games where room_id = r.id;
  if not found then raise exception 'NOT_PLAYING'; end if;
  if p_version is distinct from g.version then raise exception 'VERSION_CONFLICT'; end if;
  if g.previous_state is null or g.last_device is distinct from d.id then raise exception 'CANNOT_UNDO'; end if;
  update bluemarble.games set version = g.version + 1, state = g.previous_state, previous_state = null,
    last_action = '{"action":"undo"}', actor_seats = bluemarble._actors(g.previous_state) where room_id = r.id;
  update bluemarble.rooms set status = 'playing' where id = r.id;
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, null);
end $$;

-- 끝내기 표시는 되돌릴 상태에도 함께 적어, 되돌리기를 해도 끝내기가 풀리지 않게 한다.
create function bluemarble.set_ending(p_room uuid, p_device_key text, p_version integer, p_ending boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r bluemarble.rooms; d bluemarble.devices; g bluemarble.games; flags jsonb;
begin
  perform bluemarble._family();
  r := bluemarble._lock_room(p_room);
  d := bluemarble._device(r.id, p_device_key);
  perform bluemarble._require_host(r, d);
  if r.status <> 'playing' then raise exception 'NOT_PLAYING'; end if;
  select * into g from bluemarble.games where room_id = r.id;
  if p_version is distinct from g.version then raise exception 'VERSION_CONFLICT'; end if;
  if p_ending is null or g.state ->> 'phase' not in ('roll', 'done')
     or (g.state -> 'lastRound' is not distinct from 'true'::jsonb and g.state -> 'endCalled' is distinct from 'true'::jsonb) then
    raise exception 'CANNOT_END';
  end if;
  flags := jsonb_build_object('lastRound', p_ending, 'endCalled', p_ending);
  update bluemarble.games set version = g.version + 1, state = g.state || flags, previous_state = g.previous_state || flags,
    last_action = jsonb_build_object('action', case when p_ending then 'callEnd' else 'cancelEnd' end) where room_id = r.id;
  perform bluemarble._touch(r.id);
  return bluemarble._snapshot(r.id, d, null);
end $$;

-- 신호 ---------------------------------------------------------------------------

create function bluemarble.can_listen(p_topic text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from bluemarble.devices d
    where d.user_id = auth.uid() and 'bluemarble:' || d.room_id::text = p_topic)
$$;

-- 다른 서비스와 함께 쓰는 표다. 이 게임의 채널에만 적용되는 읽기 정책 하나만 더한다.
create policy "bluemarble room members can listen" on realtime.messages
  for select to authenticated
  using (extension = 'broadcast' and bluemarble.can_listen((select realtime.topic())));

-- 권한 ---------------------------------------------------------------------------

revoke all on all functions in schema bluemarble from public, anon, authenticated;
grant execute on function
  bluemarble.get_me(text),
  bluemarble.create_room(jsonb, jsonb, text, text),
  bluemarble.find_room(text),
  bluemarble.join_room(text, jsonb, text, text),
  bluemarble.move_seats(uuid, text, text, integer[]),
  bluemarble.take_seat(uuid, text, integer, text),
  bluemarble.release_seat(uuid, text, integer),
  bluemarble.leave_room(uuid, text),
  bluemarble.claim_host(uuid, text),
  bluemarble.start_game(uuid, text, integer, jsonb),
  bluemarble.get_room(uuid, text, integer),
  bluemarble.submit_action(uuid, text, integer, jsonb, jsonb),
  bluemarble.undo_action(uuid, text, integer),
  bluemarble.set_ending(uuid, text, integer, boolean),
  bluemarble.can_listen(text)
to authenticated;

-- 7일 동안 조작이 없는 방은 매일 새벽 4시 17분(한국 시간)에 지운다.
create function bluemarble._delete_old_rooms() returns void
language sql security definer set search_path = '' as $$
  delete from bluemarble.rooms where updated_at < now() - interval '7 days'
$$;
revoke all on function bluemarble._delete_old_rooms() from public, anon, authenticated;
select cron.schedule('bluemarble-delete-old-rooms', '17 19 * * *', 'select bluemarble._delete_old_rooms()');
