import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeftRight, Copy, Check, Languages, Loader2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGUAGES, languageName } from "@/lib/languages";
import { translateText } from "@/lib/translate.functions";

const title = "Lingua — AI Translator for 40+ Languages";
const description =
  "Translate text instantly into 40+ languages with AI. Fast, accurate, tone-aware translations in a clean, responsive interface.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const MAX = 5000;

function Index() {
  const [text, setText] = useState("");
  const [source, setSource] = useState("auto");
  const [target, setTarget] = useState("es");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const translateFn = useServerFn(translateText);
  const mutation = useMutation({
    mutationFn: (vars: { text: string; source: string; target: string }) =>
      translateFn({ data: vars }),
    onSuccess: (res) => setOutput(res.translation),
    onError: (err: Error) => toast.error(err.message || "Translation failed. Please try again."),
  });

  const handleTranslate = () => {
    if (!text.trim()) {
      toast.error("Enter some text to translate.");
      return;
    }
    mutation.mutate({ text: text.trim(), source, target: languageName(target) });
  };

  const swap = () => {
    if (source === "auto") {
      toast.info("Pick a source language to swap.");
      return;
    }
    setSource(target);
    setTarget(source);
    setText(output);
    setOutput(text);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Translation copied");
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-5xl">
        <header className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Powered by Lovable AI
          </span>
          <h1 className="mt-5 text-4xl font-bold sm:text-6xl">
            <span className="text-gradient">Lingua</span> Translator
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-balance text-sm text-muted-foreground sm:text-base">
            Natural, tone-aware translations across {LANGUAGES.length}+ languages — instantly.
          </p>
        </header>

        <section className="mt-8 rounded-3xl border border-border bg-gradient-surface p-3 shadow-soft sm:mt-12 sm:p-5">
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <LangSelect value={source} onChange={setSource} includeAuto label="Translate from" />
            <Button
              variant="ghost"
              size="icon"
              onClick={swap}
              aria-label="Swap languages"
              className="mx-auto shrink-0 rounded-full border border-border bg-card text-primary hover:bg-accent/20"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </Button>
            <LangSelect value={target} onChange={setTarget} label="Translate to" />
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="relative rounded-2xl border border-border bg-card p-1">
              <Textarea
                value={text}
                maxLength={MAX}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste text to translate…"
                className="min-h-52 resize-none border-0 bg-transparent text-base shadow-none focus-visible:ring-0 sm:min-h-64"
              />
              <div className="flex items-center justify-between px-3 pb-2">
                <span className="text-xs text-muted-foreground">
                  {text.length}/{MAX}
                </span>
                {text && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-muted-foreground"
                    onClick={() => {
                      setText("");
                      setOutput("");
                    }}
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
                  </Button>
                )}
              </div>
            </div>

            <div className="relative min-h-52 rounded-2xl border border-border bg-muted/50 p-4 sm:min-h-64">
              {mutation.isPending ? (
                <div className="flex h-full min-h-44 items-center justify-center text-muted-foreground">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Translating…
                </div>
              ) : output ? (
                <>
                  <p className="whitespace-pre-wrap pr-9 text-base leading-relaxed">{output}</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={copy}
                    aria-label="Copy translation"
                    className="absolute right-2 top-2 h-8 w-8 rounded-full"
                  >
                    {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </>
              ) : (
                <div className="flex h-full min-h-44 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
                  <Languages className="h-6 w-6 text-primary/60" />
                  Your translation appears here
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={handleTranslate}
            disabled={mutation.isPending}
            className="mt-3 h-12 w-full rounded-2xl bg-gradient-hero text-base font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.01] hover:opacity-95"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Translating
              </>
            ) : (
              <>Translate to {languageName(target)}</>
            )}
          </Button>
        </section>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Supports {LANGUAGES.length} languages including Urdu, Arabic, Japanese and Swahili.
        </p>
      </div>
    </main>
  );
}

function LangSelect({
  value,
  onChange,
  includeAuto,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  includeAuto?: boolean;
  label: string;
}) {
  return (
    <div className="flex-1">
      <label className="mb-1 block px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-11 w-full rounded-2xl border-border bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {includeAuto && <SelectItem value="auto">🌐 Detect language</SelectItem>}
          {LANGUAGES.map((l) => (
            <SelectItem key={l.code} value={l.code}>
              {l.flag} {l.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
