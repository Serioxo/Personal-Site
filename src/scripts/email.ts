/** Assemble mailto links at runtime so the raw address is not in the HTML. */
export function upgradeEmail(): void {
  const source = document.querySelector<HTMLElement>("[data-user][data-domain]");
  const user = source?.dataset.user;
  const domain = source?.dataset.domain;
  if (!user || !domain) return;

  const plain = `${user} [at] ${domain}`;
  const address = `${user}@${domain}`;

  document.querySelectorAll<HTMLAnchorElement>("a[data-email]").forEach((anchor) => {
    anchor.href = `mailto:${address}`;
  });

  document.querySelectorAll<HTMLElement>("[data-email-label]").forEach((label) => {
    if (label.textContent?.includes("[at]")) label.textContent = address;
  });

  document.querySelectorAll<HTMLElement>("[data-cv-text]").forEach((node) => {
    node.textContent = (node.textContent ?? "").split(plain).join(address);
  });
}

upgradeEmail();
