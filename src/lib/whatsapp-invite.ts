export type WhatsAppInviteKind = "staff" | "guardian" | "student";

export type WhatsAppInviteDraftInput = {
  kind: WhatsAppInviteKind;
  personId: string;
  profileId: string | null;
  name: string;
  email: string;
  phone: string;
  role?: string;
};

type NewLoginInvite = {
  kind: WhatsAppInviteKind;
  id: string;
  email: string;
  delivery: "whatsapp";
  role?: string;
};

type WhatsAppInviteActions = {
  invite: (data: NewLoginInvite) => Promise<{ actionLink: string | null }>;
  createPasswordLink: (data: { profileId: string }) => Promise<{ actionLink: string }>;
};

export function normalizeWhatsAppNumber(value: string): string | null {
  const rawDigits = value.replace(/\D/g, "");
  const digits = rawDigits.startsWith("00") ? rawDigits.slice(2) : rawDigits;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export async function prepareWhatsAppInvitation(
  input: WhatsAppInviteDraftInput,
  actions: WhatsAppInviteActions,
): Promise<{ whatsAppUrl: string; actionLink: string }> {
  const phone = normalizeWhatsAppNumber(input.phone);
  if (!phone) throw new Error("Enter a WhatsApp number with country code (8–15 digits).");

  const email = input.email.trim();
  if (!email) throw new Error("Enter the login email first.");

  let actionLink: string | null;
  if (input.profileId) {
    const result = await actions.createPasswordLink({ profileId: input.profileId });
    actionLink = result.actionLink;
  } else {
    const result = await actions.invite({
      kind: input.kind,
      id: input.personId,
      email,
      delivery: "whatsapp",
      ...(input.role ? { role: input.role } : {}),
    });
    actionLink = result.actionLink;
  }

  if (!actionLink) throw new Error("Secure password setup link could not be created.");

  const message = [
    `Hello ${input.name},`,
    "Your Vedaalay login is ready.",
    `Login ID: ${email}`,
    `Set your password using this secure link: ${actionLink}`,
    "This link is private and should only be used by you.",
  ].join("\n");

  return {
    actionLink,
    whatsAppUrl: `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
  };
}