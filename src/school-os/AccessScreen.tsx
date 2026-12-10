// Access & Logins screen — school admins generate logins for staff, parents
// and students. Each invite emails a set-password link; the person sets their
// own password and lands back on the app.
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { KeyRound, MailCheck, RefreshCw, MessageCircle } from "lucide-react";
import {
  createWhatsAppPasswordLink,
  getAccessOverview,
  inviteLogin,
  resendLoginEmail,
  type AccessPerson,
} from "@/lib/access.functions";
import { normalizeWhatsAppNumber, prepareWhatsAppInvitation } from "@/lib/whatsapp-invite";

const STAFF_ROLE_OPTIONS = [
  { value: "principal", label: "Principal" },
  { value: "coordinator", label: "Coordinator" },
  { value: "counselor", label: "Counselor" },
  { value: "teacher", label: "Teacher" },
  { value: "receptionist", label: "Receptionist" },
  { value: "accounts", label: "Accounts" },
  { value: "hr", label: "HR" },
];

const card = "bg-card border border-border rounded-2xl p-5 mb-5";
const input = "w-full border border-input bg-background rounded-lg px-3 py-2 text-sm";
const btn = "bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 inline-flex items-center gap-2";
const btn2 = "border border-border rounded-lg px-3 py-2 text-sm";

type Group = "staff" | "guardian" | "student";

