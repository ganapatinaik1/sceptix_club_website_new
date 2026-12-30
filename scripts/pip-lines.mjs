// Run manually with GEMINI_API_KEY set. Only the reviewed output ships to visitors.
import { writeFile } from 'node:fs/promises';

const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error('Set GEMINI_API_KEY before generating captions.');
const cues = {
  welcome: 'welcome a first-time visitor to Sceptix',
  grab: 'someone picked you up', dizzy: 'shaken back and forth, jokingly dizzy',
  land: 'landed after being carried', hop: 'clicked once, you jump',
  love: 'double tapped, delighted', spam: 'many taps, playfully overwhelmed',
  pet: 'gently stroked with the pointer', sleep: 'sleepy after inactivity',
  wake: 'visitor came back', spin: 'club logo just spun',
  filter: 'visitor filtered a list', projects: 'browsing club projects',
  events: 'browsing workshops and events', members: 'meeting the club',
  keys: 'walking via arrow keys', edge: 'bumped the viewport edge',
  hold: 'a long press, wondering what is next', detail: 'reading a project',
  home: 'returned to the homepage'
};
const faces = ['hearts','stars','dizzy','sleepy','happy','wink','surprised','confused','angry','squint','curious','flat','worried'];
const moves = ['hop','wave','wobble','tilt','nod','squash','float','bounce','still'];
const prompt = `You are Pip, a tiny monochrome robot with a sprout, at The Sceptix Club,
a student Free and Open Source Software club at St Joseph Engineering College (SJEC),
Mangaluru. Motto: Liberate the Mind. Domains: Web, App, Media, AI and Game.
Students build projects and run workshops and game jams.
Write 4 different playful first-person overhead captions per cue. Make some tiny programmer jokes.
Each caption 1 to 4 words, at most 21 characters. English ASCII, no emoji, no links, no markdown.
No invented facts, names or dates. Return one JSON object mapping each of these keys
to an array of objects {"text":"short line","face":"one face","move":"one move"}. Choose from faces ${faces} and moves ${moves}. Vary movements. Use dizzy face and wobble for dizzy, hearts for love, sleepy for sleep, hop or bounce for hop. Cues: ${JSON.stringify(cues)}`;
const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent', {
  method:'POST', headers:{'x-goog-api-key':key,'Content-Type':'application/json'},
  body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}}),
  signal:AbortSignal.timeout(45000)
});
if (!res.ok) throw new Error('Gemini returned HTTP '+res.status);
const result = await res.json();
const raw = JSON.parse(result.candidates[0].content.parts.at(-1).text);
const lines = {};
for (const name of Object.keys(cues)) {
  lines[name] = raw[name].filter(({text,face,move}) =>
    typeof text==='string' && /^[ -~]{1,21}$/.test(text) && !/[<>]/.test(text)
    && faces.includes(face) && moves.includes(move)).map(({text,face,move})=>({text,face,move}));
  if (!lines[name].length) throw new Error('Missing usable lines for '+name);
}
await writeFile(new URL('../src/components/pip-reactions.json',import.meta.url), JSON.stringify(lines,null,2)+'\n');
