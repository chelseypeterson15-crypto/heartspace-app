// Nia's "brain" for the no-AI version.
// Everything runs in the browser: no server, no API key, no cost.
// Nia reads what the person writes, spots the topic and feelings,
// reflects them back, asks a follow-up, suggests small coping steps
// and sometimes offers a kinder way to see a harsh thought.
//
// Want Nia to say new things? Add lines to the lists below.

// ---------------------------------------------------------------------------
// 1. Safety first
// ---------------------------------------------------------------------------
const CRISIS_PATTERNS = [
  /\bkill(ing)? (my ?self|me)\b/i,
  /\bsuicid/i,
  /\bend (it all|my life|things)\b/i,
  /\b(want|wanna|going) to die\b/i,
  /\bdon'?t want to (live|be alive|be here|wake up)\b/i,
  /\bself[- ]?harm/i,
  /\b(cut|cutting|hurt|hurting|harm|harming) (my ?self)\b/i,
  /\bno (reason|point) (to|in) (live|living)\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\boverdose\b/i,
  /\b(he|she|they|someone|my \w+) (is |keeps )?(hurting|hitting|abusing|touching) me\b/i,
  /\b(i'?m|i am|i don'?t feel) (not )?safe\b(?! space)/i,
];

export function looksLikeCrisis(text = '') {
  if (/\bi (do )?feel safe\b/i.test(text)) return false;
  return CRISIS_PATTERNS.some((re) => re.test(text));
}

export const CRISIS_REPLY =
  "I'm really glad you told me, and I'm worried about you. You deserve support from a real person right now. " +
  'Please call emergency services or a crisis line straight away – the SOS button at the top has the numbers. ' +
  "If you can, reach out to someone you trust too. I'm still here with you.";

