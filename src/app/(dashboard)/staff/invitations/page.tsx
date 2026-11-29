import { InvitationInbox } from "@/features/invitations/components/invitation-inbox";

export default function StaffInvitationsPage() {
  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Staff workspace
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Invitations
        </h1>
      </section>
      <InvitationInbox />
    </div>
  );
}
