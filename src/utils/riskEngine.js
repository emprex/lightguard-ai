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

function getConfidenceLabel(confidence) {
  if (confidence >= 80) return "High";
  if (confidence >= 50) return "Medium";
  return "Low";
}

function getRecommendedAction(score, confidence) {
  if (confidence < 40) {
    return "Do not rely on this result alone. Verify the address manually from official sources.";
  }

  if (score >= 80) {
    return "Avoid interacting until you verify the address from multiple official sources.";
  }

  if (score >= 60) {
    return "Review carefully before interacting. Do not send funds or sign anything without verification.";
  }

  if (score >= 40) {
    return "Needs more review. Check official sources and explorer details before using this address.";
  }

  return "Lower risk from available signals, but still verify official sources before interacting.";
}

function addRule(rules, rule) {
  rules.push({
    id: rule.id,
    title: rule.title,
    status: rule.status,
    scoreChange: rule.scoreChange,
    confidenceChange: rule.confidenceChange,
    detail: rule.detail,
  });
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
  let confidence = 35;

  addRule(rules, {
    id: "base-local-scan",
    title: "Local address scan completed",
    status: "neutral",
    scoreChange: 0,
    confidenceChange: 10,
    detail:
      "The address passed the local format check before the explorer scan started.",
  });
  confidence += 10;

  addRule(rules, {
    id: "explorer-data-found",
    title: "Explorer data found",
    status: "positive",
    scoreChange: -10,
    confidenceChange: 25,
    detail:
      "The explorer responded, so the scanner has more evidence than address format alone.",
  });
  score -= 10;
  confidence += 25;

  if (recentTransactionCount === 0) {
    addRule(rules, {
      id: "no-recent-transactions",
      title: "No recent transactions loaded",
      status: "caution",
      scoreChange: 10,
      confidenceChange: -10,
      detail:
        "The explorer did not return recent transactions. This can be normal, but it gives the scanner less evidence.",
    });
    score += 10;
    confidence -= 10;
  } else {
    addRule(rules, {
      id: "recent-transactions-found",
      title: "Recent transactions loaded",
      status: "positive",
      scoreChange: -5,
      confidenceChange: 10,
      detail: `The explorer returned ${recentTransactionCount} recent transaction record(s).`,
    });
    score -= 5;
    confidence += 10;
  }

  if (transactionCount > 1000) {
    addRule(rules, {
      id: "high-activity",
      title: "High activity address",
      status: "caution",
      scoreChange: 5,
      confidenceChange: 5,
      detail:
        "The address appears to have many transactions. High activity is not automatically bad, but it deserves review.",
    });
    score += 5;
    confidence += 5;
  }

  if (isContract && !isVerified) {
    addRule(rules, {
      id: "unverified-contract",
      title: "Unverified contract risk",
      status: "danger",
      scoreChange: 25,
      confidenceChange: 10,
      detail:
        "The explorer indicates this may be a contract, but verification data was not detected. Be careful before interacting with it.",
    });
    score += 25;
    confidence += 10;
  }

  if (isContract && isVerified) {
    addRule(rules, {
      id: "verified-contract",
      title: "Verified contract detected",
      status: "positive",
      scoreChange: -15,
      confidenceChange: 15,
      detail:
        "The explorer indicates this contract has verification data. This is safer than an unverified contract, but not a guarantee.",
    });
    score -= 15;
    confidence += 15;
  }

  if (!isContract) {
    addRule(rules, {
      id: "not-contract",
      title: "No contract detected",
      status: "neutral",
      scoreChange: 0,
      confidenceChange: 5,
      detail:
        "The explorer fields we checked do not identify this address as a contract.",
    });
    confidence += 5;
  }

  if (warnings.length > 0) {
    addRule(rules, {
      id: "explorer-warnings",
      title: "Explorer warning",
      status: "caution",
      scoreChange: 10,
      confidenceChange: -20,
      detail:
        "One or more explorer requests returned warnings. The scan result may be incomplete.",
    });
    score += 10;
    confidence -= 20;
  }

  const finalScore = clampScore(score);
  const finalConfidence = clampScore(confidence);

  return {
    version: "Risk Engine v2",
    score: finalScore,
    riskLevel: getRiskLabel(finalScore),
    confidence: finalConfidence,
    confidenceLabel: getConfidenceLabel(finalConfidence),
    recommendedAction: getRecommendedAction(finalScore, finalConfidence),
    rules,
  };
}

export function calculateExplorerErrorRisk(scanResult, error) {
  const baseScore = scanResult.score ?? 50;
  const finalScore = clampScore(baseScore + 20);
  const finalConfidence = 25;

  return {
    version: "Risk Engine v2",
    score: finalScore,
    riskLevel: getRiskLabel(finalScore),
    confidence: finalConfidence,
    confidenceLabel: getConfidenceLabel(finalConfidence),
    recommendedAction: getRecommendedAction(finalScore, finalConfidence),
    rules: [
      {
        id: "explorer-unavailable",
        title: "Explorer data unavailable",
        status: "caution",
        scoreChange: 20,
        confidenceChange: -25,
        detail:
          error.message ||
          "The scanner could not read explorer data. Treat the result as incomplete.",
      },
    ],
  };
}
