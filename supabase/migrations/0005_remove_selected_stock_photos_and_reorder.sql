-- Soft-archive the 8 selected stock/AI/outdated photos and reorder the 13 active photos
-- so landscape highlights sit cleanly at index 0 (foto-17) and index 9 (foto-18).

ALTER TABLE public.documentation_photos
  ADD COLUMN IF NOT EXISTS is_archived boolean NOT NULL DEFAULT false;

UPDATE public.documentation_photos
SET is_archived = true
WHERE id IN ('foto-01', 'foto-05', 'foto-06', 'foto-07', 'foto-08', 'foto-09', 'foto-10', 'foto-11');

UPDATE public.documentation_photos
SET sort_order = CASE id
  WHEN 'foto-17' THEN 1
  WHEN 'foto-02' THEN 2
  WHEN 'foto-03' THEN 3
  WHEN 'foto-04' THEN 4
  WHEN 'foto-15' THEN 5
  WHEN 'foto-19' THEN 6
  WHEN 'foto-12' THEN 7
  WHEN 'foto-13' THEN 8
  WHEN 'foto-16' THEN 9
  WHEN 'foto-18' THEN 10
  WHEN 'foto-14' THEN 11
  WHEN 'foto-20' THEN 12
  WHEN 'foto-21' THEN 13
  ELSE sort_order
END
WHERE id IN (
  'foto-17', 'foto-02', 'foto-03', 'foto-04', 'foto-15', 'foto-19',
  'foto-12', 'foto-13', 'foto-16', 'foto-18', 'foto-14', 'foto-20', 'foto-21'
);
