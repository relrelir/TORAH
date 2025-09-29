-- Fix integer overflow by converting numeric columns to bigint
-- This migration addresses the issue where integer columns were receiving
-- values too large to fit in standard integer type

-- Convert view_count to bigint to handle large view numbers
ALTER TABLE public.file_views 
ALTER COLUMN view_count TYPE BIGINT;

-- Convert sort_order columns to bigint to handle large sort values
ALTER TABLE public.categories 
ALTER COLUMN sort_order TYPE BIGINT;

ALTER TABLE public.files 
ALTER COLUMN sort_order TYPE BIGINT;

-- Convert order_index to bigint to handle large index values
ALTER TABLE public.navigation_tabs 
ALTER COLUMN order_index TYPE BIGINT;

-- Add comment for documentation
COMMENT ON COLUMN public.file_views.view_count IS 'Number of views - changed to bigint to prevent overflow';
COMMENT ON COLUMN public.categories.sort_order IS 'Sort order - changed to bigint to prevent overflow';
COMMENT ON COLUMN public.files.sort_order IS 'Sort order - changed to bigint to prevent overflow';
COMMENT ON COLUMN public.navigation_tabs.order_index IS 'Order index - changed to bigint to prevent overflow';