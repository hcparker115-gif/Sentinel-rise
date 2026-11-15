/* ============================ lore & the Hollow Codex ============================
   One place for the world's writing. Add a foe by giving LORE an entry keyed by its enemy id; add world entries to WORLD.
   Field keys: cls (classification line), q (the quote), p (paragraphs), notes (Role / Tell / Counter / Habitat …),
   art (turnaround), port (bust), data (rows shown under "Field data"). Anything missing is simply not shown.
   Entries marked src:'sheet' come straight from the user's lore sheets; src:'derived' entries were written from them
   and are meant to be revised as more sheets arrive. */
/* The game is set long before the Sundering (Sentinel Verse Master World Bible v1.1 covers the Sundering onward).
   The Hollow are where the temporal cracks begin. src:'bible' = taken from the world bible, 'note' = the creator's
   framing for this era, 'sheet' = enemy lore sheets, 'derived' = bridging text written to connect them (revise freely).
   Art-style rules from the bible are deliberately left out. lock() hides an entry until it returns true. */
const WORLD=[
 {id:'era',n:'The Age Before the Sundering',i:'⏳',src:'note',p:[
  'These records come from the sealed pre-collapse vaults beneath Sentinel Rise. They describe the first war, fought with steel and pendant-magic, long before the Sundering broke the world apart.',
  'In this age the Beacon fires still burn on hilltops along the old roads, and the Sentinels still march on foot and horseback. The temporal faults are new, and no one yet knows what they will become.',
  'This is the road to the Sundering. The Sentinels fight their way from Beaconward Fields to the Concord, zone by zone, cutting down the Hollow that pour out of the faults. Every Beacon they relight buys the world a little more time.',
  'What the later Archives remember of this age comes down to one line: <b>civilization chooses to endure.</b> It did not survive because it was unstoppable. It survived because its people refused to abandon one another.']},
 {id:'beacon',n:'The Beacon',i:'🔥',src:'bible',p:[
  'The Beacon is an energy source, a dimensional anchor, a communication network, a spiritual symbol, a stabilizer for civilization, and a sacred responsibility. It protects reality itself from collapse.',
  'In this age it burns as beacon fires: on the hill above Beaconward Fields, along the beacon road, and at the heart of every Sentinel holding. Where a Beacon stands, the faults spread more slowly. Where one falls, the Hollow follow. That is why every Sentinel learns to defend the Beacon before anything else.']},
 {id:'rise',n:'Sentinel Rise',i:'🏰',src:'bible',p:[
  'The capital of the Sentinels and the heart of their territory: a fortress, a sanctuary, a command centre, a working town and a symbol of survival. Its guiding belief is <b>United We Rise.</b>',
  'In this age it is a walled hill-town around its first Beacon fire, with a Smithy, a Barracks, a Siege Workshop and an Arcanum. Long after the Sundering it will be raised again around the Grand Beacon Spire. The vaults beneath that Spire hold these records.']},
 {id:'sentinels',n:'The Sentinels',i:'🛡️',src:'derived',p:[
  'The realm\'s sworn defenders, marching under the wolf-and-sword crest from Sentinel Rise. Their field oath is short enough to say through a visor: <i>Stand firm. Bring them home.</i> The older saying they keep at the gates outlived the war that made it: <b>We stand. Others may live.</b>',
  'Champions lead, squads follow, and Outriders range ahead on the beacon roads. Every Hollow was once one of them, which is why a Sentinel who strikes one down says the oath\'s second half aloud. Bringing them home sometimes means letting them rest.']},
 {id:'cracks',n:'The Temporal Faults',i:'⚡',src:'note',p:[
  'The Hollow are not an invading army. They are what comes out of the temporal faults: the first places where time itself has begun to break.',
  'A fault swallows the Sentinels caught near it and gives them back wrong. The moments that made them who they were splinter away, and what returns keeps walking the last road it knew. The violet memory-glass growing through them is the fault\'s mark.',
  'The faults run toward the Concord and converge there in violet rifts. The closer the Sentinels march to it, the older and stronger the Hollow become. They have been inside the faults the longest.']},
 {id:'hollow',n:'The Hollow',i:'🌑',src:'sheet',p:[
  '<i>Hollow</i> is the survivors\' name for the scattered, corrupted beings that walk the old Sentinel roads. What the Hollow claims, it empties. Memory goes first: names, faces, the people behind the line. What remains is habit. Patrol routes, drills, the draw of a bow and the order of a guard survive long after the reason for them is gone.',
  'Some still stop at ruined checkpoints, or raise a human hand in a salute they never finish.']},
 {id:'glass',n:'Memory-glass',i:'◆',src:'derived',p:[
  'Violet crystal that grows where a fault has passed through a person. It is a moment of their past, fractured and frozen. It runs through armour and skin, fusing a fallen defender\'s gear to whatever fragment of their oath is left.',
  'Pried loose and carried home past a Beacon fire, it cools and goes inert. The Shard Forge at Sentinel Rise fuses those cooled shards into new techniques: the training of fallen fighters, put back to work protecting the living.']},
 {id:'hive',n:'Pre-Hive and the Hive',i:'🕸️',src:'sheet',p:[
  '<i>Hive</i> becomes the designation when the scattered minds answer as one. Every Hollow met so far is <b>Pre-Hive</b>. Drifter, Thornbow and Bulwark each act alone, driven only by the fragment memory-glass left behind. They share no sight and no command, and they do not learn from one another.',
  'Field captains speak of something they call a <b>Conduit</b>: a Hollow that could make the others move together. No Conduit has been recorded. If one is ever seen, that is where the Hive begins.']},
 {id:'concord',n:'The Shattered Concord',i:'🏛️',src:'derived',p:[
  'Once the meeting seat of the old alliance, where the realm\'s peoples swore to hold the Beacon together. It broke when the faults converged beneath it. Now its halls are split by violet rifts, and the Last Gate stands at its far end. It is where the march ends and where every fault leads.',
  'The alliance fell, but its name did not. Long after the Sundering, a new order of defenders will take up the word <i>Concord</i> again.']},
 {id:'sundering',n:'After the Last Gate',i:'🌅',src:'derived',lock:()=>!!(save.clears&&save.clears.n),locked:'A sealed record. It opens for those who free the realm and hold the Last Gate.',p:[
  'The Sentinels reached the Concord and held the Last Gate. The realm was freed, but the faults did not close.',
  'What came later, the Archives call the <b>Sundering</b>: the day the faults tore open together and the world broke apart. These vault records stop before it. The Sentinels who lived through it carried their oath, their Beacon and their city into the ages after.',
  'The world is broken. The Beacon still burns. The city still stands. <b>United We Rise.</b>']}];