export function AccessScreen({
  schoolId,
  schools = [],
  isSuperadmin = false,
}: {
  schoolId: string | null;
  schools?: { id: string; name: string; code: string }[];
  isSuperadmin?: boolean;
}) {
  const fetchOverview = useServerFn(getAccessOverview);
  const inviteFn = useServerFn(inviteLogin);
  const resendFn = useServerFn(resendLoginEmail);
  const passwordLinkFn = useServerFn(createWhatsAppPasswordLink);

  const [overview, setOverview] = useState<Awaited<ReturnType<typeof getAccessOverview>> | null>(null);
  const [error, setError] = useState("");
  const [emails, setEmails] = useState<Record<string, string>>({});
  const [phones, setPhones] = useState<Record<string, string>>({});
  const [staffRoles, setStaffRoles] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [whatsAppFallback, setWhatsAppFallback] = useState<{ url: string; name: string } | null>(null);
  const [selectedSchool, setSelectedSchool] = useState(schoolId ?? "");

  async function refresh() {
    try {
      const o = await fetchOverview();
      setOverview(o);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => { refresh(); }, []);

  if (error) return <div className="p-8 text-destructive">{error}</div>;
  if (!overview) return <div className="p-8 text-muted-foreground">Loading…</div>;

  const filterBySchool = (rows: AccessPerson[]) =>
    isSuperadmin && selectedSchool ? rows.filter((r) => r.schoolId === selectedSchool) : rows;
  const staff = filterBySchool(overview.staff);
  const guardians = filterBySchool(overview.guardians);
  const students = filterBySchool(overview.students);

  async function invite(p: AccessPerson, kind: Group) {
    const email = (emails[p.id] ?? p.email ?? "").trim();
    if (!email) { setLog((l) => [`✗ ${p.name}: enter an email first`, ...l]); return; }
    setBusyId(p.id);
    try {
      await inviteFn({
        data: {
          kind,
          id: p.id,
          email,
          role: kind === "staff" ? (staffRoles[p.id] || "teacher") : undefined,
        } as never,
      });
      setLog((l) => [`✓ ${p.name} — invite emailed to ${email}`, ...l]);
      await refresh();
    } catch (e) {
      setLog((l) => [`✗ ${p.name}: ${(e as Error).message}`, ...l]);
    } finally {
      setBusyId(null);
    }
  }

  async function shareViaWhatsApp(p: AccessPerson, kind: Group) {
    const phone = phones[p.id] ?? p.phone ?? "";
    if (!normalizeWhatsAppNumber(phone)) {
      setLog((l) => [`✗ ${p.name}: enter a WhatsApp number with country code (8–15 digits)`, ...l]);
      return;
    }
    const email = (emails[p.id] ?? p.email ?? "").trim();
    if (!p.profileId && !email) {
      setLog((l) => [`✗ ${p.name}: enter the login email first`, ...l]);
      return;
    }

    // Reserve the new tab while this is still a direct click, before awaiting the server.
    const shareWindow = window.open("about:blank", "_blank");
    if (shareWindow) shareWindow.opener = null;
    setWhatsAppFallback(null);
    setBusyId(p.id);
    try {
      const prepared = await prepareWhatsAppInvitation(
        {
          kind,
          personId: p.id,
          profileId: p.profileId,
          name: p.name,
          email,
          phone,
          role: kind === "staff" ? staffRoles[p.id] || "teacher" : undefined,
        },
        {
          invite: async (data) => inviteFn({ data: data as never }),
          createPasswordLink: async (data) => passwordLinkFn({ data }),
        },
      );

      if (shareWindow) {
        shareWindow.location.href = prepared.whatsAppUrl;
        setLog((l) => [`✓ ${p.name} — WhatsApp message is ready; review it and tap Send`, ...l]);
      } else {
        setWhatsAppFallback({ url: prepared.whatsAppUrl, name: p.name });
        setLog((l) => [`✓ ${p.name} — login is ready; open WhatsApp below and tap Send`, ...l]);
      }
      await refresh();
    } catch (e) {
      shareWindow?.close();
      setLog((l) => [`✗ ${p.name}: ${(e as Error).message}`, ...l]);
    } finally {
      setBusyId(null);
    }
  }

  async function resend(p: AccessPerson) {
    if (!p.profileId) return;
    setBusyId(p.id);
    try {
      const r = await resendFn({ data: { profileId: p.profileId } });
      setLog((l) => [`✓ ${p.name} — login email re-sent to ${r.email}`, ...l]);
    } catch (e) {
      setLog((l) => [`✗ ${p.name}: ${(e as Error).message}`, ...l]);
    }
    setBusyId(null);
  }

  async function inviteAll(rows: AccessPerson[], kind: Group) {
    const targets = rows.filter((r) => !r.profileId && (emails[r.id] ?? r.email ?? "").trim());
    if (targets.length === 0) { setLog((l) => ["Nothing to invite — add emails first", ...l]); return; }
    for (const t of targets) await invite(t, kind);
  }

  const renderRow = (p: AccessPerson, kind: Group, extra?: React.ReactNode) => (
    <div key={p.id} className="flex flex-wrap items-center gap-2 px-3 py-2.5 text-sm">
      <div className="flex-1 min-w-44">
        <div className="font-medium text-foreground flex items-center gap-2">
          {p.name}
          {p.profileId ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-primary">Login active</span>
          ) : (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">No login yet</span>
          )}
        </div>
        <div className="text-xs text-muted-foreground">{p.subtitle}</div>
      </div>
      {extra}
      {p.profileId ? (
        <>
          <span className="text-xs text-muted-foreground inline-flex items-center gap-1"><MailCheck size={14} /> {p.email ?? "Login active"}</span>
          <button className={btn2 + " inline-flex items-center gap-1"} disabled={busyId === p.id} onClick={() => resend(p)}>
            {busyId === p.id ? "Sending…" : "Resend email"}
          </button>
          <button className={btn2 + " inline-flex items-center gap-1"} disabled={busyId === p.id} onClick={() => shareViaWhatsApp(p, kind)}>
            <MessageCircle size={14} /> {busyId === p.id ? "Preparing…" : "Password link on WhatsApp"}
          </button>
        </>
      ) : (
        <>
          <input
            className={input + " max-w-56"}
            placeholder="email@example.com"
            type="email"
            value={emails[p.id] ?? p.email ?? ""}
            onChange={(e) => setEmails((m) => ({ ...m, [p.id]: e.target.value }))}
          />
          <input
            className={input + " max-w-48"}
            type="tel"
            placeholder="WhatsApp +91…"
            aria-label={`WhatsApp number for ${p.name}, include country code`}
            value={phones[p.id] ?? p.phone ?? ""}
            onChange={(e) => setPhones((m) => ({ ...m, [p.id]: e.target.value }))}
          />
          <button className={btn2} disabled={busyId === p.id} onClick={() => invite(p, kind)}>
            {busyId === p.id ? "Sending…" : "Send invite"}
          </button>
          <button className={btn2 + " inline-flex items-center gap-1"} disabled={busyId === p.id} onClick={() => shareViaWhatsApp(p, kind)}>
            <MessageCircle size={14} /> {busyId === p.id ? "Preparing…" : "Invite on WhatsApp"}
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-2 mb-1">
        <KeyRound className="text-primary" size={20} />
        <h1 className="text-xl font-semibold text-foreground">Access &amp; Logins</h1>
      </div>
      <p className="text-sm text-muted-foreground mb-5">
        Email invites send a password setup link. WhatsApp prepares a message with the login email and a secure setup link;
        review it and tap Send in WhatsApp. Never share a temporary password. Roles and school access are applied automatically.
      </p>

      {isSuperadmin && schools.length > 0 && (
        <div className={card}>
          <label className="text-sm font-medium block mb-1">School</label>
          <select className={input} value={selectedSchool} onChange={(e) => { setSelectedSchool(e.target.value); setWhatsAppFallback(null); }}>
            <option value="">All schools</option>
            {schools.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
          </select>
        </div>
      )}

      <div className={card}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-foreground">Staff logins ({staff.filter((s) => !s.profileId).length} pending)</h2>
          <button className={btn2} onClick={() => inviteAll(staff, "staff")}>Invite all with email</button>
        </div>
        <div className="border border-border rounded-lg divide-y divide-border">
          {staff.length === 0 && <div className="px-3 py-4 text-sm text-muted-foreground">No staff imported yet — use Onboarding → Import from Excel.</div>}
          {staff.map((s) => renderRow(s, "staff",
            <select
              className={input + " max-w-36"}
              value={staffRoles[s.id] ?? "teacher"}
              onChange={(e) => setStaffRoles((m) => ({ ...m, [s.id]: e.target.value }))}
            >
              {STAFF_ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          ))}
        </div>
      </div>

      {whatsAppFallback && (
        <div className={card} role="status">
          <p className="text-sm text-foreground mb-2">The login link for {whatsAppFallback.name} is ready. WhatsApp did not open automatically.</p>
          <a className={btn + " no-underline"} href={whatsAppFallback.url} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={16} /> Open WhatsApp and tap Send
          </a>
          <button className={btn2 + " ml-2"} onClick={() => setWhatsAppFallback(null)}>Dismiss</button>
        </div>
      )}

      <p className="text-xs text-muted-foreground mb-5">WhatsApp numbers must include their country code (for example, +91). The message opens as a draft; it is sent only after you tap Send in WhatsApp.</p>

      <div className={card}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-foreground">Parent logins ({guardians.filter((g) => !g.profileId).length} pending)</h2>
          <button className={btn2} onClick={() => inviteAll(guardians, "guardian")}>Invite all with email</button>
        </div>
        <div className="border border-border rounded-lg divide-y divide-border">
          {guardians.length === 0 && <div className="px-3 py-4 text-sm text-muted-foreground">No guardians imported yet.</div>}
          {guardians.map((g) => renderRow(g, "guardian"))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">Parents see only their own child's attendance, homework and fees.</p>
      </div>

      <div className={card}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-foreground">Student logins ({students.filter((s) => !s.profileId).length} pending)</h2>
          <button className={btn2} onClick={() => inviteAll(students, "student")}>Invite all with email</button>
        </div>
        <div className="border border-border rounded-lg divide-y divide-border">
          {students.length === 0 && <div className="px-3 py-4 text-sm text-muted-foreground">No students imported yet.</div>}
          {students.map((s) => renderRow(s, "student"))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">For younger students, use the parent's email — or a school-managed email for seniors.</p>
      </div>

      {log.length > 0 && (
        <div className={card}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-foreground">Invite log</h2>
            <button className={btn2 + " inline-flex items-center gap-1"} onClick={refresh}><RefreshCw size={14} /> Refresh</button>
          </div>
          <ul className="text-sm space-y-1">
            {log.map((l, i) => <li key={i} className={l.startsWith("✗") ? "text-destructive" : "text-foreground"}>{l}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
