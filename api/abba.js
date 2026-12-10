const { orchestrateNounRequest } = require('../lib/noun-orchestrator');

const SECRET = process.env.WEBHOOK_SECRET;

const CONTRACT = {
  agent: 'ABBA',
  ecosystem: 'Carbon Actual',
  contract: 'ABBA-COMPILATION-CONTRACT-v1',
  module: 'NOUN Bot',
  division: 9,
  divisions: [9, 6, 11],
  surface: 'https://noun-student-bot-dashboard.vercel.app',
  entities: ['ServiceRequest', 'MockExamSession', 'MockExamQuestion'],
  canon: ['ABBA_ONE_COMPILATION_LAW.md', 'ABBA_INDIVIDUAL_DOCTRINE.md', 'ABBA_MECHANISM_DOCTRINES.md'],
  presence: true,
  boundary: 'read-only contract on GET; POST orchestration requires the webhook secret; grants no authority',
  capabilities: ['exam preparation', 'course guidance', 'student space', 'human handoff by email'],
  health: 'live',
  verified: '2026-12-10'
};

function allowed(req) {
  return Boolean(SECRET && req.headers?.['x-webhook-secret'] === SECRET);
}

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    return res.status(200).json(CONTRACT);
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'GET or POST only' });
  if (!allowed(req)) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const result = await orchestrateNounRequest({
      phone: req.body?.phone,
      message: req.body?.message || req.body?.question,
      course: req.body?.course,
      channel: req.body?.channel || 'web',
      requestedCapability: req.body?.capability,
      context: req.body?.context,
      authorization: req.body?.authorization,
      requestId: req.body?.requestId
    });
    const code = result.status === 'blocked' ? 403 : result.status === 'unavailable' ? 503 : 200;
    return res.status(code).json(result);
  } catch (error) {
    const message = /required/i.test(String(error.message || '')) ? String(error.message) : 'NOUN orchestration request failed';
    return res.status(400).json({ error: message });
  }
};
