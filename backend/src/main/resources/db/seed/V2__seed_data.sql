INSERT INTO users (email, nickname, role, oauth_provider, oauth_provider_id)
VALUES ('admin@cocalendar.dev', '관리자', 'ADMIN', 'GOOGLE', 'seed-admin-001');

INSERT INTO users (email, nickname, role, oauth_provider, oauth_provider_id)
VALUES
    ('alice@example.com', '앨리스', 'MEMBER', 'GOOGLE', 'seed-member-001'),
    ('bob@example.com',   '밥',    'MEMBER', 'KAKAO',  'seed-member-002');

INSERT INTO channels (owner_id, name, description, color)
VALUES
    (1, '카카오 공식',   '카카오 서비스 일정 채널',         '#FFCD00'),
    (1, '네이버 개발자', '네이버 개발자 행사·컨퍼런스 일정', '#03C75A'),
    (1, '삼성 SDC',     '삼성 개발자 컨퍼런스 일정',        '#1428A0');

INSERT INTO events (channel_id, title, start_time, end_time)
VALUES
    (1, '카카오 if 컨퍼런스 2026', '2026-06-10 00:00:00Z', '2026-06-10 09:00:00Z'),
    (1, '카카오 테크밋업 6월',     '2026-06-24 10:00:00Z', '2026-06-24 12:00:00Z'),
    (2, 'DEVIEW 2026',            '2026-07-15 00:00:00Z', '2026-07-16 09:00:00Z'),
    (2, '네이버 오픈소스 세미나',   '2026-06-05 05:00:00Z', '2026-06-05 08:00:00Z'),
    (3, 'SDC 2026',               '2026-08-20 00:00:00Z', '2026-08-21 09:00:00Z'),
    (3, '삼성 AI 포럼',            '2026-07-03 01:00:00Z', '2026-07-03 08:00:00Z');

INSERT INTO subscriptions (user_id, channel_id)
VALUES (2, 1), (2, 2), (3, 2), (3, 3);
