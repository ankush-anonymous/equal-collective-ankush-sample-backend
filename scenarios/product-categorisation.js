async function productCategorization() {
  const attributes = ["wireless", "charger", "fast"];

  const candidates = [
    "Mobile Accessories",
    "Office Supplies",
    "Computer Peripherals",
  ];

  const scores = {
    "Mobile Accessories": 0.62,
    "Office Supplies": 0.58,
    "Computer Peripherals": 0.55,
  };

  // INTENTIONALLY WRONG
  const selected = "Office Supplies";

  return {
    pipeline: "product_categorization",
    steps: [
      { step: "extract_attributes", output: attributes },
      { step: "match_categories", output: candidates },
      { step: "score_categories", output: scores },
      { step: "select_category", output: selected },
    ],
    final_category: selected,
    confidence: scores[selected],
  };
}

module.exports = productCategorization;
