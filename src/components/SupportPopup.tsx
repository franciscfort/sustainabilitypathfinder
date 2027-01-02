import { useEffect, useState } from "react";
import { Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { COOKIE_CONSENT_CHANGED_EVENT, getConsent } from "@/lib/analytics";

const SUPPORT_POPUP_KEY = "scp_support_popup_shown";

export function SupportPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const showPopup = () => {
      try {
        if (window.sessionStorage.getItem(SUPPORT_POPUP_KEY)) return;
        window.sessionStorage.setItem(SUPPORT_POPUP_KEY, "shown");
      } catch {
        // Storage can be unavailable; the open state still prevents repeats in this page.
      }
      setOpen(true);
    };

    // Let new visitors answer the cookie prompt before showing the support request.
    if (getConsent() !== null) showPopup();
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, showPopup);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, showPopup);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md rounded-2xl p-6 sm:p-8">
        <DialogHeader className="text-center sm:text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Coffee className="h-7 w-7" aria-hidden="true" />
          </div>
          <DialogTitle className="text-2xl">Help keep the Pathfinder free</DialogTitle>
          <DialogDescription className="pt-2 text-base leading-relaxed">
            The Pathfinder is free for everyone. If it has helped you, a small contribution on Ko-fi
            helps us keep the assessments, career guides and learning resources available to more people.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 pt-2">
          <Button asChild size="lg" className="w-full">
            <a
              href="https://ko-fi.com/cfort"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              <Coffee className="mr-2 h-4 w-4" aria-hidden="true" />
              Support the Pathfinder
            </a>
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => setOpen(false)}>
            Maybe later
          </Button>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          You’ll be taken to Ko-fi to choose an amount.
        </p>
      </DialogContent>
    </Dialog>
  );
}
