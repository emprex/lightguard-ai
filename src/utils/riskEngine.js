export function clampScore(score) {
  return Math.max(0, Math.min(100, score));
}

export function getRiskLabel(score) {
  if (score >= 80) return "High risk";
  if (score >= 60) return "Warning";
  if (score >= 40) return "Needs review";
  return "Lower risk";
}

export function getRuleImpact(scoreChange) {
  if (scoreChange > 0) return `+${scoreChange}`;
  if (scoreChange < 0) return `${scoreChange}`;

  return "0";
}

export function calculateExplorerRisk(scanResult, explorerContext) {
  const {
    transactionCount,
    recentTransactionCount,
    isContract,
    isVerified,
    warnings = [],
  } = explorerContext;

  const rules = [];
  let score = scanResult.score ?? 50;

  score -= 10;
  rules.push({
    id: "explorer-data-found",
    title: "Explorer data found",
    status: "positive",
    scoreChange: -10,
    detail:
      "The explorer responded, so the scanner has more evidence than address format alone.",
  });

  if (recentTransactionCount === 0) {
    score += 10;
    rules.push({
      id: "no-recent-transactions",
      title: "No recent transactions loaded",
      status: "caution",
      scoreChange: 10,
      detail:
        "The explorer did not return recent transactions. This can be normal, but it gives the scanner less evidence.",
    });
  } else {
    score -= 5;
    rules.push({
      id: "recent-transactions-found",
      title: "Recent transactions loaded",
      status: "positive",
      scoreChange: -5,
      detail: `The explorer returned ${recentTransactionCount} recent transaction record(s).`,
    });
  }

  if (transactionCount > 1000) {
    score += 5;
    rules.push({
      id: "high-activity",
      title: "High activity address",
      status: "caution",
      scoreChange: 5,
      detail:
        "The address appears to have many transactions. High activity is not automatically bad, but it deserves review.",
    });
  }

  if (isContract && !isVerified) {
    score += 25;
    rules.push({
      id: "unverified-contract",
      title: "Unverified contract risk",
      status: "danger",
      scoreChange: 25,
      detail:
        "The explorer indicates this may be a contract, but verification data was not detected. Be careful before interacting with it.",
    });
  }

  if (isContract && isVerified) {
    score -= 15;
    rules.push({
      id: "verified-contract",
      title: "Verified contract detected",
      status: "positive",
      scoreChange: -15,
      detail:
        "The explorer indicates this contract has verification data. This is safer than an unverified contract, but not a guarantee.",
    });
  }

  if (!isContract) {
    rules.push({
      id: "not-contract",
      title: "No contract detected",
      status: "neutral",
      scoreChange: 0,
      detail:
        "The explorer fields we checked do not identify this address as a contract.",
    });
  }

  if (warnings.length > 0) {
    score += 10;
    rules.push({
      id: "explorer-warnings",
      title: "Explorer warning",
      status: "caution",
      scoreChange: 10,
      detail:
        "One or more explorer requests returned warnings. The scan result may be incomplete.",
    });
  }

  const finalScore = clampScore(score);

  return {
    version: "Risk Engine v1",
    score: finalScore,
    riskLevel: getRiskLabel(finalScore),
    rules,
  };
}

export function calculateExplorerErrorRisk(scanResult, error) {
  const baseScore = scanResult.score ?? 50;
  const finalScore = clampScore(baseScore + 15);

  return {
    version: "Risk Engine v1",
    score: finalScore,
    riskLevel: getRiskLabel(finalScore),
    rules: [
      {
        id: "explorer-unavailable",
        title: "Explorer data unavailable",
        status: "caution",
        scoreChange: 15,
        detail:
          error.message ||
          "The scanner could not read explorer data. Treat the result as incomplete.",
      },
    ],
  };
}
