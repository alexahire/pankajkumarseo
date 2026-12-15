// Supabase Edge Function: create-employee
// Creates a Supabase Auth user (phone@workforcehub.local + wh_PIN) + profile + employee row.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = await req.json();
    const { full_name, phone, passcode, department_id, designation, default_shift_id, joining_date, employee_code } = body;

    const cleanPhone = String(phone).replace(/\D/g, '').slice(-10);
    const email = body.email || `${cleanPhone}@workforcehub.local`;
    const password = `wh_${String(passcode || cleanPhone.slice(-4)).trim()}`;

    const { data: authData, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, role: 'employee' },
    });

    if (authErr) throw authErr;

    const { data: emp, error: empErr } = await supabaseAdmin
      .from('employees')
      .insert({
        employee_code,
        user_id: authData.user.id,
        full_name,
        email,
        phone: cleanPhone,
        department_id: department_id || null,
        designation: designation || 'Staff',
        joining_date,
        employment_status: 'active',
        default_shift_id: default_shift_id || null,
      })
      .select()
      .single();

    if (empErr) throw empErr;

    return new Response(JSON.stringify({ employee: emp }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
