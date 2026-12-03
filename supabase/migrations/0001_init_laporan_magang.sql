-- Schema & RLS policies for Laporan Magang Kelurahan Bintaro (React + Supabase)

CREATE TABLE IF NOT EXISTS public.journal_entries (
  id text PRIMARY KEY,
  tanggal date NOT NULL,
  tanggal_label text NOT NULL,
  hari text NOT NULL,
  bulan text NOT NULL CHECK (bulan IN ('Oktober', 'November')),
  peserta text NOT NULL,
  unit text NOT NULL,
  divisi text NOT NULL,
  pembimbing text NOT NULL,
  lokasi text NOT NULL,
  jam text NOT NULL,
  aktivitas text NOT NULL,
  deskripsi text NOT NULL,
  hasil text NOT NULL,
  sort_order integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_tanggal_sort
  ON public.journal_entries (tanggal, sort_order);
CREATE INDEX IF NOT EXISTS idx_journal_entries_peserta
  ON public.journal_entries (peserta);
CREATE INDEX IF NOT EXISTS idx_journal_entries_bulan
  ON public.journal_entries (bulan);
CREATE INDEX IF NOT EXISTS idx_journal_entries_unit
  ON public.journal_entries (unit);

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.journal_entries FROM anon, authenticated;
GRANT SELECT ON TABLE public.journal_entries TO anon, authenticated;

CREATE POLICY "Public read access for journal entries"
  ON public.journal_entries
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS public.site_images (
  key text PRIMARY KEY,
  label text NOT NULL,
  section text NOT NULL,
  storage_path text NOT NULL,
  image_url text NOT NULL CHECK (image_url ~ '^https://'),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_images ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.site_images FROM anon, authenticated;
GRANT SELECT ON TABLE public.site_images TO anon, authenticated;

CREATE POLICY "Public read access for site images"
  ON public.site_images
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS public.documentation_photos (
  id text PRIMARY KEY CHECK (char_length(id) BETWEEN 3 AND 80),
  sort_order integer NOT NULL DEFAULT 100,
  is_default boolean NOT NULL DEFAULT false,
  is_uploaded boolean NOT NULL DEFAULT false,
  is_replaced boolean NOT NULL DEFAULT false,
  storage_path text NOT NULL CHECK (char_length(storage_path) BETWEEN 1 AND 300),
  image_url text NOT NULL CHECK (image_url ~ '^https://'),
  kategori text NOT NULL CHECK (kategori IN (
    'Lingkungan Kerja',
    'Aktivitas Pekerjaan',
    'Briefing & Diskusi',
    'Proses Pengerjaan Proyek',
    'Hasil Kerja'
  )),
  tanggal text NOT NULL CHECK (char_length(tanggal) BETWEEN 1 AND 60),
  peserta text NOT NULL CHECK (char_length(peserta) BETWEEN 1 AND 80),
  judul text NOT NULL CHECK (char_length(judul) BETWEEN 1 AND 160),
  caption text NOT NULL CHECK (char_length(caption) BETWEEN 1 AND 400),
  default_storage_path text,
  default_image_url text,
  default_kategori text,
  default_tanggal text,
  default_peserta text,
  default_judul text,
  default_caption text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documentation_photos_order
  ON public.documentation_photos (is_uploaded DESC, sort_order ASC, created_at DESC);

CREATE OR REPLACE FUNCTION public.documentation_photos_before_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  IF OLD.is_default THEN
    NEW.id := OLD.id;
    NEW.sort_order := OLD.sort_order;
    NEW.is_default := OLD.is_default;
    NEW.default_storage_path := OLD.default_storage_path;
    NEW.default_image_url := OLD.default_image_url;
    NEW.default_kategori := OLD.default_kategori;
    NEW.default_tanggal := OLD.default_tanggal;
    NEW.default_peserta := OLD.default_peserta;
    NEW.default_judul := OLD.default_judul;
    NEW.default_caption := OLD.default_caption;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_documentation_photos_before_update
  BEFORE UPDATE ON public.documentation_photos
  FOR EACH ROW
  EXECUTE FUNCTION public.documentation_photos_before_update();

ALTER TABLE public.documentation_photos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.documentation_photos FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.documentation_photos TO anon, authenticated;

CREATE POLICY "Public read access for documentation photos"
  ON public.documentation_photos
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Gallery upload inserts require upload path"
  ON public.documentation_photos
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    is_default = false
    AND is_uploaded = true
    AND is_replaced = false
    AND storage_path LIKE 'uploads/%'
  );

CREATE POLICY "Default slots allow replacement or reset only"
  ON public.documentation_photos
  FOR UPDATE
  TO anon, authenticated
  USING (is_default = true)
  WITH CHECK (
    is_default = true
    AND is_uploaded = false
    AND (
      (is_replaced = true AND storage_path LIKE 'uploads/%')
      OR (is_replaced = false AND storage_path = default_storage_path)
    )
  );

CREATE POLICY "Only custom uploaded photos can be deleted"
  ON public.documentation_photos
  FOR DELETE
  TO anon, authenticated
  USING (is_default = false AND is_uploaded = true);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dokumentasi-media',
  'dokumentasi-media',
  true,
  26214400,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "Public read for dokumentasi-media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'dokumentasi-media'
    AND (storage.foldername(name))[1] IN ('gallery', 'site', 'uploads')
  );

CREATE POLICY "Allow uploads folder writes for dokumentasi-media"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'dokumentasi-media'
    AND (storage.foldername(name))[1] = 'uploads'
  );

CREATE POLICY "Allow uploads folder updates for dokumentasi-media"
  ON storage.objects
  FOR UPDATE
  TO anon, authenticated
  USING (
    bucket_id = 'dokumentasi-media'
    AND (storage.foldername(name))[1] = 'uploads'
  )
  WITH CHECK (
    bucket_id = 'dokumentasi-media'
    AND (storage.foldername(name))[1] = 'uploads'
  );

CREATE POLICY "Allow uploads folder deletes for dokumentasi-media"
  ON storage.objects
  FOR DELETE
  TO anon, authenticated
  USING (
    bucket_id = 'dokumentasi-media'
    AND (storage.foldername(name))[1] = 'uploads'
  );
