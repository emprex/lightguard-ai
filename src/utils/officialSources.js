export const OFFICIAL_SOURCE_LINKS = [
  {
    id: "lightchain-website",
    name: "Lightchain official website",
    category: "Website",
    url: "https://lightchain.ai/",
    note: "Use the official website as a starting point for ecosystem links.",
  },
  {
    id: "lightchain-docs",
    name: "Lightchain documentation",
    category: "Documentation",
    url: "https://docs.lightchain.ai/",
    note: "Use the official documentation before trusting network, token, or developer details.",
  },
  {
    id: "lightchain-import-token-docs",
    name: "Lightchain import token guide",
    category: "Token guide",
    url: "https://docs.lightchain.ai/docs/getting-started/import-token",
    note: "Use this guide when checking token import instructions.",
  },
  {
    id: "lightchain-testnet-explorer",
    name: "Lightchain testnet explorer",
    category: "Explorer",
    url: "https://testnet.lightscan.app/",
    note: "Use explorer pages to check addresses, transactions, and contracts.",
  },
  {
    id: "lightchain-dao",
    name: "Lightchain DAO portal",
    category: "Governance",
    url: "https://dao.lightchain.ai/",
    note: "Use official governance pages for DAO-related actions.",
  },
];

// We intentionally keep this empty at first.
// Do not add token or contract addresses unless you personally verify them
// from official Lightchain sources.
export const VERIFIED_OFFICIAL_ADDRESSES = [];

export function normalizeAddressForCompare(address) {
  if (!address) return "";

  return address.trim().toLowerCase();
}

export function findOfficialAddressMatch(address) {
  const normalizedAddress = normalizeAddressForCompare(address);

  if (!normalizedAddress) {
    return null;
  }

  return (
    VERIFIED_OFFICIAL_ADDRESSES.find(
      (item) => normalizeAddressForCompare(item.address) === normalizedAddress
    ) || null
  );
}

export function getOfficialVerificationStatus(scanResult) {
  const address = scanResult.normalizedAddress || scanResult.rawAddress;
  const match = findOfficialAddressMatch(address);

  if (!address || scanResult.status === "empty") {
    return {
      status: "empty",
      title: "No address to verify",
      message: "Scan an address first, then compare it with official sources.",
      match: null,
    };
  }

  if (match) {
    return {
      status: "match",
      title: "Official match found",
      message:
        "This address matches an entry in your local verified official address list.",
      match,
    };
  }

  return {
    status: "no-match",
    title: "No official match found",
    message:
      "This address does not match any locally configured official address. Verify it manually from official sources before trusting it.",
    match: null,
  };
}
