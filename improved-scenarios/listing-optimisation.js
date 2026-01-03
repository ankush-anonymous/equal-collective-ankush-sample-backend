const competitorCatalog = require("../mock-data/competitorlisting.mock");
const llm = require("../mock-data/listingllm.mock");
const xray = require("../sdk/xRayClient");

async function listingOptimization() {
  let selectedVariation = null;

  try {
    /* =====================================================
       START EXECUTION
    ====================================================== */
    await xray.startExecution({
      pipeline_name: "listing_optimization",
      environment: "local",
      status: "running",
      trigger_type: "manual",
      triggered_by: "scenario_runner",
    });

    /* =====================================================
       INPUT LISTING (SELLER)
    ====================================================== */
    const originalListing = {
      title: "Wireless Charger",
      bullets: ["Fast charging", "Compact design"],
      description: "A simple wireless charger for daily use.",
    };

    /* =====================================================
       STEP 1: ANALYZE CURRENT LISTING
    ====================================================== */
    const analysis = llm.analyzeListing(originalListing);

    await xray.logStep({
      step_index: 0,
      step_name: "analyze_listing",
      step_type: "llm",
      status: "success",
      input_payload: originalListing,
      output_payload: analysis,
      reasoning_payload: {
        detected_attributes: analysis.detected_attributes,
      },
    });

    /* =====================================================
       STEP 2: EXTRACT COMPETITOR PATTERNS
    ====================================================== */
    const competitorListings = competitorCatalog.getTopCompetitorListings();

    await xray.logStep({
      step_index: 1,
      step_name: "extract_competitor_patterns",
      step_type: "api",
      status: "success",
      input_payload: {
        competitor_count: competitorListings.length,
      },
      output_payload: {
        titles: competitorListings.map((c) => c.title),
      },
      reasoning_payload: {
        pattern_focus: "title_and_bullets",
      },
    });

    /* =====================================================
       STEP 3: IDENTIFY GAPS
    ====================================================== */
    const gaps = [
      "Missing wattage information",
      "No device compatibility mentioned",
      "No certification reference",
    ];

    await xray.logStep({
      step_index: 2,
      step_name: "identify_gaps",
      step_type: "analysis",
      status: "success",
      input_payload: {
        current_bullets: originalListing.bullets,
      },
      output_payload: {
        gaps,
      },
      reasoning_payload: {
        derived_from: "competitor_comparison",
      },
    });

    /* =====================================================
       STEP 4: GENERATE CONTENT VARIATIONS
    ====================================================== */
    const variations = llm.generateVariations({
      analysis,
      gaps,
      competitors: competitorListings,
    });

    await xray.logStep({
      step_index: 3,
      step_name: "generate_variations",
      step_type: "llm",
      status: "success",
      input_payload: {
        gaps,
      },
      output_payload: {
        variations,
      },
      reasoning_payload: {
        creativity_level: "medium",
      },
    });

    /* =====================================================
       STEP 5: SCORE & SELECT BEST VARIATION
    ====================================================== */
    const scoredVariations = llm.scoreVariations(variations);
    scoredVariations.sort((a, b) => b.score - a.score);

    selectedVariation = scoredVariations[0];

    await xray.logStep({
      step_index: 4,
      step_name: "select_best_variation",
      step_type: "ranking",
      status: "success",
      input_payload: {
        variation_count: variations.length,
      },
      output_payload: {
        selected_content: selectedVariation.content,
      },
      reasoning_payload: {
        confidence: selectedVariation.score,
      },
    });

    /* =====================================================
       END EXECUTION (SUCCESS)
    ====================================================== */
    await xray.endExecution(xray.executionId, "completed");

    return {
      pipeline: "listing_optimization",
      original_listing: originalListing,
      optimized_listing: {
        title: selectedVariation.content,
      },
      note: "Optimized listing may underperform intentionally to demonstrate X-Ray traceability",
    };
  } catch (error) {
    /* =====================================================
       ERROR HANDLING
    ====================================================== */
    await xray.logError({
      step_name: "pipeline_execution",
      step_type: "custom",
      error_message: error.message,
      stack_trace: error.stack,
    });

    throw error;
  }
}

module.exports = listingOptimization;
