
-- Items table
CREATE TABLE public.items (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  room TEXT NOT NULL,
  sub_location TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'available',
  current_holder TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- History table
CREATE TABLE public.history (
  id SERIAL PRIMARY KEY,
  item_id INT NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  person TEXT,
  from_room TEXT,
  from_sub_loc TEXT,
  to_room TEXT,
  to_sub_loc TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS (but allow all access since no auth)
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.history ENABLE ROW LEVEL SECURITY;

-- Public access policies (no auth for v1)
CREATE POLICY "Allow all access to items" ON public.items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to history" ON public.history FOR ALL USING (true) WITH CHECK (true);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_items_updated_at
BEFORE UPDATE ON public.items
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Index for history lookups
CREATE INDEX idx_history_item_id ON public.history(item_id);
