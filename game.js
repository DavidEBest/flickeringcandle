// The Flickering Candle — prototype 2: deeper episodes
// A season-by-season game about rebuilding trust when you can no longer be everywhere.
//
// Built to translate to a tabletop: WORLDS are locations, each episode scene is a card,
// CREW are four cards you can commit (and lose the use of for a while), THREADS are
// tokens you pick up on one world that unlock options on another.

const SEASONS = 15;     // the ship's commission: three terms of five seasons
// At the start of these seasons the council reviews the commission and expects beacons.
const REVIEWS = [{ season: 6, need: 1 }, { season: 11, need: 3 }];
const THRESH = 4;       // trust needed for a world to light
const MIN_TRUST = -2;    // trust can go below zero: a grudge to work off
const LAPSE = 3;        // a lit world goes dark below this
const CALL_SEASONS = [3, 6, 9, 12];
const NEGLECT = 5;      // seasons without a visit before an unanchored world's trust fades
const LIT_RESTOCK = 2;   // supplies a lit world gives when you arrive from elsewhere
const REST = 2;         // seasons an officer needs after leading
const MANDATE_START = 3, MANDATE_MAX = 5;
// Hearth's mandate: the council's patience with you. It sets how much they load into your
// hold (2 + mandate), it falls when you give away what Hearth thinks is Hearth's, and it
// rises when you come home and report new beacons. At zero the ship is recalled.
const RIVAL_GAP = 2;    // a world's trust cannot rise more than this above its rival's

// Worlds with a grievance against each other. Each watches how close you get to the other.
// A rivalry ends when you pick up its peace thread.
const RIVALRIES = [
  { pair: ['tessaly', 'drift'], peace: 'peaceTD',
    why: 'In the famine year Tessaly closed its harbor to refugee ships. Some of those ships became the Drift.' },
  { pair: ['kharun', 'vesh'], peace: 'peaceKV',
    why: 'Vesh sold Kharun its air filters at famine prices, and now sells its workers a way out.' },
];

const WORLDS = {
  hearth:  { name: 'Hearth',        x: 12, y: 36, home: true, blurb: 'Home. The last light of the old Concord.' },
  tessaly: { name: 'Tessaly',       x: 32, y: 15, blurb: 'Ocean farms. The relief convoys stopped mid-famine.' },
  oriel:   { name: 'Oriel',         x: 32, y: 57, blurb: 'The archive world. It kept every record, even the shameful ones.' },
  kharun:  { name: 'Kharun Deep',   x: 58, y: 9,  blurb: 'A mining habitat that kept its own air on, by hard means.' },
  drift:   { name: 'Anselm Drift',  x: 54, y: 36, blurb: 'Forty thousand refugees in a hull built for six.' },
  vesh:    { name: 'Vesh',          x: 58, y: 63, blurb: 'The traders who ran the slow routes when no one else would.' },
  mirrow:  { name: 'Mirrow',        x: 86, y: 36, blurb: 'The colony that did fine without you.' },
};

const LANES = [
  ['hearth', 'tessaly'], ['hearth', 'oriel'], ['tessaly', 'kharun'], ['tessaly', 'drift'],
  ['oriel', 'drift'], ['oriel', 'vesh'], ['kharun', 'mirrow'], ['drift', 'mirrow'], ['vesh', 'mirrow'],
];

const CREW = {
  maro:    { name: 'Dr. Ilse Maro',      short: 'Maro',    role: 'Physician and agronomist', bio: 'Distrusts grand gestures. Trusts soil tests.' },
  okoro:   { name: 'Chief Bram Okoro',   short: 'Okoro',   role: 'Engineer',                 bio: 'Would rather leave a tool than a gift.' },
  adeyemi: { name: 'Envoy Hale Adeyemi', short: 'Adeyemi', role: 'Envoy',                    bio: 'Last living officer of the Concord fleet. He was aboard when it turned back.' },
  kes:     { name: 'Juno Kes',           short: 'Kes',     role: 'Pilot',                    bio: 'Born on Anselm Drift. Believes in the ship, not in Hearth.' },
};

// Threads: things that are now true out there. Picked up on one world, they matter on another.
const THREADS = {
  ordersOut:       'The Withdrawal Orders are public',
  ordersWhole:     'Hearth apologised in the record',
  recognisedOrrun: 'Hearth recognises Foreman Orrun',
  metCrews:        "You know Kharun's pit crews",
  ledger:          'Carrying the Kharun quota ledger',
  teachers:        "Oriel's teachers are aboard",
  veshDeal:        'Vesh carries Accord freight',
  openCharts:      'Lane surveys shared with every pilot (calls allow more time)',
  driftDebtFree:   "The Drift's debt to Vesh is paid",
  mirrowNotes:     'The Mirrow notebooks',
  equalSeat:       'The Drift holds a seat equal to Hearth',
  kesHome:         'Kes went home to Deck Forty',
  driftCrew:       'Drift apprentices aboard (aid costs less)',
  mirrowFleet:     'Mirrow ships answer calls you miss',
  peaceTD:         'Tessaly and the Drift are reconciled',
  peaceKV:         'Kharun and Vesh have settled accounts',
};

