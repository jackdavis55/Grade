import type { Metadata } from "next";

const description = "Explore GRADE for nuclear event management and leadership assurance, with organisation-hosted and licensed cloud options, implementation support and training.";

export const landingMetadata: Metadata = {
  title: { absolute: "GRADE | Nuclear Event Management & Leadership Assurance" },
  description,
};

export const enterpriseMetadata: Metadata = {
  title: { absolute: "GRADE Enterprise | Deployment, Implementation & Training" },
  description,
};

export const pitch = {
  eyebrow: "Nuclear leadership & organisational performance",
  title: "When an event occurs, every leadership decision matters.",
  lead: "Bring clarity, consistency and confidence to event assessment, classification, reporting and investigation.",
  introduction: "Senior nuclear leaders must make timely, informed and defensible decisions, often under pressure and with incomplete information. GRADE provides a structured leadership coach to help consider actual and potential consequences, reporting obligations, stakeholder engagement and appropriate investigation depth.",
  benefitsTitle: "From event management to organisational excellence",
  benefitsIntro: "Effective event management helps organisations learn, improve and prevent recurrence. GRADE is designed to support nuclear and conventional safety, consistent leadership decisions, regulatory assurance, proportionate investigations, earlier recognition of recurring issues, operational reliability and effective allocation of specialist resources.",
  deploymentTitle: "Your organisation. Your requirements. Your GRADE.",
  deploymentNote: "Both pathways are available for discussion and subject to security, information governance, validation and commercial agreement.",
  trainingTitle: "More than software — building lasting capability",
  trainingIntro: "The GRADE team provides implementation support and subject matter expert (SME) training to help organisations embed effective event management. Our aim is to develop your organisation’s own capability, enabling your people to sustain and continuously improve performance.",
  closingTitle: "Better assessment. Better decisions. Better investigations. Better organisational performance.",
  closingCopy: "Explore GRADE as a standalone solution or as part of the wider SHERLOCK suite. Try the free interactive demonstration or discuss an enterprise implementation, cloud licence or tailored training programme with the GRADE team.",
  assurance: "GRADE supports professional judgement and organisational processes. It does not replace approved procedures, statutory obligations, emergency arrangements or accountable decision-makers. Enterprise deployment is subject to appropriate configuration, validation and customer assurance.",
  demoWarning: "Fictional demo — not for live events or regulatory compliance. Do not enter real plant or event information.",
} as const;

export const evidence = {
  operating: { short: "IAEA SSG-50", title: "Operating Experience Feedback for Nuclear Installations", scope: "Screening, significance-proportionate analysis, corrective action and trending.", url: "https://regelwerk.grs.de/sites/default/files/cc/dokumente/dokumente/SSG-50.pdf" },
  corrective: { short: "IAEA TECDOC-1458", title: "Effective Corrective Actions to Enhance Operational Safety of Nuclear Installations", scope: "Underlying causes, effectiveness review, safety and reliability.", url: "https://www-pub.iaea.org/MTCD/Publications/PDF/te_1458_web.pdf" },
  assessment: { short: "ONR Safety Assessment Principles", title: "2014 edition, revision 1, MS.4 and paragraphs 77–78", scope: "Learning, trends, timely corrective actions and effectiveness.", url: "https://www.onr.org.uk/media/pobf24xm/saps2014.pdf" },
  learning: { short: "ONR inspection", title: "Creating and maintaining a learning organisation, including continuous improvement", scope: "An inspection example covering LC7 and MS.4.", url: "https://www.onr.org.uk/publications/regulatory-reports/site-specific-reports/inspection-records/2021/04/creating-and-maintaining-a-learning-organisation-including-continuous-improvement" },
  training: { short: "IAEA SSG-75", title: "Recruitment, Qualification and Training of Personnel for Nuclear Power Plants", scope: "Sections 4 and 5 cover systematic training and leadership development.", url: "https://www-pub.iaea.org/MTCD/Publications/PDF/PUB2029_web.pdf" },
  leadership: { short: "IAEA leadership guidance", title: "Leadership, Management and Culture for Safety", scope: "Sections 3 and 6 cover senior management responsibility, internal competence and training effectiveness.", url: "https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_e25ba6fd-6a44-491e-80e9-8f0b0205c7da/m_e25ba6fd-6a44-491e-80e9-8f0b0205c7da__2_0.Html" },
  reporting: { short: "UK ninth national report", title: "Convention on Nuclear Safety", scope: "Paragraphs 19.74–75 address open reporting and learning from near misses.", url: "https://www.gov.uk/government/publications/compliance-with-the-convention-on-nuclear-safety-obligations-9th-national-report/compliance-with-the-convention-on-nuclear-safety-obligations-9th-national-report" },
} as const;

