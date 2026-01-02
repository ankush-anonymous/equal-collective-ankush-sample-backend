const catalog = require("../mock-data/catalog.mock");
const llm = require("../mock-data/llm.mock");

async function competitorDiscovery() {
  /* -------------------------
     INPUT PRODUCT (Seller)
  -------------------------- */
  const sellerProduct = {
    title: "Wireless Charger",
    category: "Mobile Accessories",
    attributes: ["wireless", "fast_charge", "ios"],
  };

  /* -------------------------
     STEP 1: Keyword Generation
  -------------------------- */
  const searchKeywords = llm.generateKeywords(sellerProduct);

  /* -------------------------
     STEP 2: Retrieve Candidates
  -------------------------- */
  const allCandidates = catalog.getCandidates();

  /* -------------------------
     STEP 3: Filter Candidates
     (Price + Category + Ratings)
     INTENTIONALLY IMPERFECT
  -------------------------- */
  const filteredCandidates = allCandidates.filter((product) => {
    return product.price <= 1500 && product.rating >= 4.2;
  });

  const percentageEliminated =
    ((allCandidates.length - filteredCandidates.length) /
      allCandidates.length) *
    100;

  /* -------------------------
     STEP 4: Rank Candidates
     (Mock LLM ranking)
  -------------------------- */
  const rankedCandidates = llm.rankByRelevance(filteredCandidates);

  rankedCandidates.sort((a, b) => b.relevanceScore - a.relevanceScore);

  /* -------------------------
     STEP 5: Select Best Match
     (INTENTIONALLY WRONG RESULT POSSIBLE)
  -------------------------- */
  const selectedCompetitor = rankedCandidates[0];

  /* -------------------------
     RETURN FULL CONTEXT
     (This is critical for X-Ray later)
  -------------------------- */
  return {
    pipeline: "competitor_discovery",

    seller_product: sellerProduct,

    steps_context: {
      keywords_generated: searchKeywords,
      total_candidates: allCandidates.length,
      filtered_candidates: filteredCandidates.length,
      percentage_eliminated: Number(percentageEliminated.toFixed(2)),
      ranking_scores: rankedCandidates.map((c) => ({
        id: c.id,
        score: c.relevanceScore,
      })),
    },

    final_selection: {
      id: selectedCompetitor.id,
      name: selectedCompetitor.name,
      category: selectedCompetitor.category,
      relevance_score: selectedCompetitor.relevanceScore,
    },

    note: "Selection may be wrong intentionally to test X-Ray explainability",
  };
}

module.exports = competitorDiscovery;