// Episodes: two per world, each a short chain of scenes.
// Choice fields:
//   fx: { trust, supplies, delay, promise {cost, within}, others {id: trust}, allMet }
//   next: scene to continue to (same visit); omitted = the episode ends
//   crew / busy: led by a crew member; with busy, they stay behind that many seasons
//   if / unless: a thread that must (or must not) be held for the choice to appear
//   set: threads gained
const EPISODES = {
  tessaly: [
    {
      scenes: {
        a: {
          title: 'The Famine Wall',
          text: `<p>The harbor council meets you on the quay, not in the hall. Behind them a sea wall runs the length of the bay, cut with names: everyone who starved the year the Concord's convoys stopped coming.</p>
                 <p>"Forty years," the eldest says. "You'll understand if we don't run to the dock."</p>`,
          counsel: {
            kes: `Don't make a speech. On the Drift we could smell a speech coming.`,
            adeyemi: `I know this harbor. I have seen it from orbit.`,
          },
          choices: [
            { label: 'Unload the seed stock and medicine. Ask for nothing.', fx: { supplies: -3, trust: 1 }, next: 'b',
              result: `<p>The crates come off in silence. A girl checks each seal against a list older than she is. The council does not thank you, but they open the hall.</p>` },
            { label: 'Promise a proper convoy, and mean it.', fx: { trust: 1, promise: { cost: 3, within: 4 } }, next: 'b',
              result: `<p>"We've been promised convoys before," the elder says. She writes the date on the wall in chalk, under the last name. "Chalk washes off. Or it doesn't." They open the hall.</p>` },
            { label: 'Walk the wall. Read the names. Say nothing.', fx: { trust: 1 }, next: 'b',
              result: `<p>It takes the whole afternoon. When you come back the quay is empty except for the elder, who has waited. "Nobody from Hearth ever read it," she says, and walks you to the hall.</p>` },
            { label: "Bring a copy of the Withdrawal Orders to the wall. Tessaly's name is in them.", if: 'ordersOut', fx: { trust: 2 }, next: 'b',
              result: `<p>You read the line aloud: <em>Tessaly, outer agricultural, relief suspended.</em> One line. The elder asks to keep the page. It is mortared into the wall that evening, at the end of the names, where a reason should go.</p>` },
          ],
        },
        b: {
          title: 'The Last Convoy',
          text: `<p>In the hall an old dockmaster stands up. He has waited forty years to ask one thing.</p>
                 <p>"The last convoy. We tracked it to the lane mouth. Eleven ships, full holds. Then it turned around. We always said pirates. Was it pirates?"</p>`,
          counsel: {
            adeyemi: `It was not pirates. I was third officer on the <em>Clemency</em>. Let me tell him.`,
            maro: `Whatever you say, don't soften it. He'll know.`,
          },
          choices: [
            { label: 'Let Adeyemi answer. He was there.', crew: 'adeyemi', fx: { trust: 2 },
              result: `<p>Adeyemi tells it without decoration: the recall came, the captain wept, and they obeyed. Nobody in the hall forgives him. The dockmaster sits down slowly. "Forty years," he says, "I hated the wrong people." He seems lighter for it.</p>` },
            { label: 'Tell him what the record shows: the convoy was recalled by order.', fx: { trust: 1 },
              result: `<p>A true answer, at second hand. The hall takes it quietly. It is more than they had this morning.</p>` },
            { label: "Say you don't know, and won't guess.", fx: {},
              result: `<p>The dockmaster nods as if he expected it, and the meeting moves on to harbor fees.</p>` },
          ],
        },
      },
    },
    {
      scenes: {
        a: {
          title: 'The Blight',
          text: `<p>A grey rot is moving through the kelp terraces. Hearth's engineered strain would end it in a week, and only Hearth's labs can renew that strain each year.</p>
                 <p>Or someone could stay, with the ship's sequencer, and teach Tessaly's growers to breed their own resistance.</p>`,
          counsel: {
            maro: `I can stop it in a week or I can teach them to stop it for good. The second one takes me, not the machine.`,
            okoro: `Leave the tool. Always leave the tool.`,
          },
          choices: [
            { label: 'Leave Maro and the sequencer here to teach them.', crew: 'maro', busy: 3, fx: { hearth: -1, supplies: -1, trust: 2 }, next: 'b',
              result: `<p>It is slower, and two terraces are lost before the first resistant line takes. The growers name the line after Maro, which embarrasses her enormously.</p>` },
            { label: 'Open the Mirrow notebooks. They beat a rot like this with no lab at all.', if: 'mirrowNotes', fx: { trust: 2 }, next: 'b',
              result: `<p>Staggered planting, a bitter companion weed, and patience. Tessaly's growers read Mirrow's method twice and start arguing about improvements. Nobody mentions Hearth at all, which you decide to take as a success.</p>` },
            { label: 'Replant with the Hearth strain. It works today.', fx: { hearth: 1, trust: 1 }, next: 'b',
              result: `<p>The rot stops. The council notes, politely, that they will now need a ship from Hearth every spring, and that they have needed ships from Hearth before.</p>` },
            { label: 'Offer the cure as part of joining the Accord.', fx: { hearth: 1, trust: -1, supplies: 1 },
              result: `<p>"There it is," the elder says, almost relieved. They pay for the strain in salt fish, at a fair price, and see you to the dock.</p>` },
          ],
        },
        b: {
          title: 'The Surplus',
          text: `<p>The terraces recover, and then some. For the first time since the famine, Tessaly has more than it needs, and the council cannot agree what a surplus is for. To everyone's surprise, including theirs, they ask you.</p>`,
          counsel: {
            kes: `The Drift is three weeks from here by slow hauler. They remember this harbor. It was shut.`,
          },
          choices: [
            { label: "Send it to Anselm Drift. In Tessaly's name, not Hearth's.", fx: { trust: 1, others: { drift: 1 } }, set: ['peaceTD'],
              result: `<p>The elder is quiet for a while. "We would be the convoy," she says. The first hauler leaves within the month, with the harbor's name painted on its hull. On the Drift, people who were turned away from that harbor as children unload it.</p>` },
            { label: 'Store it. You know better than anyone what a bad year looks like.', fx: { trust: 1 },
              result: `<p>Sensible, and they would have done it anyway. They are glad you did not tell them otherwise.</p>` },
            { label: 'Sell it to Hearth. We pay well.', fx: { hearth: 1, supplies: 2 },
              result: `<p>A fair trade, fairly made. Your hold is fuller. The elder remarks that Hearth always did eat well.</p>` },
          ],
        },
      },
    },
  ],

  kharun: [
    {
      scenes: {
        a: {
          title: "The Foreman's Table",
          text: `<p>Foreman Dace Orrun kept the scrubbers running through the dark years by rationing air by shift quota. People lived. Not all of them.</p>
                 <p>She pours you something made from lichen and gets to it: ore for your hold, in exchange for Hearth recognising her as Kharun's lawful government.</p>`,
          counsel: {
            okoro: `Those scrubbers are forty years past rebuild and still turning. Whatever else she is, she's a hell of an engineer.`,
            kes: `Ask who didn't get air.`,
          },
          choices: [
            { label: 'Recognise her. Take the ore.', fx: { hearth: 1, supplies: 3, trust: 1 }, set: ['recognisedOrrun'], next: 'b',
              result: `<p>She signs with a welder's stylus. On the way out a pit crew watches you pass, and one of them spits, not quite at your boots.</p>` },
            { label: 'Give them scrubber parts. No signature needed.', fx: { supplies: -2, trust: 1 }, next: 'b',
              result: `<p>Orrun turns a filter housing over in her hands. "Nobody gives away air," she says. But the quota boards on Deck Nine come down that week.</p>` },
            { label: 'Decline, and ask to meet the pit crews as well.', fx: {}, set: ['metCrews'], next: 'b',
              result: `<p>Orrun allows it, coldly. The crews tell you things about the quota years that are in no record. Nobody is grateful. Everybody remembers that you asked.</p>` },
          ],
        },
        b: {
          title: 'Deck Nine',
          text: `<p>A pit boss named Tavi Renn is waiting at your airlock with a ledger wrapped in a work shirt. The quota records: who was moved to the low-air decks, and whose signature moved them.</p>
                 <p>"She'll burn it if she finds it. Take it to Oriel. They keep things."</p>`,
          counsel: {
            kes: `She's asking you to carry it because she can't say it out loud here. I could stand next to her while she does.`,
            adeyemi: `A record hidden on another world is still hidden.`,
          },
          choices: [
            { label: 'Take the ledger. You will carry it to Oriel.', fx: { trust: 1 }, set: ['ledger'],
              result: `<p>It goes into the ship's safe. Renn watches the door close on it and lets out a breath she seems to have been holding for years.</p>` },
            { label: 'Send Kes to stand beside her while she reads it out on Deck Nine.', crew: 'kes', fx: { trust: 2 },
              result: `<p>Renn reads for two hours. Kes says nothing and does not move. By the end there are four hundred people in the corridor. Orrun does not send anyone to stop it, and that is noticed too.</p>` },
            { label: "Refuse. This is Kharun's business.", fx: {},
              result: `<p>Renn rewraps the ledger. "That's what the Concord said," she tells you, without heat, and goes back down.</p>` },
          ],
        },
      },
    },
    {
      scenes: {
        a: {
          title: 'The Strike',
          text: `<p>The lower pits have stopped work. The crews want the quota records opened; Orrun wants the ore moving. Both sides have sealed their bulkheads and both have sent a runner to your airlock.</p>`,
          counsel: {
            adeyemi: `Neutral ground only works if both of them believe it's neutral.`,
            okoro: `Sealed bulkheads on a station this old. Somebody's going to get hurt by accident before anyone gets hurt on purpose.`,
          },
          choices: [
            { label: 'Offer your ship as neutral ground for as long as it takes.', unless: 'recognisedOrrun', fx: { delay: 1, trust: 2 }, next: 'b',
              result: `<p>Both runners go back with the same message. It takes weeks to get everyone into your wardroom, which will never smell the same.</p>` },
            { label: 'Offer your ship as neutral ground for as long as it takes.', if: 'recognisedOrrun', fx: { delay: 1, trust: 1 }, next: 'b',
              result: `<p>The crews come, eventually, and sit with their arms folded. Hearth's signature is on Orrun's charter and every one of them knows it.</p>` },
            { label: 'Ask the crews you met to choose their own negotiators, and sit with them.', if: 'metCrews', fx: { trust: 2 }, next: 'b',
              result: `<p>They know your face, so it goes quickly. Renn brings three others. Orrun, seeing who is across the table, sends her guards out of the room.</p>` },
            { label: "Let Oriel's teachers hold open lessons on both sides of the bulkheads.", if: 'teachers', fx: { trust: 2 }, next: 'b',
              result: `<p>A lecture on habitat law, given twice a day, once on each side. By the second week people are sneaking across to hear the other session. The bulkheads open on their own.</p>` },
            { label: "Feed the strikers' families from your hold.", fx: { supplies: -2, trust: 1 }, next: 'b',
              result: `<p>You take no side, you say. Orrun says feeding one side is a side. She may be right. The children on Deck Nine eat, and eventually people talk.</p>` },
            { label: 'Back the Foreman. Order first.', fx: { hearth: 1, supplies: 2 },
              result: `<p>With Hearth behind her, the strike folds in days. The ore flows. The crews go back down, and the songs they sing on shift now have your ship's name in them.</p>` },
          ],
        },
        b: {
          title: 'The Settlement',
          text: `<p>It comes down to the records. The crews want every name published. Orrun says the names belong to shift bosses who made impossible choices at nineteen, and that publishing them will get people killed. Hers is the first name.</p>
                 <p>They both look at you.</p>`,
          counsel: {
            maro: `I've triaged. Somebody always decides who doesn't get the bed. Doesn't mean nobody gets to ask why.`,
          },
          choices: [
            { label: 'Tell them how the Orders were published: whole, with the names of who chose, and who is sorry.', if: 'ordersWhole', fx: { trust: 2 },
              result: `<p>You describe what Hearth did on Oriel, and what it cost. Orrun listens hardest. In the end she reads her own entry aloud, first, before anyone can read it for her.</p>` },
            { label: 'Open the records, with amnesty for anyone who testifies.', fx: { trust: 1 },
              result: `<p>Neither side likes it, which Orrun says is how she knows it's fair. The hearings will take years. They will happen on Kharun, run by Kharun.</p>` },
            { label: 'Seal the records for a generation.', fx: { supplies: 1 },
              result: `<p>Orrun sends ore to your dock in thanks. The crews go back to work. Sealed, Renn points out, is what the vault on Oriel was.</p>` },
          ],
        },
      },
    },
  ],

  oriel: [
    {
      scenes: {
        a: {
          title: 'The Sealed Stacks',
          text: `<p>The archivists of Oriel show you a vault. Inside are the Withdrawal Orders: proof that before the lanes failed, the Concord's council had already chosen which worlds to cut loose to save the core. Hearth was on the short list to keep. Most were not.</p>
                 <p>"We have kept this for forty years," the Keeper says. "We would like to know what kind of people have come back."</p>`,
          counsel: {
            adeyemi: `My name is in there, on a recall acknowledgment. Publish it.`,
            kes: `Everyone out there knows what happened to them. What they don't know is that somebody picked.`,
          },
          choices: [
            { label: 'Publish everything, now.', fx: { hearth: -1, trust: 2, allMet: -1 }, set: ['ordersOut'], next: 'b',
              result: `<p>The Orders go out on every slow courier. Oriel's respect is immediate. Elsewhere, old grief turns into fresh anger, and it has your ship's name on it.</p>` },
            { label: "Stay, and open Hearth's own archives alongside. Publish it together, with an apology.", fx: { hearth: -1, delay: 1, trust: 2 }, set: ['ordersOut', 'ordersWhole'], next: 'b',
              result: `<p>It costs a season you did not have. But the record that goes out is whole: what was done, who chose it, and who is sorry. People are still angry. They are angry at the right thing.</p>` },
            { label: 'Ask them to keep it sealed until the Accord is stronger.', fx: { hearth: 1, trust: -1 },
              result: `<p>The Keeper closes the vault herself. "That," she says, "is what the last ones said."</p>` },
          ],
        },
        b: {
          title: 'The Last Box',
          text: `<p>There is one more box. The Orders were voted on, and the Keeper has the tally, by name. Several of those families still sit on Hearth's council. One of them signed the commission for your ship.</p>
                 <p>"You may wish," the Keeper says carefully, "to consider your own position."</p>`,
          counsel: {
            adeyemi: `If it helps, I would like to add my own testimony to the record. An old man's account, for whatever it weighs.`,
            okoro: `They pay for our fuel. I'm only mentioning it.`,
          },
          choices: [
            { label: 'Publish the names with the rest.', fx: { hearth: -2, trust: 1 },
              result: `<p>Hearth's council learns of it by courier. Their reply is four words long and unsigned. The Keeper has a chair brought for you in the reading room. It has your ship's name on it.</p>` },
            { label: 'Let Adeyemi add his testimony.', crew: 'adeyemi', fx: { trust: 1 },
              result: `<p>He dictates for two days. The archivists, who have only ever had paper, treat him like a rare manuscript that can answer questions. He comes back to the ship looking ten years younger and very tired.</p>` },
            { label: 'Publish the tally, without names.', fx: {},
              result: `<p>"A vote with no voters," the Keeper says. She files it accurately, under <em>Partial</em>.</p>` },
          ],
        },
      },
    },
    {
      scenes: {
        a: {
          title: 'The Travelling School',
          text: `<p>Oriel wants to send teachers out along the lanes, on your ship, since there is no other. They will teach reading, medicine, orbital mechanics, and history. All of the history.</p>`,
          counsel: {
            maro: `Twelve more mouths and four tons of paper. I'm in favour. I've read everything aboard twice.`,
          },
          choices: [
            { label: 'Give them berths and a share of the hold.', fx: { supplies: -2, trust: 1 }, set: ['teachers'], next: 'b',
              result: `<p>Twelve teachers and four tons of books. Your quartermaster despairs. Your crew starts attending the evening lectures.</p>` },
            { label: "Offer an exchange instead: Hearth's scholars to Oriel, as students.", fx: { trust: 1 }, next: 'b',
              result: `<p>The Keeper considers this a serious answer. It is not what she asked for, but nobody from Hearth has offered to be a student in her lifetime.</p>` },
            { label: 'There is no room. Not this year.', fx: {},
              result: `<p>The Keeper nods. She has been told "not this year" for forty years and has learned to file it.</p>` },
          ],
        },
        b: {
          title: 'Keeping and Hiding',
          text: `<p>At the farewell dinner a junior archivist, very young and slightly drunk, says what nobody on Oriel says: that for forty years they kept the truth safe and kept it to themselves, and he is no longer sure those are different things.</p>
                 <p>The Keeper goes white. Then she turns to you. "You are a guest. Guests may be honest. Is he right?"</p>`,
          counsel: {
            kes: `He's right. So were we, staying alive on the Drift and not sending word. Everybody kept something.`,
          },
          choices: [
            { label: '"Both. Hearth kept a light on for forty years and kept that to itself, too."', fx: { trust: 2 },
              result: `<p>It is not a comfortable answer for anyone at the table, yourself included. The Keeper pours the junior archivist another glass with her own hands.</p>` },
            { label: 'Hand her the Kharun ledger. "Someone trusted you to keep this, and to open it."', if: 'ledger', fx: { trust: 1, others: { kharun: 1 } },
              result: `<p>The Keeper unwraps the work shirt. Within the week there is a reading copy in the public hall, and a courier bound for Kharun with word that it is safe and that it is open.</p>` },
            { label: '"You kept it. What matters is what you do now."', fx: { trust: 1 },
              result: `<p>Kind, and mostly true. The Keeper accepts it. The junior archivist looks as though he had hoped for more.</p>` },
          ],
        },
      },
    },
  ],

  vesh: [
    {
      scenes: {
        a: {
          title: "The Factor's Offer",
          text: `<p>When the fast lanes died, Vesh haulers kept flying the slow ones. They charged what the market would bear, and the market was desperate.</p>
                 <p>The Factor is charming about it. Exclusive carriage of all Accord freight, a full hold for you today, and Vesh sets the rates to the small worlds.</p>`,
          counsel: {
            okoro: `Their haulers are held together with prayer. They need our charts more than we need their holds.`,
            kes: `Vesh ships fed the Drift. At a price. But they came.`,
          },
          choices: [
            { label: 'Take the deal.', fx: { hearth: 1, supplies: 4, trust: 1, others: { tessaly: -1, drift: -1 } }, set: ['veshDeal'], next: 'b',
              result: `<p>Your hold has never been so full. Within the season, word comes back along the lanes: Hearth has returned, and it has brought the Vesh price list with it.</p>` },
            { label: "Counter: open routes, and Hearth's lane surveys shared with every pilot.", fx: { hearth: -1, trust: 1 }, set: ['openCharts'], next: 'b',
              result: `<p>The Factor laughs out loud. Then she asks to see the surveys. Then she stops laughing and starts copying. "You're a terrible merchant," she says, warmly.</p>` },
            { label: 'Tell her what you think of profiteering.', fx: { trust: -1 },
              result: `<p>"We were here," the Factor says, pleasantly. "Where were you?" You do not have a good answer, and she lets the silence run.</p>` },
          ],
        },
        b: {
          title: 'The Ledger of Debts',
          text: `<p>Before you leave, the Factor shows you another book. Forty years of freight on credit. Half the small worlds owe Vesh more than they will ever pay; Anselm Drift alone owes a fortune.</p>
                 <p>"Your Accord," she says. "I would like to know whether it honours debts or forgives them. It affects my planning."</p>`,
          counsel: {
            adeyemi: `She isn't threatening you. She is genuinely asking what kind of thing we are.`,
          },
          choices: [
            { label: "Buy out the Drift's debt from your own hold.", fx: { supplies: -3, trust: 1, others: { drift: 1 } }, set: ['driftDebtFree'],
              result: `<p>She counts it twice, signs the release, and looks at you with new interest. "Paid in full. Nobody has ever paid in full." Word reaches the Drift before you do.</p>` },
            { label: "Propose converting debts to shares: Vesh gains when those worlds recover.", fx: { trust: 1 },
              result: `<p>The Factor is silent for almost a minute, which her clerks have never seen. "A stake in their good years instead of a claim on their bad ones." She keeps your sketch of the terms.</p>` },
            { label: 'Debts are between Vesh and its customers.', fx: { supplies: 1 },
              result: `<p>"Very proper," the Factor says, and sends a case of something expensive to your dock, the way one tips a discreet waiter.</p>` },
          ],
        },
      },
    },
    {
      scenes: {
        a: {
          title: 'The Quarantine Ship',
          text: `<p>A Vesh hauler has been turned away from three ports with fever aboard. The Factor, with no charm at all this time, asks you to take the sick in. One is her brother.</p>`,
          counsel: {
            maro: `I can treat them. I can't promise I can treat them and keep it off our decks.`,
            okoro: `I can rig the cargo lock as an isolation ward. It won't be pretty.`,
          },
          choices: [
            { label: 'Open the airlock. Maro treats them aboard.', crew: 'maro', fx: { supplies: -2, trust: 2 }, next: 'b',
              result: `<p>Your medical stores are gutted and two of your own crew fall ill. All but two of the sick walk off again. The Factor does not haggle with you after that.</p>` },
            { label: "Escort them to the Drift's clinic. Slower, safer.", fx: { delay: 1, trust: 1, others: { drift: 1 } }, next: 'b',
              result: `<p>A long, slow crawl with a plague ship on your wing. The Drift's medics, who have seen worse, take them without a word, and are quietly pleased to have been trusted with it.</p>` },
            { label: 'Send medicine across. Keep the locks shut.', fx: { supplies: -1, trust: 1 }, next: 'b',
              result: `<p>It is the prudent thing. Most of them live. The Factor thanks you correctly and exactly.</p>` },
          ],
        },
        b: {
          title: 'The Manifest',
          text: `<p>The hauler's manifest says <em>machine parts</em>. Its hold says otherwise: forty pit workers from Kharun Deep, who paid Vesh everything they had to get out. That is why three ports refused it.</p>
                 <p>Foreman Orrun wants her workers back. The Factor wants to know what you want, since you have made this your business.</p>`,
          counsel: {
            kes: `Nobody pays everything they have to leave a place that's fine.`,
            adeyemi: `If we carry them off, Kharun hears that Hearth helps people run. If we send them back, everyone else hears something worse.`,
          },
          choices: [
            { label: 'Carry them wherever they choose to go.', fx: { trust: 1, others: { kharun: -1 } },
              result: `<p>Most choose the Drift. A few, to your surprise, choose Vesh. On Kharun the story is told two ways, depending on the deck.</p>` },
            { label: 'Offer to take them home under your protection, to make their case in the open.', fx: { trust: 1, others: { kharun: 1 } }, set: ['peaceKV'],
              result: `<p>About half accept. The Factor, after a long look at her brother's sickbed, refunds their passage and sends a clerk along to put Vesh's filter prices on the table too. On Kharun, forty people walking back in behind your crew is something neither Orrun nor the pits forget.</p>` },
            { label: "It's a Vesh ship and a Vesh contract.", fx: {},
              result: `<p>The Factor inclines her head. You never do learn where the hauler went.</p>` },
          ],
        },
      },
    },
  ],

  drift: [
    {
      scenes: {
        a: {
          title: 'A Hull Built for Six Thousand',
          text: `<p>Anselm Drift is what is left of four dead colonies, welded onto one station. Everything is short. The Speaker meets you with a list that runs to nine pages and does not expect you to read it.</p>`,
          textIf: { veshDeal: `<p>Page one is a Vesh freight invoice, at the new rates, with Hearth's seal on the carriage contract. She has circled the seal.</p>` },
          counsel: {
            kes: `I was born on Deck Forty. Don't bring them a speech. Don't bring them me, either. I left.`,
            okoro: `The lights are browning out. Bet you that isn't on the list. Nobody lists what they've given up on.`,
          },
          choices: [
            { label: 'Empty the hold. Everything you can spare.', fx: { supplies: -4, trust: 2 }, next: 'b',
              result: `<p>It is gone in a day, and it is not enough, and it is more than anyone has brought in a decade. Children follow your crew around asking what Hearth's sky looks like.</p>` },
            { label: "Read all nine pages. Ask what isn't on the list. Leave Okoro to fix it.", crew: 'okoro', busy: 2, fx: { trust: 2 }, next: 'b',
              result: `<p>What isn't on the list is the reactor, because nobody believed it could be fixed. Okoro moves into the core with a crew of Drift apprentices and a look of deep contentment.</p>` },
            { label: 'Promise regular supply runs, starting soon.', fx: { trust: 1, promise: { cost: 3, within: 3 } }, next: 'b',
              result: `<p>The Speaker writes it at the bottom of page nine. "I'll tell them when it arrives," she says. "Not before."</p>` },
          ],
        },
        b: {
          title: 'Deck Forty',
          text: `<p>A woman comes to the airlock: Mara Kes, who leads the faction that wants nothing from Hearth, ever. She is your pilot's mother. She has not seen her daughter since the girl stowed away on a Vesh hauler at sixteen.</p>
                 <p>Kes is on the flight deck with the hatch shut.</p>`,
          counsel: {
            kes: `No.`,
            maro: `You can't prescribe this one. I've tried, with other people's families.`,
          },
          choices: [
            { label: 'Tell Kes the ship will hold at this dock as long as it takes. The choice is hers.', fx: { trust: 1 }, set: ['kesHome'],
              result: `<p>On the third day Kes walks down the ramp without a word. She is gone nine hours. Nobody asks. Afterwards the Deck Forty faction still wants nothing from Hearth, but they stop calling your ship <em>Hearth's</em>.</p>` },
            { label: 'Go down to Deck Forty yourself, and listen.', fx: { trust: 1 },
              result: `<p>Mara Kes talks for an hour about what Hearth owes and five minutes, at the end, about her daughter. You carry both messages back. Kes takes the second one and shuts the hatch again.</p>` },
            { label: 'Order Kes to go.', fx: { trust: -1 },
              result: `<p>She goes, because it is an order. It lasts four minutes and is heard three decks away. An order was the wrong tool, and the whole Drift knows who used it.</p>` },
          ],
        },
      },
    },
    {
      scenes: {
        a: {
          title: 'The Vote',
          text: `<p>The Drift will vote on the Accord. One faction has a condition: a seat equal to Hearth's. Not a junior seat, not an observer. Forty thousand refugees with the same voice as the world that left them.</p>
                 <p>You know exactly how Hearth's council will take that.</p>`,
          textIf: { veshDeal: `<p>A second faction has a shorter condition: the Vesh rates stop at their dock.</p>` },
          counsel: {
            adeyemi: `The old Concord had tiers. Core, associate, protectorate. I can tell you precisely where that led.`,
            kes: `If it isn't equal, it's charity. They've had charity.`,
          },
          choices: [
            { label: 'Agree. Equal seat, in writing.', fx: { hearth: -2, trust: 2 }, set: ['equalSeat'], next: 'b',
              result: `<p>The vote carries by a landslide. Hearth's council sends a formal note of displeasure, and a less formal one after it.</p>` },
            { label: '"You owe Vesh nothing now. Vote as free people, and I will carry whatever you decide to Hearth."', if: 'driftDebtFree', fx: { hearth: -1, trust: 2 }, next: 'b',
              result: `<p>It is the first vote in the Drift's history taken without a creditor in the room. They argue for six days, joyfully. You carry the result home exactly as written.</p>` },
            { label: "Say honestly that you can't promise it, but you'll argue for it.", fx: { trust: 1 }, next: 'b',
              result: `<p>It is a smaller answer than they wanted, and it is true. The Speaker says the Drift has had a great many large answers.</p>` },
            { label: 'Offer observer status for now.', fx: { hearth: 1, trust: -1 },
              result: `<p>"For now," the Speaker repeats. The vote is postponed, which on the Drift means something specific and unfriendly.</p>` },
          ],
        },
        b: {
          title: "The Speaker's Price",
          text: `<p>Afterwards the Speaker finds you alone. The Drift has forty thousand people and nothing to trade but people. She wants Drift crews on Accord ships, starting with yours, learning the lanes.</p>
                 <p>"We were cargo once," she says. "I would like us to be crew."</p>`,
          counsel: {
            okoro: `The apprentices I've seen here can strip a pump blind. I'd take a dozen tomorrow.`,
          },
          choices: [
            { label: 'Ask Kes to choose them, and to speak for the Drift aboard.', if: 'kesHome', fx: { hearth: -1, trust: 2 }, set: ['driftCrew'],
              result: `<p>Kes picks twelve, including two from Deck Forty that nobody expected. Your ship now has a faction aboard that is not Hearth's. It flies better for it.</p>` },
            { label: 'Take twelve apprentices aboard today.', fx: { hearth: -1, trust: 1 }, set: ['driftCrew'],
              result: `<p>Twelve bunks, twelve more mouths, and within a month twelve of the best hands on the ship. The Drift watches you undock with its own people at the ports.</p>` },
            { label: 'Promise to raise it with Hearth.', fx: {},
              result: `<p>The Speaker thanks you. She has a drawer for things that will be raised with Hearth.</p>` },
          ],
        },
      },
    },
  ],

  mirrow: [
    {
      scenes: {
        a: {
          title: 'The World That Did Fine',
          text: `<p>Mirrow has clean cities, full granaries, and a small, good fleet. They built all of it after the Concord vanished. They receive you graciously, the way you would receive a relative you had been told was dead.</p>
                 <p>"We are curious," the Convener says. "What is it you think we need?"</p>`,
          counsel: {
            adeyemi: `I have given the pitch you're thinking of. I gave it very well. Don't.`,
            maro: `Their infant mortality is lower than Hearth's. I would dearly like to know how.`,
          },
          choices: [
            { label: 'Ask how they did it.', fx: { trust: 1 }, set: ['mirrowNotes'], next: 'b',
              result: `<p>It takes three days and they are delighted to tell you. You fill two notebooks. Some of it Hearth should have thought of a century ago.</p>` },
            { label: 'Present gifts from Hearth.', fx: { supplies: -2, others: { drift: 1 } }, next: 'b',
              result: `<p>They accept with perfect manners and, you learn later, forward the lot to Anselm Drift, with a note saying it came from you.</p>` },
            { label: 'Lay out the benefits of Accord membership.', fx: { hearth: 1, trust: -1 },
              result: `<p>They listen to all of it. "That was very like the old broadcasts," the Convener says kindly. Lunch is excellent and brief.</p>` },
          ],
        },
        b: {
          title: "The Convener's Garden",
          text: `<p>She walks you through a garden planted the year the ships stopped. The trees are forty years old and enormous.</p>
                 <p>"We spent the time on this," she says. "I have always wondered. What did Hearth do with forty years?"</p>`,
          counsel: {
            kes: `Kept the lights on and the doors shut. That's what it looked like from outside.`,
          },
          choices: [
            { label: '"We finally read our own records. It took us this long to be able to."', if: 'ordersOut', fx: { trust: 2 },
              result: `<p>"Ah," the Convener says. "We read them last season, when the courier came. We wondered whether you had." She cuts you a graft from the oldest tree, to take home.</p>` },
            { label: '"We waited to be rescued. Eventually we noticed it would have to be us."', fx: { trust: 1 },
              result: `<p>She laughs, not unkindly. "We had that year too. It was our third. You were slower, but you had more to lose."</p>` },
            { label: '"We kept the knowledge alive. Someone had to."', fx: {},
              result: `<p>"Yes," the Convener says, looking at her trees. "Someone did."</p>` },
          ],
        },
      },
    },
    {
      scenes: {
        a: {
          title: 'A Different Shape',
          text: `<p>The Convener has a proposal. Mirrow will not join anything. But it will sign a treaty of neighbours: no centre, no members, an open lane and a standing promise to answer each other's calls.</p>
                 <p>"You keep trying to relight the old thing," she says. "Have you considered that it might be a different shape now?"</p>`,
          counsel: {
            adeyemi: `The charter I swore to ran to four hundred pages. I could not tell you now what was in it.`,
            okoro: `Hearth will hate it. Hearth hates most things that work.`,
          },
          choices: [
            { label: '"It already is. The Drift holds a seat equal to Hearth\'s."', if: 'equalSeat', fx: { trust: 3 }, next: 'b',
              result: `<p>The Convener asks you to say it again. Then she sends for the treaty and, with her own pen, crosses out a clause she had put in to protect Mirrow from you.</p>` },
            { label: 'Sign as neighbours.', fx: { hearth: -1, trust: 2 }, next: 'b',
              result: `<p>It is one page long. There is no preamble about destiny. You find, signing it, that you believe every word, which was not true of the Concord charter.</p>` },
            { label: "Ask Mirrow to host the Accord's first assembly. Not Hearth.", fx: { hearth: -2, trust: 2, allMet: 1 }, next: 'b',
              result: `<p>Hearth's council is apoplectic. Everywhere else, people who had been waiting to see whether this was the old Concord in a new coat get their answer.</p>` },
            { label: 'Hold out for full membership.', fx: { hearth: 1, trust: -2 },
              result: `<p>"Ah," the Convener says. She has the treaty put away. You are welcome to visit, she says, any time.</p>` },
          ],
        },
        b: {
          title: 'The Open Lane',
          text: `<p>Mirrow has ships, and you have one. The Convener offers to send hers to distress calls you cannot reach. They will fly Mirrow's colours, take no orders from you or from Hearth, and go because a neighbour called.</p>`,
          counsel: {
            kes: `More ships answering is more ships answering. I don't care whose paint.`,
            adeyemi: `The council will ask whose fleet it is. The honest answer is nobody's, and that is the point.`,
          },
          choices: [
            { label: 'Accept, gladly, on exactly those terms.', fx: { hearth: -1, trust: 1 }, set: ['mirrowFleet'],
              result: `<p>The first Mirrow cutter leaves the same week. Somewhere out there, a world that called for Hearth is going to be answered by a stranger, and will have to rethink a few things.</p>` },
            { label: 'Ask that they fly Accord colours.', fx: { hearth: 1, trust: -1 },
              result: `<p>"There are no Accord colours," the Convener points out. "You would have to invent them, and then we would have to salute them." The offer is withdrawn, pleasantly.</p>` },
            { label: 'Decline. The Accord should answer its own calls.', fx: {},
              result: `<p>She accepts this with a small bow. "With one ship," she says. It is not quite a question.</p>` },
          ],
        },
      },
    },
  ],
};

