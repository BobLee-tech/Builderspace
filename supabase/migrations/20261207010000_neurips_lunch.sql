-- NeurIPS 悉尼周边：创业者 × 研究者午餐会 ---------------------------------
-- 12/9（周三）12:00–13:30，与 UNSW Founders 合办：几支创业团队路演，之后边吃
-- 边聊，免费午餐和软饮。地点暂定 UNSW MCIC，定了改 location。
-- 在官网报名（signup_url 为空、registration_closes_at 有值），不限名额；
-- 报名当天 9:00 截止。悉尼 12 月是夏令时（AEDT，+11）。
-- 先跑 20261207000000_event_kind_meetup（kind 'meetup'）。

insert into events (
  slug, title, kind, starts_at, ends_at, location, summary, signup_url,
  capacity, seat_quotas, published, registration_closes_at, date_tbc
) values (
  'neurips-lunch',
  'NeurIPS 午餐会：创业者 × 研究者',
  'meetup',
  '2026-12-09 12:00:00+11',
  '2026-12-09 13:30:00+11',
  'UNSW MCIC',
  'NeurIPS 周边午间交流会：创业团队路演，连接创业者、投资人、业界与顶尖学者。',
  null,
  null,
  null,
  true,
  '2026-12-09 09:00:00+11',
  false
)
on conflict (slug) do update set
  title = excluded.title,
  kind = excluded.kind,
  starts_at = excluded.starts_at,
  ends_at = excluded.ends_at,
  location = excluded.location,
  summary = excluded.summary,
  signup_url = excluded.signup_url,
  capacity = excluded.capacity,
  seat_quotas = excluded.seat_quotas,
  published = excluded.published,
  registration_closes_at = excluded.registration_closes_at,
  date_tbc = excluded.date_tbc;
