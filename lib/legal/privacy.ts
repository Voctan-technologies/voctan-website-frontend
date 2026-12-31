import type { LegalDoc } from "./types";

/** The PDF is made from this text: after a change here, run `node scripts/makeLegalPdfs.mjs`. */
export const PRIVACY_POLICY: LegalDoc = {
  title: "Privacy Policy",
  summary:
    "What Voctan collects, why, how long it keeps it (uploads are deleted within 30 days at most, depending on your plan), and how to use your rights under India’s DPDP Act.",
  updated: "December 31, 2026",
  path: "/privacy",
  pdf: "/legal/voctan-privacy-policy.pdf",
  intro: [
    {
      title: "Important notice",
      note: "By accessing or using **voctan.com**, **voctan.in**, or any related web application, studio workflow, streamer interface, or live dubbing service operated under the brand name **Voctan**, you acknowledge that you have read, understood, and expressly consented to the collection, processing, storage, and deletion practices described in this Privacy Policy.",
    },
  ],
  sections: [
    {
      id: "introduction",
      title: "Introduction & Operator Status",
      blocks: [
        {
          p: "In this Privacy Policy (“Policy”), **“Voctan”**, **“we”**, **“us”**, and **“our”** refer to the operators and owners of the digital properties **https://voctan.com** and **https://voctan.in** (collectively, the “Website” or “Services”). Voctan is operated by its founders, Hritik Kumar, Aryan Tyagi and Aditya Singh, from New Delhi, India. Company registration is in progress.",
        },
        {
          p: "This Policy applies to all visitors, unregistered users, registered creators, streamers, and organizations (“Users”, “you”, or “your”) who interact with Voctan. We are committed to handling personal data in accordance with the **Digital Personal Data Protection Act, 2023 (“DPDP Act”)**, the **Information Technology Act, 2000 (“IT Act”)**, and the **Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011** of India.",
        },
      ],
    },
    {
      id: "definitions",
      title: "Definitions",
      blocks: [
        {
          list: [
            {
              term: "Personal Data / Personal Information",
              text: "Any data about an individual who is identifiable by or in relation to such data, including your name, email address, account credentials, payment transaction metadata, and voice biometric identifiers.",
            },
            {
              term: "User Content & Voice Data",
              text: "Raw audio files, video files, scripts, microphone verification recordings, extracted vocal stems, synthesized voice embeddings, and rendered dubbed outputs uploaded or generated through the Services.",
            },
            {
              term: "Usage Information",
              text: "Technical telemetry collected automatically when you access the Website, such as IP address, browser type, device characteristics, operating system, session timestamps, and feature interaction logs.",
            },
          ],
        },
      ],
    },
    {
      id: "information-we-collect",
      title: "Information We Collect & Legal Basis",
      blocks: [
        {
          p: "We collect and process data strictly on the basis of your **explicit, informed consent**, contractual necessity to deliver the dubbing and voice-synthesis Services you request, and compliance with applicable Indian laws:",
        },
        {
          list: [
            {
              term: "Account & Contact Information",
              text: "Your name, email address, authentication tokens, and communication records when you register an account or contact us at **support@voctan.com**.",
            },
            {
              term: "Audio, Video & Voice Biometric Inputs",
              text: "Recorded videos, audio tracks, and spoken consent samples submitted to Voctan Studio, Voctan Streamer, or Voctan Live to clone your voice and generate multi-language dubbed outputs.",
            },
            {
              term: "Billing & Transaction Metadata",
              text: "Subscription status, credit usage, and payment reference identifiers. We do not take payments yet. We will name our payment partner here before we do. Voctan does not directly store full debit/credit card numbers or UPI credentials.",
            },
            {
              term: "Technical & Consent Audit Logs",
              text: "IP address, device metadata, timestamps, and cryptographic/electronic records proving that you recorded or affirmed speaker consent prior to voice cloning.",
            },
            {
              term: "Sign-in Log",
              text: "Each time you sign in, we record when it happened and the IP address it came from, to keep your account safe and to spot misuse.",
            },
          ],
        },
      ],
    },
    {
      id: "purpose-limitation",
      title: "Purpose Limitation & Zero AI Model Training Guarantee",
      blocks: [
        { p: "We process your Personal Data and Voice Data exclusively for the following purposes:" },
        {
          list: [
            {
              term: "Service Delivery",
              text: "Performing speech-to-text transcription, translation, vocal/background audio separation, voice cloning, and real-time or studio dubbing across supported languages.",
            },
            {
              term: "Consent Verification & Safety",
              text: "Verifying that voice cloning is performed only after the uploader confirms the speaker’s permission and applying transparent **“AI-dubbed by Voctan”** identification tags or metadata to outputs.",
            },
            {
              term: "Security & Legal Compliance",
              text: "Detecting fraud, preventing unauthorized impersonation, enforcing our Terms of Use, and complying with statutory obligations under Indian law.",
            },
            {
              term: "Zero AI Model Training by Default",
              text: "Your uploaded videos, raw audio files, rendered dubs, and personal voice samples are processed **solely to generate outputs for your own account**. Voctan **does not** sell your voice data and **does not** use your private voice samples or uploaded content to train public or third-party foundation AI models.",
            },
          ],
        },
      ],
    },
    {
      id: "retention",
      title: "Data Storage, Automatic Deletion & Retention",
      blocks: [
        { p: "We enforce strict lifecycle deletion rules across our storage infrastructure:" },
        {
          table: {
            head: ["Data Category", "Retention & Deletion Rule", "Legal / Operational Basis"],
            rows: [
              [
                "Uploaded Videos, Raw Audio & Rendered Dubs",
                "**Automatically and permanently deleted within 30 days at most, depending on your plan.**",
                "Data minimization & creator privacy protection.",
              ],
              [
                "User-Saved Files & Saved Voice Profiles",
                "Retained in your private account only until you manually delete them or withdraw consent. Upon a deletion request, saved files and voice profiles are purged within **48 hours** (and from encrypted backups within 30 days).",
                "User-controlled workspace storage.",
              ],
              [
                "Voice Cloning Consent Audit Logs",
                "Retained for **three (3) years** following voice profile or account deletion.",
                "Mandatory proof of lawful consent under Indian DPDP & cyber regulations.",
              ],
              [
                "Sign-in Log",
                "Retained for **180 days**, with the IP address of each sign-in, then deleted.",
                "Account security & fraud prevention.",
              ],
              [
                "Record That Free Credits Were Given",
                "When you delete your account, we keep a one-way hash of your email address (a code that cannot be turned back into the address), so that free credits are given only once per person.",
                "Fair use & fraud prevention.",
              ],
              [
                "Account & Billing Records",
                "Retained while your account is active, and for up to **eight (8) years** where required for Indian tax, accounting, or statutory compliance.",
                "Statutory compliance under Indian law.",
              ],
            ],
          },
        },
      ],
    },
    {
      id: "sub-processors",
      title: "Sub-Processors, Infrastructure & Lawful Disclosures",
      blocks: [
        {
          p: "**Technical Infrastructure & Sub-Processors:** To operate Voctan, we utilize third-party cloud hosting, database, speech processing, translation, and payment infrastructure providers (hosting: Amazon Web Services, India, and Vercel, United States; database: Supabase, India; email: Zoho, India, and Brevo, which sends our emails, France; speech, translation and voice: ElevenLabs, Google, Groq and Modal, United States). Any data transferred across borders or processed via technical sub-processors is protected by strict confidentiality and security obligations.",
        },
        {
          p: "**What our speech providers receive:** Google receives a copy of your uploaded video, with its sound, to tell who is speaking and with what emotion. Modal may receive the sound of your video, to separate the voice from the music.",
        },
        {
          p: "**Compelled Legal & Statutory Disclosures:** We do not sell or rent your Personal Data. However, Voctan reserves the right to access, preserve, and disclose your information (including account details, IP logs, consent records, and sub-processor details) to government authorities, law enforcement agencies, courts, or statutory bodies—or in response to a valid legal notice, court order, regulatory inquiry, Right to Information (RTI) compulsion where legally applicable, or investigation under the IT Act, 2000 and DPDP Act, 2023—whenever we are legally compelled or reasonably determine disclosure is necessary to comply with Indian law, prevent fraud or deepfake misuse, or protect the rights and safety of Voctan and the public. Such disclosures may be made without prior notice to you where prohibited or permitted by law.",
        },
      ],
    },
    {
      id: "security",
      title: "Security Safeguards & Limitation of Breach Liability",
      blocks: [
        {
          p: "**Reasonable Security Practices:** Voctan implements commercially reasonable technical and organizational security controls—including encrypted data transmission (HTTPS/TLS), restricted access controls, and automatic file deletion—to safeguard your data against unauthorized access, alteration, or loss.",
        },
        {
          p: "**User Assumption of Risk & Non-Liability for Breaches:** Notwithstanding our security measures, no electronic transmission over the Internet or cloud storage architecture is 100% impenetrable. Any data, audio, or video you transmit to or store on **voctan.com** or **voctan.in** is transmitted at your own risk. To the fullest extent permitted under Indian law, if an unauthorized cyberattack, interception, infrastructure outage, or data breach occurs despite our reasonable security practices—or due to your failure to secure your account credentials or downloaded files—**Voctan, its founders, operators, team members, and affiliates shall not be held responsible or liable for any direct, indirect, incidental, reputational, or consequential loss or damages resulting therefrom.**",
        },
        {
          p: "**Breach Notification:** In the event of a confirmed personal data breach requiring statutory reporting under Indian law, Voctan will notify the Data Protection Board of India, CERT-In, and affected Users within **seventy-two (72) hours** of becoming aware of the incident.",
        },
      ],
    },
    {
      id: "your-rights",
      title: "Your Rights as a Data Principal & Consent Withdrawal",
      blocks: [
        { p: "Subject to identity verification and applicable Indian law, you have the right to:" },
        {
          list: [
            {
              term: "Access & Correction",
              text: "Request a summary of the Personal Data held about you and correct inaccurate or incomplete information.",
            },
            {
              term: "Consent Withdrawal & Erasure",
              text: "Withdraw your consent and request deletion of your account, saved media, and voice profiles at any time by emailing **support@voctan.com**. We will process deletion requests within **48 hours**, subject to mandatory retention of consent audit logs and statutory records.",
            },
            {
              term: "Nomination",
              text: "Nominate another individual to exercise your data protection rights in the event of death or incapacity in accordance with the DPDP Act, 2023.",
            },
          ],
        },
      ],
    },
    {
      id: "children",
      title: "Children’s Privacy (Strict 18+ Policy)",
      blocks: [
        {
          p: "Voctan is intended strictly for individuals aged **eighteen (18) years and older**. We do not knowingly collect Personal Data or voice recordings from minors under 18. If we learn that a minor has submitted personal or voice data, we will immediately terminate the account and erase the data.",
        },
      ],
    },
    {
      id: "amendments",
      title: "Business Transfers & Policy Amendments",
      blocks: [
        {
          p: "**Corporate Restructuring:** Upon formal entity incorporation or in the event of a merger, acquisition, asset transfer, or restructuring, User data may be transferred to the successor entity, which will remain bound by privacy protections substantially similar to this Policy.",
        },
        {
          p: "**Amendments:** We may update this Privacy Policy from time to time to reflect operational, technical, or legal developments. Revised versions take effect immediately upon posting on **voctan.com** and **voctan.in**. Continued use of the Services constitutes acceptance of the updated Policy.",
        },
      ],
    },
    {
      id: "grievance",
      title: "Governing Law, Jurisdiction & Grievance Redressal",
      blocks: [
        {
          p: "**Governing Law:** This Privacy Policy is governed by and construed in accordance with the **laws of India**, without regard to conflict-of-law principles. Courts in **New Delhi, India** shall have exclusive jurisdiction over any disputes arising under this Policy.",
        },
        {
          p: "**Grievance Officer & Contact Information:** For any privacy questions, data access/deletion requests, or grievances under the DPDP Act, 2023 and IT Rules, please contact us:",
        },
        {
          list: [
            {
              term: "Grievance Officer / Contact Desk",
              text: "Voctan Privacy & Compliance Desk (*[Named Grievance Officer details to be disclosed later on]*)",
            },
            { term: "Official Email", text: "**support@voctan.com**" },
            { term: "Websites", text: "https://voctan.com | https://voctan.in" },
            {
              term: "Acknowledgment SLA",
              text: "All grievances and data requests will be acknowledged within **48 to 72 hours** and resolved within statutory timelines under Indian law.",
            },
          ],
        },
      ],
    },
  ],
};