// Distress calls. Each kind has an officer who can handle it; otherwise it costs cargo or a pledge.
const CALL_KINDS = [
  { short: 'Fever', crew: 'maro', title: 'Fever',
    text: `<p>A fever has got into {W}'s water. The clinics are full, and the people running them have not slept in days.</p>`,
    counsel: { maro: `It's waterborne. I need a week and people who will do what I say.` },
    lead: 'Send Maro into the wards.',
    leadResult: `<p>Maro takes over a ward, then a floor, then the whole clinic rota. She is unbearable for three weeks and nobody dies who did not have to.</p>`,
    give: "Hand over the ship's medical stores.",
    giveResult: `<p>Your own sickbay is down to bandages. The fever breaks in a fortnight.</p>` },
  { short: 'Air plant failure', crew: 'okoro', title: 'Counting Hours',
    text: `<p>{W}'s main air plant has failed and the backups are older than anyone alive. They are counting hours.</p>`,
    counsel: { okoro: `I've seen that model. In a museum. I can fix it.` },
    lead: 'Send Okoro and his tools.',
    leadResult: `<p>Okoro rebuilds a pump from three dead ones and a galley fan. He leaves behind a hand-drawn manual and two people who can read it.</p>`,
    give: 'Strip the spares from your own ship.',
    giveResult: `<p>Your ship runs a little hotter and a little louder afterwards. {W} breathes.</p>` },
  { short: 'Wreckers', crew: 'kes', title: 'Wreckers',
    text: `<p>Salvage crews from nowhere in particular are stripping {W}'s outer docks, betting that nobody will come.</p>`,
    counsel: { kes: `They're scavengers, not soldiers. They'll leave if staying looks expensive.` },
    lead: 'Have Kes put the ship between them and the docks.',
    leadResult: `<p>Kes parks four thousand tons of ship in the salvagers' cutting lane and reads a novel. On the second day they leave. Nobody fires anything.</p>`,
    give: 'Buy them off with cargo.',
    giveResult: `<p>They take the crates and go. It is not dignified. {W} keeps its docks.</p>` },
  { short: 'Unrest', crew: 'adeyemi', title: 'Two Halves',
    text: `<p>{W}'s council has split over whether to deal with Hearth at all, and the argument has reached the streets. Both halves asked you to come. Neither will say what for.</p>`,
    counsel: { adeyemi: `They do not need an answer from Hearth. They need a witness.` },
    lead: 'Send Adeyemi to sit with both halves.',
    leadResult: `<p>Adeyemi listens for six days and proposes nothing. On the seventh the two halves, united in finding him exhausting, propose something themselves.</p>`,
    give: 'Feed the districts that have been cut off.',
    giveResult: `<p>Hungry people argue badly. Fed, they go back to arguing well, which on {W} counts as peace.</p>` },
];
const PLEDGE = { cost: 3, within: 4 };

