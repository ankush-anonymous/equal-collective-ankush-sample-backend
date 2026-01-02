module.exports = {
  generateKeywords(product) {
    return [
      product.title,
      ...product.attributes,
      "fast charging",
      "best wireless charger",
    ];
  },

  rankByRelevance(products) {
    return products.map((p) => ({
      ...p,
      relevanceScore: Number((Math.random() * 1).toFixed(2)),
    }));
  },
};
