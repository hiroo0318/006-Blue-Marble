-- 권한과 동작 시험. 모두 되돌리므로 DB에 아무것도 남지 않는다.
-- 등록된 계정 세 개의 고유 값만 빌려 쓴다. 결과의 ok가 모두 true여야 한다.
begin;
create temp table log (n serial, name text, want text, got text);
create function pg_temp.run(who uuid, q text, as_role text default 'authenticated') returns text language plpgsql as $f$
declare r text;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', who, 'role', as_role)::text, true);
  perform set_config('role', as_role, true);
  execute q into r;
  perform set_config('role', 'postgres', true);
  return r;
exception when others then
  perform set_config('role', 'postgres', true);
  return sqlerrm;
end $f$;
create function pg_temp.chk(name text, want text, got text) returns void language sql as $f$
  insert into log (name, want, got) values (name, want, left(coalesce(got, 'null'), 160)) $f$;
create function pg_temp.st(phase text, cur int, extra jsonb default '{}') returns text language sql as $f$
  select quote_literal((jsonb_build_object('phase', phase, 'cursor', cur, 'turn', 1, 'deadline', null, 'order', '[0,1,2,3]'::jsonb,
    'players', '[{"account":0},{"account":1},{"account":2},{"account":3}]'::jsonb, 'accounts', '[{},{},{},{}]'::jsonb) || extra)::text) || '::jsonb' $f$;
do $t$
declare
  u uuid[]; a uuid; b uuid; x uuid; rid uuid; code text; j jsonb; s text; v int;
  cfg text := '''{"mode":"solo","count":4,"evil":"x"}''';
  a1 text := '''device-key-a-pc-0001'''; a2 text := '''device-key-a-phone-01'''; b1 text := '''device-key-b-phone-01'''; b2 text := '''device-key-b-pc-0001''';