function callScene(o) {
  const k = CALL_KINDS[o.kind], w = WORLDS[o.world].name, f = t => t.replace(/\{W\}/g, w);
  const choices = [
    { label: k.lead, crew: k.crew, fx: { trust: 1 }, result: f(k.leadResult) },
    { label: k.give, fx: { supplies: -2, trust: 1 }, result: f(k.giveResult) },
  ];
  if (!hasPledge(o.world)) choices.push({ label: 'You have too little aboard. Pledge a relief convoy.', fx: { trust: 1, promise: PLEDGE },
    result: `<p>You have nothing to give today, and say so. They write the pledge down. On ${w} they know exactly what a promise from Hearth has been worth. You have until the date to change that.</p>` });
  choices.push({ label: 'Do what little you can, and move on.', fx: {},
    result: `<p>You came. That is noted, along with how long you stayed.</p>` });
  return { title: k.title, text: f(k.text), counsel: k.counsel, choices };
}

const EPILOGUES = [
  ['ordersWhole', `The record of the Withdrawal is read in schools now, apology and all.`],
  ['recognisedOrrun', `On Kharun, Hearth's seal still hangs in the Foreman's office. The pits have not forgotten whose it is.`],
  ['veshDeal', `Vesh haulers carry the Accord's freight, at Vesh's prices.`],
  ['driftDebtFree', `Anselm Drift owes nobody anything, for the first time in its history.`],
  ['equalSeat', `When the assembly meets, the Drift sits level with Hearth.`],
  ['kesHome', `Kes takes shore leave on Deck Forty now. She does not say how it goes.`],
  ['mirrowFleet', `Mirrow's cutters answer calls in colours that are nobody's but their own.`],
  ['peaceTD', `Tessaly grain feeds the Drift, and the harbor that was shut is open.`],
  ['peaceKV', `Vesh sells Kharun its filters at a price both sides will say out loud.`],
];

