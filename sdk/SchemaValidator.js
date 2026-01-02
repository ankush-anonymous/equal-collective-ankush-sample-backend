const path = require("path");

/**
 * Loads schema config for a given pipeline
 */
function loadSchema(pipelineName) {
  try {
    const fileName = pipelineName.replace(/_/g, "-");
    const schemaPath = path.join(
      __dirname,
      "..",
      "xray-config",
      `${fileName}.xray-config.js`
    );

    // 🔥 CRITICAL: Clear cache
    delete require.cache[require.resolve(schemaPath)];

    return require(schemaPath);
  } catch (err) {
    throw new Error(
      `No X-Ray schema config found for pipeline '${pipelineName}'`
    );
  }
}

/**
 * Validates a single execution step against schema config
 */
function validateStep({ pipelineName, stepPayload }) {
  const schema = loadSchema(pipelineName);

  const {
    step_name,
    step_type,
    input_payload,
    output_payload,
    reasoning_payload,
  } = stepPayload;

  const stepSchema = schema.steps[step_name];

  if (!stepSchema) {
    throw new Error(
      `Invalid step_name '${step_name}'. Not defined in schema for pipeline '${pipelineName}'.`
    );
  }

  // Validate step type
  if (stepSchema.type !== step_type) {
    throw new Error(
      `Invalid step_type for '${step_name}'. Expected '${stepSchema.type}', got '${step_type}'.`
    );
  }

  // Validate payload keys
  validatePayloadKeys(
    "input_payload",
    input_payload,
    Object.keys(stepSchema.input || {})
  );

  validatePayloadKeys(
    "output_payload",
    output_payload,
    Object.keys(stepSchema.output || {})
  );

  validatePayloadKeys(
    "reasoning_payload",
    reasoning_payload,
    Object.keys(stepSchema.reasoning || {})
  );
}

/**
 * Ensures payload keys are allowed
 */
function validatePayloadKeys(payloadName, payload, allowedKeys) {
  if (!payload) return;

  const keys = Object.keys(payload);

  const invalidKeys = keys.filter((key) => !allowedKeys.includes(key));

  if (invalidKeys.length > 0) {
    throw new Error(
      `Invalid keys in ${payloadName}: [${invalidKeys.join(
        ", "
      )}]. Allowed keys: [${allowedKeys.join(", ")}]`
    );
  }
}

module.exports = {
  validateStep,
};
