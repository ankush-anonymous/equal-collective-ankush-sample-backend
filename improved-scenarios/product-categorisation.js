const categoryCatalog = require("../mock-data/categoryCatalog.mock");
const llm = require("../mock-data/categorizationLlm.mock");
const xray = require("../sdk/xRayClient");

async function productCategorization() {
  let selectedCategory = null;

  try {
    /* =====================================================
       START EXECUTION
    ====================================================== */
    await xray.startExecution({
      pipeline_name: "product_categorization",
      environment: "local",
      status: "running",
      trigger_type: "manual",
      triggered_by: "scenario_runner",
    });

    /* =====================================================
       INPUT PRODUCT
    ====================================================== */
    const product = {
      title: "Wireless Phone Charger",
      description: "Fast wireless charging pad for smartphones",
    };

    /* =====================================================
       STEP 1: EXTRACT ATTRIBUTES
    ====================================================== */
    const extraction = llm.extractAttributes(product);

    await xray.logStep({
      step_index: 0,
      step_name: "extract_attributes",
      step_type: "llm",
      status: "success",
      input_payload: product,
      output_payload: {
        attributes: extraction.attributes,
      },
      reasoning_payload: {
        confidence: extraction.confidence,
      },
    });

    /* =====================================================
       STEP 2: MATCH CATEGORIES
    ====================================================== */
    const allCategories = categoryCatalog.getCategoryCandidates();

    const matchedCategories = allCategories.filter((cat) =>
      cat.signals.some((s) => extraction.attributes.includes(s))
    );

    await xray.logStep({
      step_index: 1,
      step_name: "match_categories",
      step_type: "analysis",
      status: "success",
      input_payload: {
        attributes: extraction.attributes,
      },
      output_payload: {
        candidate_categories: matchedCategories.map((c) => c.id),
      },
      reasoning_payload: {
        signals_used: "keyword_overlap",
      },
    });

    /* =====================================================
       STEP 3: RESOLVE AMBIGUITY
    ====================================================== */
    const resolvedCandidates = matchedCategories.filter(
      (c) => c.id !== "CAT_OFFICE_SUPPLIES"
    );

    await xray.logStep({
      step_index: 2,
      step_name: "resolve_ambiguity",
      step_type: "analysis",
      status: "success",
      input_payload: {
        candidate_categories: matchedCategories.map((c) => c.id),
      },
      output_payload: {
        resolved_candidates: resolvedCandidates.map((c) => c.id),
      },
      reasoning_payload: {
        ambiguity_reason: "office category weak signal",
      },
    });

    /* =====================================================
       STEP 4: SCORE CATEGORIES
    ====================================================== */
    const scoredCategories = llm.scoreCategories(resolvedCandidates);
    scoredCategories.sort((a, b) => b.score - a.score);

    await xray.logStep({
      step_index: 3,
      step_name: "score_categories",
      step_type: "ranking",
      status: "success",
      input_payload: {
        resolved_candidates: resolvedCandidates.map((c) => c.id),
      },
      output_payload: {
        scored_categories: scoredCategories,
      },
      reasoning_payload: {
        scoring_strategy: "attribute_signal_strength",
      },
    });

    /* =====================================================
       STEP 5: SELECT BEST CATEGORY
    ====================================================== */
    selectedCategory = scoredCategories[0];

    await xray.logStep({
      step_index: 4,
      step_name: "select_best_category",
      step_type: "ranking",
      status: "success",
      input_payload: {
        scored_categories: scoredCategories.map((c) => c.id),
      },
      output_payload: {
        selected_category: selectedCategory.id,
      },
      reasoning_payload: {
        confidence: selectedCategory.score,
      },
    });

    /* =====================================================
       END EXECUTION
    ====================================================== */
    await xray.endExecution(xray.executionId, "completed");

    return {
      pipeline: "product_categorization",
      product,
      assigned_category: {
        id: selectedCategory.id,
        name: selectedCategory.name,
        confidence: selectedCategory.score,
      },
      note: "Miscategorization can be traced step-by-step using X-Ray execution steps",
    };
  } catch (error) {
    await xray.logError({
      step_name: "pipeline_execution",
      step_type: "custom",
      error_message: error.message,
      stack_trace: error.stack,
    });

    throw error;
  }
}

module.exports = productCategorization;
