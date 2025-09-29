import { createClient } from '@supabase/supabase-js';


// Initialize Supabase client
// Using direct values from project configuration
const supabaseUrl = 'https://lnctalglqnoccwyubdoe.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxuY3RhbGdscW5vY2N3eXViZG9lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2MTM1OTksImV4cCI6MjA2NzE4OTU5OX0.nkXn6ZLBOXWplbQCmMnjfGidWKv33ckyvAFHpqlwbLU';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };