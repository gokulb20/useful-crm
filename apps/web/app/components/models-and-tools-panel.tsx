"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "./ui/button";
import { ComposioAppsSection } from "./integrations/composio-apps-section";
import { McpServersSection } from "./settings/mcp-servers-section";

type OllamaCloudModel = {
  id: string;
  name: string;
  recommended?: boolean;
};

const MODELS: OllamaCloudModel[] = [
  { id: "kimi-k2.6", name: "Kimi K2.6", recommended: true },
  { id: "kimi-k2.5", name: "Kimi K2.5" },
  { id: "glm-5.1", name: "GLM-5.1" },
];

export function ModelsAndToolsPanel() {
  // ── Model selection state ──
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [savingModel, setSavingModel] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);

  // ── Composio key state ──
  const [composioKey, setComposioKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState("");
  const [checkingKey, setCheckingKey] = useState(true);
  const [savingKey, setSavingKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);

  // Check if a Composio key is already configured
  const checkKey = useCallback(async () => {
    setCheckingKey(true);
    try {
      const res = await fetch("/api/composio-key");
      const payload = await res.json();
      if (payload.configured) {
        setComposioKey("configured");
      } else {
        setComposioKey(null);
      }
    } catch {
      setComposioKey(null);
    } finally {
      setCheckingKey(false);
    }
  }, []);

  useEffect(() => {
    void checkKey();
  }, [checkKey]);

  // Fetch current model from cloud settings
  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/settings/cloud");
        if (res.ok) {
          const payload = await res.json();
          if (payload.primaryModel) {
            setSelectedModel(payload.primaryModel);
          }
        }
      } catch {
        // ignore — model selector starts empty
      }
    })();
  }, []);

  // ── Model selection handler ──
  const handleModelSelect = useCallback(
    async (modelId: string) => {
      if (modelId === selectedModel) return;
      setSelectedModel(modelId);
      setSavingModel(true);
      setModelError(null);
      try {
        const res = await fetch("/api/settings/cloud", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "select_model", stableId: modelId }),
        });
        const payload = await res.json();
        if (!res.ok) {
          setModelError(payload.error ?? "Failed to save model selection.");
          return;
        }
      } catch (err) {
        setModelError(err instanceof Error ? err.message : "Failed to save model selection.");
      } finally {
        setSavingModel(false);
      }
    },
    [selectedModel],
  );

  // ── Composio key save handler ──
  const handleSaveKey = useCallback(async () => {
    const key = keyInput.trim();
    if (!key) return;
    setSavingKey(true);
    setKeyError(null);
    try {
      const res = await fetch("/api/composio-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: key }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setKeyError(payload.error ?? "Invalid API key.");
        return;
      }
      setComposioKey("configured");
      setKeyInput("");
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : "Failed to save API key.");
    } finally {
      setSavingKey(false);
    }
  }, [keyInput]);

  const hasKey = composioKey !== null;

  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <h1
          className="font-instrument text-3xl tracking-tight"
          style={{ color: "var(--color-text)" }}
        >
          Models &amp; Tools
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--color-text-muted)" }}>
          Configure your AI model and connect external tools via Composio.
        </p>
      </div>

      {/* ─── Models section ─── */}
      <section className="mb-8">
        <div
          className="rounded-xl border p-5"
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-surface)",
          }}
        >
          <h2
            className="mb-4 text-sm font-medium"
            style={{ color: "var(--color-text)" }}
          >
            Models
          </h2>

          <div className="space-y-2">
            {MODELS.map((model) => {
              const isSelected = selectedModel === model.id;
              return (
                <label
                  key={model.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors"
                  style={{
                    background: isSelected
                      ? "var(--color-surface-hover)"
                      : "transparent",
                  }}
                >
                  <input
                    type="radio"
                    name="model"
                    checked={isSelected}
                    onChange={() => void handleModelSelect(model.id)}
                    disabled={savingModel}
                    className="h-4 w-4 shrink-0 accent-[var(--color-accent)]"
                  />
                  <span
                    className="text-sm"
                    style={{ color: "var(--color-text)" }}
                  >
                    {model.name}
                  </span>
                  {model.recommended && (
                    <span
                      className="ml-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        background: "var(--color-surface-hover)",
                        color: "var(--color-accent)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      Recommended
                    </span>
                  )}
                </label>
              );
            })}
          </div>

          {savingModel && (
            <div className="mt-3 flex items-center gap-2 text-xs" style={{ color: "var(--color-text-muted)" }}>
              <div
                className="h-3.5 w-3.5 animate-spin rounded-full border-2"
                style={{
                  borderColor: "var(--color-border)",
                  borderTopColor: "var(--color-accent)",
                }}
              />
              Saving…
            </div>
          )}
          {modelError && (
            <p className="mt-3 text-xs" style={{ color: "var(--color-error, #ef4444)" }}>
              {modelError}
            </p>
          )}
        </div>
      </section>

      {/* ─── Tools section ─── */}
      <section className="mb-8">
        <div
          className="rounded-xl border p-5"
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-surface)",
          }}
        >
          <h2
            className="mb-4 text-sm font-medium"
            style={{ color: "var(--color-text)" }}
          >
            Tools
          </h2>

          {checkingKey ? (
            <div className="flex items-center justify-center py-8">
              <div
                className="h-5 w-5 animate-spin rounded-full border-2"
                style={{
                  borderColor: "var(--color-border)",
                  borderTopColor: "var(--color-accent)",
                }}
              />
            </div>
          ) : hasKey ? (
            <ComposioAppsSection eligible={true} lockBadge={null} />
          ) : (
            <div>
              <p
                className="mb-3 text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Enter your Composio API key to connect external tools like Gmail, Calendar, Slack, and more.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="cs_xxxxxxxxxxxxxxxx"
                  className="flex-1 rounded-lg px-3 py-2 text-sm outline-none transition-shadow focus:shadow-[0_0_0_3px_rgba(0,122,255,0.12)]"
                  style={{
                    background: "var(--color-surface-hover)",
                    color: "var(--color-text)",
                    border: "1px solid var(--color-border)",
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleSaveKey();
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleSaveKey()}
                  disabled={savingKey || !keyInput.trim()}
                >
                  {savingKey ? "Connecting…" : "Connect"}
                </Button>
              </div>
              {keyError && (
                <p
                  className="mt-2 text-xs"
                  style={{ color: "var(--color-error, #ef4444)" }}
                >
                  {keyError}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ─── MCP Servers section ─── */}
      <section>
        <div
          className="rounded-xl border p-5"
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-surface)",
          }}
        >
          <McpServersSection />
        </div>
      </section>
    </>
  );
}
