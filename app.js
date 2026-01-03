// const competitorDiscovery = require("./scenarios/competitor-discovery");
const competitorDiscovery = require("./improved-scenarios/competitor-discovery");
const listingOptimization = require("./improved-scenarios/listing-optimisation");
const productCategorisation = require("./improved-scenarios/product-categorisation");

async function run() {
  // const result = await competitorDiscovery();
  // console.log(JSON.stringify(result, null, 2));

  // const result2 = await listingOptimization();
  // console.log(JSON.stringify(result2, null, 2));

  const result3 = await productCategorisation();
  console.log(JSON.stringify(result3, null, 2));
}

run();
