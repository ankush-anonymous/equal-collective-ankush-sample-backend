const axios = require("axios");
const { validateStep } = require("./SchemaValidator");

const BASE_URL = "http://localhost:5001/api/v1";

class XRayClient {
  constructor() {
    this.executionId = null;
    this.pipelineName = null;
    this.lastStepIndex = -1;
  }

  /* -----------------------------
     EXECUTION
     ----------------------------- */
  async startExecution(payload) {
    if (this.executionId) {
      throw new Error("Execution already started");
    }

    const res = await axios.post(
      `${BASE_URL}/executions/createExecution`,
      payload
    );

    this.executionId = res.data.execution_id;
    this.pipelineName = payload.pipeline_name;
    this.lastStepIndex = -1;

    return res.data;
  }

  async endExecution(executionId, status = "completed") {
    const res = await axios.patch(
      `${BASE_URL}/executions/updateExecutionById/${executionId}`,
      { status }
    );

    return res.data;
  }

  /* -----------------------------
     EXECUTION STEPS
     ----------------------------- */
  async logStep(stepPayload) {
    if (!this.executionId) {
      throw new Error("Execution not started");
    }

    if (stepPayload.step_index <= this.lastStepIndex) {
      throw new Error(`step_index must be > ${this.lastStepIndex}`);
    }

    // 🔒 SCHEMA VALIDATION (core addition)
    validateStep({
      pipelineName: this.pipelineName,
      stepPayload,
    });

    this.lastStepIndex = stepPayload.step_index;

    const payload = {
      execution_id: this.executionId,
      ...stepPayload,
    };

    const res = await axios.post(
      `${BASE_URL}/execution-steps/createExecutionStep`,
      payload
    );

    return res.data;
  }

  /* -----------------------------
     EXECUTION ERRORS
     ----------------------------- */
  async logError(errorPayload) {
    if (!this.executionId) {
      throw new Error("Execution not started");
    }

    const payload = {
      execution_id: this.executionId,
      ...errorPayload,
    };

    const res = await axios.post(
      `${BASE_URL}/execution-errors/createExecutionError`,
      payload
    );

    return res.data;
  }
}

module.exports = new XRayClient();