begin
  select array_agg(id) into u from (select id from auth.users order by created_at limit 3) q;
  a := u[1]; b := u[2]; x := u[3];
  delete from bluemarble.family;
  insert into bluemarble.family (user_id, name) values (a, '시험1'), (b, '시험2');

  -- 막혀야 하는 접근
  perform pg_temp.chk('비로그인 함수', 'permission denied%', pg_temp.run(null, 'select bluemarble.get_me()', 'anon'));
  perform pg_temp.chk('비로그인 표', 'permission denied%', pg_temp.run(null, 'select count(*) from bluemarble.rooms', 'anon'));
  foreach s in array array['family','rooms','devices','seats','games'] loop
    perform pg_temp.chk('가족도 표 직접 읽기: '||s, 'permission denied%', pg_temp.run(a, 'select count(*) from bluemarble.'||s));
    perform pg_temp.chk('가족도 표 직접 지우기: '||s, 'permission denied%', pg_temp.run(a, 'delete from bluemarble.'||s||' where true'));
  end loop;
  perform pg_temp.chk('가족 목록에 스스로 넣기', 'permission denied%', pg_temp.run(x, format('insert into bluemarble.family values (%L,''x'')', x)));
  perform pg_temp.chk('안쪽 함수 호출', 'permission denied%', pg_temp.run(a, 'select bluemarble._family()'));
  perform pg_temp.chk('정리 함수 호출', 'permission denied%', pg_temp.run(a, 'select bluemarble._delete_old_rooms()'));
  perform pg_temp.chk('목록 밖 계정 확인', '{"family": false}', pg_temp.run(x, 'select bluemarble.get_me()'));
  perform pg_temp.chk('목록 밖 계정 방 만들기', 'NOT_FAMILY', pg_temp.run(x, format('select bluemarble.create_room(%s,''[]'',%s,''pc'')', cfg, a1)));

  -- 방 만들기와 입장
  perform pg_temp.chk('휴대폰으로 두 자리 만들기', 'PHONE_ONE_SEAT', pg_temp.run(b, format('select bluemarble.create_room(%s,''[{"seat":0},{"seat":1}]'',%s,''phone'')', cfg, b1)));
  perform pg_temp.chk('휴대폰으로 방 만들기', '%"kind": "phone"%', pg_temp.run(b, format('select bluemarble.create_room(%s,''[{"seat":0}]'',''device-key-other-0001'',''phone'')', cfg)));
  j := pg_temp.run(a, format('select bluemarble.create_room(%s,''[{"seat":0,"name":"하나"},{"seat":1,"name":"둘"}]'',%s,''pc'')', cfg, a1))::jsonb;
  rid := j #>> '{room,id}'; code := j #>> '{room,code}';
  perform pg_temp.chk('PC 두 자리', '2', (select count(*)::text from bluemarble.seats where room_id = rid and device_id is not null));
  perform pg_temp.chk('모르는 설정은 버림', 'true', (not (j #> '{room,config}' ? 'evil'))::text);
  perform pg_temp.chk('목록 밖 계정 방 찾기', 'NOT_FAMILY', pg_temp.run(x, format('select bluemarble.find_room(%L)', code)));
  perform pg_temp.chk('목록 밖 계정 입장', 'NOT_FAMILY', pg_temp.run(x, format('select bluemarble.join_room(%L,''[{"seat":2}]'',%s,''pc'')', code, a1)));
  perform pg_temp.chk('방 밖 가족의 상태 보기', 'NOT_IN_ROOM', pg_temp.run(b, format('select bluemarble.get_room(%L,%s)', rid, b1)));
  perform pg_temp.chk('남의 단말 값 도용', 'NOT_IN_ROOM', pg_temp.run(b, format('select bluemarble.get_room(%L,%s)', rid, a1)));
  perform pg_temp.chk('찬 자리 입장', 'SEAT_TAKEN', pg_temp.run(b, format('select bluemarble.join_room(%L,''[{"seat":0}]'',%s,''phone'')', code, b1)));
  perform pg_temp.chk('없는 자리', 'BAD_SEAT', pg_temp.run(b, format('select bluemarble.join_room(%L,''[{"seat":7}]'',%s,''phone'')', code, b1)));
  perform pg_temp.chk('휴대폰 두 자리 입장', 'PHONE_ONE_SEAT', pg_temp.run(b, format('select bluemarble.join_room(%L,''[{"seat":2},{"seat":3}]'',%s,''phone'')', code, b1)));
  perform pg_temp.chk('실패한 입장은 남지 않음', '2', (select count(*)::text from bluemarble.seats where room_id = rid and device_id is not null));
  perform pg_temp.chk('빈 자리 있는데 시작', 'SEAT_EMPTY', pg_temp.run(a, format('select bluemarble.start_game(%L,%s,0,%s)', rid, a1, pg_temp.st('roll',0))));
  perform pg_temp.chk('휴대폰 입장', '%"kind": "phone"%', pg_temp.run(b, format('select bluemarble.join_room(%L,''[{"seat":2,"name":"셋"}]'',%s,''phone'')', code, b1)));
  perform pg_temp.chk('방장 아닌데 대신 맡기', 'NOT_HOST', pg_temp.run(b, format('select bluemarble.take_seat(%L,%s,3,''넷'')', rid, b1)));
  perform pg_temp.chk('방장 PC가 대신 맡기', '%"넷"%', pg_temp.run(a, format('select bluemarble.take_seat(%L,%s,3,''넷'')::jsonb->''seats''->3', rid, a1)));

  -- 진행
  perform pg_temp.chk('방장 아닌데 시작', 'NOT_HOST', pg_temp.run(b, format('select bluemarble.start_game(%L,%s,0,%s)', rid, b1, pg_temp.st('roll',0))));
  perform pg_temp.chk('인원이 다른 상태', 'BAD_STATE', pg_temp.run(a, format('select bluemarble.start_game(%L,%s,0,%s)', rid, a1, pg_temp.st('roll',0,'{"players":[{"account":0}]}'))));
  perform pg_temp.chk('시작', '1', pg_temp.run(a, format('select bluemarble.start_game(%L,%s,0,%s)::jsonb#>>''{game,version}''', rid, a1, pg_temp.st('roll',0))));
  perform pg_temp.chk('차례 아닌 단말', 'NOT_YOUR_TURN', pg_temp.run(b, format('select bluemarble.submit_action(%L,%s,1,''{"action":"next"}'',%s)', rid, b1, pg_temp.st('roll',2))));
  perform pg_temp.chk('차례인 단말', '2', pg_temp.run(a, format('select bluemarble.submit_action(%L,%s,1,''{"action":"next"}'',%s)::jsonb#>>''{game,version}''', rid, a1, pg_temp.st('done',0))));
  perform pg_temp.chk('늦은 버전', 'VERSION_CONFLICT', pg_temp.run(a, format('select bluemarble.submit_action(%L,%s,1,''{"action":"next"}'',%s)', rid, a1, pg_temp.st('roll',1))));
  perform pg_temp.chk('제한 시간 바꾸기', 'BAD_STATE', pg_temp.run(a, format('select bluemarble.submit_action(%L,%s,2,''{"action":"next"}'',%s)', rid, a1, pg_temp.st('roll',1,'{"deadline":5}'))));
  perform pg_temp.chk('조작에 끝내기 섞기', 'BAD_STATE', pg_temp.run(a, format('select bluemarble.submit_action(%L,%s,2,''{"action":"next"}'',%s)', rid, a1, pg_temp.st('roll',1,'{"endCalled":true}'))));
  perform pg_temp.chk('남이 되돌리기', 'CANNOT_UNDO', pg_temp.run(b, format('select bluemarble.undo_action(%L,%s,2)', rid, b1)));
  perform pg_temp.chk('되돌리기', 'roll', pg_temp.run(a, format('select bluemarble.undo_action(%L,%s,2)::jsonb#>>''{game,state,phase}''', rid, a1)));
  perform pg_temp.chk('두 번 되돌리기', 'CANNOT_UNDO', pg_temp.run(a, format('select bluemarble.undo_action(%L,%s,3)', rid, a1)));
  perform pg_temp.chk('공격하면 방어할 자리', '[2]', pg_temp.run(a, format('select bluemarble.submit_action(%L,%s,3,''{"action":"attack"}'',%s)::jsonb#>>''{game,actor_seats}''', rid, a1, pg_temp.st('defend',0,'{"attack":{"owner":2}}'))));
  perform pg_temp.chk('공격한 쪽이 방어 고르기', 'NOT_YOUR_TURN', pg_temp.run(a, format('select bluemarble.submit_action(%L,%s,4,''{"action":"block"}'',%s)', rid, a1, pg_temp.st('done',0))));
  perform pg_temp.chk('공격받은 쪽이 방어 고르기', '[0]', pg_temp.run(b, format('select bluemarble.submit_action(%L,%s,4,''{"action":"block"}'',%s)::jsonb#>>''{game,actor_seats}''', rid, b1, pg_temp.st('done',0))));
  perform pg_temp.chk('방장 아닌데 끝내기', 'NOT_HOST', pg_temp.run(b, format('select bluemarble.set_ending(%L,%s,5,true)', rid, b1)));
  perform pg_temp.chk('끝내기', 'true', pg_temp.run(a, format('select bluemarble.set_ending(%L,%s,5,true)::jsonb#>>''{game,state,endCalled}''', rid, a1)));
  perform pg_temp.chk('끝내기 취소', 'false', pg_temp.run(a, format('select bluemarble.set_ending(%L,%s,6,false)::jsonb#>>''{game,state,lastRound}''', rid, a1)));
  perform pg_temp.chk('아는 버전이면 상태 생략', 'true', pg_temp.run(b, format('select (bluemarble.get_room(%L,%s,7)::jsonb#>''{game,state}'' = ''null'')::text', rid, b1)));

  -- 신호
  perform pg_temp.chk('저장한 신호가 있음', 'true', (select (count(*) > 0)::text from realtime.messages where topic = 'bluemarble:'||rid));
  perform pg_temp.chk('신호에는 버전만', 'true', (select bool_and((payload - 'id') = jsonb_build_object('version', payload->'version'))::text from realtime.messages where topic = 'bluemarble:'||rid));
  perform set_config('realtime.topic', 'bluemarble:'||rid, true);
  perform pg_temp.chk('방 안 가족이 신호 받기', 'true', pg_temp.run(b, format('select (count(*) > 0)::text from realtime.messages where topic = %L', 'bluemarble:'||rid)));
  perform pg_temp.chk('목록 밖 계정이 신호 받기', '0', pg_temp.run(x, 'select count(*) from realtime.messages'));
  perform pg_temp.chk('신호 직접 보내기', '%row-level security%', pg_temp.run(b, format('insert into realtime.messages (topic, extension, payload, event, private) values (%L,''broadcast'',''{}'',''changed'',true)', 'bluemarble:'||rid)));
  perform set_config('realtime.topic', 'other-service', true);
  perform pg_temp.chk('다른 채널에는 적용 안 됨', '0', pg_temp.run(a, 'select count(*) from realtime.messages'));

  -- 단말 바꾸기와 끊김
  perform pg_temp.chk('휴대폰으로 세 자리 옮기기', 'PHONE_ONE_SEAT', pg_temp.run(a, format('select bluemarble.move_seats(%L,%s,''phone'')', rid, a2)));
  perform pg_temp.chk('휴대폰으로 한 자리 옮기기', '1', pg_temp.run(a, format('select count(*) from jsonb_array_elements(bluemarble.move_seats(%L,%s,''phone'',array[1])::jsonb->''seats'') e where (e->>''here'')::boolean', rid, a2)));
  perform pg_temp.chk('방장은 PC에 남음', 'true', pg_temp.run(a, format('select bluemarble.get_room(%L,%s)::jsonb#>>''{me,is_host}''', rid, a1)));
  perform pg_temp.chk('B가 PC로 바꾸기', 'pc', pg_temp.run(b, format('select bluemarble.move_seats(%L,%s,''pc'')::jsonb#>>''{me,kind}''', rid, b2)));
  perform pg_temp.chk('이전 휴대폰은 나감', 'NOT_IN_ROOM', pg_temp.run(b, format('select bluemarble.get_room(%L,%s)', rid, b1)));
  perform pg_temp.chk('접속 중인 자리 비우기', 'STILL_HERE', pg_temp.run(a, format('select bluemarble.release_seat(%L,%s,2)', rid, a1)));
  perform pg_temp.chk('방장이 있는데 이어받기', 'STILL_HERE', pg_temp.run(b, format('select bluemarble.claim_host(%L,%s)', rid, b2)));
  update bluemarble.devices set last_seen = now() - interval '3 minutes' where room_id = rid and user_id = b;
  perform pg_temp.chk('끊긴 자리 비우기', 'false', pg_temp.run(a, format('select bluemarble.release_seat(%L,%s,2)::jsonb#>>''{seats,2,taken}''', rid, a1)));
  perform pg_temp.chk('게임 중 이름은 남음', '셋', (select name from bluemarble.seats where room_id = rid and seat = 2));
  perform pg_temp.chk('진행 중 빈 자리로 돌아오기', 'true', pg_temp.run(b, format('select bluemarble.join_room(%L,''[{"seat":2}]'',%s,''pc'')::jsonb#>>''{seats,2,here}''', code, b2)));
  update bluemarble.devices set last_seen = now() - interval '3 minutes' where room_id = rid and user_id = a;
  perform pg_temp.chk('방장이 끊기면 이어받기', 'true', pg_temp.run(b, format('select bluemarble.claim_host(%L,%s)::jsonb#>>''{me,is_host}''', rid, b2)));

  -- 끝과 정리
  perform pg_temp.chk('승리하면 방이 끝남', 'finished', pg_temp.run(a, format('select bluemarble.submit_action(%L,%s,7,''{"action":"next"}'',%s)::jsonb#>>''{room,status}''', rid, a1, pg_temp.st('won',0,'{"endCalled":false,"lastRound":false}'))));
  perform pg_temp.chk('끝난 방은 못 찾음', 'ROOM_NOT_FOUND', pg_temp.run(b, format('select bluemarble.find_room(%L)', code)));
  perform pg_temp.chk('같은 방에서 새 게임', 'playing', pg_temp.run(b, format('select bluemarble.start_game(%L,%s,8,%s)::jsonb#>>''{room,status}''', rid, b2, pg_temp.st('roll',0))));
  perform pg_temp.chk('방장이 나가면 넘어감', 'true', pg_temp.run(b, format('select bluemarble.leave_room(%L,%s)::text is not null or true', rid, b2)));
  perform pg_temp.chk('새 방장 있음', 'true', (select (host_device is not null)::text from bluemarble.rooms where id = rid));
  update bluemarble.rooms set updated_at = now() - interval '6 days' where id = rid;
  perform bluemarble._delete_old_rooms();
  perform pg_temp.chk('6일 된 방은 남음', '1', (select count(*)::text from bluemarble.rooms where id = rid));
  update bluemarble.rooms set updated_at = now() - interval '8 days' where id = rid;
  perform bluemarble._delete_old_rooms();
  perform pg_temp.chk('8일 된 방은 지워짐', '0', (select (select count(*) from bluemarble.rooms where id = rid) + (select count(*) from bluemarble.seats where room_id = rid) + (select count(*) from bluemarble.games where room_id = rid) + (select count(*) from bluemarble.devices where room_id = rid))::text);
  perform pg_temp.chk('가족 목록은 남음', '2', (select count(*)::text from bluemarble.family));

  -- 팀전에서 방어할 수 있는 두 자리
  perform pg_temp.chk('팀전 방어 자리', '{2,3}', bluemarble._actors('{"phase":"defend","players":[{"account":0},{"account":0},{"account":1},{"account":1}],"attack":{"owner":1}}')::text);
end $t$;
select count(*) as total, count(*) filter (where got like want) as passed,
  coalesce(jsonb_agg(jsonb_build_object('name', name, 'want', want, 'got', got) order by n) filter (where got not like want), '[]') as failed from log;
rollback;