// ---------- state ----------

let S;

function newGame() {
  S = {
    season: 1, supplies: 6, at: 'hearth', phase: 'intro',
    trust: {}, met: { hearth: true }, lit: {}, ep: {}, epReady: {},
    log: [], ended: false, flags: {}, away: {}, call: null, justCall: false, tired: {}, seen: {}, mandate: MANDATE_START, reported: 0, recalled: false, scene: null, nextScene: null,
    obs: [], notes: [], delay: 0, kept: 0, broken: 0, calls: 0, missed: 0,
    resultTitle: '', resultText: '',
  };
  for (const id in WORLDS) { S.trust[id] = 0; S.ep[id] = 0; S.epReady[id] = 0; }
}

const others = () => Object.keys(WORLDS).filter(id => !WORLDS[id].home);
const litCount = () => others().filter(id => S.lit[id]).length;
const restock = () => 2 + S.mandate;
const rivalryOf = id => RIVALRIES.find(r => r.pair.includes(id) && !S.flags[r.peace]);
const rivalOf = id => { const r = rivalryOf(id); return r ? r.pair.find(x => x !== id) : null; };
const aidCost = () => S.flags.driftCrew ? 1 : 2;
const neighbors = id => LANES.filter(l => l.includes(id)).map(l => l[0] === id ? l[1] : l[0]);
const note = (text, cls) => { S.notes.push({ text, cls: cls || '' }); logLine('      · ' + text); };

// Run log: every action and consequence, for pasting back when tuning balance.
function logLine(t) {
  S.log.push(t);
  if (typeof window !== 'undefined') console.log(t);
}
const snap = () => `supplies ${S.supplies} | mandate ${S.mandate} | lit ${litCount()} | trust ` +
  others().map(id => `${WORLDS[id].name.split(' ')[0]} ${S.trust[id]}${S.lit[id] ? '*' : ''}`).join(', ');

function dist(a, b) {
  const q = [[a, 0]], seen = { [a]: true };
  while (q.length) {
    const [n, d] = q.shift();
    if (n === b) return d;
    for (const m of neighbors(n)) if (!seen[m]) { seen[m] = true; q.push([m, d + 1]); }
  }
  return 9;
}
// A lit neighbour answers a call you cannot reach, unless the two are still rivals.
const coveredBy = id => neighbors(id).find(n => !WORLDS[n].home && S.lit[n] && rivalOf(id) !== n);
const aboard = k => !S.away[k];
const hasPledge = id => S.obs.some(o => o.type === 'promise' && o.world === id);
const canLead = k => !S.away[k] && !S.tired[k];
// A lit world with a lit neighbour (or Hearth) holds itself up. So does one where an officer is stationed.
const anchored = id => (S.lit[id] && neighbors(id).some(n => WORLDS[n].home || S.lit[n])) || Object.values(S.away).some(a => a.where === id);

function mandate(n) {
  if (!n) return;
  const before = S.mandate;
  S.mandate = Math.max(0, Math.min(MANDATE_MAX, before + n));
  const d = S.mandate - before;
  if (d) note(`Hearth's mandate ${d > 0 ? '+' + d : d}`, d > 0 ? 'good' : 'bad');
  if (S.mandate === 0) { S.recalled = true; note('The council has seen enough. A recall order is on its way.', 'bad'); }
}

function bump(id, n) {
  if (!n || WORLDS[id].home) return;
  const before = S.trust[id];
  let to = Math.max(MIN_TRUST, Math.min(5, before + n));
  const rival = rivalOf(id);
  if (n > 0 && rival) {
    const cap = Math.max(before, S.trust[rival] + RIVAL_GAP);
    if (to > cap) {
      to = cap;
      note(`${WORLDS[id].name} holds back. They see how little ${WORLDS[rival].name} trusts you.`, 'bad');
    }
  }
  S.trust[id] = to;
  const d = to - before;
  if (d) note(`${WORLDS[id].name}: trust ${d > 0 ? '+' + d : d}`, d > 0 ? 'good' : 'bad');
}

function updateLights() {
  for (const id of others()) {
    if (!S.lit[id] && S.trust[id] >= THRESH) {
      S.lit[id] = true;
      note(`${WORLDS[id].name} lights its beacon.`, 'lit');
    } else if (S.lit[id] && S.trust[id] < LAPSE) {
      S.lit[id] = false;
      note(`${WORLDS[id].name}'s beacon goes dark.`, 'bad');
    }
  }
}

function episodeHere() {
  const id = S.at;
  if (WORLDS[id].home) return null;
  const list = EPISODES[id];
  if (S.ep[id] < list.length && (S.scene || S.season >= S.epReady[id])) return list[S.ep[id]];
  return null;
}