const LORE={
 h_drifter:{zone:3,research:{kills:10,lore:40,gold:120},src:'sheet',cls:'Pre-Hive • Fallen Sentinel',tag:'Enemy 01',q:'Once a Sentinel infantryman, the Drifter still patrols roads he no longer remembers.',
  q2:'Memory-glass has fractured his identity. Old commands survive as gestures, repeated routes, and broken words.',
  p:['He may stop at a ruined checkpoint, or raise his human hand in an unfinished salute before he attacks.',
   'Veilfen Mire Drifters wear water-darkened Sentinel equipment, and their faded blue-and-white tabards still mark the people they once protected. The blue focus on his chest has become a fractured violet core. His right forearm and hand are memory-glass; the left is still human and gloved. The corruption is concentrated, incomplete and lopsided, not a finished shell.'],
  notes:[['Role','Basic melee · slow pressure'],['Habitat','Veilfen Mire · the far zones'],['Tell','Chest pulse before a heavy swing'],['Counter','Step out of the wedge during the wind-up']],
  data:[['Health','100 (scales with the Hollow)'],['Armour','10% off physical hits'],['Crystal sweep','11 · 0.6 s wind-up · 90° · 1.8 m'],['Cycle','1.6 s start to start'],['Stagger','One hit of a quarter of his health'],['Spoils','1–2 scrap · 15% memory-glass shard (3 a run at most)']],
  art:'assets/sp/h_drifter_turn.webp',port:'assets/sp/h_drifter_portrait.webp',where:'From Cinderforge Approach onward only inside the Sealed Gateway (Shattered Concord: everywhere), and among the wardens of every Sealed Gateway. They march in twos and threes, and walk patrol loops that they will not leave for long.'},
 h_thornbow:{zone:3,research:{kills:6,lore:40,gold:120},src:'sheet',cls:'Pre-Hive • Fallen Ranger',tag:'Enemy 02',q:'She remembers distance, cover, and the motion of drawing a bow. The names of those she once protected are gone.',
  q2:'The memory-glass whispers through her shoulder, but her arrows are still wood and steel.',
  p:['Once a Sentinel ranger stationed along the Mire\'s raised roads, she now watches the same crossings for living targets. Old training survives as patient aiming, brief retreats, and the unconscious checking of an empty watchpost.',
   'The corruption has fractured her identity rather than replaced her skills. It sits in her right shoulder and a small violet clasp at her chest. Her hands are still human: the left holds an ashwood recurve with leather repairs, the right draws. Alone she has no shared sight and no command network.'],
  notes:[['Role','Physical ranged'],['Habitat','Veilfen Mire · the far zones'],['Tell','Raised bow and a held draw'],['Weakness','Vulnerable during recovery']],
  data:[['Health','70 (scales with the Hollow)'],['Arrow','9 · straight, never bends · 12 m'],['Shot','Aim locks 0.25 s before release · 2.4 s cycle'],['Range','Fires from 3–10 m · backsteps if you close in'],['Stagger','One hit of about a quarter of her health'],['Spoils','1–2 scrap · 15% memory-glass shard (3 a run at most)']],
  art:'assets/sp/h_thornbow_turn.webp',port:'assets/sp/h_thornbow_portrait.webp',where:'In the Sealed Gateway from Cinderforge Approach onward, and across the Shattered Concord, usually standing behind a pair of Drifters.'},
 h_bulwark:{zone:3,research:{kills:2,lore:80,gold:250},src:'sheet',cls:'Pre-Hive • Fallen Defender',tag:'Enemy 03',q:'He still holds the line. He no longer remembers who stands behind it.',
  q2:'Memory-glass has fused his shield to the remnants of his oath. Old defensive drills survive as stubborn steps, raised steel, and crushing retaliation.',
  p:['A former Sentinel defender, he guards ruined gates and Mire causeways through fragments of old defensive drills. Memory-glass binds his equipment and his broken oath, but he has no shared Hive awareness yet.',
   'Broad, ash-grey, short-bearded, in heavy navy plate with tarnished bronze trim and a faded blue-white tabard. He carries a tower shield in his left hand and a short steel mace in his right. Violet cracks run across his chest and left shoulder. The wolf-and-sword crest is still on his shield.'],
  notes:[['Role','Armoured tank'],['Tell','Shield plants before a bash'],['Counter','Flank during recovery'],['Habitat','Mire roads and ruined gates']],
  data:[['Health','240 (scales with the Hollow)'],['Armour','25% off physical hits'],['Guard','120° front · a further 60% off · 2 s up, 3 s down'],['Shield bash','10 · 0.8 s wind-up · pushes you back · every 5 s'],['Mace strike','22 · 1.0 s wind-up · 1.25 s exposed recovery'],['Stagger','One heavy blow (about a fifth of his health)'],['Burn & poison','Ignore his armour and his shield'],['Spoils','2–4 scrap · 20% memory-glass shard (3 a run at most)']],
  art:'assets/sp/h_bulwark_turn.webp',port:'assets/sp/h_bulwark_portrait.webp',where:'Shattered Concord on the march; from Cinderforge Approach onward in the Sealed Gateway, and posted on every Recall Anchor. Three hold the Last Gate.'}};
