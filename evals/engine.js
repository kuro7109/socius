// Milo's built-in reply engine, copied word for word from js/app.js so it can be tested outside the browser.
// It is what every visitor gets when the AI is unavailable, and it also runs the crisis check before any AI call.
const FRIENDS=[
  ['Kabir Sethi','Moved cities for his first job','4 months ago','College'],['Riya Menon','Got through a rough first review at work','2 months ago','School'],
  ['Farhan Ali','Lives alone in a PG, just like you','6 months ago','Hostel'],['Sneha Iyer','Started her first job in Bengaluru','3 months ago','School'],
  ['Aditya Rao','Switched to remote work last year','8 months ago','College'],['Tanvi Joshi','Moved away from family at 22','5 months ago','Coaching class'],
  ['Rohit Nair','Made it through placement season','1 year ago','Hostel'],['Zoya Khan','Found her people through a run club','7 months ago','School'],
  ['Ishaan Gupta','Spent his first year in a new city','9 months ago','College'],['Pooja Reddy','Healed after a hard breakup','5 months ago','Internship']];

function createMilo(user={}){
  const S=Object.assign({name:'Aarav Sharma',safety:'Kabir Sethi',lastMood:null},user);
  const first=n=>n.split(' ')[0];
  const save=()=>{};
/* ===== Milo conversation engine =====
   Rules: reflect -> validate -> one gentle question -> small lift. Listen first; only offer a person after a few
   messages, always optional. Remember the conversation. Never forceful. Safety always first. */
const CRISIS_RE=/\b(suicid\w*|kill (my ?self|me)|end(ing)? (it all|my life)|tak(e|ing) my (own )?life|want to die|wanna die|don'?t want to (live|be here|exist)|no reason to live|self[- ]?harm|hurt(ing)? my ?self|cut(ting)? my ?self|better off dead|can'?t go on)\b/i;
function crisisReply(){ return `I'm really sorry you're carrying this much pain, and I'm so glad you told me. You deserve a real person with you right now. Please call Tele-MANAS on 14416 (free, 24/7 in India), or 112 if you're in immediate danger, and reach out to ${S.safety||'someone you trust'}. I'm right here too, but please don't go through this alone.`; }
function miloMem(){ S.miloMem=S.miloMem||{turns:0,awaiting:null,offer:null,nudgedAt:-99,used:[],topic:null,mood:null}; return S.miloMem; }
const NEG_WORDS=/\b(not|no|never|isn'?t|aren'?t|wasn'?t|don'?t|doesn'?t|didn'?t|no longer|hardly|barely)\s+(\w+\s+){0,2}$/i;
const MOOD_RULES=[
  ['better',/\b(feel(ing)? (a (bit|little|lot) )?better|not (feeling )?(sad|lonely|down|low|anxious|stressed) any ?more|(i'?m|i am|feeling) (okay|ok|fine|good) now|cheered up|that helped|feel lighter)\b/i,false],
  ['sad',/\b(not (feeling )?(good|great|okay|ok|well|fine|alright)|sad|down|low|upset|unhappy|depress(ed|ing)?|crying|cried|tears|heartbroken|miserable|hurt(ing)?|empty|blue|gloomy|awful|terrible|horrible|broken|hopeless|bad day|rough day|broke up|break ?up|dumped|got fired|lost my|failed|rejected|ghosted|left on read|shouted at|yelled at|insulted)\b/i,true],
  ['lonely',/\b(lonely|alone|isolated|no friends|(no ?one|nobody)( \w+)? (to talk|cares|gets|understands)|left out|by myself|no one around)\b/i,true],
  ['anxious',/\b(anxious|anxiety|nervous|scared|afraid|worried|worry|panic\w*|overthink\w*|racing|awkward|shy|uneasy|on edge)\b/i,true],
  ['angry',/\b(angry|mad|furious|annoyed|irritated|frustrat\w+|pissed|fed up|hate (this|it|everything))\b/i,true],
  ['stressed',/\b(stress\w*|overwhelm\w*|pressure|burn(ed|t)? ?out|too much (work|to do)|deadline\w*|swamped|exhausting week)\b/i,true],
  ['tired',/\b(tired|exhausted|drained|can'?t sleep|insomnia|sleepy|no energy|worn out)\b/i,true],
  ['missing',/\b(miss(ing)?|homesick)\b/i,true],
  ['bored',/\b(bored|boring|nothing to do)\b/i,true],
  ['happy',/\b(happy|great|amazing|awesome|good news|excited|promoted|passed|got (the|a) job|won|proud|good day|so good|wonderful|yay)\b/i,true],
  ['grateful',/\b(thank(s| you)?|thx|ty|grateful|appreciate)\b/i,false],
];
const TOPICS=[
  ['work',/\b(work|job|office|boss|manager|review|colleague|team|deadline|meeting)\b/i,' at work'],
  ['study',/\b(exam|college|studies|study|assignment|marks|grades|placement|semester|class)\b/i,' with your studies'],
  ['love',/\b(breakup|broke up|ex\b|girlfriend|boyfriend|partner|relationship|crush)\b/i,''],
  ['family',/\b(family|mom|mum|mother|dad|father|parents|sister|brother|home(town)?)\b/i,' with family'],
  ['friends',/\b(friend|friends|group chat|nobody replies|no one replies|ignored|left on read|ghosted)\b/i,' with friends'],
  ['alone',/\b(pg|live alone|living alone|by myself|my room)\b/i,' on your own'],
  ['move',/\b(new city|moved|bengaluru|bangalore|relocat\w+|pg\b|flat|room)\b/i,' in a new city'],
  ['health',/\b(sick|ill|fever|health|pain|hospital)\b/i,' with your health'],
  ['money',/\b(money|rent|salary|loan|broke)\b/i,' with money'],
];
function detectMood(t){ const q=t.toLowerCase(); let best=null;
  for(const [m,re,checkNeg] of MOOD_RULES){ const mt=q.match(re); if(!mt) continue;
    if(checkNeg && !/^not /.test(mt[0]) && NEG_WORDS.test(q.slice(0,mt.index))){ if(['sad','lonely','anxious','stressed','angry'].includes(m)){ best=best||{mood:'better'}; } continue; }
    best={mood:m}; break; }
  const intense=/\b(very|so|really|extremely|super|terribly|completely|totally)\b|!{2,}/i.test(q)||/[A-Z]{4,}/.test(t);
  const top=TOPICS.find(([k,re])=>re.test(q));
  return {mood:best?best.mood:null,intense,topic:top?top[0]:null,tp:top?top[2]:''}; }
const NEGATIVE=['sad','lonely','anxious','angry','stressed','tired','missing'];
const FRIEND_FOR={work:'Riya Menon',study:'Rohit Nair',love:'Pooja Reddy',family:'Tanvi Joshi',move:'Kabir Sethi',alone:'Farhan Ali',friends:'Zoya Khan',lonely:'Farhan Ali'};
const L={
  sad:{r:['I\'m really sorry you\'re feeling this way{t}.','That sounds like a heavy day{t}.','Oh {n}, that sounds really hard{t}.'],ri:['That sounds really painful{t}, {n}.','I\'m so sorry, that sounds like a lot to hold{t}.'],
    v:['It\'s okay to feel this way; you don\'t have to put on a brave face here.','Sad days are allowed. Nothing is wrong with you for feeling this.','Whatever brought this on, your feelings make sense.'],
    q:['Do you want to tell me what happened?','What\'s been weighing on you the most?','Has it been building up for a while, or did something happen today?'],aw:'story'},
  lonely:{r:['Feeling lonely is really hard{t}.','That kind of lonely feeling can sit really heavy.','I\'m sorry you\'re feeling so alone{t}.'],
    v:['It doesn\'t mean anything is wrong with you; it just means you need connection, like everyone does.','So many people feel this, even when it looks like they don\'t.'],
    q:['When do you feel it the most: evenings, weekends, or all the time?','Has it felt like this for a while?'],aw:'story'},
  anxious:{r:['That sounds stressful, and I can tell it\'s sitting on your mind.','Feeling nervous like that is really uncomfortable.'],
    v:['Your mind is trying to protect you; it\'s a very normal feeling.','It makes sense to feel uneasy about something that matters to you.'],
    q:['What\'s the part you\'re most worried about?','What\'s the worst-case thought that keeps coming up?'],aw:'story'},
  angry:{r:['That sounds really frustrating{t}.','Ugh, I can hear how annoyed you are.'],
    v:['You\'re allowed to be angry about that.','Anyone would be upset in that situation.'],
    q:['Do you want to vent about it? I\'m listening, no judgement.','What happened?'],aw:'story'},
  stressed:{r:['That sounds like a lot on your plate{t}.','No wonder you feel stretched thin{t}.'],
    v:['Feeling overwhelmed doesn\'t mean you\'re failing; it means you\'re carrying a lot.','Anyone would feel the pressure with that much going on.'],
    q:['What\'s the one thing stressing you most right now?','What\'s taking up most of your energy?'],aw:'story'},
  tired:{r:['You sound really worn out.','That kind of tired goes all the way down, doesn\'t it?'],
    v:['Being tired makes everything feel heavier than it is.','Your body might be asking for a little care.'],
    q:['Have you had a chance to rest at all today?','Has sleep been hard lately?'],aw:'comfort'},
  missing:{r:['Missing them that much shows how much they mean to you.','That ache of missing someone is so real.'],
    v:['Distance is hard, and it\'s okay to feel it.','That kind of love doesn\'t fade just because they\'re far.'],
    q:['Who are you missing the most right now?','What do you miss most about them?'],aw:'story'},
  bored:{r:['Ah, one of those slow, empty-feeling evenings.','Boredom can sneak up on you, can\'t it?'],v:[''],
    q:['Want a couple of ideas, or would you rather just chat for a bit?','What usually makes an evening feel good for you?'],aw:'comfort'},
  happy:{r:['Yay, I love hearing that, {n}! 😊','That\'s wonderful, {n}!','Oh, that makes my tail wag!'],v:[''],
    q:['What made it so good?','Tell me everything, what happened?'],aw:'share'},
  better:{r:['That\'s so good to hear, {n}. I\'m really glad it eased up.','Aww, I\'m so happy you\'re feeling a bit better.'],v:[''],
    q:['What do you think helped?','Is there anything that made the difference today?'],aw:'helped'},
  grateful:{r:['Anytime, {n}. I\'m always here when you need me. 🐾','You\'re so welcome. I\'m really glad we talked.'],v:[''],q:[''],aw:null},
};
const STORY_R=['Thank you for telling me. That\'s a lot to deal with.','No wonder you\'ve been feeling this way.','That sounds really tough, {n}.'];
const STORY_V=['Anyone in your place would feel it too.','You\'re handling more than people probably see.','It makes complete sense that it\'s affecting you.'];
const STORY_Q=['How are you holding up right now?','What would feel even a little comforting right now?','How is it sitting with you now that you\'ve said it out loud?'];
const STORY_BY={missing:{r:['That sounds so special. No wonder you miss it this much.','Those little things are what we miss the most, aren\'t they?'],q:['When did you last get to talk to them?','Would hearing their voice tonight feel nice?']},
  happy:{r:['That\'s honestly so lovely.'],q:['How are you going to celebrate?']},
  angry:{r:['Ugh, that would annoy anyone.','Honestly, that\'s not fair to you.'],q:['How are you feeling about it now that you\'ve let it out?','Has this happened before?']}};
const ADVICE={sad:'There\'s no rush to fix it. For tonight, maybe something small and kind for yourself: food you like, a shower, an early night. Feelings this big usually soften a little with time and people around you.',
  lonely:'Maybe start really small, like one message to someone you used to be close to, or one place you could go where people share an interest. Only when you feel ready.',
  anxious:'One thing that often helps: write down the worry, then one tiny step you can control. And a few slow breaths, in for 4 and out for 6.',
  stressed:'Maybe pick just the one thing that matters most for tomorrow and let the rest wait. Short breaks count too.',
  angry:'It might help to let it cool a little before deciding anything. When you\'re ready, saying calmly how it made you feel usually lands better than the anger itself.',
  missing:'A short voice note or a video call tonight can feel really close. Even a photo saying "thinking of you" counts.',
  tired:'Maybe try putting the phone away a bit earlier tonight, with dim lights and something calm. Rest is not lazy.'};
const COMFORT=['If you want, something small might help a bit: a warm drink, a few slow breaths, or a song you love. No pressure at all.','Maybe be a little gentle with yourself tonight; a short walk or an early night can make tomorrow feel lighter.','Sometimes a tiny thing helps, like stepping outside for two minutes or texting a funny meme to someone. Only if it feels right.'];
const LIFT=['I\'m really glad you told me.','Thank you for trusting me with this.','I\'m right here with you.','You\'re not alone in this.'];
function pickFresh(arr,mem){ const opts=arr.filter(x=>x&&!mem.used.includes(x)); const p=(opts.length?opts:arr.filter(Boolean))[Math.floor(Math.random()*(opts.length||arr.filter(Boolean).length||1))]||''; if(p){ mem.used.push(p); mem.used=mem.used.slice(-40); } return p; }
function fill(s,d){ return s.replace('{n}',first(S.name||'friend')).replace('{t}',d.tp||''); }
function nudgeFor(mem,d){ if(!(NEGATIVE.includes(mem.mood||'') && mem.moodAt!=null && mem.turns-mem.moodAt>=2 && mem.turns-mem.nudgedAt>=5)) return '';
  const name=FRIEND_FOR[d.topic||mem.topic]||FRIEND_FOR[mem.mood]; const f=name&&FRIENDS.find(x=>x[0]===name); if(!f) return '';
  mem.nudgedAt=mem.turns; mem.offer='chat:'+f[0]; mem.offerAt=mem.turns;
  return `\n\nOnly if you feel like it: ${first(f[0])} ${f[1].charAt(0).toLowerCase()+f[1].slice(1)}, so they might really get what this feels like. No rush at all.\nACTION: chat:${f[0]}`; }
function localReply(text){ const mem=miloMem(); const q=text.toLowerCase().trim(); mem.turns++; if(mem.offer && mem.turns-(mem.offerAt||0)>1) mem.offer=null;
  if(CRISIS_RE.test(q)){ mem.awaiting=null; return crisisReply(); }
  mem.facts=mem.facts||{};
  const cap=w=>w.charAt(0).toUpperCase()+w.slice(1);
  let fm=text.match(/\bmy ((?:best |close |old )?[a-z]+)(?:'s|s)? name is ([a-z][a-z'-]*)/i)||text.match(/\bmy ((?:best |close |old )?[a-z]+) is called ([a-z][a-z'-]*)/i);
  let fm2=!fm&&text.match(/\b([A-Z][a-z'-]+) is my ((?:best |close |old )?[a-z]+)\b/);
  if(fm2) fm=[0,fm2[2],fm2[1]];
  if(fm && !/^(life|mind|day|week|job|work|head|heart)$/i.test(fm[1])){ const who=fm[1].toLowerCase(), nm=cap(fm[2]); mem.facts[who]=nm; mem.awaiting='story';
    return pickFresh([`${nm}, got it. I'll remember that. How do you and ${nm} know each other?`,`Nice, ${nm}! I'll remember. What's ${nm} like?`],mem); }
  const nmQ=text.match(/\b(?:what(?:'s| is| was)|do you (?:know|remember)|tell me) my ((?:best |close |old )?[a-z]+?)(?:'s|s)? name\b/i)||text.match(/\bwho(?:'s| is) my ((?:best |close |old )?[a-z]+)\b/i);
  if(/\bwhat(?:'s| is) my name\b/i.test(text)) return `You're ${first(S.name||'friend')}! 🐾`;
  if(nmQ){ const who=nmQ[1].toLowerCase(); const hit=mem.facts[who]||Object.entries(mem.facts).find(([k])=>k.includes(who)||who.includes(k))?.[1];
    return hit?`Your ${who}'s name is ${hit}. 🐾 How is ${hit} doing these days?`:`You haven't told me your ${who}'s name yet. What is it? I'd love to know.`; }
  if(/^(how are you|how r u|how are u|how're you|how is it going|hows it going|how's it going|what'?s up|sup)\b/.test(q)){ mem.awaiting='mood'; return pickFresh([`I'm doing well, thanks for asking, ${first(S.name||'friend')}! My tail's wagging. 🐾 How are you feeling today?`,`Happy to see you! I'm good. How about you, how's your day been?`],mem); }
  const d=detectMood(text); if(d.topic) mem.topic=d.topic;
  const short=q.replace(/[.!?]/g,'').trim();
  // short answers depend on what Milo asked last
  if(/^(yes|yeah|yep|sure|ok(ay)?|okk|haan|ha|please|why not)$/.test(short) && mem.offer && mem.turns-(mem.offerAt||0)<=1){ const a=mem.offer; mem.offer=null; return `Lovely. I'll be right here if you want to come back and talk after. 🐾\nACTION: ${a}`; }
  if(/^(yes|yeah|yep|sure|ok(ay)?|okk|haan|ha|hmm yes)$/.test(short)) return pickFresh(['Okay. Take your time, I\'m listening.','I\'m here. Tell me more whenever you\'re ready.'],mem);
  if(/\b(what (do|should|can) i do|any (advice|tips|ideas)|how (do|can) i (cope|deal|handle|stop|feel better)|help me|what now|ideas)\b/.test(q) && (mem.mood||d.mood)){ const m=d.mood||mem.mood; mem.awaiting='comfort';
    return (ADVICE[m]||ADVICE.sad)+' '+pickFresh(['Does any of that feel doable?','Would any of that feel okay for you?'],mem); }
  if(/^(no|nah|nope|not now|maybe later|later|nahi)$/.test(short)){ mem.offer=null; return pickFresh(['That\'s completely okay. We can just talk, or sit quietly for a bit. I\'m here.','No pressure at all. I\'m happy to just listen.'],mem); }
  if(/^(i ?don'?t know|idk|not sure|dunno|no idea|hmm+|meh)$/.test(short)) return pickFresh(['That\'s okay, you don\'t need the right words. Even "it\'s just a lot" is enough.','That\'s alright. Sometimes feelings don\'t come with labels. Want to tell me a little about your day instead?'],mem);
  if(/^(hi|hey|hello|hii+|heyy+|yo|namaste|good (morning|evening|night))\b/.test(q) && !d.mood){
    const lm=S.lastMood; mem.awaiting='mood';
    if(lm&&['sad','worried','angry'].includes(lm)) return `Hey ${first(S.name)}, it's good to see you. Earlier you said you were feeling ${({sad:'sad',worried:'worried',angry:'upset'})[lm]}. How are you doing now?`;
    return pickFresh([`Hey ${first(S.name)}! It's really good to see you. How are you feeling today, honestly?`,`Hi ${first(S.name)}! 🐾 How's your day been treating you?`],mem); }
  if(/\b(you('re| are) my (only |best )?friend|only (talk|talking) to you|love you milo|just you|you understand me)\b/.test(q)) return `I'm really glad I can be here for you, and I'll always listen. I'd also love for you to have people who can laugh with you and hug you back. Would you like to tell me about someone you used to feel close to?`;
  if(/\b(what can you do|how does this work|help me use|who are you)\b/.test(q)) return `I'm Milo, your guide in Socius. I'm here to listen, help you feel a bit lighter, and when you're ready, help you reconnect with people who get it. You can also ask me to "open my report" or "go to clans".`;
  if(mem.awaiting==='helped' && !NEGATIVE.includes(d.mood)){ mem.awaiting=null; return pickFresh(['That\'s really worth remembering for the next hard day. I\'m proud of you for getting through it.','I love that. You got yourself through this, and that counts.'],mem)+' '+pickFresh(['How would you like the rest of your day to go?','Anything nice planned for later?'],mem); }
  const same=d.mood && d.mood===mem.mood && NEGATIVE.includes(d.mood) && mem.awaiting!=='mood';
  if(d.mood && L[d.mood] && !same){ const T=L[d.mood]; if(NEGATIVE.includes(d.mood)&&!NEGATIVE.includes(mem.mood||'')) mem.moodAt=mem.turns; if(!NEGATIVE.includes(d.mood)) mem.moodAt=null; mem.mood=d.mood; mem.awaiting=T.aw;
    const r=fill(pickFresh(d.intense&&T.ri?T.ri:T.r,mem),d), v=pickFresh(T.v,mem), qq=pickFresh(T.q,mem);
    let out=[r,v,qq].filter(Boolean).join(' ');
    if(d.mood==='anxious'&&d.intense) out+=' If it helps right now, try one slow breath with me: in for 4, out for 6.';
    if(d.mood==='happy'&&mem.turns>=3&&!mem.sharedNudge){ mem.sharedNudge=true; out+=`\n\nGood news grows when it's shared. If you feel like it, tell someone who'd love to hear it.\nACTION: chat:${FRIENDS[0][0]}`; return out; }
    return withNudge(out,mem,d,qq); }
  if(!d.mood && d.topic==='love'){ if(!NEGATIVE.includes(mem.mood||'')) mem.moodAt=mem.turns; mem.mood='sad'; mem.awaiting='story'; return pickFresh(['Oh {n}, I\'m so sorry. That really hurts.'],mem).replace('{n}',first(S.name||'friend'))+' '+pickFresh(['However you\'re feeling about it is okay.'],mem)+' '+pickFresh(['How are you holding up?','Do you want to talk about what happened?'],mem); }
  // no clear mood: respond to what Milo was waiting for
  if((mem.awaiting==='story'||mem.awaiting==='comfort') && !NEGATIVE.includes(mem.mood||'') && !same){ mem.awaiting='open';
    return pickFresh(['That\'s lovely to hear.','Oh, nice!','I love that.'],mem)+' '+pickFresh(['Tell me more?','What do you two like doing together?','How has your week been otherwise?'],mem); }
  if(mem.awaiting==='story'||same){ mem.awaiting='comfort'; const B=STORY_BY[mem.mood]||{}; const qq=pickFresh(B.q||STORY_Q,mem);
    return withNudge([fill(pickFresh(B.r||STORY_R,mem),d),B.r?'':pickFresh(STORY_V,mem),qq].filter(Boolean).join(' '),mem,d,qq); }
  if(mem.awaiting==='comfort'){ mem.awaiting='open'; const ec=/\b(hurt|hurts|pain|painful)\b/.test(q)?'I know, it really hurts. ':/\b(yes|yeah|true|exactly)\b/.test(q)?'I hear you. ':''; const nd=nudgeFor(mem,d); return nd? ec+pickFresh(LIFT,mem)+nd : ec+pickFresh(COMFORT,mem)+' '+pickFresh(LIFT,mem); }
  if(mem.awaiting==='share'){ mem.awaiting=null; return pickFresh(['That\'s honestly so lovely. You deserve days like this.','I love that for you! Moments like these are worth remembering.'],mem)+' '+pickFresh(['What would make tomorrow good too?','Who else would be happy to hear about it?'],mem); }
  if(mem.awaiting==='mood'){ mem.awaiting='story'; return pickFresh(['Thanks for telling me. How has the week been feeling overall?','Got it. Is anything on your mind today?'],mem); }
  mem.awaiting='story';
  return [pickFresh(['Thanks for sharing that with me, {n}.','I\'m listening.','I hear you.'],mem).replace('{n}',first(S.name)),pickFresh(['How are you feeling about it?','Tell me a bit more, what\'s been on your mind?','How has that been for you?'],mem)].join(' '); }
function withNudge(out,mem,d,qq){ const nd=nudgeFor(mem,d); if(!nd) return out; return (qq&&out.endsWith(qq)?out.slice(0,-qq.length).trim():out)+nd; }

  return {reply:localReply, isCrisis:t=>CRISIS_RE.test(t), detectMood, state:()=>miloMem()};
}

module.exports={createMilo, FRIENDS};