const sceneHere = () => { if (S.call) return callScene(S.call); const e = episodeHere(); return e ? e.scenes[S.scene || 'a'] : null; };
const choicesHere = () => sceneHere().choices.filter(c => (!c.if || S.flags[c.if]) && !(c.unless && S.flags[c.unless]));

function canChoose(c) {
  if (c.fx.supplies < 0 && S.supplies < -c.fx.supplies) return false;
  if (c.crew && !canLead(c.crew)) return false;
  return true;
}

// ---------- turn flow ----------

function travel(id) {
  const from = S.at;
  S.at = id;
  S.met[id] = true;
  S.notes = [];
  S.scene = null;
  S.call = null;
  S.justCall = false;
  S.seen[id] = S.season;
  const w = WORLDS[id];

  // Settle anything owed here.
  S.obs = S.obs.filter(o => {
    if (o.world !== id) return true;
    if (o.type === 'call') { S.call = o; return false; }
    if (S.supplies < o.cost) {
      note(`You owe ${w.name} ${o.cost} supplies and your hold is short.`, 'bad');
      return true;
    }
    S.supplies -= o.cost;
    S.kept++;
    note(`Promise kept: ${o.cost} supplies delivered to ${w.name}.`, 'good');
    bump(id, 1);
    return false;
  });

  if (w.home) {
    const fresh = Math.max(0, litCount() - S.reported);
    if (fresh) { note(`You report ${fresh} new beacon${fresh > 1 ? 's' : ''} to the council.`, 'good'); mandate(fresh); S.reported = litCount(); }
    S.supplies += restock();
    note(`Hearth restocks your hold: +${restock()} supplies.`, 'good');
  }
  else if (S.lit[id] && from !== id) { S.supplies += LIT_RESTOCK; note(`${w.name}'s beacon is lit. Its docks load what they can spare: +${LIT_RESTOCK} supplies.`, 'good'); }
  updateLights();
  S.phase = S.call || episodeHere() ? 'episode' : 'visit';
}

function choose(i) {
  const id = S.at, scene = sceneHere(), c = choicesHere()[i];
  if (!c || !canChoose(c)) return;
  S.notes = [];
  const fx = c.fx;
  if (fx.supplies) { S.supplies += fx.supplies; note(`Supplies ${fx.supplies > 0 ? '+' + fx.supplies : fx.supplies}`); }
  bump(id, fx.trust);
  mandate(fx.hearth);
  if (fx.others) for (const k in fx.others) bump(k, fx.others[k]);
  if (fx.allMet) for (const k of others()) if (k !== id && S.met[k]) bump(k, fx.allMet);
  if (fx.promise) {
    const due = S.season + fx.promise.within;
    S.obs.push({ type: 'promise', world: id, cost: fx.promise.cost, due });
    note(`Promised: ${fx.promise.cost} supplies to ${WORLDS[id].name} by season ${due}.`);
  }
  if (fx.delay) { S.delay += fx.delay; note(`This takes an extra season.`); }
  for (const f of c.set || []) {
    if (!S.flags[f]) { S.flags[f] = true; if (THREADS[f]) note(`New thread: ${THREADS[f]}.`, 'lit'); }
  }
  if (c.crew && !c.busy) S.tired[c.crew] = S.season + 1 + S.delay + REST;
  if (c.crew && c.busy) {
    S.away[c.crew] = { until: S.season + 1 + S.delay + c.busy, where: id };
    note(`${CREW[c.crew].name} stays on ${WORLDS[id].name} until season ${S.away[c.crew].until}.`);
  }
  if (S.call) {
    S.call = null;
    S.justCall = true;
    S.calls++;
  } else if (c.next) {
    S.nextScene = c.next;
  } else {
    S.nextScene = null;
    S.ep[id]++;
    S.epReady[id] = S.season + 2 + S.delay;
  }
  updateLights();
  S.resultTitle = scene.title;
  S.resultText = c.result;
  S.phase = 'result';
}

function proceed() {
  if (S.recalled) { S.phase = 'end'; return; }
  // A call answered does not use up the visit: the world's own business still waits.
  if (S.justCall) {
    S.justCall = false;
    if (episodeHere()) { S.notes = []; S.phase = 'episode'; return; }
  }
  if (S.nextScene) {
    S.scene = S.nextScene;
    S.nextScene = null;
    S.notes = [];
    S.phase = 'episode';
  } else {
    endSeason();
  }
}

function visit(kind) {
  S.notes = [];
  if (kind === 'aid' && S.supplies >= aidCost()) {
    S.supplies -= aidCost();
    note(`Supplies -${aidCost()}`);
    bump(S.at, 1);
    updateLights();
    S.resultTitle = 'Aid delivered';
    S.resultText = `<p>Your crew spends the season hauling crates and fixing what they can reach. Nothing dramatic happens. That is rather the point.</p>`;
    S.phase = 'result';
  } else if (kind === 'pledge' && !hasPledge(S.at)) {
    const due = S.season + PLEDGE.within;
    S.obs.push({ type: 'promise', world: S.at, cost: PLEDGE.cost, due });
    note(`Promised: ${PLEDGE.cost} supplies to ${WORLDS[S.at].name} by season ${due}.`);
    bump(S.at, 1);
    updateLights();
    S.resultTitle = 'A pledge';
    S.resultText = `<p>You name a cargo and a date in front of witnesses. It costs you nothing today. Somebody writes it down, the way people out here have learned to.</p>`;
    S.phase = 'result';
  } else {
    endSeason();
  }
}

function distress() {
  const pool = others().filter(id => S.met[id] && id !== S.at && !S.obs.some(o => o.world === id && o.type === 'call'));
  if (!pool.length) return;
  const id = pool[Math.floor(Math.random() * pool.length)];
  const due = S.season + Math.max(3, dist(S.at, id) + 2) + (S.flags.openCharts ? 1 : 0);
  const kind = Math.floor(Math.random() * CALL_KINDS.length);
  S.obs.push({ type: 'call', world: id, kind, due });
  note(`${CALL_KINDS[kind].short} on ${WORLDS[id].name}. They are calling for help. Be there by season ${due}.`, 'bad');
}

function endSeason() {
  const adv = 1 + S.delay;
  S.delay = 0;
  S.notes = [];
  S.scene = null;
  for (let i = 0; i < adv; i++) {
    S.season++;
    if (CALL_SEASONS.includes(S.season)) distress();
    const rv = REVIEWS.find(r => r.season === S.season);
    if (rv) {
      const n = litCount();
      if (n >= rv.need) { note(`Council review: ${n} beacon${n === 1 ? '' : 's'} lit, ${rv.need} expected. The commission is renewed.`, 'good'); }
      else { note(`Council review: ${rv.need} beacon${rv.need === 1 ? '' : 's'} expected, ${n} lit. The council is not impressed.`, 'bad');
        // A review can put you on notice, but only your own choices can get you recalled.
        if (S.mandate > 1) mandate(-1);
        else note('You are on notice. One more step against the council and the ship is recalled.', 'bad'); }
    }
    for (const id of others()) {
      if (!S.met[id]) continue;
      if (id === S.at || anchored(id)) { S.seen[id] = S.season; continue; }
      if (S.trust[id] > 0 && S.season - S.seen[id] >= NEGLECT) {
        note(`No ship has called at ${WORLDS[id].name} in ${S.season - S.seen[id]} seasons.`, 'bad');
        bump(id, -1);
        S.seen[id] = S.season;
      }
    }
  }
  for (const k in S.tired) if (S.tired[k] <= S.season) delete S.tired[k];
  for (const k in S.away) {
    if (S.away[k].until <= S.season) { delete S.away[k]; note(`${CREW[k].name} rejoins the ship.`, 'good'); }
  }
  S.obs = S.obs.filter(o => {
    if (o.due >= S.season) return true;
    const n = WORLDS[o.world].name;
    if (o.type === 'promise') {
      S.broken++;
      note(`Promise broken: the convoy never reached ${n}. Word travels.`, 'bad');
      bump(o.world, -2);
      for (const k of others()) if (k !== o.world && S.met[k]) bump(k, -1);
    } else if (coveredBy(o.world)) {
      note(`You could not reach ${n}. ${WORLDS[coveredBy(o.world)].name} answered instead.`, 'good');
    } else if (S.flags.mirrowFleet) {
      note(`You could not reach ${n}. A Mirrow cutter did.`, 'good');
    } else {
      S.missed++;
      note(`${n} called and no one came.`, 'bad');
      bump(o.world, -1);
    }
    return false;
  });
  updateLights();
  S.phase = S.season > SEASONS || S.recalled ? 'end' : 'map';
}

function act(name, arg) {
  const was = S.phase;
  if (name === 'begin') {
    newGame(); S.phase = 'map';
    logLine('=== The Flickering Candle: new run ===');
    logLine(`S1  START  ${snap()}`);
  }
  else if (name === 'travel' && S.phase === 'map' && (arg === S.at || neighbors(S.at).includes(arg))) {
    logLine(`S${S.season}  ${arg === S.at ? 'STAY at ' + WORLDS[arg].name : 'TRAVEL ' + WORLDS[S.at].name + ' -> ' + WORLDS[arg].name}`);
    travel(arg);
  }
  else if (name === 'choose' && S.phase === 'episode') {
    const sc = sceneHere(), cs = choicesHere(), c = cs[+arg];
    if (c && canChoose(c)) {
      const blocked = cs.filter(x => !canChoose(x)).length;
      logLine(`S${S.season}  ${S.call ? 'CALL' : 'SCENE'} [${sc.title}] chose ${+arg + 1} of ${cs.length}${blocked ? ` (${blocked} unavailable)` : ''}: "${c.label}"`);
    }
    choose(+arg);
  }
  else if (name === 'visit' && S.phase === 'visit') {
    logLine(`S${S.season}  VISIT ${WORLDS[S.at].name}: ${arg}`);
    visit(arg);
  }
  else if (name === 'continue' && S.phase === 'result') proceed();
  if (S.phase === 'map' && was !== 'map' && name !== 'begin') logLine(`S${S.season}  STATUS ${snap()}${S.obs.length ? ' | owed: ' + S.obs.map(o => `${o.type} ${WORLDS[o.world].name} by S${o.due}`).join('; ') : ''}`);
  if (S.phase === 'end' && !S.ended) {
    S.ended = true;
    logLine(`=== END${S.recalled ? ' (recalled)' : ''}: ${litCount()} of 6 beacons | ${snap()}`);
    logLine(`    promises kept ${S.kept}, broken ${S.broken} | calls answered ${S.calls}, missed ${S.missed}`);
    logLine(`    threads: ${Object.keys(S.flags).join(', ') || 'none'}`);
  }
  render();
}

