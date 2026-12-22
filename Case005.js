/* CASEZERO CASE 005: THE LAST TRAIN (data only). Load after casengine.js (and after caseboard.js for the board). */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.registerCase) { console.warn('Case 005 needs casengine.js first.'); return; }
  C.registerCase({
    id: 'case005', label: 'Case 005', title: 'Case 005: The Last Train', ox: 700, minEvidence: 5, culprit: 'pryce', motive: 'a', method: 'a',
    strong: ['ledger', 'cufflink', 'receipt', 'bolt', 'seating', 'telegram'],
    solveMsg: 'Case solved. Gerald Pryce is under arrest for the murder of Sir Aubrey Thorne.',
    briefing: ['The night express Northern Star is stopped at Whistle Junction by a snowdrift. At eleven, the conductor finds Sir Aubrey Thorne, the railway investor, dead in his first-class compartment. The door was locked, and an empty glass sits beside his sleeping draught.',
      'The stationmaster says no one can leave until the line is cleared. Four people were aboard who knew Sir Aubrey well, and one of them knows how the lock was turned.',
      'Search the compartment and the dining car, question the four, and find out who used a locked door as an alibi.'],
    rooms: [
      { id: 'sleeper', name: "Sir Aubrey's Compartment", ox: 700, furn: [[2.2, 0.6, 1, -2.4, -5.8, 'cloth'], [1.4, 0.8, 0.7, 2.8, -5.8, 'wood'], [1, 0.6, 0.7, 0.6, -4.4, 'dark'], [0.6, 2.8, 3, -3.7, -2.5, 'shelf']] },
      { id: 'dining', name: 'The Dining Car', ox: 730, furn: [[3, 0.8, 1.2, 0, -4.2, 'wood'], [3, 1, 0.7, -1.4, -6.4, 'dark'], [0.6, 2.8, 3, 3.7, -3.0, 'shelf']] }
    ],
    evidence: [
      { id: 'bottle', room: 'sleeper', name: 'Sleeping Draught Bottle', x: 2.5, z: -5.8, y: 0.85, col: 0x5a3a20,
        desc: 'Sir Aubrey\'s sleeping draught, with Dr. Hart\'s label. The cork has been pushed in crookedly, and the liquid is dark and smells bitter.',
        obs: 'The seal was broken and clumsily replaced. This is far darker than a mild sleeping mixture.', rel: 'The draught was tampered with and replaced by something stronger.' },
      { id: 'prescription', room: 'sleeper', name: "Dr. Hart's Prescription", x: 3.2, z: -5.8, y: 0.85, col: 0xe2d6b4,
        desc: 'The doctor\'s written recipe: a mild mixture, two spoonfuls at bedtime.',
        obs: 'A safe, ordinary dose. Prescribing a sleeping draught is not the same as poisoning it.', rel: 'Hart\'s recipe was harmless, so the bottle\'s contents came from somewhere else. A red herring.' },
      { id: 'telegram', room: 'sleeper', name: 'Unsent Telegram', x: -2.4, z: -5.8, y: 0.65, col: 0xd8c8a0,
        desc: 'A telegram form on the berth, addressed to Thorne\'s lawyer: "Remove Pryce as partner on arrival. Accounts do not balance. Aubrey."',
        obs: 'It was written that evening and never sent.', rel: 'Thorne meant to remove Gerald Pryce as his partner over irregular accounts.' },
      { id: 'cufflink', room: 'sleeper', name: 'Engraved Cufflink', x: -1.0, z: -4.6, y: 0.04, col: 0xc9a24b,
        desc: 'A gold cufflink under the edge of the berth, engraved with the initials G.P.',
        obs: 'It was torn from a cuff, as if in a struggle or while leaning over the bed.', rel: 'Someone with the initials G.P. was in Thorne\'s compartment.' },
      { id: 'bolt', room: 'sleeper', name: 'Undrawn Safety Bolt', x: -1.2, z: -1.6, y: 0.05, col: 0x6a6a72,
        desc: 'The compartment door has an inside safety bolt. It is not drawn.',
        obs: 'A man who locked himself in for the night would draw the bolt. The door was locked from the corridor with a key instead.', rel: 'Someone locked the door from outside after the death, using a master key.' },
      { id: 'ledger', room: 'dining', name: "Conductor's Key Ledger", x: -1.4, z: -6.4, y: 1.05, col: 0x4a3a28,
        desc: 'Pell\'s book of master-key loans: "10:00 p.m., Mr. Pryce, to fetch a briefcase. Returned 10:40 p.m."',
        obs: 'Only the conductor holds the master key. This is the only loan of the night.', rel: 'Gerald Pryce borrowed the master key from 10:00 to 10:40.' },
      { id: 'letter', room: 'dining', name: "Constance's Angry Note", x: 0.6, z: -4.2, y: 0.85, col: 0xe2d6b4,
        desc: 'A crumpled note in Constance Wren\'s hand: "You will regret ending our understanding, Aubrey."',
        obs: 'Bitter words, but no more than that.', rel: 'Constance quarrelled with Thorne, but this does not place her at the crime. A red herring.' },
      { id: 'seating', room: 'dining', name: 'Dining Car Seating Plan', x: -0.8, z: -4.2, y: 0.85, col: 0xcab98a,
        desc: 'The steward\'s plan, with notes: "Dr. Hart, Miss Wren: at table all evening. Mr. Pryce left 10:00, returned 10:45."',
        obs: 'It accounts for everyone but one.', rel: 'Pryce was away from the table when Thorne died. Hart and Constance were not.' },
      { id: 'receipt', room: 'dining', name: 'Pharmacy Receipt', x: 2.2, z: -2.4, y: 0.6, col: 0xe8e0cc,
        desc: 'A receipt from the chemist at the last station, found in a coat pocket: "One ounce tincture of opium, G. Pryce."',
        obs: 'Opium tincture is bitter and dark, exactly like the liquid in the draught bottle.', rel: 'Pryce bought the poison before boarding.' }
    ],
    suspects: [
      { id: 'pryce', name: 'Gerald Pryce', role: "Sir Aubrey's business partner", bio: 'Fifty, genial and well-tailored. He built the railway company with Thorne and manages its accounts.',
        claims: [['c1', 'I went to my own compartment after dinner and never left it.'], ['c2', 'I have never touched the conductor\'s master key.'], ['c3', 'I did not go near Aubrey\'s compartment tonight.'], ['c4', 'Aubrey and I were closer than ever.'], ['c5', 'I bought nothing at the last station.']],
        topics: [['t1', 'How long have you known Thorne?', 'Twenty years. We built the company together, he with ideas and I with figures.', 'Pryce and Thorne built the company together over twenty years.'],
          ['t2', 'What did you do after dinner?', 'Retired early. A headache. Slept like a log.', 'Pryce says he went to bed early with a headache.']],
        contra: [['k1', 'seating', 'c1', 'A stroll to the observation platform. I did not think it worth mentioning.', 'The seating plan shows Pryce left the table at 10:00 and returned at 10:45, so he was not in his compartment.', 2],
          ['k2', 'ledger', 'c2', 'To fetch my briefcase, yes. A trifle, I told you.', 'Pryce borrowed the master key from 10:00 to 10:40.', 2],
          ['k3', 'cufflink', 'c3', 'I lost it ages ago. Anyone could have picked it up.', 'His engraved cufflink was found under Thorne\'s berth.', 2],
          ['k4', 'telegram', 'c4', 'Aubrey wrote many things when he was tired. He would never have done it.', 'Thorne was about to remove Pryce as partner over irregular accounts.', 2],
          ['k5', 'receipt', 'c5', 'Cough medicine. It must have been a mistake at the counter.', 'A receipt for opium tincture in Pryce\'s name was in his coat pocket.', 2]] },
      { id: 'hart', name: 'Dr. Lucian Hart', role: "Sir Aubrey's physician", bio: 'Fifty-eight and precise. He has treated Thorne for fifteen years and prescribed his sleeping draught.',
        claims: [['c1', 'The draught I prescribed was mild. Nothing in it could kill.']],
        topics: [['t1', 'Where were you tonight?', 'In the dining car until I was called to the body. The steward will confirm it.', 'Dr. Hart says he was in the dining car all evening.']],
        contra: [['k1', 'bottle', 'c1', 'That is not my mixture. It is darker and bitter. Someone replaced it.', 'Dr. Hart says the bottle holds something far stronger than his recipe, so it was replaced.', -1]] },
      { id: 'constance', name: 'Constance Wren', role: "Sir Aubrey's companion", bio: 'Thirty-one, elegant and sharp-tongued. She and Thorne parted ways a month ago, but she still travels in his circle.',
        claims: [['c1', 'I had no quarrel with Sir Aubrey.']],
        topics: [['t1', 'Where were you at ten?', 'At the table with Dr. Hart, discussing the weather. We were there until the alarm.', 'Constance says she was at the dining table with Dr. Hart.']],
        contra: [['k1', 'letter', 'c1', 'All right, we quarrelled. I wrote it in anger, but I was in the dining car all night.', 'Constance wrote an angry note, but the seating plan places her at the table all evening.', -1]] },
      { id: 'pell', name: 'Ambrose Pell', role: 'Train conductor', bio: 'Sixty, stiff and proud of his record. In thirty years he has never lost a passenger or a key.',
        claims: [['c1', 'No one but me ever uses the master key.']],
        topics: [['t1', 'What did you see tonight?', 'I made my rounds at eleven and found the compartment locked. I opened it with my key and found him.', 'Pell opened the locked door with the master key and found Thorne dead.']],
        contra: [['k1', 'ledger', 'c1', 'He promised to be quick! I lent it, yes. It broke the rules, and I was ashamed.', 'Pell lent the master key to Pryce, against the rules, but did nothing else.', 0]] }
    ],
    motives: [['a', 'To stop Thorne removing him as partner over irregular accounts'], ['b', "To inherit Thorne's shares"], ['c', 'Jealousy over Constance'], ['d', "To steal the company's payroll"]],
    methods: [['a', 'Swapped the draught for opium tincture and locked the compartment from outside with the borrowed master key'], ['b', 'Pushed him from the moving train'], ['c', 'Strangled him in his sleep']],
    rebuttals: {
      hart: 'Dr. Hart\'s recipe was mild, and he was in the dining car all evening. The bottle\'s contents are not his mixture.',
      constance: 'Constance wrote an angry note, but the seating plan puts her at the dining table all night, and nothing places her at the compartment.',
      pell: 'Pell lent his master key against the rules, but nothing shows he used it, and he has no motive.' },
    truth: ['Gerald Pryce had been quietly draining the company accounts. Thorne found out and wrote a telegram removing him as partner, which he planned to send on arrival.',
      'At the last station Pryce bought a bottle of opium tincture. After dinner he slipped away at ten, borrowed the conductor\'s master key, and entered Thorne\'s compartment.',
      'He replaced the sleeping draught with the tincture, and lost a cufflink beside the berth. Thorne drank it and fell into a sleep from which he never woke.',
      'Pryce then locked the door from the corridor with the master key, leaving the inside bolt undrawn, and returned the key at 10:40. He rejoined the dining car at 10:45.',
      'Constance quarrelled with Thorne but never left the table, and Dr. Hart\'s recipe was harmless. Pell broke the rules by lending a key, but did nothing worse.']
  });
  if (C.addBoard) C.addBoard('case005', [
    ['d1', 'bottle', 'prescription', 'solid', "Not Hart's mixture", "The bottle's dark, bitter liquid does not match Dr. Hart's mild recipe, so it was replaced."],
    ['d2', 'bolt', 'ledger', 'solid', 'Locked from outside', 'The inside bolt was undrawn, so the door was locked with a key, and the ledger shows who borrowed the master key.'],
    ['d3', 'ledger', 's_pryce', 'solid', 'The borrowed key', 'Pryce borrowed the master key from 10:00 to 10:40.'],
    ['d4', 'cufflink', 's_pryce', 'solid', 'His cufflink', 'The cufflink engraved G.P. was found beneath the berth. Pryce is Gerald Pryce.'],
    ['d5', 'telegram', 's_pryce', 'solid', 'The motive', 'Thorne meant to remove Pryce as partner over irregular accounts.'],
    ['d6', 'receipt', 'bottle', 'solid', 'The poison', 'The opium tincture Pryce bought matches the bitter, dark liquid in the draught bottle.'],
    ['d7', 'receipt', 's_pryce', 'solid', 'His purchase', 'The pharmacy receipt in his coat pocket carries his name.'],
    ['d8', 'seating', 's_pryce', 'solid', 'Away from the table', 'Pryce left the dining car at 10:00 and returned at 10:45, the window in which Thorne died.'],
    ['d9', 'seating', 's_hart', 'solid', "Hart's alibi", 'Dr. Hart was at the dining table all evening.'],
    ['h1', 'letter', 's_constance', 'herring', 'A red herring', 'Constance quarrelled with Thorne, but the seating plan puts her at the table all night.'],
    ['h2', 'prescription', 's_hart', 'herring', 'A red herring', 'Prescribing a mild draught is not poisoning it.']]);
})();