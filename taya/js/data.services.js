/* TAYA V16 - verified Australian support directory
   Every phone number and URL in this file was checked against an official or
   government-funded source on the date in VERIFIED_ON. Details such as opening
   hours change, so the interface always tells people to confirm on the official
   site. Nothing in this file is a clinical recommendation. */

window.TAYAServices = {

  VERIFIED_ON: '25 August 2026',

  /* ------------------------------------------------------------------
     1. Urgent help. Always visible. Never filtered, never ranked,
        never hidden behind a question.
     ------------------------------------------------------------------ */
  urgent: [
    {
      id: 'emergency',
      name: 'Triple Zero',
      phone: '000',
      tel: '000',
      when: 'Someone is in danger right now, or someone is badly hurt.',
      hours: 'Always open',
      icon: 'alert',
      tone: 'urgent',
      url: 'https://www.triplezero.gov.au/'
    },
    {
      id: 'kidshelpline',
      name: 'Kids Helpline',
      phone: '1800 55 1800',
      tel: '1800551800',
      when: 'You want to talk to a counsellor about anything at all. You do not need a reason. For ages 5 to 25.',
      hours: 'Always open, every day of the year',
      ages: 'Ages 5 to 25',
      icon: 'phone',
      tone: 'urgent',
      url: 'https://kidshelpline.com.au/',
      chatUrl: 'https://kidshelpline.com.au/get-help/webchat-counselling/',
      chatNote: 'Web chat can be busy in the evening. Calling is usually faster.'
    },
    {
      id: 'lifeline',
      name: 'Lifeline',
      phone: '13 11 14',
      tel: '131114',
      textNumber: '0477 13 11 14',
      when: 'You are in crisis, or things feel like too much.',
      hours: 'Always open',
      icon: 'heart',
      tone: 'urgent',
      url: 'https://www.lifeline.org.au/'
    },
    {
      id: '13yarn',
      name: '13YARN',
      phone: '13 92 76',
      tel: '139276',
      when: 'You want to yarn with an Aboriginal or Torres Strait Islander Crisis Supporter.',
      hours: 'Always open',
      icon: 'people',
      tone: 'urgent',
      url: 'https://www.13yarn.org.au/'
    }
  ],

  /* ------------------------------------------------------------------
     2. Extra support lines for specific situations.
     ------------------------------------------------------------------ */
  specific: [
    {
      id: 'qlife',
      name: 'QLife',
      phone: '1800 184 527',
      tel: '1800184527',
      when: 'You want to talk about sexuality, gender, your body, or your relationships with an LGBTIQ+ peer worker.',
      hours: 'Afternoon and evening, 7 days. Check the site for current hours.',
      url: 'https://qlife.org.au/'
    },
    {
      id: '1800respect',
      name: '1800RESPECT',
      phone: '1800 737 732',
      tel: '1800737732',
      when: 'You or someone you know is being hurt at home, or has been sexually assaulted.',
      hours: 'Always open',
      url: 'https://www.1800respect.org.au/'
    },
    {
      id: 'butterfly',
      name: 'Butterfly National Helpline',
      phone: '1800 33 4673',
      tel: '1800334673',
      when: 'You are struggling with food, eating or how you feel about your body.',
      hours: 'Check the site for current hours.',
      url: 'https://butterfly.org.au/'
    },
    {
      id: 'healthdirect',
      name: 'healthdirect',
      phone: '1800 022 222',
      tel: '1800022222',
      when: 'You want to talk to a nurse about a health question.',
      hours: 'Always open',
      url: 'https://www.healthdirect.gov.au/'
    }
  ],

  /* ------------------------------------------------------------------
     3. State and territory phone lines that connect people to public
        mental health services.
     ------------------------------------------------------------------ */
  stateLines: {
    NSW: { name: 'NSW Mental Health Line', phone: '1800 011 511', tel: '1800011511',
           note: 'Open to people of all ages, including under 18.',
           url: 'https://www.health.nsw.gov.au/mentalhealth/Pages/mental-health-line.aspx' },
    VIC: { name: 'SuicideLine Victoria', phone: '1300 651 251', tel: '1300651251',
           note: 'Victoria does not have one single statewide mental health number. This line can help, and Kids Helpline is always open.',
           url: 'https://www.healthdirect.gov.au/mental-health-crisis-support' },
    QLD: { name: '1300 MH CALL', phone: '1300 642 255', tel: '1300642255',
           note: 'Connects you to your nearest Queensland public mental health service.',
           url: 'https://www.medicarementalhealth.gov.au/crisis-links' },
    SA:  { name: 'SA Mental Health Triage Service', phone: '13 14 65', tel: '131465',
           note: 'Staffed by mental health clinicians.',
           url: 'https://www.medicarementalhealth.gov.au/crisis-links' },
    WA:  { name: 'Mental Health Emergency Response Line', phone: '1300 555 788', tel: '1300555788',
           note: 'Perth metro. In the Peel region call 1800 676 822.',
           url: 'https://www.healthdirect.gov.au/mental-health-crisis-support' },
    TAS: { name: 'Access Mental Health', phone: '1800 332 388', tel: '1800332388',
           note: 'Phone support, triage and referral in Tasmania. Check current hours when you call.',
           url: 'https://www.medicarementalhealth.gov.au/crisis-links' },
    NT:  { name: 'NT Mental Health Line', phone: '1800 682 288', tel: '1800682288',
           note: 'Advice and support across the Northern Territory.',
           url: 'https://www.medicarementalhealth.gov.au/crisis-links' },
    ACT: { name: 'Access Mental Health', phone: '1800 629 354', tel: '1800629354',
           note: 'ACT mental health triage.',
           url: 'https://www.healthdirect.gov.au/mental-health-crisis-support' }
  },

  /* ------------------------------------------------------------------
     4. The routes people can actually take.

        speed:  'today'   a real person is available the same day
                'week'    usually days to a couple of weeks
                'varies'  depends entirely on the service, must be confirmed
        Nothing here claims a waiting time for a named local service.
        Unknown things are marked null and shown as "we do not know".
     ------------------------------------------------------------------ */
  routes: [
    {
      id: 'kids-helpline-route',
      name: 'Kids Helpline',
      kind: 'Talk to a counsellor now',
      speed: 'today',
      ages: '5 to 25',
      agesChip: 'Ages 5 to 25',
      cost: 'Free',
      plain: 'A free, private counsellor you can call or chat with any time. You do not have to be in a crisis. You can talk about school, friends, family, worry, anything.',
      goodFor: ['You want to talk to someone today', 'You are not ready to tell your family yet', 'You do not want to fill in forms'],
      honest: 'Kids Helpline is counselling and support. It is not the same as getting ongoing anxiety treatment near you, so it often works best alongside another option.',
      unknown: [],
      phone: '1800 55 1800',
      tel: '1800551800',
      url: 'https://kidshelpline.com.au/',
      actionLabel: 'Open Kids Helpline',
      secondaryLabel: 'Start a web chat',
      secondaryUrl: 'https://kidshelpline.com.au/get-help/webchat-counselling/',
      access: { openTo: 'anywhere in Australia', ageMin: 5, ageMax: 25, referral: 'none',
                newPeople: 'always', costCertainty: 'certain',
                note: 'You can ask to speak to the same counsellor again on a later call.' },
      features: {
        continuity: ['The same person each time', 'The same small team'],
        wait: 'Within 3 days',
        mode: ['Phone', 'Chat or messaging'],
        provider: ['A counsellor'],
        handover: ['Give me a shortlist'],
        steps: ['No form, just contact them'],
        information: ['Who you will talk to and who they are for'],
        parent: null,
        waitingSupport: null,
        cost: ['Free']
      }
    },
    {
      id: 'eheadspace',
      name: 'eheadspace',
      kind: 'Online or phone youth mental health support',
      speed: 'today',
      ages: '12 to 25',
      agesChip: 'Ages 12 to 25',
      cost: 'Free',
      plain: 'Free online chat or phone support with a youth mental health worker. Your family can also contact them if they are worried about you.',
      goodFor: ['You would rather type than talk', 'You want someone who works with young people every day', 'You want support without leaving the house'],
      honest: 'This is short term support. One session might be enough, or you can come back. It is not ongoing weekly therapy.',
      unknown: ['Opening hours change. Check the headspace site before you contact them.'],
      phone: '1800 650 890',
      tel: '1800650890',
      url: 'https://headspace.org.au/online-and-phone-support/connect-with-us/',
      actionLabel: 'Open eheadspace',
      access: { openTo: 'anywhere in Australia', ageMin: 12, ageMax: 25, referral: 'none',
                newPeople: 'always', costCertainty: 'certain',
                note: 'Short term support, so you may not get the same worker every time.' },
      features: {
        continuity: null,
        wait: 'Within 3 days',
        mode: ['Phone', 'Chat or messaging', 'Video call'],
        provider: ['A counsellor', 'A psychologist or mental health clinician'],
        handover: ['Give me a shortlist'],
        steps: ['A short sign up'],
        information: ['Who you will talk to and who they are for'],
        parent: null,
        waitingSupport: null,
        cost: ['Free']
      }
    },
    {
      id: 'headspace-centre',
      name: 'headspace centre',
      kind: 'A youth centre you can go to in person',
      speed: 'varies',
      ages: '12 to 25',
      agesChip: 'Ages 12 to 25',
      cost: 'Free or low cost',
      plain: 'Centres around Australia built for young people. You can see a counsellor, a psychologist, a youth worker or a GP in the same place.',
      goodFor: ['You want to see the same person more than once', 'You would rather talk face to face', 'You want a place that is only for young people'],
      honest: 'Every centre is different. Some have a wait, some ask for a referral, some offer video appointments. You have to ring your local centre to find out.',
      unknown: ['Waiting time', 'Whether they are taking new people right now', 'Exact cost'],
      url: 'https://headspace.org.au/headspace-centres/',
      actionLabel: 'Find your closest centre',
      access: { openTo: 'places that have a centre', ageMin: 12, ageMax: 25, referral: 'sometimes',
                newPeople: 'varies', costCertainty: 'ask',
                note: 'Centres differ. Ring yours to check the wait, the cost and whether they are taking new people.' },
      features: {
        continuity: ['The same person each time'],
        wait: null,
        mode: ['Face to face'],
        provider: ['A counsellor', 'A psychologist or mental health clinician'],
        handover: null,
        steps: ['A short sign up', 'A referral, then the service signs you up'],
        information: ['Who you will talk to and who they are for'],
        parent: null,
        waitingSupport: null,
        cost: ['Free', 'Around $25']
      }
    },
    {
      id: 'brave',
      name: 'BRAVE Self-Help',
      kind: 'A free online program you do yourself',
      speed: 'today',
      ages: '8 to 17, with a separate program for parents',
      agesChip: 'Ages 8 to 17',
      cost: 'Free',
      plain: 'A free online program made by Australian researchers that teaches you practical ways to handle worry and anxiety. You work through it at your own pace. There is a teen version and a version for your parent or carer.',
      goodFor: ['You want to start straight away', 'You want to try something on your own first', 'You are waiting for an appointment and want something to do now'],
      honest: 'Nobody checks in on you. It teaches skills, it does not replace talking to a person if things are hard.',
      unknown: [],
      url: 'https://brave4you.psy.uq.edu.au/',
      actionLabel: 'Open BRAVE',
      access: { openTo: 'anywhere with internet', ageMin: 8, ageMax: 17, referral: 'none',
                newPeople: 'always', costCertainty: 'certain',
                note: 'You work through it yourself, so there is no practitioner and no wait.' },
      features: {
        continuity: ['Whoever is available'],
        wait: 'Within 3 days',
        mode: ['Chat or messaging'],
        provider: ['Something I do myself online'],
        handover: ['I will contact services myself'],
        steps: ['A short sign up'],
        information: ['A full comparison and what to do next'],
        parent: null,
        waitingSupport: null,
        cost: ['Free']
      }
    },
    {
      id: 'school',
      name: 'Your school wellbeing team',
      kind: 'Someone at school',
      speed: 'week',
      ages: 'Any student',
      agesChip: 'Any student',
      cost: 'Free',
      plain: 'Most Australian high schools have a school counsellor, psychologist, chaplain or wellbeing coordinator. You can usually ask at the front office or send an email, and you do not have to say why in front of anyone.',
      goodFor: ['School is where the worry is worst', 'You do not want to travel anywhere', 'You want help asking your family'],
      honest: 'What your school counsellor can share with your parents or carers depends on your school and your state. Ask them at the start so you know.',
      unknown: ['Waiting time', 'What your school shares with your family'],
      url: 'https://www.studentwellbeinghub.edu.au/',
      actionLabel: 'About school wellbeing support',
      access: { openTo: 'students at that school', ageMin: 12, ageMax: 18, referral: 'none',
                newPeople: 'varies', costCertainty: 'certain',
                note: 'Every school is set up differently. What they share with your family varies by state.' },
      features: {
        continuity: ['The same person each time'],
        wait: null,
        mode: ['Face to face'],
        provider: ['A counsellor', 'A psychologist or mental health clinician'],
        handover: ['Someone helps me choose and sends the referral'],
        steps: ['No form, just contact them'],
        information: ['Who you will talk to and who they are for'],
        parent: null,
        waitingSupport: ['Someone checks in on me while I wait'],
        cost: ['Free']
      }
    },
    {
      id: 'gp',
      name: 'A GP',
      kind: 'The usual door into ongoing treatment',
      speed: 'week',
      ages: 'Any age',
      agesChip: 'Any age',
      cost: 'Free to around $150',
      plain: 'A GP is a normal doctor. They can talk with you about how you are going, and they are the person who can start you on a mental health treatment plan. That plan is the usual route to Medicare helping with the cost of a psychologist. It works best if you go to the doctor you normally see.',
      goodFor: ['You think you might need ongoing sessions', 'You want Medicare to cover part of the cost', 'You already have a doctor you like'],
      honest: 'GPs differ. Some bulk bill, some charge. Some are great with young people, some are not. Since November 2025 the Medicare paperwork has to come from the doctor you usually see, or your family\u2019s registered practice, so ring first and ask. You are allowed to ask for a longer appointment and you are allowed to change doctors.',
      unknown: ['Cost at a particular clinic', 'Waiting time', 'Whether they bulk bill people your age'],
      url: 'https://www.healthdirect.gov.au/talking-to-your-doctor-gp-about-mental-health',
      actionLabel: 'How to talk to a GP',
      secondaryLabel: 'Find a GP near you',
      secondaryUrl: 'https://www.healthdirect.gov.au/australian-health-services/guided-search/general-practice',
      access: { openTo: 'anywhere in Australia', ageMin: 0, ageMax: 120, referral: 'none',
                newPeople: 'varies', costCertainty: 'ask',
                note: 'From 1 November 2025 a mental health treatment plan has to come from the GP you usually see, or the practice your family is registered with under MyMedicare.' },
      features: {
        continuity: ['The same person each time', 'The same small team'],
        wait: null,
        mode: ['Face to face', 'Video call', 'Phone'],
        provider: ['A psychologist or mental health clinician'],
        handover: ['Someone helps me choose and sends the referral'],
        steps: ['A referral, then the service signs you up'],
        information: ['Who you will talk to and who they are for'],
        parent: null,
        waitingSupport: null,
        cost: ['Free', 'Around $25', 'Around $75', 'Around $150']
      }
    },
    {
      id: 'medicare-mental-health',
      name: 'Medicare Mental Health',
      kind: 'A free phone line that finds services for you',
      speed: 'week',
      ages: 'Any age',
      agesChip: 'Any age',
      cost: 'Free',
      plain: 'An Australian Government phone line. You tell them what is going on and they work out which local service fits, then point you there. You do not need a referral and you do not need an appointment.',
      goodFor: ['You do not know where to start', 'You have tried a service and it was not right', 'A parent or carer is doing the ringing around'],
      honest: 'This is not a crisis line and it is not counselling. It runs on weekdays, roughly business hours, so it is not there at 2am. Kids Helpline is.',
      unknown: ['Which local services they will suggest for you'],
      phone: '1800 595 212',
      tel: '1800595212',
      url: 'https://www.medicarementalhealth.gov.au/',
      actionLabel: 'Open Medicare Mental Health',
      secondaryLabel: 'Find a centre',
      secondaryUrl: 'https://www.medicarementalhealth.gov.au/medicare-mental-health-centres',
      access: { openTo: 'anywhere in Australia', ageMin: 0, ageMax: 120, referral: 'none',
                newPeople: 'always', costCertainty: 'certain',
                note: 'Weekdays, business hours. Not a crisis line and not counselling.' },
      features: {
        continuity: ['Whoever is available'],
        wait: 'Within 1 week',
        mode: ['Phone'],
        provider: ['A counsellor'],
        handover: ['Someone helps me choose and sends the referral'],
        steps: ['No form, just contact them'],
        information: ['A full comparison and what to do next'],
        parent: null,
        waitingSupport: null,
        cost: ['Free']
      }
    },
    {
      id: 'reachout',
      name: 'ReachOut',
      kind: 'Information and stories from other young people',
      speed: 'today',
      ages: 'Website is for young people. The peer chat is for ages 16 to 25.',
      agesChip: 'Website any age, chat 16 to 25',
      cost: 'Free',
      plain: 'Articles, videos and stories from other young Australians about anxiety, school stress and getting help. Good for working out what you want to say before you say it.',
      goodFor: ['You are not ready to talk to anyone yet', 'You want to know what other people did', 'You want to read at your own pace'],
      honest: 'The website is open to everyone, but ReachOut peer chat is for ages 16 to 25, so it is not available if you are 12 to 15.',
      unknown: [],
      url: 'https://au.reachout.com/',
      actionLabel: 'Open ReachOut',
      access: { openTo: 'anywhere with internet', ageMin: 0, ageMax: 120, referral: 'none',
                newPeople: 'always', costCertainty: 'certain',
                note: 'Reading and watching, not a service you sign up to. Peer chat is 16 to 25 only.' },
      features: {
        continuity: ['Whoever is available'],
        wait: 'Within 3 days',
        mode: ['Chat or messaging'],
        provider: ['Something I do myself online'],
        handover: ['I will contact services myself'],
        steps: ['No form, just contact them'],
        information: ['Who you will talk to and who they are for'],
        parent: null,
        waitingSupport: null,
        cost: ['Free']
      }
    }
  ],

  /* ------------------------------------------------------------------
     5. Live Lookup targets. TAYA does not store waiting times or
        opening hours, because they would be wrong within days. Instead
        it builds the exact search on the official site and opens it.
     ------------------------------------------------------------------ */
  lookups: [
    {
      id: 'headspace-finder',
      label: 'headspace centres near you',
      owner: 'headspace National Youth Mental Health Foundation',
      what: 'Your closest youth mental health centres, with their phone numbers.',
      base: 'https://headspace.org.au/headspace-centres/',
      needsPostcode: true,
      searchHint: 'Type your postcode into the centre finder.'
    },
    {
      id: 'hd-gp',
      label: 'GPs near you',
      owner: 'healthdirect, Australian Government',
      what: 'General practices near your postcode, including which ones bulk bill.',
      base: 'https://www.healthdirect.gov.au/australian-health-services/guided-search/general-practice',
      needsPostcode: true,
      searchHint: 'Enter your suburb or postcode when the page asks.'
    },
    {
      id: 'hd-services',
      label: 'Psychologists and other health services near you',
      owner: 'healthdirect, Australian Government',
      what: 'The national directory of health services and practitioners.',
      base: 'https://www.healthdirect.gov.au/australian-health-services',
      needsPostcode: true,
      searchHint: 'Search for psychology, then enter your suburb or postcode.'
    },
    {
      id: 'mmh-search',
      label: 'Government mental health services and programs',
      owner: 'Medicare Mental Health, Australian Government',
      what: 'Free and low cost services, filtered by what you are looking for.',
      base: 'https://www.medicarementalhealth.gov.au/search',
      queryParam: 'search',
      needsPostcode: false,
      searchHint: 'TAYA fills in the search words for you.'
    },
    {
      id: 'mmh-centres',
      label: 'Medicare Mental Health centres',
      owner: 'Medicare Mental Health, Australian Government',
      what: 'Walk in centres where you do not need a referral.',
      base: 'https://www.medicarementalhealth.gov.au/medicare-mental-health-centres',
      needsPostcode: true,
      searchHint: 'Enter your location on the map.'
    }
  ],

  /* Postcode to state or territory. Used offline so a young person can
     get their local line without giving TAYA anything but four digits. */
  postcodeRanges: [
    { state: 'NSW', from: 1000, to: 2599 },
    { state: 'ACT', from: 2600, to: 2618 },
    { state: 'NSW', from: 2619, to: 2899 },
    { state: 'ACT', from: 2900, to: 2920 },
    { state: 'NSW', from: 2921, to: 2999 },
    { state: 'VIC', from: 3000, to: 3999 },
    { state: 'QLD', from: 4000, to: 4999 },
    { state: 'SA',  from: 5000, to: 5999 },
    { state: 'WA',  from: 6000, to: 6999 },
    { state: 'TAS', from: 7000, to: 7999 },
    { state: 'NT',  from: 800,  to: 999  },
    { state: 'VIC', from: 8000, to: 8999 },
    { state: 'QLD', from: 9000, to: 9999 }
  ],

  stateNames: {
    NSW: 'New South Wales', VIC: 'Victoria', QLD: 'Queensland',
    SA: 'South Australia', WA: 'Western Australia', TAS: 'Tasmania',
    NT: 'Northern Territory', ACT: 'Australian Capital Territory'
  }
};
