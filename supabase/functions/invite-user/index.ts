import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {

  // 🔥 CORS PRE-FLIGHT (BUNU EKLEMEK ZORUNLU)
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { email } = await req.json();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error } = await supabase.auth.admin.inviteUserByEmail(email, {
      redirectTo: "http://localhost:5173/set-password",
    });

    if (error) {
  console.log("INVITE ERROR:", error); // ⭐ EKLE

  return new Response(
    JSON.stringify({
      message: error.message,
      full: error
    }),
    {
      status: 500,
      headers: corsHeaders,
    }
  );
}

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: corsHeaders,
      }
    );

  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      {
        status: 500,
        headers: corsHeaders,
      }
    );
  }
});