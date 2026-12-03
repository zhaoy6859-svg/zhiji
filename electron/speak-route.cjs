'use strict';

// Decides which channel writes a turn. A channel that was chosen and then
// fails stays failed: this module does not pick a second model.

function groundedTask(task) {
  return task === 'read' || task === 'revise' || task === 'summarize';
}

function factsOnlyReply(input) {
  const evidence = (Array.isArray(input && input.evidence) ? input.evidence : [])
    .filter((item) => item && item.id && item.fact)
    .slice(0, 24);
  if (!evidence.length) return '';
  const timeMode = input && input.timeMode;
  const paragraphs = ['这一轮没有连上模型，先不定吉凶。下面只复述本机排出的事实。'];
  const lines = evidence.map((item) => {
    const label = String(item.label || '依据').trim();
    const fact = String(item.fact || '').replace(/\s+/g, ' ').trim().slice(0, 220);
    return label + '：' + fact + ' [' + item.id + ']';
  });
  paragraphs.push(lines.join('\n'));
  const boundary = [];
  if (timeMode === 'unknown') boundary.push('出生时辰不详。紫微不排命宫、身宫、四化和大限。');
  else if (timeMode === 'fuzzy') boundary.push('时辰是模糊时段。紫微只保留候选时辰对得上的部分，不替你挑一个时辰。');
  const systems = new Set(evidence.map((item) => item.system));
  if (systems.has('ziwei') && systems.has('qimen')) {
    boundary.push('紫微和奇门都留在依据里。没有模型时，不把两套盘收成一句「综合来看」。');
  } else {
    boundary.push('这里只有本机排出的事实，没有另写一层解释。');
  }
  paragraphs.push(boundary.join(''));
  paragraphs.push('要把依据写成判断和一条做法，请接上模型：已加载的 LM Studio、你自己的 API，或本机正在运行的 n8n。密钥不进仓库。');
  return paragraphs.join('\n\n');
}

const FAIL_API = '自带 API 还缺密钥或模型名。没有改走别的模型。';
const FAIL_MODEL = '本机没有连上会诊模型。盘如果已经算好，会单独列在依据里。要写成带依据的回复，请打开 LM Studio 并加载模型，或在「自带 API」里填你自己的密钥，或启动本机 n8n。没有改用别的地址。';

function chooseSpeakChannel(input) {
  const env = input && (input.speakEnv === 'n8n' || input.speakEnv === 'local') ? input.speakEnv : 'auto';
  const provider = input && input.provider === 'api' ? 'api' : 'local';
  const task = input && input.task;
  const hasEvidence = Boolean(input && input.hasEvidence);
  if (env === 'n8n') return { channel: 'n8n' };
  if (provider === 'api') {
    return input && input.apiReady
      ? { channel: 'api' }
      : { channel: 'fail', code: 'api', message: FAIL_API };
  }
  if (env !== 'local' && input && input.n8nUp) return { channel: 'n8n' };
  if (input && input.localReady) return { channel: 'local' };
  if (groundedTask(task) && hasEvidence) return { channel: 'facts' };
  return { channel: 'fail', code: 'nomodel', message: FAIL_MODEL };
}

module.exports = { chooseSpeakChannel, factsOnlyReply, groundedTask };

if (require.main === module) {
  const cases = [
    [{ speakEnv: 'auto', provider: 'api', apiReady: true, n8nUp: true }, 'api'],
    [{ speakEnv: 'auto', provider: 'api', apiReady: false, n8nUp: true, localReady: true, hasEvidence: true, task: 'read' }, 'fail'],
    [{ speakEnv: 'auto', provider: 'local', n8nUp: true, localReady: true }, 'n8n'],
    [{ speakEnv: 'auto', provider: 'local', n8nUp: false, localReady: true, hasEvidence: true, task: 'read' }, 'local'],
    [{ speakEnv: 'auto', provider: 'local', n8nUp: false, localReady: false, hasEvidence: true, task: 'read' }, 'facts'],
    [{ speakEnv: 'auto', provider: 'local', n8nUp: false, localReady: false, hasEvidence: false, task: 'chat' }, 'fail'],
    [{ speakEnv: 'n8n', provider: 'local', n8nUp: false, localReady: true, hasEvidence: true, task: 'read' }, 'n8n'],
    [{ speakEnv: 'local', provider: 'local', n8nUp: true, localReady: false, hasEvidence: true, task: 'revise' }, 'facts'],
    [{ speakEnv: 'local', provider: 'local', n8nUp: true, localReady: true }, 'local']
  ];
  for (const [input, channel] of cases) {
    const got = chooseSpeakChannel(input).channel;
    if (got !== channel) {
      console.error('channel', JSON.stringify(input), 'expected', channel, 'got', got);
      process.exitCode = 1;
    }
  }
  const reply = factsOnlyReply({
    timeMode: 'fuzzy',
    evidence: [
      { id: 'E1', system: 'ziwei', label: '紫微 · 候选', fact: '候选时辰的命宫主星不一致。' },
      { id: 'E2', system: 'qimen', label: '奇门 · 景门', fact: '景门落坤二宫。' }
    ]
  });
  if (!reply.startsWith('这一轮没有连上模型') || !reply.includes('[E1]') || !reply.includes('[E2]') || !reply.includes('不替你挑一个时辰')) {
    console.error('facts reply missing the required lines');
    process.exitCode = 1;
  }
  if (process.exitCode) process.exit(process.exitCode);
  console.log('SPEAK_ROUTE_OK');
}