/* the Hollowroot Wilds: the wood itself, hollowed. Where the temporal faults open under the old roots, the forest's dead
   wood is filled with the same violet glass that binds the fallen Sentinels, and it gets up and walks. */
const WLORE=(id,o)=>Object.assign({zone:2,src:'sheet',art:'assets/sp/'+id+'_art.webp',port:'assets/sp/'+id+'_portrait.webp'},o);
Object.assign(LORE,{
 hw_skulk:WLORE('hw_skulk',{research:{kills:14,lore:40,gold:120},cls:'Hollowroot • Hollowed wood',tag:'Wilds 01',q:'It moves like something that learned to hunt by watching wolves, and learned to hate by watching us.',
  q2:'Rootskulks are the first thing a fault makes of a forest: dead limbs, a little glass, and hunger.',
  p:['They never charge straight. A Rootskulk circles at the edge of your reach, waits for you to turn, and darts in from the side with its glass sickle.','Rangers at the Rootgate learned to keep their backs to a tree and let the skulks come to them.'],
  notes:[['Role','Agile flanker'],['Tell','A short dart line before it lunges'],['Counter','Turn into the lunge; keep moving']],
  data:[['Health','30 (scales with the Hollow)'],['Lunge','Every 2–3 s from close range'],['Speed','Fast; faster in the lunge']],
  where:'Everywhere in Hollowroot Wilds; the most common Hollow there.'}),
 hw_thorn:WLORE('hw_thorn',{research:{kills:10,lore:40,gold:120},cls:'Hollowroot • Hollowed wood',tag:'Wilds 02',q:'Its bow is a living branch. Its arrows grow back.',
  q2:'Thorncasters keep the distance of a ranger with none of the mercy.',
  p:['A Thorncaster stands off behind the skulks and looses glass-tipped thorns. Close the gap and it backs away; let it be and it will whittle you down.'],
  notes:[['Role','Physical ranged'],['Counter','Close in; it is frail up close']],
  data:[['Health','26 (scales with the Hollow)'],['Shot','A straight thorn every 2–3 s'],['Range','Keeps 5–8 m away']],
  where:'Behind packs of Rootskulks across the Wilds.'}),
 hw_husk:WLORE('hw_husk',{research:{kills:8,lore:60,gold:160},cls:'Hollowroot • Hollowed wood',tag:'Wilds 03',q:'A wall of bark that walks, with a fist of glass behind it.',
  q2:'Huskwards are the old trees of the Wilds, cut down by the faults and stood back up as a shield line.',
  p:['The Huskward carries a slab of heartwood shot through with glass. Strikes from the front glance off it; strikes from behind or the side do not.'],
  notes:[['Role','Tank grunt'],['Tell','Slow and steady'],['Counter','Hit it from the side or behind; burn and poison ignore the shield']],
  data:[['Health','90 (scales with the Hollow)'],['Shield','45% less damage from the front'],['Speed','Slow']],
  where:'In the deep wood and around camps; Oakrend calls them to its side.'}),
 hw_spore:WLORE('hw_spore',{research:{kills:8,lore:60,gold:160},cls:'Hollowroot • Hollowed wood',tag:'Wilds 04',q:'It does not fight. It makes the ground unwalkable and waits.',
  q2:'Sporekeepers carry the fault\'s rot in their caps and spread it wherever the living try to stand.',
  p:['A Sporekeeper keeps its distance and lobs a spore pod at where you are standing. A ring marks the spot; when it bursts, it leaves a choking cloud that hurts and slows anyone inside.'],
  notes:[['Role','Area denial'],['Tell','A violet ring where the pod will land'],['Counter','Step out of the ring, then chase it down']],
  data:[['Health','40 (scales with the Hollow)'],['Spore pod','Lands 1.1 s after the ring appears'],['Cloud','About 4 s · damage and a slow']],
  where:'Root-tangled hollows and the stony breaks of the Wilds.'}),
 hw_hound:WLORE('hw_hound',{research:{kills:12,lore:40,gold:120},cls:'Hollowroot • Hollowed wood',tag:'Wilds 05',q:'Run from it and it runs faster.',
  q2:'Glassmaw Hounds were the wolves of the Wilds. The glass took the pack and kept the chase.',
  p:['A Glassmaw lopes at the pace of its prey until the gap grows, then breaks into a sprint. Standing your ground is safer than fleeing.'],
  notes:[['Role','Fast pursuit'],['Counter','Fight it; do not run from it']],
  data:[['Health','34 (scales with the Hollow)'],['Sprint','Kicks in past about 7 m']],
  where:'Hunting the glades and trails of the Wilds.'}),
 hw_briar:WLORE('hw_briar',{research:{kills:2,lore:90,gold:260},cls:'Hollowroot • Warden of the wood',tag:'Wilds elite',q:'He drags the living back into the roots, one hook at a time.',
  q2:'Briarhook guarded the Rootgate road before the faults opened under it. He still guards it, from the other side.',
  p:['The Dragwarden fights up close. His Hook Sweep pulls anyone it catches back toward him, Root Snare holds you in place, and Ground Slam punishes anyone who stays near.'],
  notes:[['Role','Displacement bruiser'],['Tell','An arc for the sweep, a green ring for the snare, a ring round him for the slam'],['Counter','Keep out of the arc; never stand still near him']],
  data:[['Health','620 (scales with the Hollow)'],['Hook Sweep','0.7 s wind-up · pulls you in'],['Root Snare','0.9 s wind-up · roots for 1.1 s'],['Ground Slam','0.85 s wind-up · wide ring · knocks you back']],
  where:'Leading camps and guarding delves in the Wilds.'}),
 hw_vesp:WLORE('hw_vesp',{research:{kills:2,lore:90,gold:260},cls:'Hollowroot • Voice of the fault',tag:'Wilds elite',q:'She sings with a broken halo, and the wood sings back.',
  q2:'Vesper was a Concord cantor sent to bless the Wilds. The faults answered her hymn instead.',
  p:['The Hollow Cantor keeps her distance. Spore Wisps drift after you, Shard Volley fans glass across a wide wedge, and her Silencing Ring seals your ability if you are caught inside it.'],
  notes:[['Role','Summoner and ranged control'],['Tell','A violet wedge for the volley; a wide ring for the silence'],['Counter','Close in between casts; leave the ring before it closes']],
  data:[['Health','480 (scales with the Hollow)'],['Spore Wisps','3 homing wisps'],['Shard Volley','5 shards in a fan'],['Silencing Ring','1 s wind-up · seals your ability for 4 s']],
  where:'Leading camps and guarding delves in the Wilds.'}),
 hw_oak:WLORE('hw_oak',{research:{kills:1,lore:150,gold:400},cls:'Hollowroot • The First Husk',tag:'Wilds boss',q:'The first tree the faults ever woke. It remembers being a forest.',
  q2:'Oakrend does not hunt. It besieges: it walks toward whatever you are protecting, and the ground breaks where it stands.',
  p:['Root Quake sends a ring of broken earth out from its feet and a second ring of eruptions further out. When you keep your distance it lowers its crown and charges. Huskwards rise from the roots to guard it.'],
  notes:[['Role','Siege guardian'],['Tell','A wide ring under it; a dark lane before the charge'],['Counter','Step sideways out of the charge lane; fight it between quakes']],
  data:[['Health','6,200 (scales with the Hollow)'],['Root Quake','1.1 s wind-up · two rings'],['Siege Charge','0.8 s wind-up · a long straight rush'],['Calls','Huskwards']],
  where:'The world boss of Hollowroot Wilds.'}),
 hw_widow:WLORE('hw_widow',{research:{kills:1,lore:150,gold:400},cls:'Hollowroot • Broodmother',tag:'Wilds boss',q:'Stillroot was a quiet grove. It is quiet because she is waiting.',
  q2:'The Widow lies under the roots of the deepest delve rooms until something warm comes close.',
  p:['She erupts when you come near, with Rootskulks crawling out around her. She skitters from side to side faster than you can follow, spits glass, and calls more skulks as the fight goes on.'],
  notes:[['Role','Ambush broodmother'],['Tell','A mound of twitching roots in the boss room'],['Counter','Clear the skulks first; hit her between skitters']],
  data:[['Health','5,200 (scales with the Hollow)'],['Skitter','A fast sideways dash every few seconds'],['Spit','3 glass shards'],['Calls','Rootskulks']],
  where:'The boss of every delve in Hollowroot Wilds except the Sealed Gateway.'}),
 hw_choir:WLORE('hw_choir',{research:{kills:1,lore:200,gold:600},cls:'Hollowroot • The many in one',tag:'Wilds final boss',q:'Three voices, one throat, and a ring of stones that was once a shrine.',
  q2:'The Choir Beneath is what the Wilds\' faults have been singing toward: the hollowed and the lost, gathered into one will.',
  p:['It hovers out of reach and casts everything its children know: rings of glass, homing wisps, spore clouds and the silencing hymn. Sporekeepers gather to it.','The Concord\'s scholars would later say the Sundering began in places like this.'],
  notes:[['Role','Collective caster · final zone boss'],['Tell','Each spell is marked by a ring before it lands'],['Counter','Keep moving; strike when it settles to cast']],
  data:[['Health','7,600 (scales with the Hollow)'],['Glass ring','14 shards in every direction'],['Spore rain','3 clouds around you'],['Silencing hymn','Wide ring · seals your ability for 4 s'],['Calls','Sporekeepers']],
  where:'The boss of Hollowroot Wilds\' capital section.'})});
