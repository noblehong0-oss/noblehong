-- 제휴 문의: 버스팅 페이지의 협찬·후원·제휴 문의 (2026-12-08)
-- 상담 접수(consultations)와 카페24 CRM에는 넣지 않는다. 접수 알림은 텔레그램 접수 채널로만 보낸다.
-- 목록은 created_at 내림차순 30건씩 키셋(created_at, id)으로 읽고, 빈도 제한은 (ip, created_at)으로 센다.
CREATE TABLE IF NOT EXISTS partnership_inquiries (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  company TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT '신규',
  ip TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_partnership_created ON partnership_inquiries (created_at, id);
CREATE INDEX IF NOT EXISTS idx_partnership_ip ON partnership_inquiries (ip, created_at);

-- 관리자 메모: 문의마다 여러 건, 날짜·시각을 남기고 하나씩 지운다
CREATE TABLE IF NOT EXISTS partnership_memos (
  id TEXT PRIMARY KEY,
  inquiry_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_partnership_memos_inquiry ON partnership_memos (inquiry_id, created_at);
