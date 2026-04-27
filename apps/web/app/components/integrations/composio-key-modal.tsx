"use client";

import { useCallback, useState } from "react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

export function ComposioKeyModal({
  open,
  onOpenChange,
  onKeySaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onKeySaved: () => void;
}) {
  const [keyInput, setKeyInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = useCallback(async () => {
    const key = keyInput.trim();
    if (!key) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/composio-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: key }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload.error ?? "Invalid API key.");
        return;
      }
      setKeyInput("");
      onKeySaved();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save API key.");
    } finally {
      setSaving(false);
    }
  }, [keyInput, onKeySaved, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton>
        <DialogHeader>
          <DialogTitle>Connect Composio</DialogTitle>
          <DialogDescription>
            Enter your Composio API key to connect external tools like Gmail, Calendar, Slack, and more.
            Get your key at{" "}
            <a
              href="https://app.composio.dev/settings"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: "var(--color-accent)" }}
            >
              app.composio.dev/settings
            </a>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="cs_xxxxxxxxxxxxxxxx"
            className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-shadow focus:shadow-[0_0_0_3px_rgba(0,122,255,0.12)]"
            style={{
              background: "var(--color-surface-hover)",
              color: "var(--color-text)",
              border: "1px solid var(--color-border)",
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") void handleSave();
            }}
            autoFocus
          />
          {error && (
            <p className="text-xs" style={{ color: "var(--color-error, #ef4444)" }}>
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void handleSave()}
            disabled={saving || !keyInput.trim()}
          >
            {saving ? "Connecting..." : "Connect"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
