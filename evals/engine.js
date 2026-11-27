// Milo's message helper engine, copied word for word from js/app.js by evals/build-engine.js.
// It is what every visitor gets when no AI is connected, and it runs the crisis check before any AI call.
const FRIENDS=[
  ['Kabir Sethi','Moved cities for his first job','4 months ago','College'],['Riya Menon','Got through a rough first review at work','2 months ago','School'],
  ['Farhan Ali','Lives alone in a PG, just like you','6 months ago','Hostel'],['Sneha Iyer','Started her first job in Bengaluru','3 months ago','School'],
  ['Aditya Rao','Switched to remote work last year','8 months ago','College'],['Tanvi Joshi','Moved away from family at 22','5 months ago','Coaching class'],
  ['Rohit Nair','Made it through placement season','1 year ago','Hostel'],['Zoya Khan','Found her people through a run club','7 months ago','School'],
  ['Ishaan Gupta','Spent his first year in a new city','9 months ago','College'],['Pooja Reddy','Healed after a hard breakup','5 months ago','Internship']];

function createMilo(user = {}) {
  const S = Object.assign({ name: 'Aarav Sharma', city: 'Bengaluru', safety: 'Kabir Sethi' }, user);
  const first = n => n.split(' ')[0];
/* ===== Milo message helper engine =====
   Milo is not a chatbot. You pick a friend and a moment; Milo gives you 3 ways to start and 2 questions to ask.
   You edit them into your own words and send them to a person. Milo never sends anything and never holds a conversation.
   Safety: the optional line you type is checked for crisis words first, before any AI call. */
const CRISIS_RE=/\b(suicid\w*|kill (my ?self|me)|end(ing)? (it all|my life)|tak(e|ing) my (own )?life|want to die|wanna die|don'?t want to (live|be here|exist)|no reason to live|self[- ]?harm|hurt(ing)? my ?self|cut(ting)? my ?self|better off dead|can'?t go on)\b/i;
const MOMENTS=[['work','Rough day at work'],['lonely','Feeling a bit alone'],['home','Missing home'],['move','Still settling in'],['good','Good news to share'],['catchup','Just want to catch up'],['advice','Need some advice']];
const MOMENT_FRIEND={work:'Riya Menon',lonely:'Farhan Ali',home:'Tanvi Joshi',move:'Kabir Sethi',good:'Sneha Iyer',catchup:'Kabir Sethi',advice:'Aditya Rao'};
const STARTERS={
  work:[d=>`Hey {fn}, today at work was rough${d?': '+d:''}. You've been through a first job too. Got 10 minutes this week?`,
        d=>`{fn}! Random question: how did you get through your first few months at work? Having one of those weeks.`,
        d=>`Hey {fn}, long time! Work's been a lot lately and I thought of you. Call this weekend?`,
        d=>`{fn}, need a 5-minute vent with someone who gets it${d?' ('+d+')':''}. Free tonight or tomorrow?`],
  lonely:[d=>`Hey {fn}, it's been a while and I miss our chats. How are you, really?`,
        d=>`{fn}! Weekends here are quiet${d?' ('+d+')':''}. Free for a call on Saturday?`,
        d=>`Thinking of you today, {fn}. What's new with you?`,
        d=>`{fn}, remember our {from} days? I miss that. Can we catch up this week?`],
  home:[d=>`{fn}, missing home a lot today${d?': '+d:''}. Did that ever happen to you?`,
        d=>`Hey {fn}! Saw something that reminded me of home and of you. How's everyone?`,
        d=>`Miss the old days, {fn}. Video call this week?`,
        d=>`{fn}, how did you deal with missing home when you moved? Asking for me 😅`],
  move:[d=>`Hey {fn}! I finally moved to {city}${d?', and '+d:''}. You did this too. Any tips for the first month?`,
        d=>`{fn}, still figuring out groceries and commutes here. How long did it take you to settle?`,
        d=>`Long time, {fn}! New city, new job. Coffee or a call soon?`,
        d=>`{fn}, which part of moving was hardest for you? I'm in the middle of it now.`],
  good:[d=>`{fn}! ${d?'Guess what: '+d+'.':'I have some good news.'} You were the first person I wanted to tell 🎉`,
        d=>`Hey {fn}, small win today and it made me think of you. How are things on your side?`,
        d=>`{fn}!! Good news, and I want to celebrate. Call later?`,
        d=>`{fn}, today went really well${d?' ('+d+')':''}. Want to hear about it over a call?`],
  catchup:[d=>`Hey {fn}! It's been way too long. How have you been?`,
        d=>`{fn}, something reminded me of our {from} days today. What are you up to these days?`,
        d=>`Free for a 10-minute call this week, {fn}? Would love to catch up.`,
        d=>`{fn}! Still alive over here 😄 What's new with you?`],
  advice:[d=>`Hey {fn}, could I get your advice on something${d?' ('+d+')':''}? You've been through it.`,
        d=>`{fn}, you're the first person I thought of for this. Got 10 minutes this week?`,
        d=>`Quick one, {fn}: how did you handle it when you went through something like this?`,
        d=>`{fn}, can I ask you something? You always gave the best advice back in {from}.`]};
const QUESTIONS={
  work:['What helped you most in your first months at work?','How did you deal with a tough manager or review?','What do you wish someone had told you at your first job?'],
  lonely:['How did you find your people after you moved?','What does your usual weekend look like now?','Want to plan one thing to look forward to together?'],
  home:['What made a new city feel like home for you?','What do you miss most from back then?','How often do you get to go home?'],
  move:['What was the hardest part of your first month?','Any places or groups you would recommend?','How long before it stopped feeling new?'],
  good:['What is the best thing that happened to you this month?','When can we celebrate properly?','What are you looking forward to next?'],
  catchup:['What is keeping you busy these days?','Anything new you are excited about?','When are you next in town?'],
  advice:['What would you do differently if you did it again?','What helped more than you expected?','Who else should I ask about this?']};
function cleanDetail(t){ t=String(t||'').replace(/\s+/g,' ').trim().slice(0,120).replace(/[.!?\s]+$/,''); return t?t.charAt(0).toLowerCase()+t.slice(1):''; }
function pickN(arr,n){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a.slice(0,n); }
function friendFor(moment){ return FRIENDS.find(f=>f[0]===MOMENT_FRIEND[moment])||FRIENDS[0]; }
function crisisCard(){ return {crisis:true, text:`It sounds like you're carrying something really heavy. You deserve a real person with you right now. Please call Tele-MANAS on 14416 (free, 24/7 in India), or 112 if you're in immediate danger, and reach out to ${S.safety||'someone you trust'}.`}; }
function helperLocal({friend,moment,detail}){
  if(CRISIS_RE.test(String(detail||''))) return crisisCard();
  const m=STARTERS[moment]?moment:'catchup', f=FRIENDS.find(x=>x[0]===friend)||friendFor(m), d=cleanDetail(detail);
  const fill=s=>s.replace(/\{fn\}/g,first(f[0])).replace(/\{from\}/g,(f[3]||'college').toLowerCase()).replace(/\{city\}/g,S.city||'the city');
  let starters=pickN(STARTERS[m],3).map(fn=>fill(fn(d)));
  if(d && !starters.some(s=>s.includes(d))){ const w=STARTERS[m].map(fn=>fill(fn(d))).find(s=>s.includes(d)); if(w) starters[0]=w; }
  return {friend:f[0], starters, questions:pickN(QUESTIONS[m],2), why:`${first(f[0])} ${f[1].charAt(0).toLowerCase()+f[1].slice(1)}.`}; }

  return { help: helperLocal, isCrisis: t => CRISIS_RE.test(t), friendFor, MOMENTS };
}

module.exports = { createMilo, FRIENDS };
