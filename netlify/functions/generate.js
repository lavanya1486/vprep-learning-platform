const { handleAiRequest } = require('../../server/ai-handler');

exports.handler = async function handler(event) {
  const result = await handleAiRequest(event.httpMethod, event.body);
  return {
    statusCode: result.statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(result.payload)
  };
};
