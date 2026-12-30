import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function Unsubscribe() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const valid = UUID.test(token);
  const [done, setDone] = useState(false);

  const unsubscribe = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("unsubscribe_email_nudges", { _token: token });
      if (error) throw error;
      if (!data) throw new Error("not-found");
    },
    onSuccess: () => setDone(true),
  });

  return (
    <>
      <Helmet>
        <title>Email settings — Sustainability Pathfinder</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="max-w-xl mx-auto px-4 py-16">
        <Card className="shadow-card"><CardContent className="p-6 sm:p-8 space-y-4">
          {done ? (
            <>
              <h1 className="text-2xl font-bold">You're unsubscribed</h1>
              <p className="text-muted-foreground">We won't send you any more tips or reminders. Your account, results and roadmap are untouched, and you can turn emails back on under Settings on your dashboard.</p>
              <Link to="/dashboard"><Button variant="outline">Go to my dashboard</Button></Link>
            </>
          ) : !valid ? (
            <>
              <h1 className="text-2xl font-bold">This link isn't complete</h1>
              <p className="text-muted-foreground">Please use the unsubscribe link from one of our emails, or sign in and turn emails off under Settings on your dashboard.</p>
              <Link to="/dashboard"><Button variant="outline">Go to my dashboard</Button></Link>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold">Stop these emails?</h1>
              <p className="text-muted-foreground">You'll no longer get career tips, progress reminders or Sprint invitations from the Sustainability Career Pathfinder. Sign-in and password emails still work.</p>
              {unsubscribe.isError && <p role="alert" className="text-sm text-destructive">We couldn't find that link. Sign in and turn emails off under Settings on your dashboard instead.</p>}
              <Button onClick={() => unsubscribe.mutate()} disabled={unsubscribe.isPending}>{unsubscribe.isPending ? "Saving…" : "Unsubscribe"}</Button>
            </>
          )}
        </CardContent></Card>
      </section>
    </>
  );
}
