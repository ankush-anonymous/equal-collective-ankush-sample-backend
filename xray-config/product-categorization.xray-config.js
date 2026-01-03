module.exports = {
  pipeline: "product_categorization",

  steps: {
    extract_attributes: {
      type: "llm",
      input: {
        title: "Product title",
        description: "Product description",
      },
      output: {
        attributes: "Extracted product attributes",
      },
      reasoning: {
        confidence: "Extraction confidence",
      },
    },

    match_categories: {
      type: "analysis",
      input: {
        attributes: "Extracted attributes",
      },
      output: {
        candidate_categories: "Matched category candidates",
      },
      reasoning: {
        signals_used: "Matching signals",
      },
    },

    resolve_ambiguity: {
      type: "analysis",
      input: {
        candidate_categories: "Ambiguous categories",
      },
      output: {
        resolved_candidates: "Filtered category candidates",
      },
      reasoning: {
        ambiguity_reason: "Why ambiguity occurred",
      },
    },

    score_categories: {
      type: "ranking",
      input: {
        resolved_candidates: "Final category candidates",
      },
      output: {
        scored_categories: "Categories with confidence scores",
      },
      reasoning: {
        scoring_strategy: "How scoring was applied",
      },
    },

    select_best_category: {
      type: "ranking",
      input: {
        scored_categories: "Scored categories",
      },
      output: {
        selected_category: "Chosen category",
      },
      reasoning: {
        confidence: "Final confidence score",
      },
    },
  },
};