type Benefit = { title: string; copy: string; source: keyof typeof evidence };

export const benefits = [
  { title: "Safety and learning", copy: "Capture actual and potential consequences and review near misses so that teams can learn from events with limited observed harm.", source: "reporting" },
  { title: "Regulatory assurance", copy: "Make candidate obligations, ownership and unresolved questions visible for review against approved arrangements.", source: "assessment" },
  { title: "Consistent decisions", copy: "Apply common assessment criteria and document the evidence, uncertainty and rationale so that leaders can compare decisions across teams.", source: "operating" },
  { title: "Proportionate investigations", copy: "Use event significance and uncertainty to inform investigation scope and allocation of specialist resources.", source: "operating" },
  { title: "Reliability and recurrence prevention", copy: "Recognise recurring issues and review corrective action effectiveness to help prevent repeat events and avoidable disruption.", source: "corrective" },
  { title: "Sustainable capability", copy: "Develop leaders, specialists and internal trainers to keep exercising and improving event management skills in-house.", source: "training" },
] as const satisfies readonly Benefit[];

export const deployments = [
  { title: "GRADE Enterprise", model: "Organisation-hosted deployment", copy: "Implement GRADE within your organisation’s approved digital environment. Configure it to approved reporting arrangements, classifications, escalation thresholds and investigation requirements. Integration and hosting architecture are agreed with each customer." },
  { title: "GRADE Cloud", model: "Licensed, remotely accessible service", copy: "Access GRADE remotely through a licensed cloud service. Hosting, configuration, maintenance and support arrangements are agreed with each customer." },
] as const;

export const services = [
  { title: "Implementation and configuration", copy: "Review existing processes and readiness, run configuration workshops, and validate alignment with approved arrangements." },
  { title: "Leadership and SME development", copy: "Develop executives, senior leaders and subject matter experts through targeted training and scenario-based exercises." },
  { title: "Train-the-trainer delivery", copy: "Equip internal trainers with workshops, in-house facilitator guides, participant materials and assessment resources." },
  { title: "Coaching and effectiveness review", copy: "Coach internal teams and review implementation and training effectiveness as practice develops." },
] as const;

export const journey = [
  { title: "Discover", copy: "Review arrangements, competencies and needs." },
  { title: "Configure", copy: "Align with approved processes and validate." },
  { title: "Develop", copy: "Train leaders and subject matter experts." },
  { title: "Embed", copy: "Deliver train-the-trainer workshops and materials." },
  { title: "Sustain", copy: "Evaluate effectiveness, coach and improve." },
] as const;

export const pilot = {
  introduction: "Agree a baseline and review period with the customer. A balanced set of indicators could include:",
  indicators: ["Classification agreement on common scenarios", "Notification timeliness against approved obligations", "Investigation commissioning quality", "Repeat-event trends", "Corrective action effectiveness", "Leader competence and internal trainer capability"],
  interpretation: "Interpret reporting volume alongside other indicators. A drop in reports alone does not demonstrate improvement. Reduced duplicated work, better use of specialist resources and less avoidable disruption are potential benefits to evaluate during a pilot.",
};

export function enterpriseContactHref(value: string | undefined) {
  const email = value?.trim();
  const businessAddress = /^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
  if (!email || !businessAddress.test(email)) return undefined;
  const [local, domain] = email.split("@");
  return `mailto:${encodeURIComponent(local)}@${domain}?subject=GRADE%20enterprise%20enquiry`;
}