// ---------- rendering ----------

const pips = id => S.trust[id] < 0 ? '✕'.repeat(-S.trust[id]) + '○'.repeat(5) : '●'.repeat(S.trust[id]) + '○'.repeat(5 - S.trust[id]);

function notesHtml() {
  if (!S.notes.length) return '';
  return `<ul class="notes">${S.notes.map(n => `<li class="${n.cls}">${n.text}</li>`).join('')}</ul>`;
}

function counselHtml(scene) {
  const lines = Object.keys(scene.counsel || {}).filter(aboard)
    .map(k => `<div class="counsel"><b>${CREW[k].short}</b> ${scene.counsel[k]}</div>`).join('');
  return lines ? `<div class="counsels">${lines}</div>` : '';
}

function footerHtml() {
  if (S.phase === 'intro' || S.phase === 'end') return '';
  let h = '';
  if (S.obs.length) {
    const rows = S.obs.slice().sort((a, b) => a.due - b.due).map(o => {
      const what = o.type === 'promise' ? `Promised ${o.cost} supplies to` : `${CALL_KINDS[o.kind].short}: distress call from`;
      const soon = o.due - S.season <= 1 ? 'soon' : '';
      const cov = o.type === 'call' && coveredBy(o.world);
      return `<div class="${soon}">${what} ${WORLDS[o.world].name} — by season ${o.due}${cov ? ` <span style="color:var(--good)">(${WORLDS[cov].name} will answer if you cannot)</span>` : ''}</div>`;
    }).join('');
    h += `<div class="obs"><h3>What you owe</h3>${rows}</div>`;
  }
  const crew = Object.keys(CREW).map(k => {
    const a = S.away[k];
    const t = S.tired[k];
    return `<div class="crew ${a || t ? 'gone' : ''}" title="${CREW[k].bio}"><b>${CREW[k].name}</b> · ${CREW[k].role}${a ? ` — on ${WORLDS[a.where].name} until season ${a.until}` : t ? ` — spent, ready again in season ${t}` : ''}</div>`;
  }).join('');
  h += `<div class="obs"><h3>Crew</h3>${crew}</div>`;
  const riv = RIVALRIES.filter(r => !S.flags[r.peace]).map(r => {
    const [a, b] = r.pair;
    return `<div title="${r.why}"><b style="color:var(--bad);font-weight:600">${WORLDS[a].name} ✕ ${WORLDS[b].name}</b> — ${r.why}</div>`;
  }).join('');
  if (riv) h += `<div class="obs"><h3>Rivalries</h3>${riv}<div style="margin-top:4px">Neither will trust you more than ${RIVAL_GAP} above the other.</div></div>`;
  const threads = Object.keys(THREADS).filter(f => S.flags[f]).map(f => `<div>◆ ${THREADS[f]}</div>`).join('');
  if (threads) h += `<div class="obs"><h3>Threads</h3>${threads}</div>`;
  return h;
}

function rivalHtml(id) {
  const r = rivalOf(id);
  if (!r) return '';
  const cap = Math.min(5, S.trust[r] + RIVAL_GAP), room = cap - S.trust[id];
  if (cap >= 5) return '';
  return `<ul class="notes"><li class="${room <= 0 ? 'bad' : ''}">Rival of ${WORLDS[r].name} (trust ${S.trust[r]}). ${room <= 0
    ? `${WORLDS[id].name} will not trust you any further until ${WORLDS[r].name} does.`
    : `${WORLDS[id].name} can gain at most ${room} more trust for now.`}</li></ul>`;
}

function costTag(c) {
  const t = [], fx = c.fx;
  if (c.if) t.push(`◆ ${THREADS[c.if]}`);
  if (c.crew) {
    const a = S.away[c.crew];
    t.push(a ? `${CREW[c.crew].short} is away on ${WORLDS[a.where].name}`
      : S.tired[c.crew] ? `${CREW[c.crew].short} is spent until season ${S.tired[c.crew]}`
      : c.busy ? `${CREW[c.crew].short} stays behind for ${c.busy} seasons` : `led by ${CREW[c.crew].short}, who then needs ${REST} seasons`);
  }
  if (fx.hearth < 0) t.push(S.mandate + fx.hearth <= 0 ? `<span style="color:var(--bad)">Hearth will recall you for this</span>` : `<span style="color:var(--bad)">Hearth's mandate ${fx.hearth}</span>`);
  if (fx.hearth > 0) t.push(`<span style="color:var(--good)">Hearth approves: mandate +${fx.hearth}</span>`);
  if (fx.supplies < 0) t.push(`${-fx.supplies} supplies`);
  if (fx.supplies > 0) t.push(`gain ${fx.supplies} supplies`);
  if (fx.delay) t.push(`takes an extra season`);
  if (fx.promise) t.push(`a promise: ${fx.promise.cost} supplies within ${fx.promise.within} seasons`);
  return t.length ? `<span class="tag">${t.join(' · ')}</span>` : '';
}

function renderMap() {
  const canGo = id => S.phase === 'map' && (id === S.at || neighbors(S.at).includes(id));
  let h = `<svg viewBox="0 0 100 72" preserveAspectRatio="xMidYMid meet">
    <defs><radialGradient id="g"><stop offset="0" stop-color="#ffb84d" stop-opacity=".7"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient></defs>`;
  for (const [a, b] of LANES) {
    const A = WORLDS[a], B = WORLDS[b];
    const on = (a === S.at || b === S.at) && S.phase === 'map';
    const both = (S.lit[a] || A.home) && (S.lit[b] || B.home);
    h += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${both ? '#7a5a2a' : on ? '#4a5578' : '#222a40'}" stroke-width="${both ? .5 : .3}" stroke-dasharray="${both ? '' : '1 1'}"/>`;
  }
  for (const id in WORLDS) {
    const w = WORLDS[id], lit = w.home || S.lit[id], met = S.met[id], here = id === S.at && S.phase !== 'intro';
    const owed = S.obs.some(o => o.world === id);
    h += `<g class="node ${canGo(id) ? 'go' : ''}" data-act="travel" data-arg="${id}"><title>${w.name} — ${w.blurb}</title>`;
    if (lit) h += `<circle class="glow" cx="${w.x}" cy="${w.y}" r="${w.home ? 8 : 6.5}" fill="url(#g)"/>`;
    if (here) h += `<circle class="here" cx="${w.x}" cy="${w.y}" r="5" fill="none" stroke="#e9e3d5" stroke-width=".35"/>`;
    h += `<circle class="body" cx="${w.x}" cy="${w.y}" r="${w.home ? 3 : 2.4}" fill="${lit ? '#ffb84d' : met ? '#3b4563' : '#1b2135'}" stroke="${lit ? '#ffd699' : '#4a5578'}" stroke-width=".3"/>`;
    if (owed) h += `<circle cx="${w.x + 3}" cy="${w.y - 3}" r="1" fill="#e0705f"/>`;
    h += `<text x="${w.x}" y="${w.y + 6.6}" text-anchor="middle" font-size="2.7" ${met ? '' : 'opacity=".55"'}>${w.name}</text>`;
    if (!w.home && (met || S.trust[id] < 0)) h += `<text x="${w.x}" y="${w.y + 9.6}" text-anchor="middle" font-size="2" style="fill:#ffb84d;letter-spacing:.3px">${pips(id)}</text>`;
    h += `</g>`;
  }
  return h + `</svg>`;
}