/* Beaconward Fields: the frontier before the Sundering. Outlaws work the beacon road while the Sentinels are busy with
   the faults, and the old beasts of the barrow hills have grown bold. */
const BLORE=(id,o)=>Object.assign({zone:0,src:'sheet',art:'assets/sp/'+id+'_art.webp',port:'assets/sp/'+id+'_portrait.webp'},o);
Object.assign(LORE,{
 bf_cut:BLORE('bf_cut',{research:{kills:14,lore:20,gold:60},cls:'Beaconward • Frontier outlaw',tag:'Fields 01',q:'He will cut your purse, your strap or your throat, whichever is nearest.',
  p:['Hedgerow Cutpurses work in threes and fours along the beacon road, waiting in the hedges for carts that travel without an escort. They are quick and they do not stand still: one slashes while the others circle.','Struck, a cutpurse skips aside before the next blow lands. From a few strides off he lunges, knife first.'],
  notes:[['Role','Agile melee thief'],['Tell','A short line before the lunge; a flash of steel before the slash'],['Counter','Back off from the lunge line, then strike while he recovers']],
  data:[['Health','20 (scales with the zone)'],['Slash','Close range · every ~1.2 s'],['Lunge','From 3–7 strides · every 3–4 s'],['Sidestep','Often, when struck']],
  where:'Everywhere in Beaconward Fields; the most common foe there.'}),
 bf_poach:BLORE('bf_poach',{research:{kills:10,lore:20,gold:60},cls:'Beaconward • Frontier outlaw',tag:'Fields 02',q:'The Red Sash pay for every deer, every sheep and every Sentinel scout.',
  p:['Red Sash Poachers hunt the Sentinels\' own game preserves. They keep their distance, loose quick shots and, given a breath, draw for a heavy aimed shot.','Rush one and she steps back out of reach before drawing again.'],
  notes:[['Role','Ranged attacker'],['Tell','A long red line before the aimed shot'],['Counter','Step off the line; close in while she draws']],
  data:[['Health','18 (scales with the zone)'],['Quick shot','Twice in a row'],['Aimed shot','About 2× damage · 0.85 s draw'],['Evasive step','When you get close']],
  where:'Behind the cutpurses and thugs across the Fields.'}),
 bf_thug:BLORE('bf_thug',{research:{kills:8,lore:30,gold:80},cls:'Beaconward • Frontier outlaw',tag:'Fields 03',q:'The toll is whatever he says it is.',
  p:['Tollroad Thugs hold the bridges and crossings for the Red Sash. The round shield takes the sting out of anything that comes at him head on.','He swings his club up close, shoves with the shield, and sometimes plants his feet and braces, turning almost every frontal hit aside.'],
  notes:[['Role','Frontline blocker'],['Tell','A wind-up before the club; a shield raised to brace'],['Counter','Hit him from the side or behind; wait out the brace']],
  data:[['Health','46 (scales with the zone)'],['Shield','Frontal hits deal 40% less · braced, 80% less'],['Club swing','1.3× damage arc'],['Shield bash','Pushes you back']],
  where:'Guarding the roads and the Red Sash camps.'}),
 bf_boar:BLORE('bf_boar',{research:{kills:8,lore:20,gold:60},cls:'Beaconward • Wild beast',tag:'Fields 04',q:'Farmers say a bristleback can split a fence post. They are not exaggerating.',
  p:['Bristleback Boars root the fallow fields at the edge of the hamlets. Anything that comes near is warned once by the scrape of a hoof, and then charged.','The charge only goes straight. Up close the boar sweeps its tusks or tosses its head to throw you clear.'],
  notes:[['Role','Charge attacker'],['Tell','Scrapes the ground; a wide line shows the charge'],['Counter','Step sideways out of the line, then hit it while it brakes']],
  data:[['Health','40 (scales with the zone)'],['Charge','1.6× damage · every 3–5 s'],['Tusk sweep','Wide arc up close'],['Head toss','Throws you back']],
  where:'In the fields and copses of Beaconward.'}),
 bf_wolf:BLORE('bf_wolf',{research:{kills:14,lore:20,gold:60},cls:'Beaconward • Wild beast',tag:'Fields 05',q:'You never see the one that bites you.',
  p:['Greymane Prowlers hunt in packs. One holds your eye while the rest swing wide to your flanks, then they pounce together.','A prowler\'s snarl drives the pack on: for a few seconds every wolf nearby runs faster.'],
  notes:[['Role','Pack flanker'],['Tell','A crouch and a short line before the pounce'],['Counter','Keep them in front of you; kill the snarling one first']],
  data:[['Health','22 (scales with the zone)'],['Pounce','1.5× damage on landing'],['Bite','Close range'],['Snarl','Pack +35% speed for 3.5 s']],
  where:'Hunting the edges of the Fields, often in threes.'}),
 bf_mara:BLORE('bf_mara',{research:{kills:2,lore:60,gold:180},cls:'Beaconward • Mini-boss',tag:'Poacher captain',q:'She has never once chased anything. She waits where it will run.',
  q2:'Mara Reed taught half the Red Sash to shoot. The other half she taught to set a snare.',
  p:['Mara Reed captains the Red Sash poachers. She fights from range with a heavy crossbow and lays rope snares on the ground you are about to cross.','When she whistles, prowlers come to her side.'],
  notes:[['Role','Traps and ranged pressure'],['Tell','A long line before the bolt; rings where the snares fall'],['Counter','Watch your footing; close in and keep her moving']],
  data:[['Health','380 (scales with the zone)'],['Crossbow bolt','1.6× damage · 0.8 s aim'],['Snares','3 at a time · root for 1.4 s · last 14 s'],['Whistle','2 prowlers, up to 4']],
  where:'Leading Red Sash camps and guarding delves in the Fields.'}),
 bf_bram:BLORE('bf_bram',{research:{kills:2,lore:60,gold:180},cls:'Beaconward • Mini-boss',tag:'Raider enforcer',q:'He broke the toll gate at Harrow Ford with his shoulder. Then he charged for passage.',
  p:['Bram Kettle walks behind a tower shield painted in Red Sash stripes. Frontal blows barely touch him.','His mace strike is slow and leaves him open while he recovers. When he braces, strike him and he answers with a shield bash.'],
  notes:[['Role','Guard and knockback'],['Tell','A long wind-up before the mace; he braces behind the shield'],['Counter','Bait the mace, then hit him in the recovery; never hit the brace']],
  data:[['Health','520 (scales with the zone)'],['Shield','Frontal hits deal 50% less · braced, 88% less'],['Mace strike','2× damage · 0.85 s wind-up · open for 1.6 s'],['Shield bash','Pushes you well back'],['Brace','2 s · a blocked hit earns a counter-bash']],
  where:'Leading Red Sash camps and guarding delves in the Fields.'}),
 bf_tusk:BLORE('bf_tusk',{research:{kills:1,lore:120,gold:320},cls:'Beaconward • Boss',tag:'Ancient boar',q:'Older than the beacon on the hill, the shepherds say. Angrier, too.',
  p:['Old Tusk of Barrow Hill has ruled the barrows since before the Sentinels lit their first beacon. When he charges he does not stop at one pass.','Close in and he sweeps his great tusks or stamps the ground hard enough to send shocks out through the turf. Bristlebacks follow him.'],
  notes:[['Role','Charge and trample · world boss'],['Tell','A wide line for each charge; a ring before the stomp'],['Counter','Dodge sideways and count the charges; strike after the last one']],
  data:[['Health','4,800 (scales with the zone)'],['Charge','2–3 in a row · 1.5× damage'],['Tusk sweep','Very wide arc · knockback'],['Stomp','Ring and 5 aftershocks'],['Calls','Bristleback Boars']],
  where:'The world boss of Beaconward Fields.'}),
 bf_ash:BLORE('bf_ash',{research:{kills:1,lore:120,gold:320},cls:'Beaconward • Boss',tag:'Wolf pack leader',q:'Every Greymane on the frontier is one of her line.',
  p:['Ashmaw, the Grey Matriarch, dens in the caves and cellars below the Fields. She marks a spot and lands on it, bites, and slips aside from your blows.','When she howls, the pack comes running and every wolf runs faster.'],
  notes:[['Role','Pursuit and rally · delve boss'],['Tell','A ring where she will land; she rears back to howl'],['Counter','Leave the ring; kill the pack before it surrounds you']],
  data:[['Health','4,300 (scales with the zone)'],['Pounce','1.5× damage in a ring'],['Howl','3 prowlers · the pack +35% speed'],['Side-step','When struck'],['Calls','Greymane Prowlers']],
  where:'The boss of every delve in Beaconward Fields.'}),
 bf_vane:BLORE('bf_vane',{research:{kills:1,lore:140,gold:360},cls:'Beaconward • Boss',tag:'Outlaw commander',q:'He served the Concord for twenty years. Then he did the arithmetic.',
  q2:'Captain Aldric Vane commands the Red Sash. His men say he has never lost a duel; nobody alive says otherwise.',
  p:['A former Concord officer, Vane holds the Fields\' capital for the outlaws. He fights like the duelist he is: a three-cut combo, a long lunge from out of reach, and a parry.','Hit him while he parries and he answers at once with a riposte. Cutpurses rally to him.'],
  notes:[['Role','Duelist · capital boss'],['Tell','Arcs for each cut; a line before the lunge; shield raised to parry'],['Counter','Stay off the lunge line and never strike into the parry']],
  data:[['Health','5,200 (scales with the zone)'],['Combo','3 cuts · the last one hits hardest'],['Lunge','1.8× damage'],['Parry','1.5 s · a blocked hit earns a riposte'],['Calls','Hedgerow Cutpurses']],
  where:'The boss of Beaconward Fields\' capital section.'})});
