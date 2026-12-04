export interface Role {
  id: string;
  title: string;
  organisation: string;
  dates: string;
  bullets: string[];
}

export interface SkillGroup {
  id: string;
  label: string;
  icon: string;
  items: string[];
}

export interface Certification {
  category: string;
  name: string;
  issuer: string;
  /** Null when the source CV does not include an issue date. */
  date: string | null;
}

export interface Qualification {
  name: string;
  institution: string;
  year: string;
}

export const cv = {
  name: "Jakub Migac",
  headline: "IT Technician | Infrastructure & Systems Administration",
  location: "Tunbridge Wells, Kent, United Kingdom",
  email: {
    user: "jakubmigac16",
    domain: "gmail.com",
  },
  linkedin: "https://www.linkedin.com/in/jakubsts/",
  site: "https://jakubmigac.net/",
  /** TODO(Jakub): add your GitHub profile URL */
  github: null as string | null,
  company: {
    name: "Serio Technical Solutions Limited",
    shortName: "Serio Technical Solutions",
    url: "https://seriotechsolutions.com",
  },
  profile: [
    "Technically driven IT professional with approximately four years of experience supporting enterprise IT environments, alongside hands-on experience designing, deploying and maintaining independent IT infrastructure.",
    "Experienced in Microsoft 365 administration, identity and access management, endpoint management, virtualisation, networking, cybersecurity and business-critical systems. Capable of troubleshooting complex technical issues, managing infrastructure and delivering reliable technology solutions.",
    "Founder of Serio Technical Solutions Limited, developing and managing independent infrastructure, cloud services, application hosting and managed IT solutions for businesses.",
    "Seeking to progress into an infrastructure, systems administration or cloud engineering position, with greater responsibility for technical operations and infrastructure development.",
  ],
  additional: [
    "Independent enterprise infrastructure design and administration experience.",
    "Strong analytical and technical troubleshooting capabilities.",
    "Committed to continuous professional development.",
    "Full right to work in the United Kingdom. References available upon request.",
  ],
  skills: [
    {
      id: "identity",
      label: "Microsoft & Identity Management",
      icon: "idcard",
      items: [
        "Microsoft 365 Administration",
        "Microsoft Intune and Windows Autopilot",
        "Microsoft Entra ID (Azure AD)",
        "Active Directory and Group Policy",
        "Exchange Online, SharePoint and Teams",
        "Okta Identity Management and SSO",
        "Windows Server 2025",
      ],
    },
    {
      id: "infra",
      label: "Infrastructure & Virtualisation",
      icon: "server",
      items: [
        "Proxmox VE clustered infrastructure",
        "Linux and Windows Server administration",
        "Virtual machines and LXC containers",
        "Docker and Docker Compose",
        "Enterprise server hardware",
        "RAID and LVM storage management",
        "Infrastructure monitoring and troubleshooting",
        "Backup and disaster recovery",
      ],
    },
    {
      id: "net",
      label: "Networking & Cybersecurity",
      icon: "shield",
      items: [
        "Cisco ASA firewalls",
        "Cisco Catalyst switching",
        "VLAN configuration and network segmentation",
        "TCP/IP, DNS, DHCP and routing",
        "WireGuard VPN tunnels",
        "Firewall rules and access controls",
        "Reverse proxies and SSL/TLS certificates",
        "Sophos endpoint security",
        "Cloudflare DNS and security",
      ],
    },
    {
      id: "dev",
      label: "Development & DevOps",
      icon: "terminal",
      items: [
        "Git and GitHub",
        "GitHub Actions and CI/CD pipelines",
        "PowerShell and Bash",
        "C# and .NET",
        "Microsoft SQL Server",
        "Containerised application deployment",
        "Web hosting and domain administration",
      ],
    },
  ] satisfies SkillGroup[],
  experience: [
    {
      id: "hodge",
      title: "IT Technician",
      organisation:
        "Hodge Motor Finance (formerly Blue Motor Finance, rebranded 2026)",
      dates: "Sept 2022 – Present",
      bullets: [
        "Provide technical support and administration across an enterprise IT environment within the financial services sector.",
        "Administer Microsoft 365, Microsoft Intune, Entra ID and associated enterprise applications.",
        "Manage employee onboarding and offboarding, account provisioning, permissions and software licensing.",
        "Deploy, configure and maintain corporate endpoints using Windows Autopilot and Microsoft Intune.",
        "Investigate and resolve hardware, software, networking, authentication and application-related incidents.",
        "Support identity management and single sign-on integrations through Okta.",
        "Contribute to endpoint security, device compliance and operating system upgrade initiatives.",
        "Manage hardware lifecycle activities, including procurement support, asset management, replacement planning and decommissioning.",
        "Support enterprise telephony and contact centre infrastructure, including Twilio Flex.",
        "Contribute to service desk improvements, incident management and operational processes using Jira Service Management.",
        "Work alongside infrastructure, development and business systems teams to resolve complex technical issues.",
        "Provide ad hoc out-of-hours technical assistance during business-critical incidents.",
      ],
    },
    {
      id: "serio",
      title: "Founder & Technical Director",
      organisation: "Serio Technical Solutions Limited",
      dates: "October 2024 – Present",
      bullets: [
        "Established an independent IT solutions company focused on managed IT services, infrastructure, application hosting and business technology solutions.",
        "Designed and deployed a multi-node Proxmox virtualisation environment using enterprise-grade HPE server hardware.",
        "Implemented segmented network infrastructure using Cisco firewalls, managed switches and VLANs.",
        "Configured secure site-to-site VPN connectivity between on-premises infrastructure and externally hosted cloud servers.",
        "Deploy and maintain Linux and Windows Server environments, containerised applications and database services.",
        "Implemented automated application deployment pipelines using GitHub Actions and Docker.",
        "Designed secure application hosting architecture incorporating reverse proxies, TLS encryption and Cloudflare DNS.",
        "Configure and maintain Active Directory, DNS and authentication services.",
        "Develop infrastructure security controls, backup strategies and disaster recovery procedures.",
        "Develop and maintain business applications using .NET, Microsoft SQL Server and modern web technologies.",
        "Oversee technical architecture, infrastructure capacity planning and operational costs.",
      ],
    },
    {
      id: "martin",
      title: "Sales Assistant",
      organisation: "Martin Pizza, Tunbridge Wells",
      dates: "April 2016 – May 2021",
      bullets: [
        "Provided customer service in a fast-paced commercial environment.",
        "Managed customer orders, transactions and enquiries across multiple communication channels.",
        "Resolved customer complaints efficiently and professionally.",
        "Developed strong communication, organisational and problem-solving skills.",
      ],
    },
  ] satisfies Role[],
  education: [
    {
      name: "BTEC Level 3 Extended National Diploma – Information Technology",
      institution: "North Kent College, Tonbridge",
      year: "2022",
    },
    {
      name: "BTEC Level 2 Diploma – Business",
      institution: "North Kent College, Tunbridge Wells",
      year: "2020",
    },
    {
      name: "GCSE Computer Science",
      institution: "The Skinners' Kent Academy",
      year: "2019",
    },
    {
      name: "GCSE Business and Finance",
      institution: "The Skinners' Kent Academy",
      year: "2019",
    },
  ] satisfies Qualification[],
  certifications: [
    {
      category: "Industry",
      name: "Microsoft Certified: Azure Fundamentals (AZ-900)",
      issuer: "Microsoft",
      date: "August 2025",
    },
    {
      category: "Industry",
      name: "CompTIA IT Fundamentals (ITF+)",
      issuer: "CompTIA",
      // TODO(Jakub): CompTIA ITF+ issue date
      date: null,
    },
    {
      category: "Cybersecurity & Risk Management",
      name: "Advanced Cybersecurity Concepts and Capstone Project",
      issuer: "Coursera",
      date: "June 2026",
    },
    {
      category: "Cybersecurity & Risk Management",
      name: "Diploma in Cyber Security",
      issuer: "Alison",
      date: "November 2025",
    },
    {
      category: "Cybersecurity & Risk Management",
      name: "ISO 31000 – The Fundamentals of Enterprise Risk Management",
      issuer: "Alison",
      date: "November 2025",
    },
  ] satisfies Certification[],
} as const;

export const emailDisplay = `${cv.email.user} [at] ${cv.email.domain}`;

export const metaDescription = cv.profile[0];

export function personJsonLd() {
  const sameAs = [cv.linkedin, cv.github].filter((url): url is string =>
    Boolean(url),
  );

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: cv.name,
    jobTitle: cv.headline,
    url: cv.site,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tunbridge Wells",
      addressRegion: "Kent",
      addressCountry: "GB",
    },
    sameAs,
    worksFor: [
      {
        "@type": "Organization",
        name: "Hodge Motor Finance",
      },
      {
        "@type": "Organization",
        name: cv.company.name,
        url: cv.company.url,
      },
    ],
  };
}
