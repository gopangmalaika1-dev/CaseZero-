/* CASEZERO CASE 004: THE VANISHING ACT (data only). Load after casengine.js. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.registerCase) { console.warn('Case 004 needs casengine.js first.'); return; }
  C.registerCase({
    id: 'case004', label: 'Case 004', title: 'Case 004: The Vanishing Act', ox: 600, minEvidence: 5, culprit: 'isadora', motive: 'a', method: 'a',
    strong: ['trick', 'cue', 'glove', 'contract', 'padlock', 'signin'],
    solveMsg: 'Case solved. Isadora Vale is under arrest for the murder of Lorenzo Marlowe.',
    briefing: ['The Great Lorenzo Marlowe was the most famous stage magician in the country. On opening night, before a full house, he climbed into a water tank for his famous escape, and the curtain closed. When it opened again, he was dead.',
      'The theatre calls it a tragic stunt accident. But the escape had been performed a thousand times, and the people who could touch the tank that night can be counted on one hand.',
      'Search the stage and the backstage rooms, question the four people in the wings, and work out how a trick went wrong.'],
    rooms: [
      { id: 'stage', name: 'The Stage', ox: 600, furn: [[1.4, 1.8, 1.4, 0, -4.6, 'stone'], [1.6, 0.8, 0.7, -3.0, -3.0, 'wood'], [0.9, 0.9, 0.9, 3.0, -5.6, 'dark']] },
      { id: 'backstage', name: 'The Backstage Rooms', ox: 630, furn: [[1.8, 0.9, 0.7, -2.4, -5.8, 'wood'], [1.0, 0.6, 0.7, 2.6, -5.8, 'dark'], [1, 0.7, 1, 0, -3.8, 'wood'], [0.6, 2.8, 3, -3.7, -3.0, 'shelf']] }
    ],
    evidence: [
      { id: 'padlock', room: 'stage', name: 'Ordinary Padlock on the Chains', x: 0.9, z: -3.3, y: 0.1, col: 0x6a6a72,
        desc: 'The padlock still hangs on the escape chains. It is a plain, heavy lock with a keyhole and no hidden catch.',
        obs: 'Lorenzo\'s act used a trick padlock that opens with a concealed release. This one cannot be opened from the inside.', rel: 'The trick padlock was swapped for a real one, so Lorenzo could not free himself.' },
      { id: 'cue', room: 'stage', name: 'Stage Cue Sheet', x: -3.0, z: -3.0, y: 0.85, col: 0xe2d6b4,
        desc: 'The cue sheet for the escape: "Curtain closed, 2 minutes. Open." The 2 has been crossed out, and a 7 written beside it in the assistant\'s hand.',
        obs: 'Five extra minutes behind a closed curtain, with a man locked in a water tank.', rel: 'Someone held the curtain closed long enough for Lorenzo to drown.' },
      { id: 'safety', room: 'stage', name: 'Overdue Safety Inspection', x: 3.0, z: -5.6, y: 0.95, col: 0xcab98a,
        desc: 'The tank\'s inspection card pinned to the crate. The last signature is dated two weeks ago, and it is the stage manager\'s.',
        obs: 'An inspection was skipped. That is careless, but it does not explain a lock that cannot open.', rel: 'The stage manager neglected his duties, but this does not tie him to the lock.' },
      { id: 'glove', room: 'stage', name: 'Wet Satin Glove', x: -1.6, z: -2.2, y: 0.05, col: 0x1a1a1f,
        desc: 'A black satin evening glove lying beside the tank, soaked through and dripping.',
        obs: 'Dry gloves cannot get this wet unless the wearer touched the tank after the trick began.', rel: 'The glove belongs to the assistant, who wears black satin on stage. She touched the tank during the escape.' },
      { id: 'trick', room: 'backstage', name: 'Hidden Trick Padlock', x: 2.6, z: -5.8, y: 0.7, col: 0xc9a24b,
        desc: 'Wrapped in a handkerchief at the bottom of Isadora Vale\'s costume trunk: the real trick padlock, its concealed release intact.',
        obs: 'It should have been on the chains. Instead it is hidden away in her trunk.', rel: 'Isadora swapped the padlocks and hid the real one.' },
      { id: 'contract', room: 'backstage', name: 'Unsigned Sale Contract', x: -2.4, z: -5.8, y: 0.95, col: 0xe2d6b4,
        desc: 'Lorenzo\'s draft contract selling the whole act to Roe Illusions. A clause reads: "the assistant\'s engagement to end on the date of sale." It awaits Lorenzo\'s signature next week.',
        obs: 'Isadora built the act\'s illusions with her own designs. The contract would have cut her out of it.', rel: 'Lorenzo was about to sell the act and dismiss Isadora, giving her a motive.' },
      { id: 'letter', room: 'backstage', name: "Roe's Threatening Letter", x: 2.4, z: -2.4, y: 0.55, col: 0xd8c8a0,
        desc: 'A letter in Cassian Roe\'s hand: "Sign the contract, or I will ruin you before this season is out."',
        obs: 'Harsh words, but the deal depends on Lorenzo staying alive to sign.', rel: 'Roe threatened Lorenzo, but he needed him alive for the sale. A red herring.' },
      { id: 'policy', room: 'backstage', name: 'Insurance Policy', x: 0, z: -3.8, y: 0.75, col: 0x7a5a3a,
        desc: 'A theatre insurance policy on Lorenzo\'s life for 50,000 pounds, payable to the theatre.',
        obs: 'A routine policy taken out every season for headline performers.', rel: 'Odette Marsh stands to receive money, but the policy is routine and does not point to murder.' },
      { id: 'signin', room: 'backstage', name: 'Stage Door Sign-In Sheet', x: -2.2, z: -1.6, y: 0.05, col: 0xe2d6b4,
        desc: 'The sign-in sheet: "Isadora Vale, props and padlocks collected, 8:30." Below it, a note from the doorman: "Miss Vale alone on stage 8:40 to 8:50."',
        obs: 'The only ten minutes the tank was unobserved before the show.', rel: 'Isadora handled the padlocks and was alone with the tank before the show.' }
    ],
    suspects: [
      { id: 'isadora', name: 'Isadora Vale', role: 'Lorenzo\'s stage assistant', bio: 'Thirty-four, composed and quick. She has worked beside Lorenzo for ten years and helped design the act\'s illusions.',
        claims: [['c1', 'I closed the curtain on cue and opened it at the right moment.'], ['c2', 'I locked the chains with the show padlock, exactly as I do every night.'], ['c3', 'I never touched the tank once the trick had begun.'], ['c4', 'Lorenzo and I were partners. I would never have left the act.']],
        topics: [['t1', 'How did the escape work?', 'He locks himself in with the trick padlock, which opens with a hidden catch, and is out in two minutes. I close the curtain and open it when he waves.', 'Isadora says the escape takes two minutes with a trick padlock that opens from inside.'],
          ['t2', 'Where were you when he went in?', 'At the curtain rope, the whole time. The audience adored him.', 'Isadora says she stayed at the curtain rope.']],
        contra: [['k1', 'cue', 'c1', 'The applause was thunderous. I held the curtain for effect.', 'The cue sheet shows Isadora extended the curtain hold from 2 minutes to 7.', 2],
          ['k2', 'trick', 'c2', 'Someone planted it in my trunk! I do not know how it got there.', 'The real trick padlock was hidden in Isadora\'s costume trunk.', 2],
          ['k3', 'signin', 'c2', 'I collect the padlocks every night. That proves nothing.', 'Isadora collected the padlocks at 8:30 and was alone with the tank from 8:40 to 8:50.', 1],
          ['k4', 'glove', 'c3', 'I wiped up a spill earlier. It must be from then.', 'Her wet satin glove was by the tank, so she touched it after the trick began.', 2],
          ['k5', 'contract', 'c4', 'I never saw that contract. He never told me.', 'The sale contract would have ended Isadora\'s engagement and cut her out of the act she helped build.', 2]] },
      { id: 'finch', name: 'Bertram Finch', role: 'Stage manager', bio: 'Fifty, gruff and overworked. He runs the flies, the lighting and the tank, and complains about all three.',
        claims: [['c1', 'The tank was inspected and perfectly safe.']],
        topics: [['t1', 'What did you do during the escape?', 'Up in the fly gallery, watching the cues. I never touch the tank myself.', 'Finch was in the fly gallery during the escape.'],
          ['t2', 'Did you see anyone at the tank before the show?', 'Miss Vale, alone, around ten to nine. I thought she was rehearsing.', 'Finch saw Isadora alone at the tank around 8:50.', 'signin']],
        contra: [['k1', 'safety', 'c1', 'Fine, I skipped the inspection. Two weeks of double shifts. But the lock was not my business.', 'Finch skipped the tank inspection for two weeks, which is negligence but does not explain the lock.', 0]] },
      { id: 'roe', name: 'Cassian Roe', role: 'Rival magician and impresario', bio: 'Forty-five, smooth and ambitious. He runs Roe Illusions and has long envied Lorenzo\'s act.',
        claims: [['c1', 'I barely knew Lorenzo.'], ['c2', 'I had no business dealings with him.']],
        topics: [['t1', 'Where were you during the escape?', 'Row C, front of the house. Ask the usher, she brought me a programme.', 'Roe says he sat in row C during the escape.']],
        contra: [['k1', 'letter', 'c1', 'I wrote it in anger, I admit. We knew each other well enough to hate each other.', 'Roe threatened Lorenzo in a letter, but only to push him to sign.', -1],
          ['k2', 'contract', 'c2', 'The sale needed his signature next week. I needed him alive, not dead.', 'The sale contract needed Lorenzo\'s signature, so Roe had every reason to keep him alive.', -2]] },
      { id: 'odette', name: 'Odette Marsh', role: 'Theatre owner', bio: 'Sixty, elegant and shrewd. She has owned the theatre for thirty years and watches every penny.',
        claims: [['c1', 'The theatre had nothing to gain from Lorenzo\'s death.']],
        topics: [['t1', 'Where were you during the escape?', 'In the box office with the cashier, counting the house. A sold-out opening night.', 'Odette says she was in the box office counting the takings.']],
        contra: [['k1', 'policy', 'c1', 'A routine policy, taken out every season. I would rather have a living star and ticket sales.', 'The theatre insured Lorenzo for 50,000 pounds, but the policy is routine and Odette was in the box office.', -1]] }
    ],
    motives: [['a', 'To stop him selling the act she helped build and cutting her out'], ['b', 'To collect the insurance money'], ['c', 'To take over the theatre'], ['d', 'Revenge for a public insult']],
    methods: [['a', 'Swapped the trick padlock for a real one and held the curtain until he drowned'], ['b', 'Poisoned his drink before the show'], ['c', 'Cut off the tank\'s air supply']],
    rebuttals: {
      finch: 'Finch skipped a safety inspection, but carelessness is not murder, and nothing places him at the padlock.',
      roe: 'Roe threatened Lorenzo and wanted the act, but the sale needed Lorenzo alive, and the usher puts him in row C.',
      odette: 'The insurance policy is routine, and Odette was in the box office counting takings during the escape.' },
    truth: ['Isadora Vale had spent ten years designing the illusions that made Lorenzo famous. When she found his draft contract selling the act to Roe Illusions and ending her engagement, she decided the act would die with him.',
      'Before the show she collected the padlocks and, in the ten minutes she was alone on stage, swapped the trick padlock for an ordinary one. She hid the real one in her costume trunk.',
      'When Lorenzo locked himself in, his hidden release found nothing to release. Isadora closed the curtain and extended the hold on her cue sheet from 2 minutes to 7. She touched the tank during the escape and left a soaked glove behind.',
      'Finch skipped an inspection, Roe wrote an angry letter and Odette held a routine insurance policy. Each looked guilty, but none of them touched the padlock.',
      'The one detail the illusionist could not explain away was the padlock itself: it was the only thing on stage that was not a trick.']
  });
})();