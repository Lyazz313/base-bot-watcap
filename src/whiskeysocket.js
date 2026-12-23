import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rxtwjeencinjzsjacwci.supabase.co'; 

const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ4dHdqZWVuY2luanpzamFjd2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIwNDM2OTgsImV4cCI6MjA2NzYxOTY5OH0.O03WutWB0sHCH7m2x-HA9QQ0pwdh57nsliilsZ3xqCw';

const supabase = createClient(supabaseUrl, supabaseKey);

export { supabase };
