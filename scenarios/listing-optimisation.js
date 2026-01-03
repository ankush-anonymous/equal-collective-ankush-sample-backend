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

    /* =====================================================
       STEP 2: EXTRACT COMPETITOR PATTERNS
    ====================================================== */
    const competitorListings = competitorCatalog.getTopCompetitorListings();

    /* =====================================================
       STEP 3: IDENTIFY GAPS
    ====================================================== */
    const gaps = [
      "Missing wattage information",
      "No device compatibility mentioned",
      "No certification reference",
    ];

    /* =====================================================
       STEP 4: GENERATE CONTENT VARIATIONS
    ====================================================== */
    const variations = llm.generateVariations({
      analysis,
      gaps,
      competitors: competitorListings,
    });

    /* =====================================================
       STEP 5: SCORE & SELECT BEST VARIATION
    ====================================================== */
    const scoredVariations = llm.scoreVariations(variations);
    scoredVariations.sort((a, b) => b.score - a.score);

    selectedVariation = scoredVariations[0];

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
    throw error;
  }
}

module.exports = listingOptimization;
