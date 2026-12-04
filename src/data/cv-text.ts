import { cv, emailDisplay } from "./cv";

function block(title: string, lines: readonly string[]): string {
  return [title, ...lines].join("\n");
}

export function cvToText(): string {
  const experience = cv.experience
    .map((role) =>
      [
        role.title,
        role.organisation,
        role.dates,
        ...role.bullets.map((bullet) => `- ${bullet}`),
      ].join("\n"),
    )
    .join("\n\n");

  const skills = cv.skills
    .map((group) => `${group.label}\n${group.items.map((item) => `- ${item}`).join("\n")}`)
    .join("\n\n");

  const education = cv.education
    .map((item) => `${item.name}\n${item.institution} — ${item.year}`)
    .join("\n\n");

  const certifications = cv.certifications
    .map(
      (item) =>
        `${item.name}\n${item.issuer}${item.date ? ` — ${item.date}` : ""} (${item.category})`,
    )
    .join("\n\n");

  return [
    cv.name.toUpperCase(),
    cv.headline,
    cv.location,
    emailDisplay,
    cv.linkedin,
    cv.github,
    cv.site,
    "",
    block("PROFILE", cv.profile),
    "",
    block("EXPERIENCE", [experience]),
    "",
    block("SKILLS", [skills]),
    "",
    block("CERTIFICATIONS", [certifications]),
    "",
    block("EDUCATION", [education]),
    "",
    block("ADDITIONAL", cv.additional),
    "",
  ].join("\n");
}
