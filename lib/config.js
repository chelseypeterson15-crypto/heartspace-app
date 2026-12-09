// ⚠️ Fill these in with real, checked numbers for the country you launch in
// before anyone uses Heartspace. They are shown on the SOS screen.
export const HELP_LINES = {
  emergency: { label: 'Call emergency services', number: '[EMERGENCY NUMBER]' },
  crisisLine: { label: 'Call a crisis helpline', number: '[LOCAL CRISIS LINE]', note: 'free, 24/7' },
  crisisText: { label: 'Text a crisis counsellor', number: '[CRISIS TEXT LINE]', note: 'if talking feels too hard' },
};

export const MOODS = [
  { id: 'rough', label: 'Rough', color: '#8FA5BC', mouth: 'M14 31c4-6 12-6 16 0', score: 2 },
  { id: 'low', label: 'Low', color: '#AFC6DD', mouth: 'M15 30c3-3 11-3 14 0', score: 4 },
  { id: 'okay', label: 'Okay', color: '#CFE2F2', mouth: 'M15 28h14', score: 6 },
  { id: 'good', label: 'Good', color: '#9ED9D2', mouth: 'M15 27c3 3 11 3 14 0', score: 8 },
  { id: 'great', label: 'Great', color: '#5FB3D6', mouth: 'M13 26c4 7 14 7 18 0', score: 10 },
];

export const TOPICS = ['Stress', 'Anxiety', 'Feeling low', 'Relationships', 'Sleep', 'Self-esteem', 'Grief', 'Just want to talk'];

export const TONES = [
  { id: 'Gentle', desc: 'Lots of comfort, slow pace' },
  { id: 'Practical', desc: 'Tools, exercises, homework' },
  { id: 'Straight talk', desc: 'Honest, challenges your thinking' },
];

export const GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];

export const PROMPTS = [
  "What's one small thing that went well yesterday?",
  'What is taking up the most space in your mind today?',
  'When did you feel most like yourself this week?',
  'What would you say to a friend who felt the way you do right now?',
  "What's one thing you're looking forward to, even a tiny one?",
  'What drained your energy today, and what gave you some back?',
  'Name three things you can hear right now. How does your body feel?',
];

export const promptOfTheDay = (d = new Date()) =>
  PROMPTS[Math.floor(d.getTime() / 86400000) % PROMPTS.length];
