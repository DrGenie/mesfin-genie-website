/* TAYA V16 - preference model

   The nine things below are the candidate attributes for the TAYA discrete
   choice experiment. In V16 every level is written in plain Australian English
   so a 12 to 15 year old can answer it without help.

   IMPORTANT: the coefficients are SIMULATED. They exist so the tool can be
   built, tested and shown before the national study runs. They are not TAYA
   findings and they are not real uptake.

   CHANGE FROM V15: a fifth "Chat or messaging" level was added to the way of
   talking, because the V15 attribute set had no text based option, and text is
   the way most 12 to 15 year olds start a hard conversation. Study 1 should
   test whether this level survives. See docs/RESEARCH_NOTES.md. */

window.TAYAModel = {

  version: '16.0.0',
  updated: '25 August 2026',

  prototypeNotice: 'The percentages, match scores, starter numbers, staff hours and costs in this tool are simulated planning figures. They are not study findings, not real uptake, not clinical outcomes and not treatment advice.',

  /* Youth and parent numbers are reported separately everywhere in this tool.
     They are never averaged into a single family figure. */
  neverAverage: true,

  attributes: [
    {
      key: 'wait',
      icon: 'clock',
      plannerLabel: 'Time to first contact',
      youthQuestion: 'How soon do you want someone to get back to you?',
      parentQuestion: 'How soon would you want a first contact for your child?',
      why: 'How long it takes before a real person makes contact after you ask for help.',
      askYouth: true,
      importanceType: 'constraint',
      levels: [
        { value: 'Within 3 days',  youth: 'In the next few days', hint: 'Soonest', reason: 'You wanted someone to get back to you in the next few days, and this can.' },
        { value: 'Within 1 week',  youth: 'Within a week', reason: 'You wanted contact within a week, and this can usually manage that.' },
        { value: 'Within 2 weeks', youth: 'Within two weeks', reason: 'This fits the timing you asked for.' },
        { value: 'Within 4 weeks', youth: 'Within a month', hint: 'I can wait', reason: 'You said you could wait a bit, so this is comfortably inside that.' }
      ]
    },
    {
      key: 'mode',
      icon: 'chat',
      plannerLabel: 'How the first contact happens',
      youthQuestion: 'How would you rather talk the first time?',
      parentQuestion: 'How would you prefer the first contact to happen?',
      why: 'The way you actually make contact the first time.',
      askYouth: true,
      importanceType: 'preference',
      levels: [
        { value: 'Phone',              youth: 'On the phone', icon: 'phone', reason: 'You wanted to talk on the phone, and you can.' },
        { value: 'Chat or messaging',  youth: 'By typing, chat or messaging', icon: 'chat', reason: 'You wanted to type instead of talk, and this lets you.' },
        { value: 'Video call',         youth: 'On a video call', icon: 'video', reason: 'You wanted a video call, and this offers one.' },
        { value: 'Face to face',       youth: 'In person', icon: 'person', reason: 'You wanted to see someone in person, and you can.' },
        { value: 'I want to choose',   youth: 'I want to pick at the time', icon: 'choice', reason: 'You wanted to decide at the time, and this gives you more than one way in.' }
      ]
    },
    {
      key: 'provider',
      icon: 'people',
      plannerLabel: 'Who provides the first contact',
      youthQuestion: 'Who would you rather talk to first?',
      parentQuestion: 'Who would you prefer your child to see first?',
      why: 'The kind of person who supports you at the start.',
      askYouth: true,
      importanceType: 'preference',
      levels: [
        { value: 'Something I do myself online',           youth: 'Nobody yet, I want to try something online myself', reason: 'You wanted to try something on your own first, without talking to anyone yet.' },
        { value: 'A trained youth worker',                 youth: 'A youth worker who does this every day', reason: 'You wanted a youth worker, and this is what they do all day.' },
        { value: 'A counsellor',                           youth: 'A counsellor', reason: 'You wanted to talk to a counsellor.' },
        { value: 'A psychologist or mental health clinician', youth: 'A psychologist', reason: 'You wanted to see a psychologist, and this can get you to one.' }
      ]
    },
    {
      key: 'parent',
      icon: 'shield',
      plannerLabel: 'Family involvement and young person privacy',
      youthQuestion: 'How much do you want your parent or carer involved?',
      parentQuestion: 'How involved would you want to be?',
      why: 'How information is shared between you, your family and the service.',
      askYouth: true,
      importanceType: 'preference',
      safetyNote: 'Whatever you pick, anyone working with you has to act if they think you or someone else is not safe. That part is the law and it is not something you or they can turn off.',
      levels: [
        { value: 'I decide what is shared',        youth: 'I decide what gets shared, unless someone is unsafe', reason: 'You can talk to this one without your family being part of it.' },
        { value: 'Separate, plus a shared summary', youth: 'We each get our own information, plus a summary we both agree on', reason: 'This fits wanting some of it private and some of it shared.' },
        { value: 'Involved at the start',           youth: 'They come to the first contact and we agree the next steps together', reason: 'Your parent or carer can come to the first contact with you.' },
        { value: 'Involved throughout',             youth: 'They are involved the whole way through', reason: 'Your family can be part of this the whole way through.' }
      ]
    },
    {
      key: 'continuity',
      icon: 'person',
      plannerLabel: 'Continuity of the person you see',
      youthQuestion: 'Do you want to talk to the same person each time?',
      parentQuestion: 'How important is seeing the same practitioner?',
      why: 'Whether you get the same worker every time, or whoever is free that day.',
      askYouth: true,
      importanceType: 'constraint',
      levels: [
        { value: 'The same person each time', youth: 'The same person every time', reason: 'You wanted the same person each time, and this service can usually do that.' },
        { value: 'The same small team',       youth: 'A small team who know me is fine', reason: 'You are happy with a small team who know you, which this can offer.' },
        { value: 'Whoever is available',      youth: 'Whoever is free, I do not mind', reason: 'You did not mind who you get, so this is not a limit for you.' }
      ]
    },
    {
      key: 'handover',
      icon: 'route',
      plannerLabel: 'Help connecting to the next service',
      youthQuestion: 'How much help do you want getting connected?',
      parentQuestion: 'How much help would you want connecting to the next service?',
      why: 'How much of the ringing around and referring somebody else does for you.',
      askYouth: true,
      importanceType: 'constraint',
      levels: [
        { value: 'I will contact services myself',              youth: 'None, just tell me who to contact', reason: 'You just wanted to know who to contact, and now you do.' },
        { value: 'Give me a shortlist',                          youth: 'Give me a short list to pick from', reason: 'They can point you to other services rather than leaving you to search.' },
        { value: 'Someone helps me choose and sends the referral', youth: 'Someone helps me choose and sends the referral', reason: 'Someone here can help you choose and send the referral for you.' },
        { value: 'The service contacts me',                      youth: 'The service rings me, so I do not have to make the call', reason: 'You did not want to make the call yourself, and this can work that way.' }
      ]
    },
    {
      key: 'waitingSupport',
      icon: 'hourglass',
      plannerLabel: 'Support while waiting',
      youthQuestion: 'What if there is a wait before you can start?',
      parentQuestion: 'What would you want while your child is waiting?',
      why: 'What happens between asking for help and getting it.',
      askYouth: true,
      importanceType: 'constraint',
      levels: [
        { value: 'Nothing until the appointment',       youth: 'Nothing, just tell me when it is', reason: 'You did not want to be chased while you wait.' },
        { value: 'Updates about where I am in the queue', youth: 'Tell me where I am up to', reason: 'You wanted to know where you are up to while you wait.' },
        { value: 'Updates plus things I can use',        youth: 'Updates, plus something I can actually use while I wait', reason: 'There is something you can use straight away instead of just waiting.' },
        { value: 'Someone checks in on me while I wait',  youth: 'Someone checks in on me', reason: 'Someone can check in on you rather than leaving you alone with it.' }
      ]
    },
    {
      key: 'steps',
      icon: 'form',
      plannerLabel: 'Steps to get started',
      youthQuestion: 'How much sign up are you willing to do?',
      parentQuestion: 'How much intake process is acceptable?',
      why: 'The forms, referrals and intake calls before support starts.',
      askYouth: false,
      importanceType: 'constraint',
      levels: [
        { value: 'No form, just contact them',           youth: 'None, I just want to contact them', reason: 'There is no form to fill in first.' },
        { value: 'A short sign up',                       youth: 'A short sign up is fine', reason: 'The sign up is short, which is what you said you were up for.' },
        { value: 'A referral, then the service signs you up', youth: 'A referral, then the service signs me up' },
        { value: 'A separate sign up for every service',  youth: 'A separate sign up for each service' }
      ]
    },
    {
      key: 'information',
      icon: 'info',
      plannerLabel: 'Information available before choosing',
      youthQuestion: 'How much do you want to know before you contact anyone?',
      parentQuestion: 'How much information would you want before choosing?',
      why: 'What you can find out before you commit to a service.',
      askYouth: false,
      importanceType: 'constraint',
      levels: [
        { value: 'Just the name and phone number',            youth: 'Just the name and number' },
        { value: 'Who you will talk to and who they are for',  youth: 'Who I will talk to, and who the service is for' },
        { value: 'Cost, wait, how you talk, and family involvement', youth: 'Cost, wait, how we talk, and what my family will know' },
        { value: 'A full comparison and what to do next',      youth: 'A full comparison and exactly what to do next', reason: 'You get a clear picture before you commit to anything.' }
      ]
    },
    {
      key: 'cost',
      icon: 'cost',
      plannerLabel: 'Family out of pocket cost',
      youthQuestion: 'What can your family pay for an appointment?',
      parentQuestion: 'What is the most you could pay per appointment?',
      why: 'What the family pays out of pocket for one appointment.',
      askYouth: false,
      importanceType: 'constraint',
      levels: [
        { value: 'Free',         youth: 'It needs to be free', reason: 'It is free.' },
        { value: 'Around $25',   youth: 'Up to about $25', reason: 'The cost is inside what your family can manage.' },
        { value: 'Around $75',   youth: 'Up to about $75', reason: 'The cost is inside what your family can manage.' },
        { value: 'Around $150',  youth: 'Up to about $150', reason: 'The cost is inside what your family can manage.' }
      ]
    }
  ],

  /* Simulated part worth utilities. Replace with registered Study 2 estimates. */
  coefficients: {
    notice: 'Simulated values for demonstration and testing only.',
    youth: {
      intercept: -0.30,
      wait: { 'Within 3 days': 0.48, 'Within 1 week': 0.36, 'Within 2 weeks': 0.14, 'Within 4 weeks': 0 },
      mode: { 'Phone': -0.08, 'Chat or messaging': 0.22, 'Video call': 0.10, 'Face to face': 0.18, 'I want to choose': 0.30 },
      provider: { 'Something I do myself online': -0.04, 'A trained youth worker': 0.12, 'A counsellor': 0.18, 'A psychologist or mental health clinician': 0.22 },
      parent: { 'I decide what is shared': 0.26, 'Separate, plus a shared summary': 0.22, 'Involved at the start': 0.08, 'Involved throughout': -0.18 },
      continuity: { 'The same person each time': 0.24, 'The same small team': 0.12, 'Whoever is available': 0 },
      handover: { 'I will contact services myself': 0, 'Give me a shortlist': 0.10, 'Someone helps me choose and sends the referral': 0.24, 'The service contacts me': 0.32 },
      waitingSupport: { 'Nothing until the appointment': 0, 'Updates about where I am in the queue': 0.08, 'Updates plus things I can use': 0.17, 'Someone checks in on me while I wait': 0.26 },
      steps: { 'No form, just contact them': 0.24, 'A short sign up': 0.13, 'A referral, then the service signs you up': 0.02, 'A separate sign up for every service': -0.20 },
      information: { 'Just the name and phone number': 0, 'Who you will talk to and who they are for': 0.08, 'Cost, wait, how you talk, and family involvement': 0.18, 'A full comparison and what to do next': 0.28 },
      cost: { 'Free': 0.22, 'Around $25': 0.12, 'Around $75': -0.10, 'Around $150': -0.34 }
    },
    parent: {
      intercept: -0.12,
      wait: { 'Within 3 days': 0.44, 'Within 1 week': 0.34, 'Within 2 weeks': 0.14, 'Within 4 weeks': 0 },
      mode: { 'Phone': -0.02, 'Chat or messaging': 0.02, 'Video call': 0.06, 'Face to face': 0.20, 'I want to choose': 0.24 },
      provider: { 'Something I do myself online': -0.08, 'A trained youth worker': 0.10, 'A counsellor': 0.20, 'A psychologist or mental health clinician': 0.30 },
      parent: { 'I decide what is shared': -0.03, 'Separate, plus a shared summary': 0.16, 'Involved at the start': 0.28, 'Involved throughout': 0.24 },
      continuity: { 'The same person each time': 0.20, 'The same small team': 0.10, 'Whoever is available': 0 },
      handover: { 'I will contact services myself': 0, 'Give me a shortlist': 0.12, 'Someone helps me choose and sends the referral': 0.26, 'The service contacts me': 0.34 },
      waitingSupport: { 'Nothing until the appointment': 0, 'Updates about where I am in the queue': 0.10, 'Updates plus things I can use': 0.20, 'Someone checks in on me while I wait': 0.30 },
      steps: { 'No form, just contact them': 0.20, 'A short sign up': 0.12, 'A referral, then the service signs you up': 0.02, 'A separate sign up for every service': -0.18 },
      information: { 'Just the name and phone number': 0, 'Who you will talk to and who they are for': 0.08, 'Cost, wait, how you talk, and family involvement': 0.20, 'A full comparison and what to do next': 0.30 },
      cost: { 'Free': 0.20, 'Around $25': 0.12, 'Around $75': -0.08, 'Around $150': -0.28 }
    }
  },

  defaultYouth: {
    continuity: 'The same small team',
    wait: 'Within 1 week',
    mode: 'Chat or messaging',
    provider: 'A trained youth worker',
    parent: 'Separate, plus a shared summary',
    handover: 'Someone helps me choose and sends the referral',
    waitingSupport: 'Updates plus things I can use',
    steps: 'A short sign up',
    information: 'A full comparison and what to do next',
    cost: 'Free'
  },

  defaultParent: {
    continuity: 'The same person each time',
    wait: 'Within 1 week',
    mode: 'Face to face',
    provider: 'A counsellor',
    parent: 'Involved at the start',
    handover: 'The service contacts me',
    waitingSupport: 'Someone checks in on me while I wait',
    steps: 'A short sign up',
    information: 'A full comparison and what to do next',
    cost: 'Free'
  },

  /* Staff minutes used by the service planner. Editable in the interface. */
  resourceDefaults: {
    eligiblePopulation: 1000,
    hourlyCost: 95,
    documentationPct: 20,
    weeksPerYear: 52,
    hoursPerWeek: 38,
    providerMinutes: {
      'Something I do myself online': 0,
      'A trained youth worker': 20,
      'A counsellor': 30,
      'A psychologist or mental health clinician': 40
    },
    continuityMinutes: {
      'The same person each time': 6,
      'The same small team': 3,
      'Whoever is available': 0
    },
    handoverMinutes: {
      'I will contact services myself': 0,
      'Give me a shortlist': 5,
      'Someone helps me choose and sends the referral': 15,
      'The service contacts me': 25
    },
    waitingMinutes: {
      'Nothing until the appointment': 0,
      'Updates about where I am in the queue': 5,
      'Updates plus things I can use': 10,
      'Someone checks in on me while I wait': 25
    },
    informationMinutes: {
      'Just the name and phone number': 0,
      'Who you will talk to and who they are for': 2,
      'Cost, wait, how you talk, and family involvement': 4,
      'A full comparison and what to do next': 8
    },
    stepsMinutes: {
      'No form, just contact them': 2,
      'A short sign up': 7,
      'A referral, then the service signs you up': 12,
      'A separate sign up for every service': 18
    }
  },

  evidence: [
    { value: '99.6 days', text: 'Mean wait reported by 375 Australian adolescents aged 13 to 17 in one 2025 study. Waits vary widely by service, jurisdiction and year, so this is not shown to young people as an expectation.', source: 'Subotic-Kerry et al. 2025', url: 'https://bmjopen.bmj.com/content/15/3/e087342' },
    { value: '85.2%', text: 'Said the wait was too long.', source: 'Subotic-Kerry et al. 2025', url: 'https://bmjopen.bmj.com/content/15/3/e087342' },
    { value: '73.1%', text: 'Said support while waiting was very or extremely important.', source: 'Subotic-Kerry et al. 2025', url: 'https://bmjopen.bmj.com/content/15/3/e087342' },
    { value: '72.8%', text: 'Felt not at all, or only slightly, supported by health providers while waiting.', source: 'Subotic-Kerry et al. 2025', url: 'https://bmjopen.bmj.com/content/15/3/e087342' },
    { value: 'About 57%', text: 'Australian child and youth mental health practitioners reported difficulty navigating services to find referral options.', source: 'Kan et al. 2025', url: 'https://doi.org/10.1080/00049530.2025.2509649' },
    { value: 'Kappa 0.25', text: 'Only fair agreement between adolescents and parents on whether care was needed, in a national Australian study.', source: 'Schnyder et al. 2020', url: 'https://doi.org/10.1017/S2045796019000568' }
  ],

  references: [
    { n: 1, text: 'Australian Institute of Health and Welfare. Young people\u2019s mental health (12 to 24 years). Canberra: AIHW; 2026.', url: 'https://www.aihw.gov.au/mental-health/topic-areas/populations/young-people-s-mental-health' },
    { n: 2, text: 'Birrell L, Slade T, Jones S, et al. Rates and impact of mental disorders among Australian youth. Lancet Reg Health West Pac. 2026;72:101925.', url: 'https://doi.org/10.1016/j.lanwpc.2026.101925' },
    { n: 3, text: 'James AC, Reardon T, Soler A, James G, Creswell C. Cognitive behavioural therapy for anxiety disorders in children and adolescents. Cochrane Database Syst Rev. 2020;(11):CD013162.', url: 'https://doi.org/10.1002/14651858.CD013162.pub2' },
    { n: 4, text: 'Eilert N, Wogan R, Leen A, Richards D. Internet delivered interventions for depression and anxiety symptoms in children and young people. JMIR Pediatr Parent. 2022;5(2):e33551.', url: 'https://doi.org/10.2196/33551' },
    { n: 5, text: 'Subotic-Kerry M, Borchard T, Parker B, et al. While they wait: a cross sectional survey on wait times for mental health treatment for anxiety and depression for adolescents in Australia. BMJ Open. 2025;15:e087342.', url: 'https://doi.org/10.1136/bmjopen-2024-087342' },
    { n: 6, text: 'Kan JM, Nowland T, Tully LA, et al. Practitioner perspectives on the child and youth mental health system in Australia. Aust J Psychol. 2025;77(1):2509649.', url: 'https://doi.org/10.1080/00049530.2025.2509649' },
    { n: 7, text: 'Platell M, Cook A, Fisher C, Martin K. Stopped, delayed or discouraged: what are the barriers for adolescents fully engaging in the mental health system? Int J Ment Health Addict. 2020;18(5):1264-1293.', url: 'https://doi.org/10.1007/s11469-019-00135-9' },
    { n: 8, text: 'Mseke EP, Jessup B, Barnett T. Preferences of non metropolitan youth towards accessing mental health services: a choice based conjoint analysis. Aust J Rural Health. 2025;33(2):e70052.', url: 'https://doi.org/10.1111/ajr.70052' },
    { n: 9, text: 'Ho TQA, Engel L, Ride J, et al. Young people\u2019s preferences for web based mental health interventions for managing anxiety and depression: a discrete choice experiment. Appl Health Econ Health Policy. 2025;23(4):737-749.', url: 'https://doi.org/10.1007/s40258-025-00958-9' },
    { n: 10, text: 'Schnyder N, Lawrence D, Panczak R, et al. Perceived need and barriers to adolescent mental health care: agreement between adolescents and their parents. Epidemiol Psychiatr Sci. 2020;29:e60.', url: 'https://doi.org/10.1017/S2045796019000568' },
    { n: 11, text: 'Coast J, Al-Janabi H, Sutton EJ, et al. Using qualitative methods for attribute development for discrete choice experiments. Health Econ. 2012;21(6):730-741.', url: 'https://doi.org/10.1002/hec.1739' },
    { n: 12, text: 'Bridges JFP, Hauber AB, Marshall D, et al. Conjoint analysis applications in health: a checklist from the ISPOR Good Research Practices for Conjoint Analysis Task Force. Value Health. 2011;14(4):403-413.', url: 'https://doi.org/10.1016/j.jval.2010.11.013' },
    { n: 13, text: 'Johnson FR, Lancsar E, Marshall D, et al. Constructing experimental designs for discrete choice experiments. Value Health. 2013;16(1):3-13.', url: 'https://doi.org/10.1016/j.jval.2012.08.2223' },
    { n: 14, text: 'de Bekker-Grob EW, Donkers B, Jonker MF, Stolk EA. Sample size requirements for discrete choice experiments in healthcare. Patient. 2015;8(5):373-384.', url: 'https://doi.org/10.1007/s40271-015-0118-z' },
    { n: 15, text: 'Veldwijk J, Lambooij MS, de Bekker-Grob EW, Smit HA, de Wit GA. The effect of including an opt out option in discrete choice experiments. PLoS One. 2014;9(11):e111805.', url: 'https://doi.org/10.1371/journal.pone.0111805' },
    { n: 16, text: 'Swait J, Louviere J. The role of the scale parameter in the estimation and comparison of multinomial logit models. J Mark Res. 1993;30(3):305-314.', url: 'https://doi.org/10.1177/002224379303000303' },
    { n: 17, text: 'Gale NK, Heath G, Cameron E, Rashid S, Redwood S. Using the framework method for the analysis of qualitative data in multi disciplinary health research. BMC Med Res Methodol. 2013;13:117.', url: 'https://doi.org/10.1186/1471-2288-13-117' },
    { n: 18, text: 'National Health and Medical Research Council, Australian Research Council, Universities Australia. National Statement on Ethical Conduct in Human Research 2025. Canberra: NHMRC; 2025.', url: 'https://www.nhmrc.gov.au/about-us/publications/national-statement-ethical-conduct-human-research-2025' },
    { n: 19, text: 'National Mental Health Commission. National Children\u2019s Mental Health and Wellbeing Strategy. Canberra: Australian Government; 2021.', url: 'https://www.mentalhealthcommission.gov.au/projects/childrens-strategy' },
    { n: 20, text: 'World Health Organization. Guidelines on mental health promotive and preventive interventions for adolescents: Helping Adolescents Thrive. Geneva: WHO; 2020.', url: 'https://www.who.int/publications/i/item/9789240011854' }
  ]
};
