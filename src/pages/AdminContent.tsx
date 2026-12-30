import { useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useProfile";
import { careerPaths } from "@/data/careerPaths";
import { getPathTitle } from "@/lib/accountData";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };
type Row = Record<string, any> & { id: string };
type Values = Record<string, string | boolean>;

const EVERY_PATH = "__every__";
const pathOptions: Option[] = careerPaths.map((c) => ({ value: c.id, label: c.title }));
const pathIds = pathOptions.map((p) => p.value);
const phaseOptions: Option[] = [
  { value: "30", label: "First 30 days" },
  { value: "60", label: "Days 31–60" },
  { value: "90", label: "Days 61–90" },
];
const taskTypeOptions: Option[] = ["course", "certification", "project", "networking"].map((v) => ({ value: v, label: cap(v) }));
const levelOptions: Option[] = ["beginner", "intermediate", "advanced"].map((v) => ({ value: v, label: cap(v) }));
const costOptions: Option[] = ["free", "paid"].map((v) => ({ value: v, label: cap(v) }));
const resourceTypeOptions: Option[] = ["course", "ebook", "roadmap", "community"].map((v) => ({ value: v, label: cap(v) }));

function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }
const pathName = (p: string | null) => (p ? getPathTitle(p) : "Every path");
const oneOf = (options: Option[], message: string) => z.string().refine((v) => options.some((o) => o.value === v), message);

const link = z.string().max(500, "Links can be up to 500 characters").regex(/^https?:\/\/\S+$/i, "Links should start with http:// or https://");
const title = z.string().min(1, "Please add a title").max(200, "Titles can be up to 200 characters");
const path = z.string().refine((v) => pathIds.includes(v), "Please choose a career path");

interface FieldDef {
  name: string;
  label: string;
  kind: "text" | "textarea" | "number" | "select" | "checkbox";
  options?: Option[];
  placeholder?: string;
}
interface TabDef {
  key: string;
  label: string;
  singular: string;
  table: "roadmap_templates" | "resources" | "starter_projects";
  intro: string;
  order: string[];
  fields: FieldDef[];
  blank: Values;
  schema: z.ZodTypeAny;
  columns: { label: string; render: (row: Row) => ReactNode }[];
}

const tabs: TabDef[] = [
  {
    key: "templates",
    label: "Roadmap templates",
    singular: "roadmap task",
    table: "roadmap_templates",
    intro: "Starter tasks copied into a person's roadmap the first time they focus on a path. Changes apply to people who pick the path from now on; roadmaps already started keep their tasks.",
    order: ["path", "phase", "sort_order", "created_at"],
    fields: [
      { name: "path", label: "Career path", kind: "select", options: pathOptions },
      { name: "phase", label: "Phase", kind: "select", options: phaseOptions },
      { name: "title", label: "Task", kind: "text", placeholder: "e.g. Complete CDP Disclosure training" },
      { name: "type", label: "Type", kind: "select", options: taskTypeOptions },
      { name: "url", label: "Link (optional)", kind: "text", placeholder: "https://" },
    ],
    blank: { path: "", phase: "30", title: "", type: "course", url: "" },
    schema: z.object({
      path,
      phase: oneOf(phaseOptions, "Please choose a phase").transform(Number),
      title,
      type: oneOf(taskTypeOptions, "Please choose a type"),
      url: z.union([z.literal(""), link]).transform((v) => v || null),
    }),
    columns: [
      { label: "Path", render: (r) => pathName(r.path) },
      { label: "Phase", render: (r) => phaseOptions.find((p) => p.value === String(r.phase))?.label ?? r.phase },
      { label: "Task", render: (r) => r.title },
      { label: "Type", render: (r) => cap(r.type) },
      { label: "Link", render: (r) => <RowLink url={r.url} /> },
    ],
  },
  {
    key: "resources",
    label: "Resources",
    singular: "resource",
    table: "resources",
    intro: "Shown under “Recommended for you”. People see up to 6 for their focus path, closest to their career stage, free first. “Always show” resources are included every time.",
    order: ["path", "title"],
    fields: [
      { name: "title", label: "Title", kind: "text" },
      { name: "url", label: "Link", kind: "text", placeholder: "https://" },
      { name: "path", label: "Career path", kind: "select", options: [{ value: EVERY_PATH, label: "Every path" }, ...pathOptions] },
      { name: "level", label: "Level", kind: "select", options: levelOptions },
      { name: "cost", label: "Cost", kind: "select", options: costOptions },
      { name: "type", label: "Type", kind: "select", options: resourceTypeOptions },
      { name: "pinned", label: "Always show for this path", kind: "checkbox" },
    ],
    blank: { title: "", url: "", path: EVERY_PATH, level: "beginner", cost: "free", type: "course", pinned: false },
    schema: z.object({
      title,
      url: link,
      path: z.string().refine((v) => v === EVERY_PATH || pathIds.includes(v), "Please choose a career path").transform((v) => (v === EVERY_PATH ? null : v)),
      level: oneOf(levelOptions, "Please choose a level"),
      cost: oneOf(costOptions, "Please choose a cost"),
      type: oneOf(resourceTypeOptions, "Please choose a type"),
      pinned: z.boolean(),
    }),
    columns: [
      { label: "Title", render: (r) => r.title },
      { label: "Path", render: (r) => pathName(r.path) },
      { label: "Level", render: (r) => cap(r.level) },
      { label: "Cost", render: (r) => cap(r.cost) },
      { label: "Type", render: (r) => cap(r.type) },
      { label: "Always show", render: (r) => (r.pinned ? "Yes" : "") },
      { label: "Link", render: (r) => <RowLink url={r.url} /> },
    ],
  },
  {
    key: "projects",
    label: "Starter projects",
    singular: "starter project",
    table: "starter_projects",
    intro: "One starter portfolio project per career path, shown in the “Your next step” card.",
    order: ["path"],
    fields: [
      { name: "path", label: "Career path", kind: "select", options: pathOptions },
      { name: "title", label: "Project title", kind: "text" },
      { name: "summary", label: "Summary", kind: "textarea" },
      { name: "est_hours", label: "Estimated hours (optional)", kind: "number" },
    ],
    blank: { path: "", title: "", summary: "", est_hours: "" },
    schema: z.object({
      path,
      title,
      summary: z.string().min(1, "Please add a short summary").max(1000, "Summaries can be up to 1,000 characters"),
      est_hours: z
        .string()
        .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 1000), "Hours should be a whole number from 1 to 1000")
        .transform((v) => (v === "" ? null : Number(v))),
    }),
    columns: [
      { label: "Path", render: (r) => pathName(r.path) },
      { label: "Project", render: (r) => r.title },
      { label: "Summary", render: (r) => <span className="line-clamp-2">{r.summary}</span> },
      { label: "Hours", render: (r) => r.est_hours ?? "–" },
    ],
  },
];

