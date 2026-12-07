export type EnquiryType = "contact" | "wholesale";

export type FormField = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  options?: string[];
  wide?: boolean;
  autoComplete?: string;
};

export const ENQUIRY_FORMS: Record<EnquiryType, { title: string; submit: string; fields: FormField[] }> = {
  contact: {
    title: "Contact message",
    submit: "Send message",
    fields: [
      { name: "name", label: "Your name", required: true, autoComplete: "name" },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone / WhatsApp", type: "tel", autoComplete: "tel" },
      { name: "subject", label: "What is this about?", type: "select", options: ["Product question", "Order or delivery", "Partnership", "Selling produce to HaRa", "Media", "Something else"] },
      { name: "message", label: "Message", type: "textarea", required: true, wide: true },
    ],
  },
  wholesale: {
    title: "Wholesale / partnership enquiry",
    submit: "Send enquiry",
    fields: [
      { name: "organisation", label: "Business or organisation", required: true, autoComplete: "organization" },
      { name: "name", label: "Contact person", required: true, autoComplete: "name" },
      {
        name: "orgType",
        label: "Type of organisation",
        type: "select",
        required: true,
        options: ["Retailer / supermarket", "Distributor", "Restaurant / hotel", "School", "Healthcare facility", "NGO / development partner", "Investor", "Farmer / cooperative", "Other"],
      },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone / WhatsApp", type: "tel", required: true, autoComplete: "tel" },
      { name: "location", label: "Town / region" },
      { name: "products", label: "Products you are interested in", type: "textarea", wide: true },
      { name: "volume", label: "Estimated monthly volume", type: "select", options: ["Not sure yet", "Under 50 kg", "50–200 kg", "200–1,000 kg", "Over 1,000 kg", "Not applicable (partnership / investment)"] },
      { name: "message", label: "Tell us more", type: "textarea", wide: true },
    ],
  },
};
