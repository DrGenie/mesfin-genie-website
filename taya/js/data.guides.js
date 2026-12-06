/* TAYA V17 content module.

   Everything here answers a question that stops a young person acting, rather
   than a question about which service to pick. Knowing the number was never
   the hard part. Ringing it is.

   Sources for the Kids Helpline statements are in docs/SERVICE_SOURCES.md.
   Where a service will not guarantee something, this file says so rather than
   reassuring a young person with something that might not be true. */

window.TAYAGuides = {

  /* ----------------------------------------------------------------
     1. What actually happens when you contact someone.
     ---------------------------------------------------------------- */
  whatHappens: {
    title: 'What actually happens if you ring',
    intro: 'Most people put this off because they do not know what they are walking into. Here is the real answer.',
    items: [
      {
        q: 'Do I have to know what to say?',
        a: 'No. You can start with "I do not really know how to explain this." Counsellors hear that constantly. They will ask you questions and you just answer them. You are not running the conversation.',
        icon: 'chat'
      },
      {
        q: 'Do I have to give my name?',
        a: 'Not at Kids Helpline. If you would rather not say who you are, that is fine. Some people give their name later once it feels less strange.',
        icon: 'shield'
      },
      {
        q: 'What happens in the first ten seconds?',
        a: 'With Kids Helpline you get a short recorded message explaining how it works, then you are put through to a counsellor who starts the conversation. You do not have to speak first.',
        icon: 'phone'
      },
      {
        q: 'Will they tell my parents?',
        a: 'Kids Helpline will not tell anyone what you talked about unless they believe you or someone else is in a life threatening situation. That exception is real and it applies everywhere, including at school and at the doctor. Outside that, what you say stays with them. You can also ask a counsellor to explain it before you tell them anything.',
        icon: 'people'
      },
      {
        q: 'Will it show up on the phone bill?',
        a: 'Kids Helpline say they have worked with the phone companies to keep calls private, and that in many cases it will not appear on the bill, but they cannot promise it. If that worries you, web chat does not touch the phone bill at all.',
        icon: 'info'
      },
      {
        q: 'Can I hang up?',
        a: 'Any time, for any reason, without explaining. Nobody rings you back demanding to know why. You can also ring again the next day and start over.',
        icon: 'tick'
      },
      {
        q: 'What if I start crying, or go blank?',
        a: 'Then you cry, or you go quiet, and the counsellor waits. This is not a test and there is no way to do it wrong. If talking out loud is too much right now, web chat exists for exactly this reason.',
        icon: 'heart'
      },
      {
        q: 'Do I have to be bad enough?',
        a: 'There is no bar to clear. Kids Helpline is for any young person, any reason, including "I am not sure this counts". Ringing early is the whole point.',
        icon: 'star'
      }
    ],
    footer: 'This describes Kids Helpline, because it is free, open all the time, and made for people your age. Other services work in similar ways, but you can always ask them at the start.'
  },

  /* ----------------------------------------------------------------
     2. Worried about a friend. Often how a young person arrives here.
     ---------------------------------------------------------------- */
  friend: {
    triageQuestion: 'What is happening?',
    triage: [
      { id: 'asked', icon: 'chat', label: 'They have told me they want help',
        response: 'That is the hardest part already done, and they trusted you with it. Now it is about making the next bit easy rather than doing it for them.',
        action: 'Help them find an option', go: 'youth' },
      { id: 'unsure', icon: 'info', label: 'They are not sure they want help',
        response: 'Do not push. Pushing usually makes people dig in. What works is staying around, saying you noticed, and leaving the door open. You can look at the options yourself and mention one when it fits.',
        action: 'See what I could show them', go: 'youth' },
      { id: 'secret', icon: 'shield', label: 'They asked me not to tell anyone',
        response: 'You can keep their business private and still get help if they are in danger. Those are not the same promise. Say so out loud, because keeping a secret about safety puts it all on you, and it is not yours to carry.',
        action: 'Talk to a trusted adult', go: null, opens: 'adult' },
      { id: 'worried', icon: 'alert', label: 'I am really worried about them',
        response: 'Then act now rather than waiting to be sure. You do not need proof and you do not need to be right. If there is danger this second, that is 000.',
        action: 'Get help now', go: null, opens: 'help', urgent: true }
    ],
    title: 'Worried about a friend',
    intro: 'Plenty of people end up on a page like this because of someone else, not themselves. That counts, and it is worth taking seriously.',
    urgent: {
      title: 'If they might not be safe right now',
      body: 'Do not sit on this and do not try to handle it by yourself. Tell an adult now, even if you promised you would not. If someone is in danger this second, ring 000. A friend being angry with you is survivable. The other thing is not.',
      actions: [
        { label: 'Call 000', tel: '000' },
        { label: 'Call Kids Helpline 1800 55 1800', tel: '1800551800' }
      ]
    },
    steps: [
      {
        title: 'Say something, even badly',
        body: 'You do not need the right words. "You have not seemed like yourself lately, are you alright?" is enough. Then stop talking and let them answer. Most people are relieved someone noticed.',
        script: 'You have seemed a bit off lately. I am not being nosy, I just wanted to check you are okay.'
      },
      {
        title: 'Listen, do not fix',
        body: 'You are not their counsellor and you are not supposed to be. You do not have to have answers. Sitting with someone while they say a hard thing out loud is genuinely one of the most useful things a person can do.'
      },
      {
        title: 'Do not promise to keep a secret about safety',
        body: 'If they ask you to promise not to tell anyone, you can say: "I will not go telling people your business, but if I think you are not safe I am going to get help, because I am not losing you." That is honest, and it is the right answer.',
        script: 'I am not going to tell people your business. But if I think you are in danger I will get help, because you matter more to me than you being annoyed at me.'
      },
      {
        title: 'Bring in an adult',
        body: 'This is bigger than a friendship. A school counsellor, a parent, a coach, any adult who will act. You can go with your friend, or you can go on your own if they will not. Telling someone is not betraying them.'
      },
      {
        title: 'Look after yourself as well',
        body: 'Carrying someone else\u2019s hard stuff is heavy, and it is normal for it to sit on you afterwards. You are allowed to ring Kids Helpline about a friend. Counsellors help people in exactly your position every single day.',
        script: 'My friend is going through something and I do not know what to do. Can I talk to you about it?'
      }
    ],
    tools: 'You can also run the four steps in this tool as if you were them, then show them the options. Sometimes handing someone a plan is easier than starting a conversation.'
  },

  /* ----------------------------------------------------------------
     3. Something to do right now.

        Deliberately small and deliberately honest. These are the things
        Australian youth services teach for getting through a spike. They
        are not treatment, and this section says so, because telling an
        anxious young person that breathing fixes anxiety is both untrue
        and a good way to make them feel like a failure when it does not.
     ---------------------------------------------------------------- */
  rightNow: {
    title: 'If you need something for the next ten minutes',
    caution: 'These do not fix anxiety and they are not a replacement for talking to someone. They take the edge off while you sort out the real thing.',
    items: [
      {
        title: 'Make the out breath longer than the in breath',
        body: 'In through your nose for four, out through your mouth for six or seven. Keep going for a minute or two. The long out breath is the part that does the work, so do not rush it.',
        icon: 'hourglass'
      },
      {
        title: 'Put your attention on the room',
        body: 'Name five things you can see, four you can hear, three you can touch. It sounds silly. It works because it gives your attention somewhere concrete to go while the spike passes.',
        icon: 'search'
      },
      {
        title: 'Change where you are',
        body: 'Stand up, walk to a different room, go outside, put your feet on grass. Moving your body somewhere else breaks the loop more reliably than trying to think your way out of it.',
        icon: 'route'
      },
      {
        title: 'Tell one person, even briefly',
        body: 'A text saying "having a rough one" to somebody who cares about you. You do not have to explain it or have a conversation. Being on your own with it is the part that makes it worse.',
        icon: 'chat'
      },
      {
        title: 'Talk to someone who is awake',
        body: 'Kids Helpline is open right now, at whatever time you are reading this. Being anxious at 2am is a completely legitimate reason to ring.',
        icon: 'phone',
        tel: '1800551800',
        telLabel: '1800 55 1800'
      }
    ],
    followUp: 'If this is happening a lot, it is worth doing the four steps in this tool and finding something ongoing. Getting through tonight and sorting it out properly are two different jobs.'
  },

  /* ----------------------------------------------------------------
     4. Getting help in another language, or without using a phone.
     ---------------------------------------------------------------- */
  access: [
    {
      name: 'If English is not your first language',
      body: 'Ring the Translating and Interpreting Service and ask them to call the service for you. They interpret the whole conversation. It is free.',
      phone: '131 450',
      tel: '131450',
      url: 'https://www.tisnational.gov.au/'
    },
    {
      name: 'If you are deaf, or hard of hearing, or find speaking difficult',
      body: 'The National Relay Service can connect you to any of these services. Ask them for the number you want.',
      phone: '133 677',
      tel: '133677',
      url: 'https://www.accesshub.gov.au/about-the-nrs'
    },
    {
      name: 'If you would rather not speak at all',
      body: 'Kids Helpline and eheadspace both have web chat, so you can type the whole thing. Web chat gets busy in the evenings, so ringing is usually faster if you can manage it.',
      phone: null,
      url: 'https://kidshelpline.com.au/get-help/webchat-counselling/'
    }
  ],


  /* ----------------------------------------------------------------
     6. What therapy actually is.

        A 13 year old is being asked to choose between services without
        knowing what any of them would involve. This is the missing
        description of the option, which is also an IPDAS qualifying
        criterion the tool previously did not meet.
     ---------------------------------------------------------------- */
  therapy: {
    title: 'What actually happens in therapy',
    intro: 'People get asked to choose between a psychologist, a counsellor and a program without anyone explaining what any of that involves. Here is the plain version.',
    items: [
      {
        q: 'What is anxiety, in normal words?',
        a: 'Your body has an alarm system for danger. Anxiety is that alarm going off when there is no actual danger, or going off much louder than the situation needs. It is not you being dramatic and it is not a character flaw. It is a system that has got too sensitive, and it can be turned down.',
        icon: 'info'
      },
      {
        q: 'What do you actually do in a session?',
        a: 'Mostly you talk, and they ask questions. The first session is mostly them getting the picture. After that you work on specific things: noticing what sets it off, testing whether the scary thought is actually true, and practising the thing you have been avoiding in small steps. You usually get something to try during the week.',
        icon: 'chat'
      },
      {
        q: 'What is CBT?',
        a: 'Cognitive behavioural therapy. It is the approach with the strongest evidence for anxiety in young people. The idea is that what you think, what you do and how you feel are hooked together, so changing the first two changes the third. It is practical rather than talking about your childhood.',
        icon: 'route'
      },
      {
        q: 'How long does it take?',
        a: 'Usually somewhere between six and twelve sessions, often weekly to start with. Most people notice something shifting before the end. It is not years, and it is not one appointment either.',
        icon: 'clock'
      },
      {
        q: 'What is a mental health treatment plan?',
        a: 'A form a GP fills in with you. It is not a diagnosis on your record forever, it is the paperwork that unlocks Medicare paying part of the cost of seeing a psychologist. Ask the GP for one specifically, because a short appointment will not cover it.',
        icon: 'form'
      },
      {
        q: 'What is the difference between a psychologist and a counsellor?',
        a: 'A psychologist has a longer, regulated training and can do formal assessment. A counsellor is usually quicker and cheaper to see and is very good for talking things through. For anxiety that is really getting in the way, a psychologist is the usual answer. For getting started, either is better than neither.',
        icon: 'people'
      },
      {
        q: 'What if I do not like them?',
        a: 'Then you change. How well you get on with the person matters more than their qualifications, and this is well known in the field, so nobody will be offended. You can ask your GP for someone different, and you do not have to explain why.',
        icon: 'tick'
      },
      {
        q: 'Do I have to talk about everything?',
        a: 'No. You can say "I do not want to talk about that yet" and a decent clinician will move on. The only thing they cannot leave is anything that means you or someone else is not safe.',
        icon: 'shield'
      }
    ],
    footer: 'None of this is a diagnosis and none of it says what you need. It is here so that when you pick something, you know what you are picking.'
  },

  /* ----------------------------------------------------------------
     7. What you are actually allowed to do.

        The tool asked repeatedly how much a young person wanted their
        family involved, and never once told them what they are entitled
        to. For a 12 to 15 year old "can I do this without my parents"
        is often the question that decides whether anything happens at
        all, so leaving it out was a real gap.

        SOURCES, checked August 2026:
          Better Health Channel (Victorian Government), young people and
            health services
          Youth Law Australia, your rights at the doctor, NSW
          Royal Children's Hospital Melbourne, Teen Health Info
          Raising Children Network, teen health care rights
          WA Health, independence, consent and confidentiality

        IMPORTANT: consent rules are not uniform across Australia and
        there is no single national age. Everything below is written as
        the general position with the variation stated, and every panel
        points to Youth Law Australia, which publishes state by state.
        This section should be checked by a clinician and by somebody
        with health law knowledge in each jurisdiction before it is put
        in front of participants.
     ---------------------------------------------------------------- */
  rights: {
    title: 'What you are allowed to do',
    intro: 'Nobody explains this, and it is usually the thing people most want to know. Here is the general position in Australia. Some of it depends on which state you are in.',
    items: [
      {
        q: 'Can I see a doctor without my parents?',
        a: 'Usually yes. No law stops you booking and attending on your own. What is not fixed is whether you can consent to treatment by yourself: there is no single national age, and the doctor decides whether you understand enough to make the decision. Around 14 and up, many young people can consent to straightforward things. From 16 it is generally accepted. If you are 14 or 15 a doctor may still want a parent involved, and you are allowed to say you would rather they were not.',
        icon: 'person',
        tip: 'Ring the practice first and say you want the appointment kept private. That is a normal request and reception hear it often.'
      },
      {
        q: 'Will the doctor tell my parents what I said?',
        a: 'If the doctor decides you are able to make your own decisions, they should not tell your parents what you talked about without your agreement. The exception is the one that applies everywhere: if they think you or someone else is not safe, they have to act. A good doctor will tell you first and work out with you how it happens.',
        icon: 'shield',
        tip: 'You can ask at the start: "If I tell you something, who else finds out?" Asking that is not rude, it is sensible.'
      },
      {
        q: 'I do not have my own Medicare card',
        a: 'You do not always need one. A practice can often use the number from your family card without seeing the card itself. From 15 you can apply for your own card without needing a parent to agree. Under 15 you can have one if a parent asks for it, or a copy of the family card to keep yourself.',
        icon: 'coin',
        action: 'Apply for a Medicare card',
        url: 'https://www.servicesaustralia.gov.au/how-to-enrol-and-get-started-with-medicare'
      },
      {
        q: 'Will it show up on my parents\u2019 Medicare statement?',
        a: 'This is the part that stops a lot of people, so here is the honest version. If you are on a family card, a parent may be able to see that you had an appointment and who with, but not what it was about. From around 14, Medicare will not release the details of your treatment to them. From 15 your own card keeps your claim history to yourself.',
        icon: 'info',
        tip: 'If this matters to you, the free services in this tool involve no Medicare claim at all, so nothing appears anywhere.'
      },
      {
        q: 'Which options need no permission from anyone?',
        a: 'Kids Helpline, eheadspace, BRAVE and your school wellbeing team can all be contacted by you, on your own, today. None of them need a parent to arrange it, a referral, or a Medicare card.',
        icon: 'check',
        tip: 'If getting a parent on board is the hard part, start with one of those and sort the rest out later.'
      },
      {
        q: 'Do I have to pay?',
        a: 'Not to get started. Everything in this tool marked free is genuinely free. Seeing a psychologist usually costs something even with Medicare help, and how much depends on whether the practice bulk bills. You are allowed to ask what it will cost before you book, and you should.',
        icon: 'coin',
        tip: 'Ask: "Do you bulk bill people my age?" A yes means no cost on the day.'
      }
    ],
    footer: 'This is general information, not legal advice, and the rules differ between states and territories. Youth Law Australia publishes the position for each one and it is free.',
    sourceLabel: 'Youth Law Australia, your state',
    sourceUrl: 'https://yla.org.au/',
    parentNote: 'For parents: your child gaining some privacy is not you being shut out. Australian and international evidence is consistent that young people disclose more, and seek help earlier, when they know part of the conversation is theirs. The safety exception never goes away.'
  },

  /* ----------------------------------------------------------------
     5. Parent guidance for the situation parents actually arrive in.
     ---------------------------------------------------------------- */
  parentHard: [
    {
      title: 'They will not talk to me',
      body: 'This is the most common version of this problem and it is not a sign you have failed. Try side by side rather than face to face, in the car or on a walk, where nobody has to hold eye contact. Ask smaller questions. "Rough day?" gets further than "we need to talk about your anxiety". And say plainly, once, that you will help whenever they are ready, then let it sit.'
    },
    {
      title: 'They do not want me to know the details',
      body: 'That is developmentally normal, and it is often the condition on which they will accept help at all. You can support the logistics, the booking, the driving, the paying, without being in the room. A young person who has some privacy is more likely to tell a clinician the truth, which is the point.'
    },
    {
      title: 'They refuse to go',
      body: 'Refusing a psychologist is not refusing all help. Ask which part they hate. If it is talking out loud, chat based options exist. If it is a stranger, someone at school may already be familiar. If it is you being there, offer to wait outside. BRAVE Self-Help can be started at home tonight with nobody watching.'
    },
    {
      title: 'I am worried and I do not know how worried to be',
      body: 'Ring Kids Helpline on 1800 55 1800 and talk it through. Parents and carers can use it about a young person, and you do not need to hand the phone over. If you think there is immediate danger, that is 000, and it is better to be wrong about that than late.'
    },
    {
      title: 'I am not coping with this either',
      body: 'Supporting an anxious teenager is genuinely draining, and doing it while worn out makes everything harder. Your own GP is a reasonable place to start, and the BRAVE parent program is built for exactly this.'
    }
  ]
};