// ---------------------------------------------------------------------------
// 2. Topics Nia understands
// ---------------------------------------------------------------------------
// Each topic: words that trigger it, then what Nia says at each stage.
//   validate – first time it comes up: show you understand
//   explore  – questions to learn more
//   deeper   – second/third time: go a bit deeper
//   tools    – small, practical things to try
//   point    – used in the session summary ("We talked about …")
//   practice – homework ideas for the summary
export const TOPICS = [
  {
    id: 'grief',
    match: /\b(died|dead|death|passed away|passed on|funeral|grief|grieving|lost my (mom|mum|dad|mother|father|gran|granny|grandma|grandpa|brother|sister|friend|dog|cat|pet|baby)|miss (him|her|them) so much)\b/i,
    validate: ["I'm so sorry. Losing someone you love is one of the hardest things a person can go through.", "I'm really sorry for your loss. Grief can feel so heavy, and there's no right way to do it."],
    explore: ['Would you like to tell me about them?', 'How have the days been since it happened?', 'What do you miss most about them?'],
    deeper: ['Grief often comes in waves. When do the waves feel strongest for you?', 'Is there anyone around you who you can talk to about them?', 'What do you think they would want you to know right now?'],
    tools: ['Some people find it helps to write a letter to the person they lost, saying the things they wish they could say.', 'It can help to have a small ritual – lighting a candle, looking at a photo, or visiting a place that reminds you of them.'],
    point: 'Your grief and missing someone important',
    practice: ['Write a letter to the person you miss', 'Share one memory of them with someone', 'Let yourself rest when grief feels heavy'],
  },
  {
    id: 'selfesteem',
    match: /\b(not good enough|worthless|useless|a failure|i'?m stupid|so stupid|i'?m ugly|hate myself|i suck|not enough|loser|nobody likes me|no one likes me|i'?m a mess|i'?m pathetic|disappointment)\b/i,
    validate: ["It sounds like you're being really hard on yourself right now.", "That's a painful way to feel about yourself, and I'm glad you said it out loud."],
    explore: ['Where do you think that voice comes from?', 'When did you first start feeling this way about yourself?', 'What happened today that brought this feeling up?'],
    deeper: ['If a close friend said this about themselves, what would you tell them?', "What's one thing – even a small one – you've done recently that you're quietly proud of?", 'Whose voice does that critical thought sound like?'],
    tools: ['One thing that helps is to catch the harsh thought and ask: "Is this 100% true, or is it how I feel right now?"', 'Try writing down three small things you did well each evening. It slowly trains your brain to notice them.'],
    point: 'How hard you can be on yourself',
    practice: ['Write down 3 small wins each evening', 'Notice one harsh thought and soften it', 'Talk to yourself like you would to a friend'],
  },
  {
    id: 'relationship',
    match: /\b(boyfriend|girlfriend|partner|husband|wife|bf|gf|relationship|break ?up|broke up|breakup|my ex|dating|crush|cheat\w*|divorce|marriage|married)\b/i,
    validate: ['Relationships can bring up such big feelings. It sounds like this one matters a lot to you.', "That sounds really painful. Things with people we care about can hurt the most."],
    explore: ['What has been happening between you two?', 'How are you feeling about it right now?', 'What do you wish they understood about you?'],
    deeper: ['What do you need from them that you\'re not getting?', 'If you could say one honest thing to them, what would it be?', 'How do you feel about yourself when you\'re with them?'],
    tools: ['When talking to them, "I" sentences can help, like "I feel hurt when…" instead of "You always…". It makes it easier for them to listen.', "It's okay to take some time and space to work out what you want before making any big decisions."],
    point: 'What has been happening in your relationship',
    practice: ['Try one "I feel… when…" sentence', 'Write down what you need from them', 'Do something kind for yourself, apart from them'],
  },
  {
    id: 'family',
    match: /\b(mom|mum|mother|mommy|dad|father|daddy|parents?|step ?(mom|mum|dad)|brother|sister|siblings?|family|grandma|granny|gran|grandpa|aunt|uncle|at home)\b/i,
    validate: ['Family stuff can be so complicated – we love them, and they can still hurt or frustrate us.', "That sounds hard. Things at home affect everything else too."],
    explore: ['What has been going on at home?', 'How do you usually get along with them?', 'How do you feel when you\'re at home at the moment?'],
    deeper: ["What would you like them to understand about you?", 'Is there someone in your family you feel safe talking to?', 'What do you do when things get tense at home?'],
    tools: ['When things get heated, it\'s okay to take a short break – go for a walk or to your room – and come back when you\'re calmer.', 'Sometimes writing down what you want to say before a hard conversation helps you say it more calmly.'],
    point: 'Things going on with your family',
    practice: ['Take a calm-down break when things get tense', 'Write down what you want them to know', 'Find one safe person to talk to'],
  },
  {
    id: 'friends',
    match: /\b(friends?|friendship|bestie|best friend|bully|bullies|bullied|bullying|group chat|people at school|classmates?)\b/i,
    validate: ["Friendships matter so much. It hurts when things aren't going well with them.", "That sounds really upsetting. It's hard when people we care about let us down."],
    explore: ['What happened with them?', 'How did that make you feel?', 'How long has this been going on?'],
    deeper: ['What do you need from a friend right now?', 'Is there someone who makes you feel good about yourself when you\'re with them?', 'If you could say one thing to them, what would it be?'],
    tools: ["If you're being bullied, please tell a trusted adult or someone in charge – you shouldn't have to handle that alone.", 'It can help to spend time with the people who make you feel good, even if it\'s just one or two.'],
    point: 'What has been happening with your friends',
    practice: ['Spend time with someone who makes you feel good', 'Tell a trusted person what has been happening', 'Write down what a good friend means to you'],
  },
  {
    id: 'school',
    match: /\b(school|exams?|tests?|teachers?|homework|assignments?|class|grades?|marks|university|varsity|college|studying|study|matric|lecturer|project due|failed)\b/i,
    validate: ['School pressure can feel huge. It makes sense that this is on your mind.', "That's a lot to handle on top of everything else."],
    explore: ['What part of school is stressing you most right now?', 'How are you feeling about it?', 'What happens in your head when you sit down to study?'],
    deeper: ['What would "good enough" look like for you here?', 'Who could you ask for help with this – a teacher, a friend, a tutor?', 'What do you think will happen if it doesn\'t go perfectly?'],
    tools: ['Try breaking the work into tiny pieces and doing just 25 minutes, then a 5-minute break. Starting is usually the hardest part.', 'Making a simple plan – what to do on which day – can make a big pile of work feel less scary.'],
    point: 'The pressure you are feeling from school',
    practice: ['Study in 25-minute blocks with breaks', 'Make a simple plan for the week', 'Ask one person for help'],
  },
  {
    id: 'work',
    match: /\b(work|working|job|boss|manager|colleagues?|co-?workers?|office|deadlines?|career|shift|fired|promotion|salary|workload|burn ?out|burnt out)\b/i,
    validate: ['Work can take so much out of us. It sounds like it has been a lot lately.', "That sounds exhausting. It's hard when work follows you home in your head."],
    explore: ['What is the hardest part of work right now?', 'How are things with the people you work with?', 'How do you feel at the end of a work day?'],
    deeper: ['What would make work feel even 10% better?', 'Where could you set a small boundary – like saying no to one extra task?', 'What do you need to switch off after work?'],
    tools: ['Try a small "end of work" ritual – closing your laptop, a short walk, changing clothes – to tell your brain the work day is over.', 'Saying no to one non-urgent request this week is a good boundary to practise. What could you say no to?'],
    point: 'The stress you have been feeling at work',
    practice: ['Say no to one non-urgent request', 'Have a small end-of-work ritual', 'Take a proper lunch break'],
  },
  {
    id: 'sleep',
    match: /\b(sleep|sleeping|slept|insomnia|can'?t sleep|tired|exhausted|awake at night|nightmares?|bedtime|up all night)\b/i,
    validate: ['Not sleeping well makes everything feel harder. I\'m sorry you\'re dealing with that.', "Being that tired really wears you down."],
    explore: ['What keeps you awake – your thoughts, or something else?', 'What does your evening usually look like before bed?', 'How long has your sleep been like this?'],
    deeper: ['What goes through your mind when you lie down?', 'What helps you feel calm before bed, even a little?', 'Do you use your phone in bed?'],
    tools: ['A wind-down routine can help: screens off 30 minutes before bed, dim lights, and something calm like reading or stretching.', 'If thoughts keep you up, try writing them down on paper before bed – like putting them away until tomorrow.'],
    point: 'Your sleep and how tired you have been',
    practice: ['Screens off 30 minutes before bed', 'Write worries down before sleep', 'Go to bed at the same time each night'],
  },
  {
    id: 'lonely',
    match: /\b(lonely|loneliness|alone|isolated|left out|no friends|no one to talk to|nobody (cares|understands)|no one (cares|understands)|by myself|don'?t belong|invisible)\b/i,
    validate: ['Feeling lonely can really hurt. Thank you for telling me – you\'re not alone right now.', "That sounds really isolating. Everyone deserves to feel seen and connected."],
    explore: ['When do you feel most alone?', 'Is there anyone you used to feel close to?', 'What kind of connection do you wish you had?'],
    deeper: ["What's one small way you could reach out this week, even if it feels scary?", 'Are there places or groups where people share something you enjoy?', "What makes it hard to reach out at the moment?"],
    tools: ["Connection can start small: a message to an old friend, joining a club or group, or chatting to someone at the shop. Which feels least scary?", 'Being kind to someone else – even a small favour – can help us feel more connected too.'],
    point: 'Feeling lonely and wanting more connection',
    practice: ['Send one message to someone you miss', 'Try one group, club or class', 'Say hi to one new person'],
  },
  {
    id: 'low',
    match: /\b(sad|down|low|depressed|depression|empty|numb|hopeless|crying|cried|cry|unhappy|miserable|heartbroken|blue|no energy|no motivation|unmotivated)\b/i,
    validate: ["I'm really sorry you're feeling this way. That sounds heavy to carry.", "Thank you for telling me. Feeling low like that can make everything harder."],
    explore: ['How long have you been feeling like this?', 'Is there something that happened, or did it creep up slowly?', 'What does a low day look like for you?'],
    deeper: ['When was the last time you felt even a little bit lighter? What was different then?', 'Have you been able to tell anyone close to you how you feel?', "What's one small thing that usually comforts you, even a tiny bit?"],
    tools: ['When everything feels heavy, tiny steps count: a glass of water, a short walk outside, or a shower. Which one feels doable today?', "Sometimes low feelings make us pull away from people. Could you send one message to someone you like, even just 'hi'?"],
    point: 'The low feelings you have been carrying',
    practice: ['Do one tiny kind thing for yourself each day', 'Get outside for 10 minutes', 'Message one person you trust'],
  },
  {
    id: 'anxiety',
    match: /\b(anxious|anxiety|worried|worry|worrying|worries|panic|panicking|nervous|scared|afraid|fear|overthink\w*|stress|stressed|stressful|overwhelm\w*|on edge|tense|can'?t relax|racing thoughts)\b/i,
    validate: ['That sounds really overwhelming. Worry can take up so much space in your head.', "It makes sense that you'd feel on edge with all of that going on."],
    explore: ['What is the worry telling you might happen?', 'Where do you feel the stress in your body?', "What's taking up the most space in your mind right now?"],
    deeper: ["What's the worst that could happen – and what's the most likely thing that will happen?", 'Which parts of this can you control, and which parts can you let go of?', 'When the worry shows up, what do you usually do?'],
    tools: ["Let's try something together: breathe in for 4, hold for 4, out for 4, hold for 4. Do that three times. How does your body feel now?", 'Some people set a "worry time" – 15 minutes a day to write worries down – so they don\'t have to carry them all day. Could that help you?', 'Try 5-4-3-2-1: name 5 things you can see, 4 you can feel, 3 you can hear, 2 you can smell and 1 you can taste. It brings you back to right now.'],
    point: 'The worry and stress that has been building up',
    practice: ['Try box breathing when you feel tense', 'Write worries down at a set "worry time"', 'Ask: what can I control here?'],
  },
  {
    id: 'anger',
    match: /\b(angry|anger|mad|furious|annoyed|frustrated|frustrating|irritated|rage|pissed|cross|snapped|yelled|shouting)\b/i,
    validate: ['It sounds like something really got to you. Anger usually means something important to you was hurt.', "That sounds so frustrating. It makes sense you'd feel angry."],
    explore: ['What happened just before you felt angry?', 'What did you want to happen instead?', 'Where do you feel the anger in your body?'],
    deeper: ['Underneath the anger, is there another feeling – like hurt, fear or feeling disrespected?', 'How do you usually let anger out?', 'What would help you feel heard here?'],
    tools: ['When anger rises, try pausing: take 3 slow breaths, or step away for a few minutes before you reply.', 'Moving your body – a fast walk, a run, punching a pillow – can help let the anger out safely.'],
    point: 'The anger and frustration you have been feeling',
    practice: ['Pause and take 3 breaths before reacting', 'Notice the feeling under the anger', 'Move your body when you feel tense'],
  },
  {
    id: 'rough',
    match: /\b(bad|hard|rough|tough|awful|terrible|horrible|not great|not good|struggling|a lot going on|difficult|sucks)\b/i,
    validate: ["I'm sorry things feel hard right now.", "That sounds like a tough time."],
    explore: ["What's been happening?", 'What has made it feel so hard?', 'When did things start feeling like this?'],
    deeper: ['What part of it is weighing on you the most?', 'What has helped you get through hard times before?', 'Who do you have around you right now?'],
    tools: ['When everything feels like too much, it can help to pick just one small thing to focus on today. What could that be?'],
    point: 'How hard things have felt lately',
    practice: ['Focus on one small thing at a time', 'Be kind to yourself on hard days', 'Tell someone you trust how you are doing'],
  },
];

// ---------------------------------------------------------------------------
// 3. Thinking traps (for "Try thinking it differently" cards)
// ---------------------------------------------------------------------------
const TRAPS = [
  { re: /\b(always|never)\b/i, view: 'Maybe it happens a lot, but "always" and "never" are rarely true. There have probably been times it went differently.' },
  { re: /\b(nobody|no one|everyone|everybody)\b/i, view: "It feels like that right now, but it's probably not every single person. Some people do care, even if they're hard to see today." },
  { re: /\b(i'?m|i am) (a )?(failure|useless|stupid|worthless|a mess|pathetic|not good enough|a disappointment)\b|\bnot good enough\b/i, view: "I'm a person going through something hard, and I'm doing my best with what I have." },
  { re: /\b(should|shouldn'?t|have to|must)\b/i, view: "I'd like things to be different, and that's okay. I'm allowed to be human and not get everything right." },
  { re: /\b(ruined|disaster|the worst|can'?t cope|can'?t handle|everything is wrong|nothing (ever )?works)\b/i, view: "This feels really bad right now, but feelings change. I've got through hard things before." },
  { re: /\b(they|he|she) (must|probably) (think|thinks|hate|hates)\b|\bthey think i'?m\b/i, view: "I can't know for sure what they think. I might be guessing the worst because I'm feeling low." },
  { re: /\bi can'?t\b/i, view: "It feels really hard right now. I might not be able to do it all, but I can try one small step." },
];

// ---------------------------------------------------------------------------
// 4. Small talk and quick replies
// ---------------------------------------------------------------------------
const GENERIC_FOLLOWUPS = [
  "Thank you for sharing that with me. How has that been making you feel?",
  "I'm listening. What feels most important about that for you?",
  'That sounds like a lot. Can you tell me a bit more?',
  'How long have you been feeling this way?',
  'What do you notice in your body when you think about it?',
  'What would you like to feel instead?',
  "What's been the hardest part of it?",
  'What do you think you need most right now?',
  'If things got a little better, what would be different?',
  'Who else knows how you feel about this?',
];

const NEUTRAL_FOLLOWUPS = [
  'Tell me more about that.',
  'How did that make you feel?',
  'What was that like for you?',
  "What's been on your mind since then?",
];

const COMFORT = ['Take your time.', "There's no rush here.", "You're doing really well by talking about this.", "I'm here with you."];

const FEELING_WORDS = /\b(?:i feel|i felt|i'?m feeling|i am feeling|i'?ve been feeling|feeling|felt)\s+(?:so |really |very |quite |a bit |kind of |kinda |super |just )?([a-z]+(?: and [a-z]+)?)/i;
const IM_WORDS = /\b(?:i'?m|i am)\s+(?:so |really |very |quite |a bit |kind of |kinda |super |just )?(tired|exhausted|sad|lonely|scared|worried|stressed|angry|confused|lost|overwhelmed|anxious|hurt|upset|done|empty|numb|frustrated|nervous|happy|okay|fine|better|good|proud|excited|calm|relieved)\b/i;
const POSITIVE = /\b(happy|good|great|better|calm|relieved|proud|excited|fine|okay|ok|grateful|hopeful)\b/i;

const swapPronouns = (s) =>
  s.replace(/\b(i am|i'm|im)\b/gi, 'you are').replace(/\bmy\b/gi, 'your').replace(/\bmyself\b/gi, 'yourself').replace(/\bme\b/gi, 'you').replace(/\bi\b/gi, 'you').replace(/\bmine\b/gi, 'yours');

// ---------------------------------------------------------------------------
// 5. The reply engine
// ---------------------------------------------------------------------------
function pick(list, said, seed = 0) {
  const fresh = list.filter((l) => !said.includes(l));
  const pool = fresh.length ? fresh : list;
  return pool[seed % pool.length];
}

const firstSentenceWith = (text, re) => {
  const parts = text.split(/(?<=[.!?])\s+/);
  const s = parts.find((p) => re.test(p)) || text;
  const clean = s.trim().replace(/\s+/g, ' ');
  return clean.length > 110 ? clean.slice(0, 107).trim() + '…' : clean;
};

export function detectTopics(text) {
  return TOPICS.filter((t) => t.match.test(text)).map((t) => t.id);
}

/**
 * Work out Nia's reply.
 * @param messages full chat so far: [{ role: 'user' | 'assistant', content }]
 * @param profile  { name, tone, topics }
 * @param topic    the topic picked when booking
 * @returns { reply, crisis? }
 */
export function niaReply({ messages, profile = {}, topic }) {
  const userMsgs = messages.filter((m) => m.role === 'user');
  const niaMsgs = messages.filter((m) => m.role === 'assistant');
  const text = (userMsgs[userMsgs.length - 1]?.content || '').trim();
  const lower = text.toLowerCase();
  const said = niaMsgs.map((m) => m.content).join('\n'); // everything Nia has said so far
  const used = said;
  const usedSentences = said;
  const seed = userMsgs.length + text.length;
  const tone = profile.tone || 'Gentle';
  const name = profile.name || '';

  // Safety first.
  if (looksLikeCrisis(text)) return { reply: CRISIS_REPLY, crisis: true };

  const lastNia = niaMsgs[niaMsgs.length - 1]?.content || '';
  const reframeRecently = niaMsgs.slice(-2).some((m) => m.content.includes('[[reframe'));

  // Quick-reply buttons and very short answers.
  if (/^tell me more\b/i.test(text)) {
    return { reply: pick(['Of course. When you think about everything going on, what stands out the most?', 'Sure. Let\'s go a little deeper – what do you think is underneath all of this?'], used, seed) };
  }
  if (/^(i'?m not sure|not sure|idk|i don'?t know|dunno)\b/i.test(text)) {
    return { reply: pick(["That's okay – you don't have to have the answers. What's the first thing that comes to mind, even if it's small?", "Not knowing is completely fine. Let's start simple: how does your body feel right now?"], used, seed) };
  }
  if (/pause|breathe|breath/i.test(text) && text.length < 40) {
    return { reply: "Of course. Let's breathe together. Breathe in slowly for 4… hold for 4… breathe out for 4… hold for 4. Let's do that two more times. Tell me when you're ready, and how you feel." };
  }
  if (/new way of seeing it fits/i.test(text)) {
    return { reply: pick(["I'm really glad that fits. Try to remember it this week when the old thought shows up. How does it feel to see it that way?", "That's lovely to hear. New ways of thinking take practice, so be patient with yourself. What might help you remember it?"], used, seed) };
  }
  if (/doesn'?t quite fit/i.test(text)) {
    return { reply: "Thank you for being honest – it has to feel true for you. How would you put it in your own words, in a way that feels a bit kinder but still real?" };
  }
  if (/^(hi|hey|hello|hiya|howzit|sup|good (morning|afternoon|evening))\b[!. ]*$/i.test(text)) {
    return { reply: `Hi${name ? ` ${name}` : ''}! I'm really glad you're here. What's on your mind today?` };
  }
  if (/^(thanks|thank you|thank u|thx|ty)\b/i.test(text)) {
    return { reply: pick(["You're so welcome. I'm glad we're doing this together. Is there anything else on your mind?", "Thank you for opening up to me. How are you feeling now, compared to when we started?"], used, seed) };
  }
  if (/^(ok|okay|yes|yeah|yep|sure|alright|no|nope|nah|maybe|hmm+|k)\b[!. ]*$/i.test(text)) {
    return { reply: pick(["Okay. Take your time – what's going through your mind right now?", "Mm-hmm. Tell me a little more about what you're thinking.", 'Thank you. What would be most helpful to talk about next?'], used, seed) };
  }
  if (/\b(are you (real|human|a robot|an ai|a bot))\b/i.test(text)) {
    return { reply: "I'm Nia, an AI companion – not a human or a licensed therapist. But I'm here to listen and help you think things through. What would you like to talk about?" };
  }

  const parts = [];

  // Reflect feelings back.
  const f = text.match(FEELING_WORDS) || text.match(IM_WORDS);
  if (f && !/^(like|that|it)$/i.test(f[1])) {
    const feeling = swapPronouns(f[1].toLowerCase());
    if (POSITIVE.test(feeling) && !/not|n't/.test(lower.slice(Math.max(0, f.index - 6), f.index + 4))) {
      parts.push(pick([`I'm really glad you're feeling ${feeling}.`, `It's good to hear you're feeling ${feeling}.`], usedSentences, seed));
      parts.push(pick(['What do you think helped?', 'What has been different lately?', "Let's notice that. What made today a bit better?"], usedSentences, seed));
      return { reply: parts.join(' ') };
    }
    parts.push(pick([`It sounds like you're feeling ${feeling}.`, `Feeling ${feeling} is really hard.`, `Thank you for telling me you feel ${feeling}.`], usedSentences, seed));
  }

  // Topic-based response.
  const found = detectTopics(text);
  const bookedTopic = TOPICS.find((t) => topic && t.point && topic.toLowerCase().includes(t.id.slice(0, 4)));
  const t = TOPICS.find((x) => x.id === found[0]);
  if (t) {
    const times = userMsgs.filter((m) => t.match.test(m.content)).length;
    const toolsAt = tone === 'Practical' ? 3 : 4;
    const toolsLeft = t.tools.filter((x) => !said.includes(x));
    const trapHere = TRAPS.some((x) => x.re.test(text)) && !reframeRecently;
    if (times === 1) {
      if (!parts.length || tone !== 'Straight talk') parts.push(pick(t.validate, usedSentences, seed));
      parts.push(pick(t.explore, usedSentences, seed));
    } else if (times >= toolsAt && toolsLeft.length && !trapHere) {
      const tool = pick(toolsLeft, said, seed);
      parts.push(tool);
      if (!tool.trim().endsWith('?')) parts.push(tone === 'Straight talk' ? 'Will you try it this week?' : pick(['How does that sound to you?', 'Would you be up for trying that?', 'What do you think?'], said, seed));
    } else {
      parts.push(pick(t.deeper, usedSentences, seed));
    }
  } else if (!parts.length) {
    // Nothing recognised: a warm, open follow-up.
    if (text.length > 160) parts.push('Thank you for sharing all of that with me.');
    const negative = /\b(not|no|never|weird|off|wrong|strange|can'?t|don'?t|didn'?t|won'?t|lost|alone)\b/i.test(text);
    parts.push(pick(negative ? GENERIC_FOLLOWUPS : NEUTRAL_FOLLOWUPS.concat(GENERIC_FOLLOWUPS.slice(0, 3)), usedSentences, seed));
    if (bookedTopic && userMsgs.length === 1) parts.push(`You booked this session about ${topic.toLowerCase()} – is that what's on your mind?`);
  } else {
    parts.push(pick(GENERIC_FOLLOWUPS.slice(0, 6), usedSentences, seed));
  }

  // Gentle tone adds a little comfort now and then.
  if (tone === 'Gentle' && userMsgs.length % 3 === 0 && parts.length < 3) parts.unshift(pick(COMFORT, usedSentences, seed));

  // Offer a kinder way to see a harsh thought.
  let reply = parts.join(' ');
  const trap = TRAPS.find((x) => x.re.test(text));
  if (trap && !reframeRecently) {
    const thought = firstSentenceWith(text, trap.re).replace(/^["']|["']$/g, '');
    reply += `\n[[reframe: "${thought}" || "${trap.view}"]]`;
  }

  if (reply === lastNia) reply = pick(GENERIC_FOLLOWUPS, usedSentences, seed + 1);
  return { reply };
}

// ---------------------------------------------------------------------------
// 6. End-of-session summary
// ---------------------------------------------------------------------------
export function niaSummary({ messages, topic, tone = 'Gentle' }) {
  const userText = messages.filter((m) => m.role === 'user').map((m) => m.content);
  const counts = TOPICS.map((t) => ({ t, n: userText.filter((u) => t.match.test(u)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const usedReframe = messages.some((m) => m.role === 'assistant' && m.content.includes('[[reframe'));
  const fitted = userText.some((u) => /new way of seeing it fits/i.test(u));

  const crisis = userText.some((u) => looksLikeCrisis(u));
  const points = counts.slice(0, 2).map((x) => x.t.point);
  if (crisis) points.unshift('A really hard moment – and you reached out, which matters');
  if (usedReframe) points.push(fitted ? 'You found a kinder way to see one of your thoughts' : 'We looked at a harsh thought from a new angle');
  if (!points.length) points.push(topic && topic !== 'Just want to talk' ? `What has been on your mind about ${topic.toLowerCase()}` : 'What has been on your mind lately');
  if (points.length < 2) points.push('How you have been feeling day to day');

  const practice = [];
  counts.slice(0, 2).forEach((x) => x.t.practice.forEach((p) => practice.length < 3 && !practice.includes(p) && practice.push(p)));
  ['Try box breathing when you feel tense', 'Write down one small win each evening', 'Be as kind to yourself as you would to a friend']
    .forEach((p) => practice.length < 3 && practice.push(p));

  const notes = {
    Gentle: 'It took courage to open up today. Be gentle with yourself this week.',
    Practical: 'Nice work today. Pick one practice task and try it before our next session.',
    'Straight talk': 'You showed up and did the work today. Now try one of these this week.',
  };
  return { points: points.slice(0, 3), practice: practice.slice(0, 3), note: notes[tone] || notes.Gentle };
}