/* The Library (Town → Library, beside Archives): the painted line-ups of each zone are recorded; foes still waiting
   for their replacement are left out on purpose. A foe goes Unrecorded → Sighted (met in the field) →
   Researched (enough of them defeated, then Lore and gold spent at the Archives). Research opens the full entry and
   teaches your fighters its weak points: +10% damage against that foe. */
const CODEX_BONUS=.1;
const Codex={
 st(){return save.codex||(save.codex={});},
 see(id){if(!LORE[id])return;const c=this.st();if(!c[id]){c[id]={s:1,k:0};if(G&&G.mode!=='hub')setTimeout(()=>{if(G&&G.state==='play')toast('New Library entry: '+ENEMIES[id].name+' (research it in Town → Library)');},400);}},
 kill(id){if(!LORE[id])return;const c=this.st();(c[id]=c[id]||{s:1,k:0}).k++;},
 known(id){return !!this.st()[id];},
 done(id){const e=this.st()[id];return !!(e&&e.r);},
 can(id){const L=LORE[id],e=this.st()[id];return !!(L&&e&&!e.r&&e.k>=L.research.kills&&canPay(L.research));},
 research(id){if(!this.can(id))return false;pay(LORE[id].research);this.st()[id].r=1;writeSave();return true;},
 dmg(e){return e&&LORE[e.id]&&this.done(e.id)?1+CODEX_BONUS:1;}};
