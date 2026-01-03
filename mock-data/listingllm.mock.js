module.exports = {
  analyzeListing(listing) {
    return {
      title_tokens: listing.title.split(" "),
      bullet_count: listing.bullets.length,
      detected_attributes: ["wireless", "fast_charge"],
    };
  },

  generateVariations(context) {
    return [
      "15W Fast Wireless Charger – Qi Certified for iPhone & Android",
      "Compact Wireless Charging Pad with 15W Fast Charge",
      "Universal Wireless Charger with Fast Charging Support",
    ];
  },

  scoreVariations(variations) {
    return variations.map((v) => ({
      content: v,
      score: Number((Math.random() * 1).toFixed(2)),
    }));
  },
};
