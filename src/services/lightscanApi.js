const DEFAULT_LIGHTSCAN_BASE = "https://testnet.lightscan.app";

function getApiBaseUrl() {
  return (
    import.meta.env.VITE_LIGHTSCAN_API_BASE || DEFAULT_LIGHTSCAN_BASE
  ).replace(/\/$/, "");
}

function getExplorerBaseUrl() {
  return (
    import.meta.env.VITE_LIGHTSCAN_EXPLORER_BASE || DEFAULT_LIGHTSCAN_BASE
  ).replace(/\/$/, "");
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Explorer request failed with status ${response.status}`);
  }

  return response.json();
}

export async function getAddressExplorerData(address) {
  const apiBaseUrl = getApiBaseUrl();
  const explorerBaseUrl = getExplorerBaseUrl();

  const addressUrl = `${apiBaseUrl}/api/v2/addresses/${address}`;
  const transactionsUrl = `${apiBaseUrl}/api/v2/addresses/${address}/transactions`;
  const explorerUrl = `${explorerBaseUrl}/address/${address}`;

  const [addressResponse, transactionsResponse] = await Promise.allSettled([
    fetchJson(addressUrl),
    fetchJson(transactionsUrl),
  ]);

  const addressData =
    addressResponse.status === "fulfilled" ? addressResponse.value : null;

  const transactionsData =
    transactionsResponse.status === "fulfilled"
      ? transactionsResponse.value
      : null;

  const errors = [];

  if (addressResponse.status === "rejected") {
    errors.push(addressResponse.reason.message);
  }

  if (transactionsResponse.status === "rejected") {
    errors.push(transactionsResponse.reason.message);
  }

  if (!addressData && !transactionsData) {
    throw new Error(
      errors[0] || "Could not read explorer data for this address."
    );
  }

  return {
    apiBaseUrl,
    explorerUrl,
    addressData,
    transactionsData,
    errors,
  };
}

function getTransactionItems(transactionsData) {
  if (!transactionsData) return [];
  if (Array.isArray(transactionsData.items)) return transactionsData.items;
  if (Array.isArray(transactionsData)) return transactionsData;

  return [];
}

function getTransactionCount(addressData, transactionsData) {
  const fromAddressData =
    addressData?.transactions_count ||
    addressData?.transaction_count ||
    addressData?.transactionsCount;

  if (fromAddressData !== undefined && fromAddressData !== null) {
    return Number(fromAddressData);
  }

  return getTransactionItems(transactionsData).length;
}

function getContractStatus(addressData) {
  const isContract = Boolean(
    addressData?.is_contract ||
      addressData?.creation_tx_hash ||
      addressData?.creator_address_hash
  );

  const isVerified = Boolean(
    addressData?.is_verified ||
      addressData?.is_verified_contract ||
      addressData?.verified
  );

  return {
    isContract,
    isVerified,
  };
}

function getRiskLabel(score) {
  if (score >= 80) return "High risk";
  if (score >= 60) return "Warning";
  if (score >= 40) return "Needs review";
  return "Lower risk";
}

export function enhanceScanResultWithExplorer(scanResult, explorerData) {
  const transactionItems = getTransactionItems(explorerData.transactionsData);
  const transactionCount = getTransactionCount(
    explorerData.addressData,
    explorerData.transactionsData
  );

  const { isContract, isVerified } = getContractStatus(
    explorerData.addressData
  );

  let score = scanResult.score ?? 50;

  // Explorer data is useful, so reduce uncertainty a little.
  score -= 10;

  // No visible recent transactions means we still need caution.
  if (transactionItems.length === 0) {
    score += 10;
  }

  // A contract that is not verified should be treated carefully.
  if (isContract && !isVerified) {
    score += 25;
  }

  // A verified contract gets a small confidence improvement.
  if (isContract && isVerified) {
    score -= 15;
  }

  score = Math.max(0, Math.min(100, score));

  const explorerChecks = [
    {
      name: "Explorer data",
      status: "pass",
      detail: `Explorer responded. Recent transactions loaded: ${transactionItems.length}.`,
    },
    {
      name: "Address activity",
      status: transactionItems.length > 0 ? "pass" : "warning",
      detail:
        transactionItems.length > 0
          ? `The explorer returned recent activity. Reported transaction count: ${transactionCount}.`
          : "No recent transactions were returned by the explorer. This may be normal, but it means we have less evidence.",
    },
    {
      name: "Contract detection",
      status: isContract ? (isVerified ? "pass" : "warning") : "pass",
      detail: isContract
        ? isVerified
          ? "Explorer reports this as a contract and indicates verification data."
          : "Explorer reports this as a contract, but we did not detect verification data."
        : "Explorer does not report this as a contract from the fields we checked.",
    },
  ];

  const originalChecks = scanResult.checks.filter(
    (check) =>
      check.name !== "Explorer data" &&
      check.name !== "Contract verification"
  );

  return {
    ...scanResult,
    title: "Explorer data connected",
    riskLevel: getRiskLabel(score),
    score,
    summary:
      "The address format is valid and the app reached the explorer layer. This is still an early risk score, not a final security audit.",
    checks: [...originalChecks, ...explorerChecks],
    explorer: {
      url: explorerData.explorerUrl,
      apiBaseUrl: explorerData.apiBaseUrl,
      transactionCount,
      recentTransactionCount: transactionItems.length,
      isContract,
      isVerified,
      warnings: explorerData.errors,
    },
  };
}

export function enhanceScanResultWithExplorerError(scanResult, error) {
  const score = Math.min(100, (scanResult.score ?? 50) + 15);

  const originalChecks = scanResult.checks.filter(
    (check) => check.name !== "Explorer data"
  );

  return {
    ...scanResult,
    riskLevel: getRiskLabel(score),
    score,
    summary:
      "The address format is valid, but the app could not read explorer data. Treat this as incomplete information.",
    checks: [
      ...originalChecks,
      {
        name: "Explorer data",
        status: "warning",
        detail: error.message || "Explorer data could not be loaded.",
      },
    ],
    explorer: {
      url: "",
      apiBaseUrl: getApiBaseUrl(),
      transactionCount: 0,
      recentTransactionCount: 0,
      isContract: false,
      isVerified: false,
      warnings: [error.message || "Unknown explorer error"],
    },
  };
}
