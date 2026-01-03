module.exports = {
  extractAttributes(product) {
    return {
      attributes: ["wireless", "charger", "fast_charge"],
      confidence: 0.85,
    };
  },

  scoreCategories(categories) {
    return categories.map((c) => ({
      ...c,
      score: Number((Math.random() * 1).toFixed(2)),
    }));
  },
};
