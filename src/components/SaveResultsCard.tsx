import { Link } from "react-router-dom";
import { BookmarkPlus, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

/** Invites visitors to create an account so their results and roadmap are kept. */
export function SaveResultsCard() {
  const { user, loading } = useAuth();
  if (loading) return null;

  if (user) {
    return (
      <Card className="border-primary/30 bg-primary/5 shadow-card">
        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <CheckCircle2 className="w-8 h-8 text-primary shrink-0" />
          <div className="flex-1">
            <h2 className="font-semibold text-lg">Your results are saved to your account</h2>
            <p className="text-sm text-muted-foreground">Track your skills and your 30 / 60 / 90 day roadmap from your dashboard.</p>
          </div>
          <Link to="/dashboard"><Button variant="hero">Open my dashboard</Button></Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/30 bg-primary/5 shadow-card">
      <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <BookmarkPlus className="w-8 h-8 text-primary shrink-0" />
        <div className="flex-1">
          <h2 className="font-semibold text-lg">Save your results and get your personal roadmap</h2>
          <p className="text-sm text-muted-foreground">Create a free account to keep these results, track your skills and follow a 30 / 60 / 90 day plan.</p>
        </div>
        <div className="flex flex-col items-stretch sm:items-end gap-1">
          <Link to="/auth?mode=signup"><Button variant="hero" className="w-full">Create account</Button></Link>
          <Link to="/auth" className="text-xs text-muted-foreground hover:text-foreground text-center">I already have an account</Link>
        </div>
      </CardContent>
    </Card>
  );
}
