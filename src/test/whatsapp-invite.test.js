import { describe, expect, test } from "bun:test";
import { normalizeWhatsAppNumber, prepareWhatsAppInvitation } from "../lib/whatsapp-invite.ts";

const baseInput = {
  kind: "staff",
  personId: "staff-123",
  profileId: null,
  name: "Asha Sharma",
  email: "asha@example.org",
  phone: "+91 98765 43210",
  role: "teacher",
};

describe("WhatsApp login invitations", () => {
  test("normalizes country codes and rejects invalid phone lengths", () => {
    expect(normalizeWhatsAppNumber("+91 (98765) 43210")).toBe("919876543210");
    expect(normalizeWhatsAppNumber("0091 98765 43210")).toBe("919876543210");
    expect(normalizeWhatsAppNumber("1234567")).toBeNull();
    expect(normalizeWhatsAppNumber("1234567890123456")).toBeNull();
  });

  test("creates a new login and drafts only the email plus secure setup link", async () => {
    let inviteInput;
    const result = await prepareWhatsAppInvitation(baseInput, {
      invite: async (data) => {
        inviteInput = data;
        return { actionLink: "https://auth.example.org/verify?token=single-use&next=%2Freset-password" };
      },
      createPasswordLink: async () => {
        throw new Error("Existing-account path should not run");
      },
    });

    expect(inviteInput).toEqual({
      kind: "staff",
      id: "staff-123",
      email: "asha@example.org",
      delivery: "whatsapp",
      role: "teacher",
    });
    expect(result.whatsAppUrl.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    expect(result.actionLink).toContain("token=single-use");

    const message = new URL(result.whatsAppUrl).searchParams.get("text") ?? "";
    expect(message).toContain("Login ID: asha@example.org");
    expect(message).toContain(result.actionLink);
    expect(message).not.toContain("Vedaalay@2026");
  });

  test("uses a recovery link for an existing login without creating another account", async () => {
    let recoveryProfileId = "";
    let inviteCalled = false;
    const result = await prepareWhatsAppInvitation(
      { ...baseInput, profileId: "profile-456" },
      {
        invite: async () => {
          inviteCalled = true;
          return { actionLink: null };
        },
        createPasswordLink: async ({ profileId }) => {
          recoveryProfileId = profileId;
          return { actionLink: "https://auth.example.org/recovery?token=one-time" };
        },
      },
    );

    expect(inviteCalled).toBe(false);
    expect(recoveryProfileId).toBe("profile-456");
    expect(new URL(result.whatsAppUrl).searchParams.get("text")).toContain("token=one-time");
  });

  test("does not generate a link when the email or phone is missing", async () => {
    let actionCalled = false;
    const actions = {
      invite: async () => {
        actionCalled = true;
        return { actionLink: null };
      },
      createPasswordLink: async () => {
        actionCalled = true;
        return { actionLink: "https://auth.example.org/recovery" };
      },
    };

    await expect(prepareWhatsAppInvitation({ ...baseInput, phone: "123" }, actions)).rejects.toThrow(
      "Enter a WhatsApp number",
    );
    await expect(prepareWhatsAppInvitation({ ...baseInput, email: " " }, actions)).rejects.toThrow(
      "Enter the login email",
    );
    expect(actionCalled).toBe(false);
  });
});