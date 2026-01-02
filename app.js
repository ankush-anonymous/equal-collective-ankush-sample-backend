// const competitorDiscovery = require("./scenarios/competitor-discovery");
const competitorDiscovery = require("./improved-scenarios/competitor-discovery");

async function run() {
  const result = await competitorDiscovery();
  console.log(JSON.stringify(result, null, 2));
}

run();
