module.exports = {
  pipeline: "listing_optimization",

  steps: {
    analyze_listing: {
      type: "llm",
      input: {
        title: "Original listing title",
        bullets: "Original listing bullets",
        description: "Original listing description",
      },
      output: {
        title_tokens: "Tokenized title",
        bullet_count: "Number of bullets",
        detected_attributes: "Detected attributes",
      },
      reasoning: {
        detected_attributes: "Attributes inferred from listing",
      },
    },

    extract_competitor_patterns: {
      type: "api",
      input: {
        competitor_count: "Number of competitor listings",
      },
      output: {
        titles: "Competitor listing titles",
      },
      reasoning: {
        pattern_focus: "Fields used for pattern extraction",
      },
    },

    identify_gaps: {
      type: "analysis",
      input: {
        current_bullets: "Seller bullets",
      },
      output: {
        gaps: "Identified content gaps",
      },
      reasoning: {
        derived_from: "Gap derivation method",
      },
    },

    generate_variations: {
      type: "llm",
      input: {
        gaps: "Identified gaps",
      },
      output: {
        variations: "Generated listing variations",
      },
      reasoning: {
        creativity_level: "LLM creativity setting",
      },
    },

    select_best_variation: {
      type: "ranking",
      input: {
        variation_count: "Number of variations",
      },
      output: {
        selected_content: "Chosen optimized content",
      },
      reasoning: {
        confidence: "Selection confidence score",
      },
    },
  },
};
