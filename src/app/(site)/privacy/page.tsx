import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" href="/privacy">
      <p>HaRa Foods Ltd respects your privacy. This policy explains what we collect through this website and why, in line with Ghana’s Data Protection Act, 2012 (Act 843).</p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Orders:</strong> your name, phone number, email and delivery address, so we can process and deliver your order.
        </li>
        <li>
          <strong>Payments:</strong> processed by Paystack. We do not see or store your card details or Mobile Money PIN.
        </li>
        <li>
          <strong>Enquiry forms:</strong> the details you type into our contact and wholesale forms, so we can reply.
        </li>
        <li>
          <strong>Your cart:</strong> kept in your own browser until you check out.
        </li>
      </ul>
      <h2>Third-party services</h2>
      <p>
        This site uses Paystack (payments), Google Maps (map on the Contact page), Vercel (hosting) and links to WhatsApp, Instagram and LinkedIn. These services may
        process data according to their own privacy policies.
      </p>
      <h2>How long we keep it</h2>
      <p>We keep order records for as long as required for accounting and tax purposes, and enquiry messages for up to two years.</p>
      <h2>Your rights</h2>
      <p>You can ask us to access, correct or delete your personal information by emailing harafoodsltd@gmail.com.</p>
    </LegalPage>
  );
}