function RowLink({ url }: { url: string | null }) {
  if (!url) return <>–</>;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:underline">Open</a>;
}

function toValues(tab: TabDef, row: Row | null): Values {
  if (!row) return { ...tab.blank };
  const values: Values = {};
  for (const f of tab.fields) {
    const v = row[f.name];
    values[f.name] = f.kind === "checkbox" ? Boolean(v) : v == null ? (f.name === "path" && tab.table === "resources" ? EVERY_PATH : "") : String(v);
  }
  return values;
}

export default function AdminContent() {
  const { user, loading } = useAuth();
  const { data: isAdmin, isLoading: roleLoading } = useIsAdmin();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = tabs.find((t) => t.key === params.get("tab")) ?? tabs[0];
  const filter = params.get("path") ?? "";
  const filterValid = filter === "" || pathIds.includes(filter) || (filter === EVERY_PATH && tab.table === "resources");
  const activeFilter = filterValid ? filter : "";

  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [values, setValues] = useState<Values>({});

  const setParam = (name: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(name, value); else next.delete(name);
      return next;
    }, { replace: true });

  const listKey = ["admin-content", tab.table, activeFilter];
  const { data: rows, isLoading, error } = useQuery({
    queryKey: listKey,
    enabled: Boolean(user && isAdmin),
    queryFn: async () => {
      let query: any = (supabase.from(tab.table) as any).select("*");
      if (activeFilter === EVERY_PATH) query = query.is("path", null);
      else if (activeFilter) query = query.eq("path", activeFilter);
      for (const column of tab.order) query = query.order(column);
      const { data, error } = await query.order("id").limit(1000);
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-content", tab.table] });
    queryClient.invalidateQueries({ queryKey: ["dash-resources"] });
    queryClient.invalidateQueries({ queryKey: ["starter-project"] });
  };
  const explain = (e: any) => {
    const message = String(e?.message ?? "");
    if (/duplicate|unique/i.test(message)) {
      return tab.table === "starter_projects" ? "That path already has a starter project. Edit the existing one instead." : "That entry already exists for this path.";
    }
    if (/row-level security|permission/i.test(message)) return "Only the site owner can change this.";
    return "We couldn't save that. Please try again.";
  };

  const save = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const table = supabase.from(tab.table) as any;
      const { data, error } = editing && editing !== "new"
        ? await table.update(payload).eq("id", editing.id).select("id")
        : await table.insert(payload).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("permission");
    },
    onSuccess: () => { setEditing(null); refresh(); toast.success("Saved."); },
    onError: (e) => toast.error(explain(e)),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await (supabase.from(tab.table) as any).delete().eq("id", id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("permission");
    },
    onSuccess: () => { refresh(); toast.success("Removed."); },
    onError: (e) => toast.error(explain(e)),
  });

  const openForm = (row: Row | null) => {
    const start = toValues(tab, row);
    if (!row && activeFilter && "path" in start) start.path = activeFilter;
    setValues(start);
    setEditing(row ?? "new");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed: Values = {};
    for (const [k, v] of Object.entries(values)) trimmed[k] = typeof v === "string" ? v.trim() : v;
    const parsed = tab.schema.safeParse(trimmed);
    if (!parsed.success) return toast.error(parsed.error.issues[0]?.message ?? "Please check the form.");
    save.mutate(parsed.data);
  };

  if (!loading && !user) return <Navigate to="/auth" replace />;

  const filterOptions: Option[] = [
    { value: "all", label: "All paths" },
    ...(tab.table === "resources" ? [{ value: EVERY_PATH, label: "Every path (shown to everyone)" }] : []),
    ...pathOptions,
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard content — Sustainability Pathfinder</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="max-w-6xl mx-auto px-4 py-12 space-y-6">
        <header>
          <Link to="/admin" className="text-sm font-semibold text-primary hover:underline">← Admin overview</Link>
          <h1 className="text-3xl font-bold mt-2 mb-2">Dashboard content</h1>
          <p className="text-muted-foreground">Add and edit what signed-in people see on their dashboard.</p>
        </header>

        {(loading || roleLoading) && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!loading && !roleLoading && user && !isAdmin && (
          <Card><CardContent className="p-6 text-sm text-muted-foreground">This page is only available to the site owner.</CardContent></Card>
        )}

        {isAdmin && (
          <>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Content type">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={t.key === tab.key}
                  onClick={() => setParams({ tab: t.key }, { replace: true })}
                  className={cn("rounded-full px-4 py-2 text-sm font-semibold border", t.key === tab.key ? "bg-primary text-primary-foreground border-primary" : "border-border text-foreground hover:bg-muted")}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{tab.intro}</p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="sm:w-80">
                <Select value={activeFilter || "all"} onValueChange={(v) => setParam("path", v === "all" ? "" : v)}>
                  <SelectTrigger aria-label="Filter by career path"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {filterOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => openForm(null)}><Plus className="w-4 h-4" />Add {tab.singular}</Button>
            </div>

            <Card><CardContent className="p-0">
              {isLoading && <p className="p-6 text-sm text-muted-foreground">Loading…</p>}
              {error && <p className="p-6 text-sm text-destructive">We couldn't load this list. Please refresh the page.</p>}
              {rows && rows.length === 0 && <p className="p-6 text-sm text-muted-foreground">Nothing here yet. Add the first {tab.singular}.</p>}
              {rows && rows.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {tab.columns.map((c) => <TableHead key={c.label}>{c.label}</TableHead>)}
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.id}>
                        {tab.columns.map((c) => <TableCell key={c.label} className="align-top">{c.render(row)}</TableCell>)}
                        <TableCell className="text-right whitespace-nowrap align-top">
                          <Button variant="ghost" size="icon" aria-label={`Edit: ${row.title}`} onClick={() => openForm(row)}><Pencil className="w-4 h-4" /></Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete: ${row.title}`}
                            disabled={remove.isPending}
                            onClick={() => { if (window.confirm(`Delete “${row.title}”? This can't be undone.`)) remove.mutate(row.id); }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent></Card>
            {rows && <p className="text-xs text-muted-foreground">{rows.length.toLocaleString()} {rows.length === 1 ? "entry" : "entries"}</p>}
          </>
        )}
      </section>

      <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? `Add ${tab.singular}` : `Edit ${tab.singular}`}</DialogTitle>
            <DialogDescription>{tab.label}</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            {tab.fields.map((f) => {
              const id = `content-${f.name}`;
              const value = values[f.name];
              const set = (v: string | boolean) => setValues((prev) => ({ ...prev, [f.name]: v }));
              if (f.kind === "checkbox") {
                return (
                  <div key={f.name} className="flex items-center gap-2">
                    <Checkbox id={id} checked={value === true} onCheckedChange={(v) => set(v === true)} />
                    <Label htmlFor={id}>{f.label}</Label>
                  </div>
                );
              }
              return (
                <div key={f.name} className="space-y-1.5">
                  <Label htmlFor={id}>{f.label}</Label>
                  {f.kind === "select" && (
                    <Select value={(value as string) || undefined} onValueChange={set}>
                      <SelectTrigger id={id}><SelectValue placeholder="Choose…" /></SelectTrigger>
                      <SelectContent>
                        {f.options!.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                  {f.kind === "textarea" && <Textarea id={id} rows={4} value={(value as string) ?? ""} onChange={(e) => set(e.target.value)} maxLength={1000} />}
                  {(f.kind === "text" || f.kind === "number") && (
                    <Input id={id} type={f.kind === "number" ? "number" : "text"} min={f.kind === "number" ? 1 : undefined} placeholder={f.placeholder} value={(value as string) ?? ""} onChange={(e) => set(e.target.value)} maxLength={500} />
                  )}
                </div>
              );
            })}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending}>Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
