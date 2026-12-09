# Heartspace 💙

An AI-style therapy companion. You book a session at a set time, then talk with **Nia**, who listens, offers comforting words, asks follow-up questions, suggests small coping steps and helps you see harsh thoughts in a kinder way. Between sessions you can check in your mood, journal, use calm tools and watch your progress grow.

> This version runs completely in the browser: **no AI service, no API key, no server, no cost.** Nia's replies come from a set of rules that respond to what you talk about (see "How Nia replies"). Nia is support, **not** emergency care and not a replacement for a licensed professional.

## Screens

| Screen | Route |
| --- | --- |
| 1 Start – who's using Heartspace? | `/` |
| 2 Create account | `/signup` |
| 3 Welcome (gender, topics, how Nia talks) | `/welcome` |
| 4 Log in | `/login` |
| 5 Home (mood check-in, next session, reflection, calm tools) | `/home` |
| 6–7 Book a session + booking confirmed | `/book` |
| 8 & 14 Session tab (locked until your booking / no booking yet) | `/session` |
| 9 Live chat with Nia (only during a booked session) | `/session/live` |
| 10 Session summary | `/summary` |
| 11 & 15 My progress (and its day-one version) | `/progress` |
| 12 Account | `/account` |
| 13 SOS – get help now | `/sos` |
| 16 Journal | `/journal` |
| Calm tools (box breathing, 5-4-3-2-1 grounding) | `/calm` |

**Rules built in**

- You can only chat with Nia during a booked session (it opens 5 minutes before and lasts 45 minutes). Everything else works any time.
- If someone writes something that sounds like a crisis, Nia always gives the same safe reply and points to the SOS screen.

## How Nia replies

All of Nia's "brain" is in **`lib/nia.js`**. For each message she:

1. **Checks for crisis words** first (like "end it all" or "hurt myself"). If she finds any, she gives a fixed safe reply and shows the help numbers.
2. **Handles short replies and buttons**, like "hi", "thanks", "I'm not sure", "Tell me more" and "Can we pause and breathe?".
3. **Reflects feelings back.** "I feel exhausted" becomes "Feeling exhausted is really hard."
4. **Spots the topic.** Grief, self-esteem, relationships, family, friends, school, work, sleep, loneliness, feeling low, worry/stress and anger each have their own lines:
   - the 1st time a topic comes up, she shows she understands and asks a question,
   - the next times, she asks deeper questions,
   - later, she suggests a small coping step. With the "Practical" talking style, the tips come sooner.
5. **Spots thinking traps** like "always", "never", "nobody likes me" or "I'm a failure", and offers a **"Try thinking it differently"** card.
6. **Never repeats herself** if she has something new to say.

At the end, `niaSummary()` writes the summary from the topics that came up.

**To teach Nia new things**, add lines to the lists in `lib/nia.js`. For example, add a new question to a topic's `explore` list, or a whole new topic with its own trigger words.

## Run it on your computer

You need [Node.js](https://nodejs.org) version 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

**Testing a session without waiting:** on the Session tab, tap **"Testing the app? Start a demo session now"**. Remove that link before real users get the app (`app/session/page.js`).

## Put it on GitHub and online (free)

1. Go to https://github.com/new, name the repository `heartspace` (keep it **Public**) and click **Create repository**.
2. Click **uploading an existing file**.
3. Open the extracted `heartspace` folder and drag **everything inside it** onto the page.
   - On Windows, turn on *View → Show → Hidden items* first. The **`.github`** folder must be uploaded, because it's what publishes the website. If dragging skips it, see the note below.
4. Click **Commit changes**.
5. In your repository, go to **Settings → Pages**, and under **Source** choose **GitHub Actions**.
6. Go to the **Actions** tab and wait for "Deploy to GitHub Pages" to get a green tick (about 1–2 minutes). If it ran before step 5 and failed, open it and click **Re-run all jobs**.
7. Your app is live at **`https://YOUR-USERNAME.github.io/heartspace/`**.

From now on, every change you commit to the code updates the website automatically.

> **If the `.github` folder didn't upload:** in your repository click **Add file → Create new file**, type `.github/workflows/deploy.yml` as the name, paste in the contents of that file from the zip, and click **Commit changes**.

## Before real people use it

This prototype keeps each person's account and data **only in their own browser** (localStorage). That's fine for a demo or a school project, but not for real users. Before launching:

- [ ] Fill in real, checked crisis numbers in `lib/config.js` for your country.
- [ ] Add a real login and database (for example Supabase or Firebase) with password reset.
- [ ] Remove the demo-session link.
- [ ] Have a mental-health professional review Nia's replies and the safety flow.
- [ ] Write a privacy policy and follow the data-protection law where you launch, especially for under-18s.

## Project layout

```
app/                    screens (one folder per page)
components/             shared pieces: menu bar, icons, Nia's avatar, breathing circle
lib/nia.js              Nia's brain: topics, replies, thinking traps, crisis check, summary
lib/config.js           crisis numbers, moods, topics, journal prompts
lib/store.js            saving data in the browser
lib/time.js             booking and session-time rules
.github/workflows/      publishes the site to GitHub Pages automatically
```

## License

MIT
