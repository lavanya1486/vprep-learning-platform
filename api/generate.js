const { handleAiRequest } = require('../server/ai-handler');

module.exports = async function handler(request, response) {
  const result = await handleAiRequest(request.method, request.body);
  response.status(result.statusCode).json(result.payload);
};
