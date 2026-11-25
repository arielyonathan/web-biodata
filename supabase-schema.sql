CREATE TABLE IF NOT EXISTS public.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    message VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read comments" ON public.comments;
DROP POLICY IF EXISTS "Allow public insert comments" ON public.comments;

CREATE POLICY "Allow public read comments"
ON public.comments
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Allow public insert comments"
ON public.comments
FOR INSERT
TO anon, authenticated
WITH CHECK (
    char_length(trim(name)) > 0 AND char_length(name) <= 50 AND
    char_length(trim(message)) > 0 AND char_length(message) <= 500
);

ALTER PUBLICATION supabase_realtime ADD TABLE public.comments;