let codexSel='era';
function viewCodex(){const c=Codex.st(),foes=Object.keys(LORE);
 if(!WORLD.some(w=>w.id===codexSel)&&!LORE[codexSel])codexSel='era';
 const it=(id,label,ic,cls)=>`<button class="cx-it ${codexSel===id?'on':''} ${cls||''}" data-cx="${id}">${ic}<span>${label}</span></button>`;
 const zones=[...new Set(foes.map(id=>LORE[id].zone))].sort((a,b)=>a-b);
 const foeIt=id=>{const k=c[id];if(!k)return it(id,'Unrecorded foe','<i>❔</i>','lk');return it(id,ENEMIES[id].name+(k.r?' <em class="cx-st">studied</em>':' <em class="cx-st sg">sighted</em>'),`<img src="${LORE[id].port}" alt="">`);};
 const list=`<section class="sr-panel sr-scroll cx-list"><h2 class="sr-h">The Age Before<small>pre-collapse records from the vaults beneath Sentinel Rise</small></h2>${WORLD.map(w=>w.lock&&!w.lock()?it(w.id,'Sealed record','<i>🔒</i>','lk'):it(w.id,w.n,`<i>${w.i}</i>`)).join('')}
  <h2 class="sr-h" style="margin-top:12px">Foes of the March<small>${foes.filter(id=>Codex.done(id)).length}/${foes.length} researched</small></h2>
  ${zones.map(z=>`<div class="cx-zone">${ZONES[z].name}${z===3?' onward':''}</div>${foes.filter(id=>LORE[id].zone===z).map(foeIt).join('')}`).join('')}</section>`;
 const W=WORLD.find(w=>w.id===codexSel);let det;
 if(W)det=W.lock&&!W.lock()?`<section class="sr-panel cx-det cx-lock"><div class="cx-ic big">🔒</div><h3>Sealed record</h3><p>${W.locked||''}</p></section>`:`<section class="sr-panel sr-scroll cx-det"><div class="cx-hd"><span class="cx-ic">${W.i}</span><div><h3>${W.n}</h3><small>Pre-collapse record · the Age Before the Sundering</small></div></div>${W.p.map(t=>`<p>${t}</p>`).join('')}</section>`;
 else{const L=LORE[codexSel],E=ENEMIES[codexSel],k=c[codexSel],R=L.research;
  if(!k)det=`<section class="sr-panel cx-det cx-lock"><div class="cx-ic big">❔</div><h3>Unrecorded foe</h3><p>Sentinels report something new in ${ZONES[L.zone].name}. Meet it in the field to open a record.</p></section>`;
  else if(!k.r){const kOK=k.k>=R.kills,cost=`${R.lore} 📜 Lore · ${R.gold} gold`;
   det=`<section class="sr-panel sr-scroll cx-det"><div class="cx-hd"><img class="cx-pt dim" src="${L.port}" alt=""><div><h3>${E.name}</h3><small>${L.cls}${L.tag?' · '+L.tag:''}</small><div class="cx-ct">Sighted · defeated <b>${k.k}</b></div></div></div>
    ${L.q?`<blockquote>“${L.q}”</blockquote>`:''}
    <div class="cx-rs"><h4>Field research</h4><p>Defeat enough of them, then spend Lore here to open the full record: their history, tells and weak points. Researched foes take <b>+${Math.round(CODEX_BONUS*100)}% damage</b> from you.</p>
     <div class="sr-kv"><span>Defeated</span><b style="color:${kOK?'#9fe0a0':'#ffd08a'}">${Math.min(k.k,R.kills)} / ${R.kills}</b><span>Cost</span><b>${cost}</b></div>
     <div class="dfa"><button class="sr-btn gld" data-cxr="${codexSel}" ${Codex.can(codexSel)?'':'disabled'}>${kOK?(canPay(R)?'Research':'Not enough Lore or gold'):'Defeat '+(R.kills-k.k)+' more'}</button></div></div></section>`;}
  else det=`<section class="sr-panel sr-scroll cx-det"><div class="cx-hd"><img class="cx-pt" src="${L.port}" alt=""><div><h3>${E.name}</h3><small>${L.cls}${L.tag?' · '+L.tag:''}</small><div class="cx-ct">Researched · defeated <b>${k.k}</b> · <b style="color:#9fe0a0">+${Math.round(CODEX_BONUS*100)}% damage against them</b></div></div></div>
   ${L.art?`<img class="cx-art" src="${L.art}" alt="">`:''}
   ${L.q?`<blockquote>“${L.q}”</blockquote>`:''}${L.q2?`<blockquote class="q2">“${L.q2}”</blockquote>`:''}
   ${L.p.map(t=>`<p>${t}</p>`).join('')}
   <div class="cx-two"><div><h4>Field notes</h4><div class="sr-kv">${L.notes.map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('')}</div></div>
   <div><h4>Field data</h4><div class="sr-kv">${L.data.map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('')}</div></div></div>
   ${L.where?`<p class="cx-where">📍 ${L.where}</p>`:''}</section>`;}
 return `<div class="sr-two cx-wrap" style="grid-template-columns:minmax(260px,.42fr) 1fr">${list}${det}</div>`;}
