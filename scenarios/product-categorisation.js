const categoryCatalog = require("../mock-data/categoryCatalog.mock");
const llm = require("../mock-data/categorizationLlm.mock");
const xray = require("../sdk/xRayClient");

async function productCategorization() {
  let selectedCategory = null;

  try {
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

    /* =====================================================
       STEP 2: MATCH CATEGORIES
    ====================================================== */
    const allCategories = categoryCatalog.getCategoryCandidates();

    const matchedCategories = allCategories.filter((cat) =>
      cat.signals.some((s) => extraction.attributes.includes(s))
    );

    /* =====================================================
       STEP 3: RESOLVE AMBIGUITY
    ====================================================== */
    const resolvedCandidates = matchedCategories.filter(
      (c) => c.id !== "CAT_OFFICE_SUPPLIES"
    );

    /* =====================================================
       STEP 4: SCORE CATEGORIES
    ====================================================== */
    const scoredCategories = llm.scoreCategories(resolvedCandidates);
    scoredCategories.sort((a, b) => b.score - a.score);

    /* =====================================================
       STEP 5: SELECT BEST CATEGORY
    ====================================================== */
    selectedCategory = scoredCategories[0];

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
    throw error;
  }
}

module.exports = productCategorization;
