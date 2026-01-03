const catalog = require("../mock-data/catalog.mock");
const llm = require("../mock-data/llm.mock");
const xray = require("../sdk/xRayClient");

async function competitorDiscovery() {
  let selectedCompetitor = null;

  try {
    /* =====================================================
       START EXECUTION
    ====================================================== */
    await xray.startExecution({
      pipeline_name: "competitor_discovery",
      environment: "local",
      status: "running",
      trigger_type: "manual",
      triggered_by: "scenario_runner",
    });

    /* =====================================================
       INPUT PRODUCT (Seller)
    ====================================================== */
    const sellerProduct = {
      title: "Wireless Charger",
      category: "Mobile Accessories",
      attributes: ["wireless", "fast_charge", "ios"],
    };

    /* =====================================================
       STEP 1: GENERATE KEYWORDS (LLM)
    ====================================================== */
    const searchKeywords = llm.generateKeywords(sellerProduct);

    await xray.logStep({
      step_index: 0,
      step_name: "generate_keywords",
      step_type: "llm",
      status: "success",
      input_payload: {
        title: sellerProduct.title,
        attributes: sellerProduct.attributes,
      },
      output_payload: {
        keywords: searchKeywords,
      },
      reasoning_payload: {
        confidence: 0.82,
      },
    });

    /* =====================================================
       STEP 2: RETRIEVE CANDIDATES (API)
    ====================================================== */
    const allCandidates = catalog.getCandidates();

    await xray.logStep({
      step_index: 1,
      step_name: "retrieve_candidates",
      step_type: "api",
      status: "success",
      input_payload: {
        keywords: searchKeywords,
      },
      output_payload: {
        total_candidates: allCandidates.length,
      },
      reasoning_payload: {
        source: "mock_catalog",
      },
    });

    /* =====================================================
       STEP 3: FILTER CANDIDATES (FILTER)
       INTENTIONALLY IMPERFECT LOGIC
    ====================================================== */
    const filteredCandidates = allCandidates.filter(
      (product) => product.price <= 1500 && product.rating >= 4.2
    );

    const percentageEliminated =
      ((allCandidates.length - filteredCandidates.length) /
        allCandidates.length) *
      100;

    await xray.logStep({
      step_index: 2,
      step_name: "filter_candidates",
      step_type: "filter",
      status: "success",
      input_payload: {
        total_candidates: allCandidates.length,
      },
      output_payload: {
        remaining_candidates: filteredCandidates.length,
      },
      reasoning_payload: {
        filter_applied: "price_and_rating",
        percentage_eliminated: Number(percentageEliminated.toFixed(2)),
      },
    });

    /* =====================================================
       STEP 4: RANK CANDIDATES (RANKING)
    ====================================================== */
    const rankedCandidates = llm.rankByRelevance(filteredCandidates);
    rankedCandidates.sort((a, b) => b.relevanceScore - a.relevanceScore);

    selectedCompetitor = rankedCandidates[0];

    await xray.logStep({
      step_index: 3,
      step_name: "rank_candidates",
      step_type: "ranking",
      status: "success",
      input_payload: {
        candidate_ids: filteredCandidates.map((c) => c.id),
      },
      output_payload: {
        selected_item: selectedCompetitor.id,
      },
      reasoning_payload: {
        confidence: selectedCompetitor.relevanceScore,
      },
    });

    /* =====================================================
       END EXECUTION (SUCCESS)
    ====================================================== */
    await xray.endExecution(xray.executionId, "completed");

    return {
      pipeline: "competitor_discovery",
      seller_product: sellerProduct,
      final_selection: {
        id: selectedCompetitor.id,
        name: selectedCompetitor.name,
        category: selectedCompetitor.category,
        relevance_score: selectedCompetitor.relevanceScore,
      },
      note: "Selection may be wrong intentionally to demonstrate X-Ray explainability",
    };
  } catch (error) {
    /* =====================================================
       ERROR HANDLING (X-RAY CORE VALUE)
    ====================================================== */

    await xray.logError({
      step_name: "pipeline_execution",
      step_type: "custom",
      error_message: error.message,
      stack_trace: error.stack,
    });

    // ❌ Do NOT mark completed
    // Backend TTL job will mark this as `incomplete`

    throw error; // rethrow so caller knows execution failed
  }
}

module.exports = competitorDiscovery;
