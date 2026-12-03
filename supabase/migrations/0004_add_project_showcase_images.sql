-- Store screenshots of the two web projects built during PKL at Kelurahan Bintaro

INSERT INTO public.site_images (key, label, section, storage_path, image_url)
VALUES
  (
    'projek-laporan-pegawai',
    'Tampilan Website Laporan Pegawai Kelurahan Bintaro',
    'hasil-projek',
    'uploads/default/projek-laporan-pegawai.jpg',
    'https://xkoructfewirgdqoznrk.supabase.co/storage/v1/object/public/dokumentasi-media/uploads/default/projek-laporan-pegawai.jpg'
  ),
  (
    'projek-portofolio-pembimbing',
    'Tampilan Website Portofolio Pembimbing Industri Fauzi Bimo Nugroho',
    'hasil-projek',
    'uploads/default/projek-portofolio-pembimbing.jpg',
    'https://xkoructfewirgdqoznrk.supabase.co/storage/v1/object/public/dokumentasi-media/uploads/default/projek-portofolio-pembimbing.jpg'
  )
ON CONFLICT (key) DO UPDATE SET
  label = EXCLUDED.label,
  section = EXCLUDED.section,
  storage_path = EXCLUDED.storage_path,
  image_url = EXCLUDED.image_url;