function renderSide() {
  const w = WORLDS[S.at];
  if (S.phase === 'intro') {
    return `<div class="kicker">Forty years after the lanes went dark</div><h2>The Flickering Candle</h2>
      <div class="prose">
        <p>The Concord once held two hundred worlds together. Then the fast lanes failed, and the ships stopped coming, and every world learned what it was like to be alone.</p>
        <p>Hearth kept one light burning. Now it has one ship that can cross the dark again, and it has given that ship to you, with a crew of four officers who do not all agree about what it is for.</p>
        <p>Your commission runs ${SEASONS} seasons. The council reviews it at the start of seasons ${REVIEWS.map(r => r.season).join(' and ')}, expecting ${REVIEWS.map(r => r.need).join(' and then ')} beacons, and at the end it votes on whether to build a second ship. That vote weighs your beacons and whatever mandate you have left. Six worlds are in reach. They remember being left. You cannot order them back, you cannot be everywhere, and they will hold you to every word you say.</p>
        <p>A world lights its beacon when its trust reaches ${THRESH}. It can go dark again. What you do on one world will be heard of on the others, and some of them have old quarrels: befriend one too quickly and its rival will hold back.</p>
        <p>Your hold fills at Hearth, and how full depends on the council's <b>mandate</b>. A world with a lit beacon will also load a little when you arrive, so every light extends your reach. They sent you to restore the Concord. Much of what the worlds actually want will cost you their patience; coming home to report a new beacon earns some back. Spend the last of it on a choice and you are recalled; each choice shows what it will cost.</p>
        <p>Trust fades on a world left unvisited for ${NEGLECT} seasons, unless its beacon is lit and stands next to another light. An officer who leads needs ${REST} seasons before leading again. When a world calls for help and you cannot reach it, a lit neighbour will answer in your place. Out in the dark, a promise is cheaper than a crate, until it comes due.</p>
      </div>
      <button class="primary" data-act="begin">Take the ship out</button>`;
  }
  if (S.phase === 'map') {
    const opts = neighbors(S.at).map(id => {
      const n = WORLDS[id];
      const rv = rivalOf(id);
      const sub = n.home ? `Report in and restock: +${restock()} supplies` : `${S.lit[id] ? `Lit: +${LIT_RESTOCK} supplies on arrival. ` : ''}${S.met[id] ? `<span class="pips">${pips(id)}</span> · ` : ''}${n.blurb}${rv ? (S.trust[id] >= S.trust[rv] + RIVAL_GAP ? ` <span style="color:var(--bad)">Held back by its rival ${WORLDS[rv].name}.</span>` : ` Rival of ${WORLDS[rv].name}.`) : ''}${S.met[id] && !anchored(id) && S.trust[id] > 0 && S.season - S.seen[id] >= NEGLECT - 2 ? ` <span style="color:var(--bad)">Last visited ${S.season - S.seen[id]} seasons ago.</span>` : ''}`;
      return `<button data-act="travel" data-arg="${id}">Set course for ${n.name}<span class="tag">${sub}</span></button>`;
    }).join('');
    return `<div class="kicker">Season ${S.season} of ${SEASONS}</div><h2>In orbit at ${w.name}</h2>
      ${notesHtml()}
      ${(r => r && litCount() < r.need ? `<ul class="notes"><li class="bad">The council reviews your commission ${r.season === S.season + 1 ? 'at the end of this season' : `at the start of season ${r.season}`}. It expects ${r.need} beacon${r.need === 1 ? '' : 's'}; you have ${litCount()}. Falling short costs mandate.</li></ul>` : '')(REVIEWS.find(r => r.season > S.season && r.season - S.season <= 2))}
      <div class="prose"><p>One ship, one season, one destination. Where do you go?</p></div>
      ${opts}
      <button data-act="travel" data-arg="${S.at}">Stay at ${w.name}<span class="tag">${w.home ? `Report in and restock: +${restock()} supplies` : 'Spend the season here'}</span></button>
      ${footerHtml()}`;
  }
  if (S.phase === 'episode') {
    const sc = sceneHere();
    const extra = Object.keys(sc.textIf || {}).filter(f => S.flags[f]).map(f => sc.textIf[f]).join('');
    return `<div class="kicker">${S.call ? 'Distress call · ' : ''}${w.name} · Season ${S.season}</div><h2>${sc.title}</h2>
      ${notesHtml()}
      ${rivalHtml(S.at)}
      <div class="prose">${sc.text}${extra}</div>
      ${counselHtml(sc)}
      ${choicesHere().map((c, i) => `<button data-act="choose" data-arg="${i}" ${canChoose(c) ? '' : 'disabled'}>${c.label}${costTag(c)}</button>`).join('')}
      ${footerHtml()}`;
  }
  if (S.phase === 'visit') {
    const body = w.home
      ? `<p>Hearth's docks are half-lit and fully staffed. The council wants a report. The dockhands just want to know if anyone out there is still alive.</p>`
      : S.ep[S.at] >= EPISODES[S.at].length
        ? `<p>${w.name} has no crisis for you this season. People nod to your crew in the corridors, or don't.</p>`
        : `<p>${w.name} is still digesting your last visit. Nothing here needs deciding yet.</p>`;
    return `<div class="kicker">${w.name} · Season ${S.season}</div><h2>${w.home ? 'Home port' : 'A quiet season'}</h2>
      ${notesHtml()}
      <div class="prose">${body}</div>
      ${w.home ? '' : rivalHtml(S.at)}
      ${w.home ? '' : `<button data-act="visit" data-arg="aid" ${S.supplies >= aidCost() ? '' : 'disabled'}>Deliver aid and lend a hand<span class="tag">${aidCost()} supplies</span></button>`}
      ${w.home || hasPledge(S.at) ? '' : `<button data-act="visit" data-arg="pledge">Pledge a convoy<span class="tag">a promise: ${PLEDGE.cost} supplies within ${PLEDGE.within} seasons</span></button>`}
      <button data-act="visit" data-arg="rest">${w.home ? 'Report in and refit' : 'Rest the crew'}</button>
      ${footerHtml()}`;
  }
  if (S.phase === 'result') {
    return `<div class="kicker">${w.name} · Season ${S.season}</div><h2>${S.resultTitle}</h2>
      <div class="prose">${S.resultText}</div>
      ${notesHtml()}
      <button class="primary" data-act="continue">Continue</button>
      ${footerHtml()}`;
  }
  // end
  const n = litCount();
  const tiers = [
    [6, 'The Sky Relit', `Every world in reach has lit its beacon. It is not the Concord. Nobody calls it that. It is six lights and a home port that agreed, one conversation at a time, to answer when the others call.`],
    [4, 'A Constellation', `Enough lights now that a pilot can steer by them. The Accord is small and argumentative and real. The worlds still dark can see it from where they are, and they are watching what it does next.`],
    [2, 'A Few Lights', `A handful of beacons, far apart. It might be the start of something. It might be the last of something. Hearth's council calls it a disappointment. On the worlds that lit, they call it the year a ship came back.`],
    [0, 'The Candle Gutters', `Hearth's light still burns, alone. The ship comes home with a full log and an empty chart. Out in the dark they remember you came, and what you said, and what you did after.`],
  ];
  let [, title, text] = tiers.find(t => n >= t[0]);
  text += n >= 4 && S.mandate >= 3 ? ` The council votes, narrowly, to lay down a second hull.`
    : n >= 4 ? ` The council, out of patience with you, votes against a second ship. A second hull is laid down anyway, at Anselm Drift, paid for by the worlds that lit. Hearth is invited to send a crew.`
    : n >= 2 ? ` The council extends the commission by one term. There will be no second ship yet.`
    : ` The council votes to lay the ship up.`;
  if (S.recalled) {
    title = 'Recalled';
    text = `The order reaches you in season ${Math.min(S.season, SEASONS)}: return to Hearth and surrender the ship. The council wanted its Concord back, and you kept giving pieces of it away. ${n ? `Behind you, ${n === 1 ? 'one beacon is' : n + ' beacons are'} still burning. Nobody on the council lit ${n === 1 ? 'it' : 'them'}, and nobody on the council can put ${n === 1 ? 'it' : 'them'} out.` : 'Behind you the dark is as dark as you found it.'}`;
  }
  const rows = others().map(id => `<div>${S.lit[id] ? '✦' : '·'} ${WORLDS[id].name} <span class="pips">${pips(id)}</span></div>`).join('');
  const word = S.broken ? `You broke ${S.broken} promise${S.broken > 1 ? 's' : ''}. That is the part they tell first.`
    : S.kept ? `You kept every promise you made. Out here, that is rarer than fuel.` : `You made no promises. Nobody could say you broke one.`;
  const epi = EPILOGUES.filter(e => S.flags[e[0]]).map(e => e[1]).join(' ');
  return `<div class="kicker">${S.recalled ? `Recalled in season ${Math.min(S.season, SEASONS)}` : `After ${SEASONS} seasons`} · ${n} of 6 beacons lit</div><h2>${title}</h2>
    <div class="prose"><p>${text}</p>${epi ? `<p>${epi}</p>` : ''}<p>${word}</p></div>
    ${notesHtml()}
    <div class="obs" style="margin:0 0 20px;border:0;padding:0;color:var(--text)">${rows}</div>
    <div class="obs" style="margin:0 0 20px">Promises kept ${S.kept} · broken ${S.broken} · calls answered ${S.calls} · missed ${S.missed}</div>
    <button class="primary" data-act="begin">Take the ship out again</button>
    <div class="obs"><h3>Run log</h3>
      <textarea id="runlog" readonly style="width:100%;height:160px;background:#0a0d16;color:var(--dim);border:1px solid var(--line);border-radius:8px;padding:8px;font:11.5px/1.45 ui-monospace,Menlo,monospace;white-space:pre;margin-bottom:8px"></textarea>
      <button data-copy="1">Copy run log</button>
    </div>`;
}

function render() {
  document.getElementById('map').innerHTML = renderMap();
  document.getElementById('side').innerHTML = renderSide();
  document.getElementById('stats').innerHTML = S.phase === 'intro' ? '' :
    `<span>Season <b>${Math.min(S.season, SEASONS)}</b> / ${SEASONS}</span>
     <span>Supplies <b>${S.supplies}</b></span>
     <span>Hearth's mandate <b class="pips">${'●'.repeat(S.mandate)}${'○'.repeat(MANDATE_MAX - S.mandate)}</b></span>
     <span>Beacons <b>${litCount()}</b> / 6</span>
     ${(r => r ? `<span>Council review in season <b>${r.season}</b>: expects <b>${r.need}</b></span>` : `<span>Final vote after season <b>${SEASONS}</b></span>`)(REVIEWS.find(r => r.season > S.season))}`;
  if (S.phase === 'episode' || S.phase === 'result') document.getElementById('side').scrollTop = 0;
  const ta = document.getElementById('runlog');
  if (ta) ta.value = S.log.join('\n');
}

document.addEventListener('click', e => {
  const cp = e.target.closest('[data-copy]');
  if (cp) {
    const ta = document.getElementById('runlog');
    ta.select();
    const done = () => { cp.textContent = 'Copied'; };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, () => { document.execCommand('copy'); done(); });
    else { document.execCommand('copy'); done(); }
    return;
  }
  const t = e.target.closest('[data-act]');
  if (t && !t.disabled) act(t.dataset.act, t.dataset.arg);
});

newGame();
render();
