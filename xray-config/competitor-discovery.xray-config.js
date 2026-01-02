module.exports = {
  pipeline: "competitor_discovery",

  steps: {
    generate_keywords: {
      type: "llm",
      input: {
        title: "Seller product title",
        attributes: "Seller product attributes",
      },
      output: {
        keywords: "Generated search keywords",
      },
      reasoning: {
        confidence: "Confidence score",
      },
    },

    retrieve_candidates: {
      type: "api",
      input: {
        keywords: "Search keywords",
      },
      output: {
        total_candidates: "Number of candidates retrieved",
      },
      reasoning: {
        source: "Catalog source",
      },
    },

    filter_candidates: {
      type: "filter",
      input: {
        total_candidates: "Candidates before filtering",
      },
      output: {
        remaining_candidates: "Candidates after filtering",
      },
      reasoning: {
        filter_applied: "Filter rule applied",
        percentage_eliminated: "Percentage removed",
      },
    },

    rank_candidates: {
      type: "ranking",
      input: {
        candidate_ids: "IDs to rank",
      },
      output: {
        selected_item: "Chosen competitor",
      },
      reasoning: {
        confidence: "Ranking confidence",
      },
    },
  },
};
