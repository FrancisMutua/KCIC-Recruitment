// Static information about the advertising organisation, shown on every job page.
// HR can change this text without touching Business Central. Keep it short and factual.
// Review every statement below before going live: they describe KCIC policy.

export const organization = {
  name: "Kenya Climate Innovation Center",
  shortName: "KCIC",
  tagline: "Supporting climate innovation and green enterprise in Kenya",
  about: [
    "The Kenya Climate Innovation Center (KCIC) supports Kenyan entrepreneurs and enterprises that develop innovative solutions to the challenges of climate change.",
    "Through incubation, capacity building, access to finance and market linkages, KCIC helps green businesses grow, create jobs and strengthen Kenya's resilience to a changing climate.",
  ],
  website: "https://www.kenyacic.org",
  // Shown in the "Good to know" box on each advert.
  notices: [
    "KCIC is an equal opportunity employer. Qualified persons with disabilities are encouraged to apply.",
    "KCIC does not charge any fee at any stage of the recruitment process. Report any request for payment to HR.",
    "Only shortlisted candidates will be contacted.",
  ],
};

// Steps shown under "How to apply". They describe this portal, so keep them in step with the wizard.
export const applicationSteps = [
  { title: "Create an account or sign in", text: "Use a valid email address. We send your activation link there." },
  { title: "Complete your profile", text: "Your profile fills in the personal details of every application." },
  { title: "Fill in the application form", text: "Work through the KCIC application form: employment, qualifications, experience and references." },
  { title: "Attach your documents", text: "Upload the documents listed for this vacancy as PDF files." },
  { title: "Sign and submit before the closing date", text: "Review your application, accept the declaration and submit. You can track its status in My Applications." },
];
