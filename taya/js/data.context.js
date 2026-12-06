/* TAYA V19 - context, equity and reach.

   THE DESIGN DECISION THAT MATTERS MOST IN THIS FILE
   --------------------------------------------------
   Asking what the anxiety is about could easily contaminate the preference
   ranking, which is the part the discrete choice experiment will estimate. So
   it does not. Context never reorders the main list and never changes a match
   percentage. It adds a clearly separated block of extra things worth knowing,
   labelled with why it appeared.

   That keeps the DCE clean and still gets a bullied 13 year old to eSafety,
   which is the single most actionable route in Australia for that problem and
   was entirely missing until now. */

window.TAYAContext = {

  VERIFIED_ON: '25 August 2026',

  /* ----------------------------------------------------------------
     1. What is it about. Optional, skippable, multiple choice.
     ---------------------------------------------------------------- */
  question: 'What is most of it about?',
  why: 'This does not change your options or your match scores. It just adds a few extra things that are worth knowing for that particular thing.',
  optional: 'You can skip this, or pick more than one.',

  contexts: [
    { id: 'school',  label: 'School', hint: 'Classes, tests, going in, teachers', icon: 'school' },
    { id: 'friends', label: 'Friends or people at school', hint: 'Falling out, being left out, being picked on', icon: 'people' },
    { id: 'online',  label: 'Something online', hint: 'Messages, posts, photos, games', icon: 'globe' },
    { id: 'family',  label: 'Home or family', icon: 'home' },
    { id: 'body',    label: 'My body or health', icon: 'heart' },
    { id: 'identity', label: 'My gender or who I like', icon: 'heart' },
    { id: 'unsure',  label: 'Everything, or I am not sure', icon: 'info' }
  ],

  /* Extra routes, shown in their own block and never mixed into the ranking. */
  extras: {
    school: [
      {
        name: 'Talk to the school about the anxiety itself',
        body: 'If getting to school is the hard part, schools can change things. Late starts, a quiet room, sitting a test somewhere else, a pass to leave class. Ask the wellbeing coordinator or year adviser what is possible. They do this more often than you would think.',
        action: 'About school wellbeing support',
        url: 'https://www.studentwellbeinghub.edu.au/'
      },
      {
        name: 'Missing a lot of school is a solvable problem',
        body: 'If you have stopped going, or nearly stopped, that is common with anxiety and it gets harder the longer it goes on. Getting back usually works better in steps than all at once, and a GP or a school counsellor can help set that up.',
        action: 'How to talk to a GP',
        url: 'https://www.healthdirect.gov.au/talking-to-your-doctor-gp-about-mental-health'
      }
    ],
    friends: [
      {
        name: 'If you are being bullied at school',
        body: 'Schools in every Australian state have to act on bullying. You can report it without standing up in front of anyone, usually by email or to any teacher you trust. Write down what happened and when, because it makes it much harder to dismiss.',
        action: 'Bullying, No Way',
        url: 'https://bullyingnoway.gov.au/'
      },
      {
        name: 'Kids Helpline is good at this one specifically',
        body: 'Friendship stuff can feel too small to ring about. It is not. It is one of the most common things young people contact them about.',
        phone: '1800 55 1800',
        tel: '1800551800',
        url: 'https://kidshelpline.com.au/'
      }
    ],
    online: [
      {
        name: 'eSafety can make platforms take it down',
        body: 'If someone is posting or sending things about you and you are under 18, this is not just something to put up with. Report it to the app or site first, because that is usually fastest and it is also required before the next step. If they will not remove it, report it to eSafety, who can legally direct them to.',
        action: 'Report cyberbullying to eSafety',
        url: 'https://www.esafety.gov.au/key-topics/cyberbullying/report-cyberbullying',
        secondaryAction: 'How to report on each app',
        secondaryUrl: 'https://www.esafety.gov.au/key-topics/esafety-guide'
      },
      {
        name: 'Save the evidence before you block anyone',
        body: 'Screenshot it, including the username and the date. Once you block someone or they delete a post, it is much harder to prove what happened. You do not have to look at it again, just keep it somewhere.',
        action: 'What eSafety needs from you',
        url: 'https://www.esafety.gov.au/report/what-you-can-report-to-esafety'
      },
      {
        name: 'If someone has shared a photo of you, or is threatening to',
        body: 'This has its own reporting route and you can report it straight away without going to the platform first. If someone is blackmailing you over an image and you are under 18, the fastest help is the Australian Centre to Counter Child Exploitation. You are not in trouble. The person doing it is.',
        action: 'Image based abuse help',
        url: 'https://www.esafety.gov.au/key-topics/image-based-abuse'
      }
    ],
    family: [
      {
        name: 'If home is not safe',
        body: 'If someone at home is hurting you or frightening you, that is a different kind of help and it is available right now. You can ring 1800RESPECT any time, and you do not have to have decided anything before you call.',
        phone: '1800 737 732',
        tel: '1800737732',
        url: 'https://www.1800respect.org.au/'
      },
      {
        name: 'You can get help without your family arranging it',
        body: 'Kids Helpline does not need a parent to set it up. A school counsellor usually does not either. If your family is part of what is hard, you are still allowed to get help.',
        phone: '1800 55 1800',
        tel: '1800551800',
        url: 'https://kidshelpline.com.au/'
      }
    ],
    body: [
      {
        name: 'Start with a GP',
        body: 'Anxiety can come with real physical stuff, and some physical things can look like anxiety. A GP can check both, which is worth doing rather than guessing.',
        action: 'How to talk to a GP',
        url: 'https://www.healthdirect.gov.au/talking-to-your-doctor-gp-about-mental-health'
      },
      {
        name: 'If it is about food, eating or how your body looks',
        body: 'That has its own specialist support, and reaching them early makes a real difference.',
        phone: '1800 33 4673',
        tel: '1800334673',
        url: 'https://butterfly.org.au/'
      }
    ],
    identity: [
      {
        name: 'QLife',
        body: 'Free, anonymous peer support with someone LGBTIQ+ who gets it. You can talk about sexuality, gender, your body, your family, or just that you are not sure yet. You do not have to have worked anything out first, and you do not have to label yourself.',
        phone: '1800 184 527',
        tel: '1800184527',
        action: 'Open QLife',
        url: 'https://qlife.org.au/'
      },
      {
        name: 'Minus18',
        body: 'A national organisation run by and for LGBTQIA+ young Australians. Articles, videos and a directory of youth groups around the country, some of them for people as young as 12.',
        action: 'Open Minus18',
        secondaryAction: 'Find a youth group',
        secondaryUrl: 'https://www.minus18.org.au/youth-directory/',
        url: 'https://www.minus18.org.au/'
      },
      {
        name: 'Ask headspace for someone who gets it',
        body: 'headspace has LGBTIQA+ specific support, and you can ask a centre for a worker who is comfortable with this before you book. Asking that question is completely normal and it saves you explaining yourself later.',
        action: 'Open headspace',
        url: 'https://headspace.org.au/'
      },
      {
        name: 'If home is not a safe place to be yourself',
        body: 'That is a real and serious thing, not you being difficult. Kids Helpline can talk it through with you any hour of the day, and QLife can too.',
        phone: '1800 55 1800',
        tel: '1800551800',
        url: 'https://kidshelpline.com.au/'
      }
    ],
    unsure: [
      {
        name: 'Not being able to name it is normal',
        body: 'You do not have to work out what it is about before you talk to someone. That is usually something you figure out during the conversation, not before it. "I do not really know, it is just everything" is a completely fine way to start.',
        phone: '1800 55 1800',
        tel: '1800551800',
        url: 'https://kidshelpline.com.au/'
      }
    ]
  },

  /* ----------------------------------------------------------------
     2. Where you live. Self reported on purpose.

        A proper Modified Monash Model or ASGS remoteness classification
        needs the official postcode dataset, which this build does not
        ship because an invented lookup table would be worse than asking.
        See docs/EQUITY.md for how to add the real one.
     ---------------------------------------------------------------- */
  remoteness: {
    question: 'Where do you live?',
    why: 'Some options only exist in bigger places. This stops the tool suggesting something that is a three hour drive away.',
    options: [
      { id: 'metro',    label: 'A city or a big suburb' },
      { id: 'regional', label: 'A regional town' },
      { id: 'remote',   label: 'A small town, or a long way from one' },
      { id: 'skip',     label: 'Rather not say' }
    ],
    notes: {
      regional: {
        title: 'What this changes',
        body: 'Regional towns often have a headspace centre but fewer psychologists, and waits can be longer. Video appointments are worth asking about even for services that mostly work in person. Every phone option in this tool works exactly the same wherever you are.'
      },
      remote: {
        title: 'What this changes',
        body: 'If there is no centre near you, the phone and online options are not a second best, they are the main way this works. A GP can arrange a psychologist by video under Medicare. Your local Aboriginal Community Controlled Health Organisation, if there is one, may have a social and emotional wellbeing team.',
        extra: {
          name: 'Video appointments with a psychologist',
          body: 'Medicare covers psychology by video with a mental health treatment plan from a GP. Ask the GP for this specifically if travel is the problem.',
          action: 'How to talk to a GP',
          url: 'https://www.healthdirect.gov.au/talking-to-your-doctor-gp-about-mental-health'
        }
      }
    }
  },

  /* ----------------------------------------------------------------
     3. Culturally specific pathways.

        These are offered, never assumed. Nothing about identity is
        inferred from a postcode, and nothing is logged in study mode.
     ---------------------------------------------------------------- */
  cultural: {
    prompt: 'Some people want support from their own community. These are here if you want them.',

    firstNations: {
      id: 'first-nations',
      label: 'Aboriginal and Torres Strait Islander',
      title: 'Support from mob',
      intro: 'These are run by and for Aboriginal and Torres Strait Islander people. You can use them instead of, or alongside, anything else in this tool.',
      items: [
        {
          name: '13YARN',
          body: 'Yarn with an Aboriginal or Torres Strait Islander Crisis Supporter. Free, confidential, and open every hour of every day.',
          phone: '13 92 76',
          tel: '139276',
          url: 'https://www.13yarn.org.au/'
        },
        {
          name: 'Your local ACCHO',
          body: 'Aboriginal Community Controlled Health Organisations are run by community. Many have a social and emotional wellbeing team who work with young people and families together. You do not need a referral to ring and ask.',
          action: 'Find an ACCHO near you',
          url: 'https://www.naccho.org.au/naccho-map/'
        },
        {
          name: 'WellMob',
          body: 'Social, emotional and cultural wellbeing resources made for and by Aboriginal and Torres Strait Islander people. Videos, apps and websites, not a wall of text.',
          action: 'Open WellMob',
          url: 'https://wellmob.org.au/'
        },
        {
          name: 'headspace Yarn Safe',
          body: 'headspace content made with and for young Aboriginal and Torres Strait Islander people. Centres can also connect you with an Aboriginal and Torres Strait Islander worker if you ask.',
          action: 'Open headspace',
          url: 'https://headspace.org.au/'
        }
      ]
    },

    multicultural: {
      id: 'multicultural',
      label: 'Another language or culture',
      title: 'Getting help in your language',
      intro: 'Every service in this tool can use a free interpreter. You do not have to bring a family member to translate for you, and for something like this it is often better if you do not.',
      items: [
        {
          name: 'Translating and Interpreting Service',
          body: 'Ring TIS and ask them to call the service for you. They interpret the whole conversation, it is free, and it works with any of the numbers in this tool.',
          phone: '131 450',
          tel: '131450',
          url: 'https://www.tisnational.gov.au/'
        },
        {
          name: 'Embrace Multicultural Mental Health',
          body: 'A national database of mental health information translated into many languages, including material on anxiety.',
          action: 'Find information in your language',
          url: 'https://embracementalhealth.org.au/community/translated-information'
        },
        {
          name: 'Health Translations',
          body: 'A large free library of translated Australian health information.',
          action: 'Open Health Translations',
          url: 'https://www.healthtranslations.vic.gov.au/'
        }
      ],
      note: 'If it would help to talk to someone who understands your family or your community, you can ask a service for that when you first contact them. It is a normal thing to ask for.'
    }
  },

  /* ----------------------------------------------------------------
     4. Translation slots.

        English is the only populated locale. Translating crisis routing
        without professional translation and community checking risks
        sending a frightened young person to the wrong place, so the
        structure is ready and the content is deliberately empty.
        See docs/EQUITY.md.
     ---------------------------------------------------------------- */
  locales: {
    en: {
      status: 'complete',
      name: 'English',
      dir: 'ltr',
      strings: {
        emergency: 'If someone is in danger right now, ring 000.',
        kidsHelpline: 'Kids Helpline is free and open every hour of every day, for anyone aged 5 to 25.',
        interpreter: 'For a free interpreter, ring 131 450 and ask them to call the service for you.',
        notMedicalAdvice: 'This is a research prototype. It is not medical advice.'
      }
    }
    /* Add locales here only after professional translation and community
       checking. Each needs: status 'complete', name, dir, and every key above.
       The test suite fails the build on a partially translated locale, because
       a half translated crisis card is more dangerous than an English one. */
  }
};
