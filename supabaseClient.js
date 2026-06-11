import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://arzlalwospbkaafqmtfl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFyemxhbHdvc3Bia2FhZnFtdGZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0NDc3MDYsImV4cCI6MjA5NDAyMzcwNn0.a1_zZvFZe6cODhTlHQ8tB6C4_LYIPKc8U6_Kjuk0_ow';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);