export interface DesktopItem {
  id: string;
  label: string;
  icon: string;
  width: number;
  height: number;
}

export const desktopItems: DesktopItem[] = [
  { id: "about", label: "About Me", icon: "computer", width: 560, height: 620 },
  { id: "experience", label: "Experience", icon: "briefcase", width: 760, height: 520 },
  { id: "skills", label: "Skills", icon: "chip", width: 680, height: 480 },
  { id: "certifications", label: "Certifications", icon: "certificate", width: 720, height: 420 },
  { id: "education", label: "Education", icon: "mortarboard", width: 640, height: 380 },
  {
    id: "company",
    label: "Serio Technical Solutions",
    icon: "building",
    width: 480,
    height: 380,
  },
  { id: "cv", label: "CV.txt", icon: "notepad", width: 640, height: 520 },
  { id: "contact", label: "Contact", icon: "envelope", width: 440, height: 360 },
  { id: "recycle", label: "Recycle Bin", icon: "bin", width: 380, height: 240 },
];

export const pdfPath = "/Jakub_Migac_CV.pdf";
