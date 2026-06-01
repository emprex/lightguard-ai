import { getAddress, isAddress } from "ethers";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export function scanAddress(rawAddress) {
  const cleanAddress = rawAddress.trim();

  if (!cleanAddress) {
    return {
      status: "empty",
      title: "Waiting for address",
      riskLevel: "No scan yet",
      score: null,
      rawAddress: "",
      normalizedAddress: "",
      summary: "Paste a wallet, token, or contract address to begin.",
      checks: [
        {
          name: "Address format",
          status: "pending",
          detail: "No address entered yet.",
        },
        {
          name: "Explorer data",
          status: "locked",
          detail: "Official blockchain data will be added in a later phase.",
        },
      ],
      scannedAt: null,
    };
  }

  if (!isAddress(cleanAddress)) {
    return {
      status: "invalid",
      title: "Invalid address",
      riskLevel: "High risk",
      score: 90,
      rawAddress: cleanAddress,
      normalizedAddress: "",
      summary:
        "This does not look like a valid EVM-style address. Do not send funds to it.",
      checks: [
        {
          name: "Address format",
          status: "fail",
          detail: "The address does not match a valid EVM address format.",
        },
        {
          name: "Explorer data",
          status: "locked",
          detail: "We cannot check explorer data until the format is valid.",
        },
        {
          name: "Safety action",
          status: "fail",
          detail: "Do not copy, save, or use this address for transactions.",
        },
      ],
      scannedAt: new Date().toISOString(),
    };
  }

  const normalizedAddress = getAddress(cleanAddress);

  if (normalizedAddress.toLowerCase() === ZERO_ADDRESS) {
    return {
      status: "warning",
      title: "Zero address detected",
      riskLevel: "Warning",
      score: 70,
      rawAddress: cleanAddress,
      normalizedAddress,
      summary:
        "This is the zero address. It is often used for burns, minting records, or empty values. It is not a normal wallet.",
      checks: [
        {
          name: "Address format",
          status: "pass",
          detail: "The address format is valid.",
        },
        {
          name: "Special address",
          status: "warning",
          detail: "The zero address has special blockchain meaning.",
        },
        {
          name: "Explorer data",
          status: "locked",
          detail: "Live blockchain checks will be added later.",
        },
      ],
      scannedAt: new Date().toISOString(),
    };
  }

  return {
    status: "valid",
    title: "Valid address format",
    riskLevel: "Needs more data",
    score: 50,
    rawAddress: cleanAddress,
    normalizedAddress,
    summary:
      "The address format is valid. Next we need explorer data, contract verification, token transfer history, and activity checks.",
    checks: [
      {
        name: "Address format",
        status: "pass",
        detail: "The address has a valid EVM-style format.",
      },
      {
        name: "Checksum format",
        status: "pass",
        detail: "The app can normalize this address safely.",
      },
      {
        name: "Explorer data",
        status: "locked",
        detail: "Live Lightchain explorer/API checks are not connected yet.",
      },
      {
        name: "Contract verification",
        status: "locked",
        detail: "We have not checked if this is a verified contract yet.",
      },
    ],
    scannedAt: new Date().toISOString(),
  };
}
