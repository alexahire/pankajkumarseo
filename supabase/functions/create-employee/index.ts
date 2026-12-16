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

    let userId: string;
    const { data: authData, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, role: 'employee' },
    });

    if (authErr) {
      // If user already exists in auth.users, find them and link
      const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
      const existing = listData?.users?.find((u) => u.email === email);
      if (!existing) throw authErr;
      userId = existing.id;
    } else {
      userId = authData.user.id;
    }

    const safeCode = `EMP-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`;

    const { data: emp, error: empErr } = await supabaseAdmin
      .from('employees')
      .upsert(
        {
          employee_code: safeCode,
          user_id: userId,
          full_name,
          email,
          phone: cleanPhone,
          department_id: department_id || null,
          designation: designation || 'Staff',
          joining_date,
          employment_status: 'active',
          default_shift_id: default_shift_id || null,
        },
        { onConflict: 'email' }
      )
      .select()
      .single();

    if (empErr) throw empErr;

    return new Response(JSON.stringify({ employee: emp }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
