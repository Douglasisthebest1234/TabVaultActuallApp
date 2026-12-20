// Same vault mark as the TabVault landing page.
export default function Logo() {
  return (
    <span className="logo">
      <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="7" width="26" height="20" rx="5" fill="currentColor" />
        <rect x="6" y="4" width="9" height="6" rx="2" fill="currentColor" />
        <rect x="8" y="14" width="16" height="3" rx="1.5" fill="#fff" opacity=".9" />
        <rect x="8" y="19.5" width="10" height="3" rx="1.5" fill="#fff" opacity=".6" />
      </svg>
      <span className="logo-text">
        Tab<span>Vault</span>
      </span>
    </span>
  );
}
