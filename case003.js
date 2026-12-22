/* CASEZERO CASE 003: THE SILENT WITNESS (data only). Load after casengine.js. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.registerCase) { console.warn('Case 003 needs casengine.js first.'); return; }
  C.registerCase({
    id: 'case003', label: 'Case 003', title: 'Case 003: The Silent Witness', ox: 500, minEvidence: 5, culprit: 'penrose', motive: 'a', method: 'a',
    strong: ['tiepin', 'plate', 'ledger', 'ladder', 'sketch1'],
    solveMsg: 'Case solved. Alistair Penrose is under arrest for the murder of Edmund Hale.',
    briefing: ['Dr. Edmund Hale, the village clockmaker, was found dead at the foot of a ladder in his workshop. The coroner\'s clerk calls it a fall from a ladder while he wound the wall clock.',
      'But Hale had one witness: his apprentice Dora Quill, who has not spoken since childhood and answers only through her drawings. Three others had reasons to be in or near the shop that night.',
      'Search the workshop and the parlour, question everyone, and read what Dora is trying to tell you.'],
    rooms: [
      { id: 'workshop', name: 'The Workshop', ox: 500, furn: [[2.2, 0.9, 0.9, -2.5, -5.6, 'wood'], [0.9, 2.4, 0.7, 3.2, -6.4, 'dark'], [0.5, 0.5, 0.5, 0.8, -4.6, 'wood']] },
      { id: 'parlour', name: 'The Parlour', ox: 530, furn: [[1.8, 0.8, 0.8, 2.4, -5.6, 'wood'], [2.2, 0.5, 0.9, -2.4, -5.6, 'cloth'], [1, 0.7, 1, 0, -4, 'wood'], [0.6, 2.8, 3, -3.7, -2.5, 'shelf']] }
    ],
    evidence: [
      { id: 'ladder', room: 'workshop', name: 'Dusty Ladder', x: 1.0, z: -3.0, y: 0.05, col: 0x7a5a3a,
        desc: 'The ladder lies where Hale fell. Every rung is thick with workshop dust, and the top rung is perfectly undisturbed.',
        obs: 'A man who fell from the top would have smeared the dust with his hands and boots.', rel: 'Hale never climbed the ladder. The fall was staged.' },
      { id: 'sketch1', room: 'workshop', name: "Dora's Sketch: The Visitor", x: -1.4, z: -2.6, y: 0.05, col: 0xe2d6b4,
        desc: 'A charcoal drawing: a tall man in a bowler hat and long coat, a key-shaped pin on his tie. He raises a heavy clock weight over Hale.',
        obs: 'Dora drew what she saw from the loft hatch. The details are careful and exact.', rel: 'The killer was a tall man in a bowler hat who wore a key-shaped tiepin.' },
      { id: 'sketch2', room: 'workshop', name: "Dora's Sketch: The Swap", x: 2.0, z: -2.2, y: 0.05, col: 0xd8c8a0,
        desc: 'A second drawing: two marine clocks side by side, one being carried out in a crate while a copy takes its place on the shelf.',
        obs: 'The copy has a bright new plate. Hale is pointing at it in the picture.', rel: 'A valuable clock was swapped for a copy, and Hale found out.' },
      { id: 'plate', room: 'workshop', name: "Forged Maker's Plate", x: -2.5, z: -5.6, y: 0.95, col: 0xc9a24b,
        desc: 'A brass plate engraved "Harrison, London" lies on the bench. The lettering is crisp, and bright scratches mark the back.',
        obs: 'A genuine plate would be worn and dark with age. This was cut this month.', rel: 'The marine clock on sale is a copy with a forged maker\'s plate.' },
      { id: 'tiepin', room: 'workshop', name: 'Key-Shaped Tiepin', x: 0.0, z: -4.2, y: 0.04, col: 0xd9b24b,
        desc: 'A small gold tiepin shaped like a key, with a bent clasp, lying under the bench.',
        obs: 'The clasp is torn, as if it was ripped off in a struggle.', rel: 'It matches the pin in Dora\'s drawing. Its owner was in the workshop that night.' },
      { id: 'receipt', room: 'parlour', name: 'Consignment Receipt', x: 2.4, z: -5.6, y: 0.85, col: 0xe2d6b4,
        desc: 'Hale\'s receipt for a marine clock left for sale: "Harrison chronometer, 4,000 pounds, consigned by A. Penrose, Monday."',
        obs: 'Only one dealer consigned a marine clock this week.', rel: 'Alistair Penrose consigned the clock that was later found to be a copy.' },
      { id: 'cranelog', room: 'parlour', name: "Neighbour's Window Log", x: 0, z: -4.0, y: 0.75, col: 0xcab98a,
        desc: 'A notebook kept by Mrs. Crane next door. Last night: "10:05, tall man in a bowler leaves the back lane in a hurry."',
        obs: 'It is written in her own hand, and dated.', rel: 'A tall man in a bowler hat left the shop at about 10:05.' },
      { id: 'ledger', room: 'parlour', name: "Hale's Ledger", x: -2.4, z: -5.6, y: 0.55, col: 0x6a4a2a,
        desc: 'Hale\'s account book, with a final note in his hand: "P.\'s marine clock is a copy. Confront him Thursday."',
        obs: 'The note was written the evening he died.', rel: 'Hale discovered the swap and meant to confront Penrose.' },
      { id: 'cashbox', room: 'parlour', name: 'Empty Cash Box', x: -1.4, z: -2.0, y: 0.05, col: 0x4a4a52,
        desc: 'The small cash box is nearly empty, with a boy\'s thumbprint in the dust and a scrap of paper reading "borrowed 2 pounds".',
        obs: 'Only a little money is missing, and a note was left.', rel: 'Gideon took two pounds, a small theft with no link to the death.' }
    ],
    suspects: [
      { id: 'dora', name: 'Dora Quill', role: 'Hale\'s apprentice and the only witness', bio: 'Nineteen, mute since childhood, and quick with a pencil. She sleeps in the loft above the workshop.', claims: [],
        noReply: 'Dora shakes her head and points back at her drawings.',
        topics: [['t1', 'Ask Dora what she saw', 'Dora points at her sketch: a tall man in a bowler hat, a key-shaped pin on his tie.', 'Dora saw a tall man in a bowler hat with a key-shaped tiepin attack Hale.', 'sketch1'],
          ['t2', 'Ask Dora about the clocks', 'She mimes swapping two clocks, then pushes one into a crate.', 'Dora saw a clock swapped for a copy and carried away in a crate.', 'sketch2']], contra: [] },
      { id: 'penrose', name: 'Alistair Penrose', role: 'Antiques dealer', bio: 'Fifty-three, charming and shrewd. He consigned a rare marine clock to Hale\'s shop and wears a gold key tiepin.',
        claims: [['c1', 'I last saw Hale at six o\'clock and never went back.'], ['c2', 'That marine clock is genuine. Harrison made it himself.'], ['c3', 'Poor Hale fell from his ladder. A tragic accident.']],
        topics: [['t1', 'How did you know Hale?', 'Twenty years of trade. He was the best clockmaker in the county.', 'Penrose and Hale had traded for twenty years.'],
          ['t2', 'Tell me about the marine clock.', 'A fine chronometer. I consigned it Monday for four thousand pounds.', 'Penrose consigned the marine clock for 4,000 pounds on Monday.']],
        contra: [['k1', 'tiepin', 'c1', 'Tiepins get lost. ...Very well, I went back at nine to settle accounts. He was alive when I left.', 'Penrose\'s key-shaped tiepin was found under the bench. He admits returning at nine.', 2],
          ['k2', 'cranelog', 'c1', 'A bowler hat? Half the village wears one.', 'Mrs. Crane saw a tall man in a bowler leave the back lane at 10:05.', 1],
          ['k3', 'plate', 'c2', 'A restoration plate. Everything old gets repaired.', 'The maker\'s plate has fresh tool marks, so it is forged.', 2],
          ['k4', 'ledger', 'c2', 'The scribbling of a dead man.', 'Hale\'s ledger says the marine clock is a copy and he planned to confront Penrose on Thursday.', 2],
          ['k5', 'ladder', 'c3', 'He was a clumsy old man.', 'The top rung is undisturbed dust. Hale never climbed it, so the fall was staged.', 2]] },
      { id: 'crane', name: 'Helen Crane', role: 'Neighbour and landlady', bio: 'Sixty-one and sharp-eyed. She owns the building and watches the lane from her window.',
        claims: [['c1', 'I was asleep by nine and heard nothing all night.']],
        topics: [['t1', 'What do you do?', 'I let rooms and mind my own business, mostly.', 'Mrs. Crane owns the building and watches the lane.'],
          ['t2', 'Did you see anyone in the lane?', 'A tall man in a bowler hat, just past ten, walking fast with his collar up. I did not want trouble.', 'Mrs. Crane saw a tall man in a bowler hat leave at about ten.', 'cranelog']],
        contra: [['k1', 'cranelog', 'c1', 'All right, I was up. I watch the lane most nights. But I did not know the man.', 'Mrs. Crane was awake and saw the man leave at 10:05. She lied from fear, not guilt.', -1]] },
      { id: 'gideon', name: 'Gideon Fyfe', role: 'Delivery boy', bio: 'Fifteen, restless, and always short of pennies. He runs errands for the shop.',
        claims: [['c1', 'I never touched the cash box.']],
        topics: [['t1', 'What did you do for Mr. Hale?', 'Deliveries, sweeping, fetching tea. He paid me on Fridays.', 'Gideon ran errands for Hale and was paid on Fridays.']],
        contra: [['k1', 'cashbox', 'c1', 'Two pounds, borrowed. I left a note! That is all, I swear.', 'Gideon borrowed two pounds from the cash box. It has nothing to do with the death.', -1]] }
    ],
    motives: [['a', 'To hide that he sold a forged marine clock, which Hale had discovered'], ['b', 'To steal the shop\'s takings'], ['c', 'To take over the shop\'s lease'], ['d', 'Revenge for an old argument']],
    methods: [['a', 'Struck Hale in the workshop, then staged a fall from the ladder'], ['b', 'Filled the workshop with gas'], ['c', 'Pushed him down the cellar stairs']],
    rebuttals: {
      dora: 'Dora is the witness, not the culprit. Her drawings point at someone else entirely.',
      crane: 'Mrs. Crane lied about being asleep, but she only watched the killer leave. Nothing ties her to the workshop.',
      gideon: 'Gideon took two pounds, a small theft. Nothing places him in the workshop that night.' },
    truth: ['Alistair Penrose had swapped Hale\'s valuable Harrison marine clock for a copy with a forged maker\'s plate, and consigned it for sale at 4,000 pounds.',
      'Hale found out and wrote in his ledger that he would confront Penrose on Thursday. Penrose came back to the shop at nine to silence him.',
      'In the workshop he struck Hale with a clock weight. Hale\'s apprentice Dora watched from the loft hatch and drew it. In the struggle Penrose\'s key tiepin was torn off.',
      'He laid Hale at the foot of the ladder to stage a fall, but never touched the dust on the top rung. Mrs. Crane saw him leave at about five past ten.',
      'Gideon only borrowed two pounds, and Mrs. Crane lied from fear. The one witness who could not speak told the whole story with a pencil.']
  });
})();