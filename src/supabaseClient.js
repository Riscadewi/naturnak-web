import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://tuiccyaulmzevpctjzla.supabase.co'
const supabaseAnonKey = 'sb_publishable_J7_NLvcX2e-AzaDH5Ikmsg_UIYDGIls'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)