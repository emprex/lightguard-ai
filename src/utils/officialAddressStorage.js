import { getAddress, isAddress } from "ethers";

const STORAGE_KEY = "lightguard_official_addresses_v1";

const VALID_CATEGORIES = [
  "Token",
  "Contract",
  "DAO",
  "Bridge",
  "Explorer",
  "Other",
];

function safeString(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function safeDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }

  return date.toISOString();
}

function normalizeOfficialItem(item) {
  const rawAddress = safeString(item.address).trim();

  if (!isAddress(rawAddress)) {
    return null;
  }

  const normalizedAddress = getAddress(rawAddress);

  const category = VALID_CATEGORIES.includes(item.category)
    ? item.category
    : "Other";

  return {
    id: safeString(item.id, `${Date.now()}-${normalizedAddress}`),
    name: safeString(item.name, "Verified address"),
    category,
    address: normalizedAddress,
    sourceUrl: safeString(item.sourceUrl),
    note: safeString(item.note),
    verifiedAt: safeDate(item.verifiedAt),
    createdAt: safeDate(item.createdAt),
  };
}

export function loadOfficialAddresses() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return [];
    }

    const parsedData = JSON.parse(savedData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData.map(normalizeOfficialItem).filter(Boolean);
  } catch (error) {
    console.warn("Could not load official addresses:", error);
    return [];
  }
}

export function saveOfficialAddresses(addresses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(addresses));
  } catch (error) {
    console.warn("Could not save official addresses:", error);
  }
}

export function createOfficialAddressItem(details) {
  const cleanAddress = safeString(details.address).trim();

  if (!isAddress(cleanAddress)) {
    throw new Error("Enter a valid EVM-style address.");
  }

  const normalizedAddress = getAddress(cleanAddress);

  const cleanName = safeString(details.name).trim();

  if (!cleanName) {
    throw new Error("Enter a name for this official address.");
  }

  const category = VALID_CATEGORIES.includes(details.category)
    ? details.category
    : "Other";

  const now = new Date().toISOString();

  return {
    id: `${Date.now()}-${normalizedAddress}`,
    name: cleanName,
    category,
    address: normalizedAddress,
    sourceUrl: safeString(details.sourceUrl).trim(),
    note: safeString(details.note).trim(),
    verifiedAt: now,
    createdAt: now,
  };
}

export function upsertOfficialAddress(currentAddresses, newItem) {
  const withoutDuplicate = currentAddresses.filter(
    (item) => item.address.toLowerCase() !== newItem.address.toLowerCase()
  );

  return [newItem, ...withoutDuplicate].sort((a, b) => {
    return new Date(b.verifiedAt).getTime() - new Date(a.verifiedAt).getTime();
  });
}

export function removeOfficialAddress(currentAddresses, itemId) {
  return currentAddresses.filter((item) => item.id !== itemId);
}

export function getOfficialAddressCategories() {
  return VALID_CATEGORIES;
}
