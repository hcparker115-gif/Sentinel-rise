var Ws = Object.defineProperty;
var zs = (e, t, i) =>
  t in e
    ? Ws(e, t, { enumerable: !0, configurable: !0, writable: !0, value: i })
    : (e[t] = i);
var P = (e, t, i) => zs(e, typeof t != "symbol" ? t + "" : t, i);
const Gt = 24,
  B = {
    harper: {
      name: "Harper",
      role: "Blue Sentinel",
      hp: 650,
      speed: 2.6,
      range: 1.6,
      dmg: 26,
      rate: 0.7,
      vision: 7,
      radius: 0.48,
      color: "#2c3a58",
      core: "#7fc4ff",
      cost: 0,
      hero: !0,
      melee: !0,
      splash: 1.1,
      ability: {
        key: "Q",
        name: "Bastion",
        cd: 30,
        desc: "Raises a shield dome for 8 s: allies inside take 75% less damage; Hive inside are pushed back.",
      },
      desc: "Shield and sword. Holds a choke point against a crowd.",
    },
    anisia: {
      name: "Anisia",
      role: "Red-core specialist",
      hp: 400,
      speed: 3.6,
      range: 1.3,
      dmg: 34,
      rate: 0.35,
      vision: 7,
      radius: 0.4,
      color: "#26232b",
      core: "#ff5a4a",
      cost: 0,
      hero: !0,
      melee: !0,
      ability: {
        key: "Q",
        name: "Hard-light dash",
        cd: 14,
        desc: "Dashes up to 6 tiles toward the cursor, cutting every Hive body on the line.",
      },
      desc: "Twin hard-light daggers. Fast, deadly, fragile.",
    },
    mia: {
      name: "Mia",
      role: "Sentinel direwolf",
      hp: 460,
      speed: 4.2,
      range: 1.2,
      dmg: 20,
      rate: 0.5,
      vision: 10,
      radius: 0.42,
      color: "#7b828e",
      core: "#7fc4ff",
      cost: 0,
      hero: !0,
      melee: !0,
      ability: {
        key: "Q",
        name: "Howl",
        cd: 25,
        desc: "Reveals a wide area, calls every civilian within 16 tiles to run for your gates, and slows nearby Hive for 6 s.",
      },
      desc: "Scout and tracker. Finds people the Hive has not found yet.",
    },
    rifle: {
      pierce: 2,
      squad: 6,
      train: 3,
      name: "Line squad",
      role: "Rifles",
      hp: 230,
      speed: 3,
      range: 7,
      dmg: 13,
      rate: 0.4,
      vision: 7,
      radius: 0.36,
      color: "#434c5a",
      core: "#3d8bff",
      cost: 90,
      desc: "Six riflemen. The backbone of a Sentinel line.",
    },
    gunner: {
      pierce: 3,
      squad: 3,
      train: 5,
      name: "Heavy gunner",
      role: "Suppression",
      hp: 280,
      speed: 2.4,
      range: 6.5,
      dmg: 7,
      rate: 0.08,
      vision: 6,
      radius: 0.4,
      color: "#4a4f5a",
      core: "#f2c46b",
      cost: 110,
      desc: "Three heavy gunners. Shred grunt waves. Loud.",
    },
    engineer: {
      squad: 2,
      train: 4,
      name: "Engineer",
      role: "Builder",
      hp: 120,
      speed: 3,
      range: 5,
      dmg: 8,
      rate: 0.6,
      vision: 6,
      radius: 0.36,
      color: "#4a4a3a",
      core: "#f2c46b",
      cost: 80,
      builder: 3,
      desc: "Two engineers. Build and repair three times faster.",
    },
    medic: {
      squad: 2,
      train: 4,
      name: "Field medic",
      role: "Support",
      hp: 120,
      speed: 3,
      range: 5,
      dmg: 6,
      rate: 0.7,
      vision: 6,
      radius: 0.36,
      color: "#5a5a62",
      core: "#ffffff",
      cost: 80,
      heal: 6,
      desc: "Two medics. Heal nearby soldiers.",
    },
    marksman: {
      squad: 3,
      train: 6,
      name: "Marksman",
      role: "Long rifle",
      hp: 150,
      speed: 2.8,
      range: 11,
      dmg: 55,
      rate: 1.6,
      vision: 11,
      radius: 0.34,
      color: "#3a4450",
      core: "#9fe0c0",
      cost: 100,
      desc: "Three marksmen. Pick off spitters and carriers at range.",
    },
    artillery: {
      squad: 1,
      train: 7,
      name: "Mobile artillery",
      role: "Self-propelled gun",
      hp: 520,
      speed: 2.4,
      range: 40,
      minRange: 8,
      dmg: 90,
      rate: 4.5,
      splash: 3,
      vision: 10,
      radius: 0.7,
      color: "#4a5260",
      core: "#ffcf6b",
      cost: 180,
      shell: !0,
      desc: "A tracked gun. Halts to throw shells 8–40 tiles into the thickest Hive. Blasts smash and burn the buildings they land on.",
    },
    grenadier: {
      squad: 4,
      train: 4,
      name: "Grenadier",
      role: "Grenades",
      hp: 220,
      speed: 2.8,
      range: 7,
      dmg: 24,
      rate: 1.2,
      splash: 1.4,
      vision: 7,
      radius: 0.36,
      color: "#4a4a52",
      core: "#ffb347",
      cost: 120,
      desc: "Four grenadiers. Every throw catches a chunk of a swarm.",
    },
    flametrooper: {
      squad: 3,
      train: 4,
      name: "Flametrooper",
      role: "Close burn",
      hp: 300,
      speed: 2.6,
      range: 3.5,
      dmg: 10,
      rate: 0.3,
      splash: 2,
      vision: 6,
      radius: 0.4,
      color: "#4a3a32",
      core: "#ff7a2a",
      cost: 120,
      desc: "Three flamers. Short range, whole swarms.",
    },
    shield: {
      squad: 4,
      train: 5,
      name: "Shield line",
      role: "Holds the line",
      hp: 760,
      speed: 2.2,
      range: 1.4,
      dmg: 18,
      rate: 0.8,
      splash: 1,
      vision: 6,
      radius: 0.45,
      color: "#2c3a58",
      core: "#7fc4ff",
      cost: 140,
      melee: !0,
      desc: "Four Blue Guard shield-bearers. Plug a gap and stay there.",
    },
    lancer: {
      squad: 2,
      train: 5,
      name: "Beacon lancer",
      role: "Piercing beam",
      hp: 200,
      speed: 2.8,
      range: 12,
      dmg: 30,
      rate: 1.5,
      pierce: 6,
      vision: 9,
      radius: 0.36,
      color: "#3a4450",
      core: "#7fc4ff",
      cost: 140,
      desc: "Two lancers. Each beam burns through six bodies.",
    },
    apc: {
      train: 8,
      name: "APC",
      role: "Transport",
      hp: 600,
      speed: 4.6,
      range: 6,
      dmg: 9,
      rate: 0.3,
      vision: 7,
      radius: 0.75,
      color: "#5d6673",
      core: "#3d8bff",
      cost: 120,
      seats: 8,
      desc: "Carries 8 survivors to the gate. Armoured, light turret.",
    },
  },
  ze = {
    grunt: {
      name: "Grunt",
      hp: 14,
      speed: 2.1,
      dmg: 5,
      rate: 0.9,
      radius: 0.32,
      color: "#5b3a7a",
      desc: "Glass-bodied drone. Comes in crowds.",
    },
    runner: {
      name: "Runner",
      hp: 10,
      speed: 4.4,
      dmg: 4,
      rate: 0.6,
      radius: 0.28,
      color: "#8f4dd6",
      desc: "Fast. Goes for survivors.",
    },
    bulwark: {
      name: "Bulwark",
      hp: 200,
      speed: 1.4,
      dmg: 30,
      rate: 1.4,
      radius: 0.6,
      color: "#3a2450",
      structDmg: 3,
      desc: "Armoured shard-wall. Breaks barricades.",
    },
    spitter: {
      name: "Spitter",
      hp: 25,
      speed: 1.9,
      dmg: 10,
      rate: 1.8,
      radius: 0.34,
      color: "#b36cff",
      range: 6,
      ranged: !0,
      desc: "Throws black glass from range.",
    },
    carrier: {
      name: "Carrier",
      hp: 120,
      speed: 1.2,
      dmg: 10,
      rate: 1.2,
      radius: 0.55,
      color: "#2a1838",
      spawns: !0,
      desc: "Drops broodlings as it walks.",
    },
    fracture: {
      name: "Fracture",
      hp: 9e3,
      speed: 0,
      dmg: 0,
      rate: 99,
      radius: 0.9,
      color: "#2a1440",
      spawns: !0,
      desc: "A crack in reality. Pours Hive into the city until it is sealed.",
    },
    brood: {
      name: "Broodling",
      hp: 6,
      speed: 3.6,
      dmg: 4,
      rate: 0.6,
      radius: 0.22,
      color: "#7a5aa0",
      desc: "Small and quick.",
    },
  },
  _ = {
    wall: {
      group: "walls",
      kind: "defence",
      name: "Zone wall",
      cost: 5,
      hp: 1500,
      buildTime: 4,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      key: "2",
      desc: "Drag to draw a wall line. Anything you fully enclose becomes a safe zone.",
    },
    zgate: {
      group: "walls",
      kind: "defence",
      name: "Zone gate",
      cost: 25,
      hp: 2e3,
      buildTime: 5,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      friendly: !0,
      key: "g",
      desc: "Civilians and your army pass; the Hive must break it. Civilians only shelter through gates.",
    },
    barricade: {
      group: "walls",
      kind: "defence",
      name: "Barricade",
      cost: 15,
      hp: 700,
      buildTime: 3,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      key: "1",
      desc: "Cheap blocker. The horde has to break it or walk round.",
    },
    spikes: {
      group: "walls",
      kind: "defence",
      name: "Glass spike field",
      cost: 60,
      hp: 2500,
      buildTime: 4,
      blocks: !1,
      w: 3,
      h: 3,
      level: 1,
      range: 0,
      dmg: 10,
      rate: 0.5,
      slow: 0.6,
      fire: "trap",
      key: "",
      look: { c: "#9fd0ff", g: "^" },
      desc: "A 3×3 bed of Beacon glass. Every Hive body crossing it is cut and slowed. Civilians and soldiers pass safely.",
    },
    mine: {
      group: "walls",
      kind: "defence",
      name: "Glass-charge",
      cost: 25,
      hp: 1,
      buildTime: 2,
      blocks: !1,
      w: 1,
      h: 1,
      level: 1,
      range: 1.8,
      dmg: 120,
      key: "8",
      desc: "Buried charge. Detonates under a swarm.",
    },
    nest: {
      group: "guns",
      kind: "defence",
      name: "Sentry nest",
      cost: 40,
      hp: 260,
      buildTime: 4,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      range: 6,
      dmg: 6,
      rate: 0.12,
      fire: "bullet",
      pierce: 2,
      key: "n",
      look: { c: "#7fe8ff", g: "n" },
      desc: "Cheap, short-ranged and fast. Line a wall with them.",
    },
    turret: {
      group: "guns",
      kind: "defence",
      name: "Beacon turret",
      cost: 70,
      hp: 420,
      buildTime: 6,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      range: 9,
      dmg: 10,
      rate: 0.3,
      fire: "bullet",
      pierce: 3,
      key: "3",
      desc: "Automatic gun. Each round passes through three bodies.",
    },
    autocannon: {
      group: "guns",
      kind: "defence",
      name: "Autocannon",
      cost: 120,
      hp: 600,
      buildTime: 7,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      range: 11,
      dmg: 14,
      rate: 0.15,
      fire: "bullet",
      pierce: 3,
      key: "k",
      look: { c: "#4fd8ff", g: "A" },
      desc: "Twin barrels, high rate of fire. The workhorse of a wall.",
    },
    tower: {
      group: "guns",
      kind: "defence",
      name: "Watchtower",
      cost: 90,
      hp: 500,
      buildTime: 8,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      range: 14,
      dmg: 30,
      rate: 0.9,
      fire: "bullet",
      pierce: 2,
      key: "0",
      desc: "Long-range rifle post.",
    },
    bunker: {
      group: "guns",
      kind: "defence",
      name: "Gatling bunker",
      cost: 260,
      hp: 4e3,
      buildTime: 12,
      blocks: !0,
      w: 2,
      h: 2,
      level: 2,
      range: 9,
      dmg: 8,
      rate: 0.05,
      fire: "bullet",
      pierce: 4,
      key: "b",
      look: { c: "#4fd8ff", g: "G" },
      desc: "A 2×2 blockhouse with a rotary gun. Soaks a lot of punishment.",
    },
    sniper: {
      group: "guns",
      kind: "defence",
      name: "Sniper post",
      cost: 140,
      hp: 400,
      buildTime: 8,
      blocks: !0,
      w: 1,
      h: 1,
      level: 2,
      range: 26,
      dmg: 400,
      rate: 2.5,
      fire: "bullet",
      pierce: 1,
      prefer: "heavy",
      key: "i",
      look: { c: "#bfffe0", g: "S" },
      desc: "Picks the toughest body in range (bulwarks, carriers, mutants) and kills it.",
    },
    cannon: {
      group: "guns",
      kind: "defence",
      name: "Heavy cannon",
      cost: 180,
      hp: 900,
      buildTime: 10,
      blocks: !0,
      w: 1,
      h: 1,
      level: 2,
      range: 16,
      dmg: 80,
      rate: 2,
      splash: 1.4,
      fire: "bullet",
      key: "o",
      look: { c: "#ffcf6b", g: "C" },
      desc: "Direct-fire shells that burst on impact.",
    },
    lance: {
      group: "guns",
      kind: "defence",
      name: "Beacon lance",
      cost: 200,
      hp: 500,
      buildTime: 10,
      blocks: !0,
      w: 1,
      h: 1,
      level: 2,
      range: 20,
      dmg: 60,
      rate: 1.8,
      fire: "lance",
      key: "l",
      look: { c: "#7fc4ff", g: "L" },
      desc: "A beam that burns through every swarm along its line.",
    },
    flamer: {
      group: "guns",
      kind: "defence",
      name: "Flame bastion",
      cost: 150,
      hp: 1200,
      buildTime: 8,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      range: 4.5,
      dmg: 14,
      rate: 0.25,
      fire: "flame",
      key: "u",
      look: { c: "#ff7a2a", g: "F" },
      desc: "Floods everything within 4½ tiles with fire, whole swarms at once. Can set nearby buildings alight.",
    },
    arc: {
      group: "guns",
      kind: "defence",
      name: "Arc pylon",
      cost: 110,
      hp: 400,
      buildTime: 8,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      range: 7,
      dmg: 22,
      rate: 1,
      splash: 2,
      chain: 5,
      fire: "chain",
      key: "-",
      desc: "Chains Beacon arcs through five swarms.",
    },
    tesla: {
      group: "guns",
      kind: "defence",
      name: "Tesla coil",
      cost: 240,
      hp: 700,
      buildTime: 12,
      blocks: !0,
      w: 1,
      h: 1,
      level: 3,
      range: 9,
      dmg: 30,
      rate: 1.6,
      splash: 3,
      chain: 10,
      fire: "chain",
      key: "y",
      look: { c: "#d8b8ff", g: "Z" },
      desc: "A great coil: arcs leap through ten swarms, hitting six bodies in each.",
    },
    storm: {
      group: "guns",
      kind: "defence",
      name: "Storm spire",
      cost: 320,
      hp: 1500,
      buildTime: 14,
      blocks: !0,
      w: 2,
      h: 2,
      level: 3,
      range: 30,
      dmg: 60,
      rate: 3,
      splash: 1.8,
      salvo: 4,
      fire: "storm",
      key: "",
      look: { c: "#b8e0ff", g: "W" },
      desc: "Calls lightning down on four swarms at a time anywhere within 30 tiles.",
    },
    spire: {
      group: "guns",
      kind: "defence",
      name: "Sentinel spire",
      cost: 0,
      hp: 3e3,
      buildTime: 1,
      blocks: !0,
      w: 2,
      h: 2,
      level: 99,
      range: 12,
      dmg: 22,
      rate: 0.5,
      fire: "bullet",
      pierce: 4,
      key: "",
      desc: "A standing Sentinel defence. Already in place when you arrive.",
    },
    roof: {
      group: "guns",
      kind: "defence",
      name: "Rooftop guns",
      cost: 0,
      hp: 900,
      buildTime: 8,
      blocks: !1,
      w: 1,
      h: 1,
      level: 1,
      range: 8,
      dmg: 10,
      rate: 0.5,
      key: "r",
      desc: "Mount guns on a city building. Taller buildings see farther; bigger roofs carry more guns. The Hive cannot climb to them, but spitter glass and blasts can knock them out.",
    },
    mortar: {
      group: "artillery",
      kind: "defence",
      name: "Mortar pit",
      cost: 120,
      hp: 700,
      buildTime: 10,
      blocks: !0,
      w: 2,
      h: 2,
      level: 1,
      range: 102,
      minRange: 6,
      dmg: 70,
      rate: 3.5,
      splash: 2.6,
      fire: "shell",
      key: "m",
      desc: "A dug-in mortar: 102 tiles of reach, nothing within 6. Its shells smash and burn the buildings they land on.",
    },
    roofmortar: {
      group: "artillery",
      kind: "defence",
      name: "Rooftop mortar",
      cost: 0,
      hp: 900,
      buildTime: 10,
      blocks: !1,
      w: 1,
      h: 1,
      level: 1,
      range: 66,
      minRange: 6,
      dmg: 60,
      rate: 4,
      splash: 2.4,
      key: "t",
      desc: "A mortar on a city roof: three times 18 tiles plus 4 a storey. Bigger roofs carry more tubes.",
    },
    rockets: {
      group: "artillery",
      kind: "defence",
      name: "Rocket battery",
      cost: 220,
      hp: 800,
      buildTime: 10,
      blocks: !0,
      w: 2,
      h: 2,
      level: 1,
      range: 40,
      minRange: 5,
      dmg: 50,
      rate: 6,
      splash: 1.8,
      salvo: 6,
      fire: "shell",
      key: "",
      look: { c: "#ffb347", g: "R" },
      desc: "Ripples six rockets into the thickest Hive within 40 tiles.",
    },
    howitzer: {
      group: "artillery",
      kind: "defence",
      name: "Howitzer",
      cost: 360,
      hp: 1600,
      buildTime: 16,
      blocks: !0,
      w: 2,
      h: 2,
      level: 2,
      range: 150,
      minRange: 15,
      dmg: 160,
      rate: 7,
      splash: 4,
      fire: "shell",
      key: "",
      look: { c: "#ffcf6b", g: "H" },
      desc: "Huge shells, 150 tiles out, four-tile blasts. Can reach fractures from behind your walls.",
    },
    light: {
      group: "special",
      kind: "defence",
      name: "Beacon lamp",
      cost: 30,
      hp: 180,
      buildTime: 4,
      blocks: !0,
      w: 1,
      h: 1,
      level: 1,
      range: 4,
      slow: 0.5,
      key: "6",
      desc: "Hive in its light move at half speed.",
    },
    stasis: {
      group: "special",
      kind: "defence",
      name: "Stasis pylon",
      cost: 160,
      hp: 600,
      buildTime: 8,
      blocks: !0,
      w: 1,
      h: 1,
      level: 2,
      range: 7,
      slow: 0.25,
      dmg: 4,
      rate: 1,
      fire: "pulse",
      key: "",
      look: { c: "#9fe0ff", g: "X" },
      desc: "Hive within 7 tiles crawl at a quarter speed, and every body in the field takes a little damage each second.",
    },
    repulsor: {
      group: "special",
      kind: "defence",
      name: "Repulsor",
      cost: 180,
      hp: 900,
      buildTime: 9,
      blocks: !0,
      w: 1,
      h: 1,
      level: 2,
      range: 5,
      dmg: 20,
      rate: 4,
      fire: "pulse",
      key: "p",
      look: { c: "#7fc4ff", g: "P" },
      desc: "Every 4 s, throws all Hive within 5 tiles back and hurts every body.",
    },
    aegis: {
      group: "special",
      kind: "defence",
      name: "Aegis beacon",
      cost: 200,
      hp: 800,
      buildTime: 10,
      blocks: !0,
      w: 1,
      h: 1,
      level: 2,
      range: 8,
      dmg: 40,
      rate: 1,
      fire: "repair",
      key: "",
      look: { c: "#6fd39a", g: "+" },
      desc: "Repairs every wall, gate and defence within 8 tiles by 40 a second.",
    },
    evac: {
      group: "base",
      kind: "base",
      name: "Evacuation point",
      cost: 250,
      hp: 2e4,
      buildTime: 12,
      blocks: !1,
      w: 6,
      h: 4,
      level: 1,
      key: "v",
      desc: "Where people are flown out. Civilians run to it; the Hive tears at it; it guns down anything close. You need at least one to start an outbreak, and if every one falls the city is lost. Soldiers can jump between them (J).",
    },
    barracks: {
      group: "base",
      kind: "base",
      name: "Barracks",
      cost: 120,
      hp: 900,
      buildTime: 10,
      blocks: !0,
      w: 3,
      h: 2,
      level: 1,
      trains: [
        "rifle",
        "gunner",
        "marksman",
        "grenadier",
        "flametrooper",
        "shield",
      ],
      key: "4",
      desc: "Trains line infantry: rifles, gunners, marksmen, grenadiers, flametroopers and shield lines.",
    },
    depot: {
      group: "base",
      kind: "base",
      name: "Supply depot",
      cost: 100,
      hp: 700,
      buildTime: 10,
      blocks: !0,
      w: 2,
      h: 2,
      level: 1,
      income: 6,
      key: "5",
      desc: "Convoy drop point: +6 supply every 5 seconds.",
    },
    workshop: {
      group: "base",
      kind: "base",
      name: "Workshop",
      cost: 140,
      hp: 800,
      buildTime: 12,
      blocks: !0,
      w: 3,
      h: 2,
      level: 1,
      trains: ["engineer", "lancer"],
      key: "7",
      desc: "Trains engineers and Beacon lancers. Defences within 6 tiles build twice as fast.",
    },
    medtent: {
      group: "base",
      kind: "base",
      name: "Med tent",
      cost: 110,
      hp: 600,
      buildTime: 10,
      blocks: !0,
      w: 2,
      h: 2,
      level: 1,
      trains: ["medic"],
      key: "9",
      desc: "Trains medics. Heals soldiers within 5 tiles.",
    },
    radio: {
      group: "base",
      kind: "base",
      name: "Radio tower",
      cost: 160,
      hp: 900,
      buildTime: 10,
      blocks: !0,
      friendly: !0,
      w: 2,
      h: 2,
      level: 1,
      range: 90,
      key: "",
      look: { c: "#9fe8c8", g: "R" },
      desc: "Broadcasts across 90 tiles, over district lines. People who hear it stop hiding and stream to the tower, then into the safe zone or evacuation point beside it. Build it inside or next to your main base.",
    },
    airfield: {
      group: "base",
      kind: "base",
      name: "Airfield",
      cost: 300,
      hp: 1600,
      buildTime: 16,
      blocks: !0,
      w: 4,
      h: 3,
      level: 1,
      trains: ["rifle", "gunner", "marksman", "grenadier", "medic", "engineer"],
      key: "",
      look: { c: "#c8d6ff", g: "✈" },
      desc: "Paratroopers. Trains infantry, and soldiers within 14 tiles can be dropped anywhere in the open city (Paradrop, Shift+D): 30 per airfield a lift, 3 supply each in battle, a 20 s turnaround.",
    },
    motorpool: {
      group: "base",
      kind: "base",
      name: "Motor pool",
      cost: 200,
      hp: 1100,
      buildTime: 14,
      blocks: !0,
      w: 3,
      h: 3,
      level: 1,
      trains: ["artillery", "apc"],
      key: "=",
      desc: "Builds mobile artillery and APCs.",
    },
  },
  st = {
    rifle: 1,
    engineer: 1,
    gunner: 1,
    medic: 1,
    marksman: 2,
    apc: 5,
    artillery: 1,
    grenadier: 1,
    flametrooper: 2,
    shield: 2,
    lancer: 3,
  },
  Fe = [
    "rifle",
    "gunner",
    "marksman",
    "grenadier",
    "flametrooper",
    "shield",
    "engineer",
    "medic",
    "lancer",
    "artillery",
  ],
  Qt = 50,
  Tt = [
    {
      name: "Standard",
      hp: 1,
      dmg: 1,
      rate: 1,
      range: 1,
      speed: 1,
      cost: 1,
      pierce: 0,
    },
    {
      name: "Veteran",
      hp: 1.2,
      dmg: 1.1,
      rate: 1,
      range: 1,
      speed: 1,
      cost: 1.15,
      pierce: 0,
    },
    {
      name: "Storm",
      hp: 0.9,
      dmg: 1,
      rate: 0.7,
      range: 1,
      speed: 1,
      cost: 1.2,
      pierce: 0,
    },
    {
      name: "Iron",
      hp: 1.6,
      dmg: 1,
      rate: 1,
      range: 1,
      speed: 0.85,
      cost: 1.2,
      pierce: 0,
    },
    {
      name: "Swift",
      hp: 0.85,
      dmg: 1,
      rate: 1,
      range: 1,
      speed: 1.4,
      cost: 1.1,
      pierce: 0,
    },
    {
      name: "Long",
      hp: 1,
      dmg: 1,
      rate: 1,
      range: 1.3,
      speed: 1,
      cost: 1.2,
      pierce: 0,
    },
    {
      name: "Glass-cutter",
      hp: 1,
      dmg: 1,
      rate: 1,
      range: 1,
      speed: 1,
      cost: 1.25,
      pierce: 1,
    },
    {
      name: "Beacon",
      hp: 1,
      dmg: 1.25,
      rate: 1,
      range: 1,
      speed: 1,
      cost: 1.25,
      pierce: 0,
    },
    {
      name: "Night",
      hp: 1.1,
      dmg: 1.1,
      rate: 0.9,
      range: 1.1,
      speed: 1.1,
      cost: 1.4,
      pierce: 0,
    },
    {
      name: "Blue Guard",
      hp: 1.3,
      dmg: 1.15,
      rate: 0.9,
      range: 1.1,
      speed: 1,
      cost: 1.6,
      pierce: 1,
    },
  ],
  Os = (e) => {
    const t = [
      [50, "L"],
      [40, "XL"],
      [10, "X"],
      [9, "IX"],
      [5, "V"],
      [4, "IV"],
      [1, "I"],
    ];
    let i = "";
    for (const [s, a] of t) for (; e >= s; ) (i += a), (e -= s);
    return i;
  };
function At(e, t, i) {
  return `${e}.${t}.${i}`;
}
function da(e) {
  var i;
  if (e.startsWith("forge:"))
    return ((i = B[e]) == null ? void 0 : i.frame) ?? "rifle";
  const t = e.indexOf(".");
  return t < 0 ? e : e.slice(0, t);
}
function ce(e) {
  var i;
  if (e.startsWith("forge:"))
    return ((i = B[e]) == null ? void 0 : i.level) ?? 1;
  const t = e.split(".");
  return t.length !== 3
    ? (st[e] ?? 1)
    : Math.max(st[t[0]] ?? 1, Number(t[1]) + Math.floor(Number(t[2]) / 2));
}
for (const e of Fe)
  for (let t = 1; t <= Qt; t++)
    for (let i = 0; i < Tt.length; i++) {
      const s = B[e],
        a = Tt[i],
        n = 1 + (t - 1) * 0.06;
      B[At(e, t, i)] = {
        ...s,
        name: `${s.name} Mk ${Os(t)}${i ? ` (${a.name})` : ""}`,
        hp: Math.round(s.hp * n * a.hp),
        dmg: Math.round(s.dmg * n * a.dmg * 10) / 10,
        rate:
          Math.round(
            s.rate * a.rate * Math.max(0.6, 1 - (t - 1) * 0.006) * 100,
          ) / 100,
        range: Math.round(s.range * a.range * (1 + (t - 1) * 0.004) * 10) / 10,
        speed: Math.round(s.speed * a.speed * 100) / 100,
        cost: Math.round(s.cost * (1 + (t - 1) * 0.08) * a.cost),
        pierce: s.pierce
          ? s.pierce + a.pierce
          : a.pierce
            ? 1 + a.pierce
            : void 0,
        desc: `${s.desc} Tier ${t} of ${Qt}; ${a.name.toLowerCase()} pattern.`,
      };
    }
const Ya = Object.keys(B).length;
function Qe(e) {
  return e <= 1 ? 0 : Math.round(200 * Math.pow(e - 1, 1.7));
}
function Ds(e) {
  let t = 1;
  for (; e >= Qe(t + 1); ) t++;
  return t;
}
Array.from({ length: 9 }, (e, t) => Qe(t));
const rt = ["dmg", "range", "rate", "hp", "cost"],
  qs = {
    dmg: "Damage",
    range: "Range",
    rate: "Rate of fire",
    hp: "Health",
    cost: "Cost",
  },
  _e = 70;
function _t(e) {
  return Math.round(15 * Math.pow(1.07, e));
}
function me(e, t) {
  return e === "dmg"
    ? 1 + 0.02 * t
    : e === "range"
      ? 1 + 0.01 * t
      : e === "rate"
        ? 1 / (1 + 0.015 * t)
        : e === "hp"
          ? 1 + 0.03 * t
          : Math.max(0.3, 1 - 0.008 * t);
}
function ca(e) {
  return 2400 + (e - 1) * 200;
}
const Zt = 1500,
  lt = {
    gunship: {
      name: "Gunship orbit",
      cost: 60,
      cd: 45,
      level: 2,
      key: "z",
      desc: "Circles the target for 12 s, firing on every Hive body within 7 tiles.",
    },
    bomber: {
      name: "Bomber run",
      cost: 90,
      cd: 35,
      level: 3,
      key: "c",
      desc: "A bombing line 24 tiles long, north to south through the target, after 3 s.",
    },
  },
  ha = 45,
  Xa = 6,
  js = 0.08,
  Ta = {
    armoured: {
      name: "Armoured",
      desc: "Glass plates: twice the health, a little bigger.",
    },
    swift: { name: "Swift", desc: "Moves 50% faster." },
    frenzied: { name: "Frenzied", desc: "Hits 70% harder and 30% faster." },
    regen: {
      name: "Regenerating",
      desc: "Heals 3% of its health every second.",
    },
    volatile: {
      name: "Volatile",
      desc: "Bursts when killed, hurting soldiers, civilians and structures within 2.5 tiles.",
    },
    brood: {
      name: "Brood-bearing",
      desc: "Sheds two broodlings every 6 seconds.",
    },
    morph: {
      name: "Morphed",
      desc: "Becomes a different Hive type at random.",
    },
  },
  fa = 50,
  Rt = 50,
  Va = 120,
  ut = 2e5,
  Fs = 360,
  Aa = [
    "gatefield",
    "harbor",
    "anchor",
    "grid",
    "delta",
    "canyon",
    "isles",
    "highland",
    "sprawl",
    "fortress",
  ],
  Et = {
    gatefield: "Rail county",
    harbor: "Cliff harbour",
    anchor: "Ring city",
    grid: "Grid city",
    delta: "River delta",
    canyon: "Canyon",
    isles: "Archipelago",
    highland: "Highland terraces",
    sprawl: "Sprawl",
    fortress: "Walled city",
  };
function ae(e) {
  const t = (e.w * e.h) / e.d,
    i = Math.max(5e3, Math.round((t * 0.25) / 50) * 50),
    s = Math.max(3, Math.round(t / 85e3));
  return {
    id: e.id,
    name: e.name,
    place: e.place,
    layout: e.layout,
    seed: e.seed,
    w: e.w,
    h: e.h,
    brief: e.brief,
    who: e.who,
    line: e.line,
    diff: e.diff,
    world: e.world,
    stages: Array.from({ length: e.d }, (a, n) => ({
      civs: Math.round((i * (1 + n * 0.08)) / 50) * 50,
      fractures: s + Math.floor(n / 2),
      budget: n ? 1200 + n * 120 + Math.round(t / 1e3) : 0,
    })),
    emit: 4.5,
    burst: e.burst ?? 3,
    mix: e.mix ?? {
      grunt: 1,
      runner: 0.3,
      spitter: 0.2,
      bulwark: 0.06,
      carrier: 0.04,
    },
    slots: Math.min(16, 4 + e.d),
  };
}
const Jt = [
  ae({
    id: "gatefield",
    name: "The Rail Line",
    place: "Gatefield",
    layout: "gatefield",
    seed: 11,
    w: 1800,
    h: 2380,
    d: 10,
    brief:
      "A whole county: farmland, then rail embankments, suburbs, rivers and city, band after band to the north. The embankments only open at underpasses.",
    who: "Pell Arnow, signal keeper",
    line: "Three arches under the line. That’s all the road there is.",
  }),
  ae({
    id: "harbor",
    name: "The Evacuation Piers",
    place: "Tidebreak Harbor",
    layout: "harbor",
    seed: 41,
    w: 2380,
    h: 1715,
    d: 10,
    brief:
      "A harbour city climbing dozens of cliff terraces, with piers and ships down the whole coast. Hold the ramps.",
    who: "Ottar Venn, harbour master",
    line: "Every ship in this harbour sails full. I won’t hear otherwise.",
  }),
  ae({
    id: "anchor",
    name: "The Rings",
    place: "Anchor Ward",
    layout: "anchor",
    seed: 53,
    w: 2120,
    h: 2120,
    d: 10,
    brief:
      "A ring city around the Anchor, the oldest Sentinel spire. Seal the ring roads.",
    who: "Nell Ambry, arrival clerk",
    line: "Ring once. If two rooms answer, open a second book.",
  }),
  ae({
    id: "lantern",
    name: "First Light",
    place: "Lantern Reach",
    layout: "grid",
    seed: 101,
    w: 500,
    h: 500,
    d: 3,
    brief:
      "A small grid town. Learn the build: an evacuation point, a wall, a ring of guns.",
    who: "Mara Quill, lamplighter",
    line: "Light the square and they will come to it.",
  }),
  ae({
    id: "thornfield",
    name: "Hedge and Lane",
    place: "Thornfield",
    layout: "sprawl",
    seed: 113,
    w: 700,
    h: 700,
    d: 4,
    brief:
      "Lanes wander between hedged cottages and ponds. No straight line to defend.",
    who: "Old Tam Rowe",
    line: "Every lane here goes somewhere. Not always where you want.",
  }),
  ae({
    id: "millbrook",
    name: "The Mill Arches",
    place: "Millbrook Crossing",
    layout: "gatefield",
    seed: 127,
    w: 700,
    h: 900,
    d: 4,
    brief: "A market town behind one rail embankment. Hold the arches.",
    who: "Bet Calder, miller",
    line: "The wheel’s still turning. Keep it that way.",
  }),
  ae({
    id: "veilfen",
    name: "Between the Channels",
    place: "Veilfen Delta",
    layout: "delta",
    seed: 131,
    w: 900,
    h: 900,
    d: 4,
    brief:
      "Islands of houses between dark channels. Bridges are the only ways across.",
    who: "Aldo Coyle, ferryman",
    line: "Low lantern, shallow water. High lantern, wait for me.",
  }),
  ae({
    id: "cinder",
    name: "The Glowing Floor",
    place: "Cinder Canyon",
    layout: "canyon",
    seed: 137,
    w: 420,
    h: 1500,
    d: 5,
    brief:
      "A foundry town in a narrow canyon. The Hive can only come up or down the gorge.",
    who: "Jory, hinge-smith",
    line: "Plums grow in the ash here. So do worse things.",
  }),
  ae({
    id: "shattered",
    name: "Bridges Over Glass",
    place: "The Shattered Isles",
    layout: "isles",
    seed: 149,
    w: 1100,
    h: 1e3,
    d: 5,
    brief:
      "Towns on scattered islands, joined by long bridges. Hold the bridgeheads.",
    who: "Ysolde Marr, bridge warden",
    line: "Every bridge is a door. Mind who you open it for.",
  }),
  ae({
    id: "highcairn",
    name: "The Stepped Hill",
    place: "Highcairn",
    layout: "highland",
    seed: 151,
    w: 1e3,
    h: 1e3,
    d: 5,
    brief:
      "A town climbing a hill in rings of cliff, with ramps between the terraces.",
    who: "Corra Fell, shepherd",
    line: "Up is safe. Up is always safe. Until it isn’t.",
  }),
  ae({
    id: "wolfsgate",
    name: "Inside the Walls",
    place: "Wolfsgate",
    layout: "fortress",
    seed: 157,
    w: 900,
    h: 900,
    d: 4,
    brief:
      "An old walled town with a keep. The walls have gates; the Hive will find them.",
    who: "Sergeant Brann",
    line: "They built these walls for wolves. Close enough.",
  }),
  ae({
    id: "bellring",
    name: "The Bell Coast",
    place: "Bellring Coast",
    layout: "harbor",
    seed: 163,
    w: 1200,
    h: 900,
    d: 5,
    brief: "A fishing town on a short cliff coast, with a handful of piers.",
    who: "Hanne Sorr, bell-ringer",
    line: "One bell for boats. Two for the Hive. I’ve been ringing two all night.",
  }),
  ae({
    id: "second",
    name: "The Second Book",
    place: "Second Answer",
    layout: "anchor",
    seed: 167,
    w: 1e3,
    h: 1e3,
    d: 5,
    brief: "A small ring town round a lesser spire.",
    who: "Nell Ambry, arrival clerk",
    line: "Two rooms answered. I opened a second book.",
  }),
  ae({
    id: "concord",
    name: "The Old Grid",
    place: "Old Concord",
    layout: "grid",
    seed: 173,
    w: 1400,
    h: 1400,
    d: 7,
    brief: "A planned city of blocks and boulevards, parks and a river.",
    who: "Clerk Imre Vos",
    line: "Every street has a number. The Hive doesn’t read them.",
  }),
  ae({
    id: "saltmarsh",
    name: "The Wide Water",
    place: "Saltmarsh Delta",
    layout: "delta",
    seed: 179,
    w: 1600,
    h: 1200,
    d: 7,
    brief: "A great delta city spread over dozens of islands.",
    who: "Pip Daley, eel catcher",
    line: "Water on every side. Bridges on every side. Pick one.",
  }),
  ae({
    id: "gorge",
    name: "The Long Gorge",
    place: "Wolfsgate Pass",
    layout: "canyon",
    seed: 181,
    w: 600,
    h: 2400,
    d: 8,
    brief:
      "A city strung down a two-thousand-tile gorge, with side canyons feeding the Hive in.",
    who: "Ranger Selk",
    line: "Two ways in. A hundred ways down.",
  }),
  ae({
    id: "glasswater",
    name: "The Glasswater Chain",
    place: "Glasswater Archipelago",
    layout: "isles",
    seed: 191,
    w: 2e3,
    h: 1600,
    d: 9,
    brief: "Dozens of islands and towns, joined by bridges across open water.",
    who: "Captain Oro Hask",
    line: "Every island thinks it’s the last one. Prove them wrong.",
  }),
  ae({
    id: "beaconspire",
    name: "The Heights",
    place: "Beaconspire Heights",
    layout: "highland",
    seed: 193,
    w: 1800,
    h: 1800,
    d: 9,
    brief:
      "A mountain city in rising rings of cliff, ramps winding up to the summit spire.",
    who: "Warden Talis",
    line: "The light at the top has never gone out. Don’t let it start now.",
  }),
  ae({
    id: "sevenwalls",
    name: "The Seven Walls",
    place: "Castellan",
    layout: "fortress",
    seed: 197,
    w: 1800,
    h: 1800,
    d: 9,
    brief: "A city of seven concentric walls, each with its own gates.",
    who: "Castellan Merrow",
    line: "Seven walls. We only need one of them to hold.",
  }),
  ae({
    id: "lastcity",
    name: "The Last City",
    place: "Meridian",
    layout: "grid",
    seed: 199,
    w: 2600,
    h: 2600,
    d: 12,
    brief:
      "The largest city left standing: twelve districts, millions of people.",
    who: "The Sentinel Council",
    line: "If it falls here, there is nowhere left to fall back to.",
    burst: 4,
  }),
];
function Ns(e, t, i) {
  let s = (e * 374761393 + t * 668265263 + i * 2147483647) | 0;
  return (
    (s = Math.imul(s ^ (s >>> 13), 1274126177)),
    (s ^= s >>> 16),
    (s >>> 0) / 4294967296
  );
}
const xt = [
    "ash",
    "bel",
    "cor",
    "dun",
    "el",
    "fen",
    "gar",
    "hol",
    "ir",
    "kes",
    "lor",
    "mar",
    "nor",
    "or",
    "pell",
    "quin",
    "ros",
    "sal",
    "tor",
    "ul",
    "ver",
    "wen",
    "yr",
    "zan",
  ],
  Ra = [
    "ford",
    "gate",
    "mere",
    "reach",
    "hold",
    "wick",
    "stead",
    "haven",
    "fall",
    "crest",
    "marsh",
    "spire",
    "ward",
    "well",
    "moor",
    "cross",
  ];
function Ka(e, t, i) {
  const s = (m) => Ns(e + m * 7919, t, i),
    a = Math.max(Math.abs(t), Math.abs(i)),
    n = Aa[Math.floor(s(1) * Aa.length)],
    o = Math.min(3200, 400 + a * 110 + Math.floor(s(2) * 600));
  let d = o,
    r = Math.round(o * (0.7 + s(3) * 0.6));
  n === "canyon" &&
    ((d = Math.max(300, Math.round(o * 0.3))), (r = Math.min(3200, o * 2)));
  const c = Math.max(3, Math.min(14, Math.round((d * r) / 38e4) + 2)),
    l =
      (
        xt[Math.floor(s(4) * xt.length)] + xt[Math.floor(s(5) * xt.length)]
      ).replace(/^./, (m) => m.toUpperCase()) +
      Ra[Math.floor(s(6) * Ra.length)],
    u = 1 + a * 0.12,
    h = Math.min(0.4, 0.04 + a * 0.02);
  return ae({
    id: `world.${e}.${t}.${i}`,
    name: `${Et[n]} • ${a ? `${a} regions out` : "home"}`,
    place: l,
    layout: n,
    seed: Math.floor(s(7) * 1e9),
    w: d,
    h: r,
    d: c,
    brief: `A ${Et[n].toLowerCase()} ${d}×${r} tiles across, in ${c} districts, ${a} region${a === 1 ? "" : "s"} from home. The Hive here is ${Math.round(u * 100)}% as tough as at home.`,
    who: "Field survey",
    line: a
      ? "Further out, the fractures run deeper."
      : "Home ground. Hold it and the roads open.",
    burst: Math.min(8, 3 + Math.floor(a / 4)),
    diff: u,
    world: { i: t, j: i },
    mix: {
      grunt: 1,
      runner: 0.3,
      spitter: 0.2 + h / 2,
      bulwark: h / 2,
      carrier: h / 3,
    },
  });
}
const ea = [
    ...Object.keys(_).filter((e) => _[e].level < 50),
    ...Fe,
    "harper",
    "anisia",
    "mia",
    "apc",
  ],
  Qa = ea.length * rt.length * _e;
function Ea(e) {
  var t, i;
  return (
    ((t = _[e]) == null ? void 0 : t.name) ??
    ((i = B[e]) == null ? void 0 : i.name) ??
    e
  );
}
const Dt = [
    {
      id: "carbine",
      slot: "weapon",
      name: "Pulse carbine",
      level: 1,
      tags: ["bullet"],
      desc: "The standard rifle. Even at everything.",
      color: "#9fe8ff",
    },
    {
      id: "minigun",
      slot: "weapon",
      name: "Rotary minigun",
      level: 1,
      tags: ["bullet", "rapid"],
      dmg: 0.35,
      rate: 0.25,
      range: 0.9,
      k: { pierce: 2 },
      desc: "Four times the rate, a third of the hit, through three bodies.",
      color: "#ffe08a",
    },
    {
      id: "railgun",
      slot: "weapon",
      name: "Railgun",
      level: 2,
      tags: ["rail", "pierce"],
      dmg: 5,
      rate: 3.5,
      range: 1.6,
      k: { pierce: 12 },
      desc: "One slug, twelve bodies, a long way off.",
      color: "#b8f2ff",
    },
    {
      id: "shotgun",
      slot: "weapon",
      name: "Scatter gun",
      level: 1,
      tags: ["split"],
      dmg: 0.8,
      range: 0.55,
      k: { split: 4 },
      desc: "Close range; every blast hits five swarms.",
      color: "#ffd27a",
    },
    {
      id: "flamer",
      slot: "weapon",
      name: "Flame lance",
      level: 1,
      tags: ["burn", "fire"],
      dmg: 0.5,
      rate: 0.4,
      rangeSet: 4,
      k: { splash: 2, burn: 6 },
      desc: "Sets whole swarms burning.",
      color: "#ff7a2a",
    },
    {
      id: "tesla",
      slot: "weapon",
      name: "Arc caster",
      level: 2,
      tags: ["shock"],
      dmg: 0.8,
      k: { chain: 4 },
      desc: "Lightning jumps to four more swarms.",
      color: "#a8c8ff",
    },
    {
      id: "launcher",
      slot: "weapon",
      name: "Grenade launcher",
      level: 1,
      tags: ["explosive"],
      dmg: 2,
      rate: 2.5,
      k: { splash: 1.8 },
      desc: "Lobs blasts into the crowd.",
      color: "#ffb347",
    },
    {
      id: "rockets",
      slot: "weapon",
      name: "Rocket pod",
      level: 3,
      tags: ["explosive", "split"],
      dmg: 1.6,
      rate: 2,
      range: 1.2,
      k: { splash: 1.4, split: 2 },
      desc: "Three rockets at three swarms.",
      color: "#ffa060",
    },
    {
      id: "beam",
      slot: "weapon",
      name: "Beacon beam",
      level: 2,
      tags: ["beam", "pierce", "light"],
      dmg: 0.25,
      rate: 0.1,
      range: 1.3,
      k: { pierce: 8 },
      desc: "A constant hard-light beam through eight bodies.",
      color: "#e8f6ff",
    },
    {
      id: "blade",
      slot: "weapon",
      name: "Hard-light blade",
      level: 1,
      tags: ["melee", "light"],
      melee: !0,
      rangeSet: 1.5,
      dmg: 2.2,
      rate: 0.8,
      k: { splash: 1.2, leech: 0.05 },
      desc: "Sweeps through a swarm and heals on every cut.",
      color: "#7fc4ff",
    },
    {
      id: "cryo",
      slot: "weapon",
      name: "Cryo projector",
      level: 2,
      tags: ["cryo"],
      dmg: 0.4,
      rate: 0.5,
      rangeSet: 5,
      k: { splash: 1.5, cryo: 2 },
      desc: "Chills swarms solid.",
      color: "#9fe0ff",
    },
    {
      id: "acid",
      slot: "weapon",
      name: "Acid sprayer",
      level: 2,
      tags: ["acid"],
      dmg: 0.5,
      rate: 0.6,
      rangeSet: 5,
      k: { splash: 1.6, acid: 0.4 },
      desc: "Melted Hive takes more from everything.",
      color: "#9fff5a",
    },
    {
      id: "singularity",
      slot: "weapon",
      name: "Singularity cannon",
      level: 4,
      tags: ["void", "explosive"],
      dmg: 3,
      rate: 4,
      range: 1.2,
      k: { splash: 2.5, pull: 4 },
      desc: "Drops a point of gravity: swarms fall in, then it bursts.",
      color: "#c08bff",
    },
    {
      id: "mortar",
      slot: "weapon",
      name: "Mortar tube",
      level: 3,
      tags: ["shell", "explosive"],
      shell: !0,
      rangeSet: 30,
      minRange: 6,
      dmg: 6,
      rate: 5,
      k: { splash: 3 },
      desc: "Shells 6–30 tiles out, only while halted.",
      color: "#ffcf6b",
    },
    {
      id: "sniper",
      slot: "weapon",
      name: "Long rifle",
      level: 2,
      tags: ["crit", "pierce"],
      dmg: 8,
      rate: 5,
      range: 2.2,
      k: { crit: 0.25, pierce: 2 },
      desc: "Huge hits from very far away.",
      color: "#bfffe0",
    },
    {
      id: "swarmgun",
      slot: "weapon",
      name: "Glass swarm gun",
      level: 5,
      tags: ["split", "ricochet"],
      dmg: 0.45,
      rate: 0.5,
      k: { split: 3, bounce: 2 },
      desc: "Needles that split and bounce between swarms.",
      color: "#ff9fe0",
    },
    {
      id: "incendiary",
      slot: "ammo",
      name: "Incendiary",
      level: 1,
      tags: ["burn"],
      k: { burn: 5 },
      desc: "Hits set the swarm burning.",
    },
    {
      id: "cryoammo",
      slot: "ammo",
      name: "Cryo rounds",
      level: 1,
      tags: ["cryo"],
      k: { cryo: 1 },
      desc: "Every hit chills; five chills freeze solid.",
    },
    {
      id: "explosive",
      slot: "ammo",
      name: "High explosive",
      level: 1,
      tags: ["explosive"],
      dmg: 1.1,
      k: { splash: 1 },
      desc: "Every hit bursts.",
    },
    {
      id: "ap",
      slot: "ammo",
      name: "Armour-piercing",
      level: 1,
      tags: ["pierce", "ap"],
      k: { pierce: 4 },
      desc: "Through four more bodies, and through carapace.",
    },
    {
      id: "shock",
      slot: "ammo",
      name: "Shock rounds",
      level: 2,
      tags: ["shock"],
      k: { chain: 2 },
      desc: "Arcs to two more swarms.",
    },
    {
      id: "acidammo",
      slot: "ammo",
      name: "Acid rounds",
      level: 2,
      tags: ["acid"],
      k: { acid: 0.3 },
      desc: "Melted Hive takes 30% more from everything.",
    },
    {
      id: "glass",
      slot: "ammo",
      name: "Glass shards",
      level: 2,
      tags: ["crit"],
      k: { crit: 0.15, critMul: 1 },
      desc: "Crits more often, and harder.",
    },
    {
      id: "hollow",
      slot: "ammo",
      name: "Hollow point",
      level: 1,
      tags: ["raw"],
      dmg: 1.3,
      desc: "30% harder hits.",
    },
    {
      id: "homing",
      slot: "ammo",
      name: "Homing",
      level: 2,
      tags: ["reach"],
      range: 1.25,
      desc: "A quarter more range.",
    },
    {
      id: "cluster",
      slot: "ammo",
      name: "Cluster",
      level: 3,
      tags: ["split"],
      k: { split: 2 },
      desc: "Every shot splits to two more swarms.",
    },
    {
      id: "voidammo",
      slot: "ammo",
      name: "Void rounds",
      level: 3,
      tags: ["void"],
      k: { pull: 2.5 },
      desc: "Hits drag nearby swarms in.",
    },
    {
      id: "ricochet",
      slot: "ammo",
      name: "Ricochet",
      level: 2,
      tags: ["ricochet"],
      k: { bounce: 2 },
      desc: "Bounces on to two more swarms.",
    },
    {
      id: "blessed",
      slot: "ammo",
      name: "Beacon-blessed",
      level: 3,
      tags: ["light", "holy"],
      k: { blessed: 1 },
      desc: "Double damage to mutated and evolved Hive.",
    },
    {
      id: "tracer",
      slot: "ammo",
      name: "Marker tracer",
      level: 2,
      tags: ["mark"],
      k: { acid: 0.15 },
      desc: "Marks swarms: 15% more damage from everyone.",
    },
    {
      id: "twin",
      slot: "mod",
      name: "Twin-link",
      level: 1,
      tags: ["twin", "rapid"],
      rate: 0.55,
      dmg: 0.7,
      desc: "Nearly twice the rate, a bit less each.",
    },
    {
      id: "overcharge",
      slot: "mod",
      name: "Overcharge",
      level: 1,
      tags: ["overcharge"],
      dmg: 1.8,
      rate: 1.35,
      hp: 0.85,
      desc: "Much harder hits, slower, a little fragile.",
    },
    {
      id: "barrel",
      slot: "mod",
      name: "Long barrel",
      level: 1,
      tags: ["reach"],
      range: 1.3,
      desc: "30% more range.",
    },
    {
      id: "scope",
      slot: "mod",
      name: "Scope",
      level: 1,
      tags: ["crit", "reach"],
      range: 1.1,
      k: { crit: 0.1 },
      desc: "Crits and a little range.",
    },
    {
      id: "capacitor",
      slot: "mod",
      name: "Nova capacitor",
      level: 2,
      tags: ["nova"],
      k: { nova: 3, novaEvery: 8, novaR: 3 },
      desc: "Every eighth shot, a nova round the soldier.",
    },
    {
      id: "leech",
      slot: "mod",
      name: "Leech coil",
      level: 2,
      tags: ["leech"],
      k: { leech: 0.08 },
      desc: "Heals for 8% of damage dealt.",
    },
    {
      id: "chamber",
      slot: "mod",
      name: "Ricochet chamber",
      level: 2,
      tags: ["ricochet"],
      k: { bounce: 1 },
      desc: "One more bounce.",
    },
    {
      id: "splitter",
      slot: "mod",
      name: "Splitter",
      level: 2,
      tags: ["split"],
      k: { split: 1 },
      desc: "One more target.",
    },
    {
      id: "amplifier",
      slot: "mod",
      name: "Status amplifier",
      level: 3,
      tags: ["amp"],
      k: { amp: 0.5 },
      desc: "Burn, chill, acid and chains half as strong again.",
    },
    {
      id: "executioner",
      slot: "mod",
      name: "Executioner",
      level: 3,
      tags: ["execute"],
      k: { execute: 0.3 },
      desc: "Triple damage to swarms below 30% of their bodies.",
    },
    {
      id: "martyr",
      slot: "mod",
      name: "Martyr charge",
      level: 2,
      tags: ["martyr", "explosive"],
      k: { martyr: 20 },
      desc: "Blows up when the soldier falls.",
    },
    {
      id: "berserker",
      slot: "mod",
      name: "Berserker chip",
      level: 3,
      tags: ["berserk"],
      k: { berserk: 1 },
      desc: "Up to double damage as health drops.",
    },
    {
      id: "quickload",
      slot: "mod",
      name: "Quickload",
      level: 1,
      tags: ["rapid"],
      rate: 0.75,
      desc: "A third faster.",
    },
    {
      id: "heavy",
      slot: "mod",
      name: "Heavy rounds",
      level: 1,
      tags: ["raw"],
      dmg: 1.35,
      speed: 0.9,
      desc: "Harder hits, a little slower on foot.",
    },
    {
      id: "doubletap",
      slot: "mod",
      name: "Double tap",
      level: 3,
      tags: ["rapid"],
      k: { doubleTap: 0.25 },
      desc: "A quarter of shots fire twice.",
    },
    {
      id: "gravitic",
      slot: "mod",
      name: "Gravitic core",
      level: 3,
      tags: ["void"],
      k: { pull: 2 },
      desc: "Hits drag swarms together.",
    },
    {
      id: "prism",
      slot: "mod",
      name: "Prism",
      level: 4,
      tags: ["shock", "split", "light"],
      dmg: 0.85,
      k: { chain: 1, split: 1 },
      desc: "One more chain and one more target.",
    },
    {
      id: "nanoforge",
      slot: "mod",
      name: "Nano-forge",
      level: 2,
      tags: ["regen"],
      k: { regen: 0.02 },
      desc: "Heals 2% of health a second.",
    },
    {
      id: "plate",
      slot: "gear",
      name: "Heavy plate",
      level: 1,
      tags: ["tank"],
      hp: 1.6,
      speed: 0.85,
      desc: "60% more health, slower.",
    },
    {
      id: "jets",
      slot: "gear",
      name: "Jump jets",
      level: 1,
      tags: ["fast"],
      speed: 1.5,
      desc: "Half as fast again.",
    },
    {
      id: "regenpack",
      slot: "gear",
      name: "Regen pack",
      level: 2,
      tags: ["regen"],
      k: { regen: 0.03 },
      desc: "Heals 3% of health a second.",
    },
    {
      id: "aegis",
      slot: "gear",
      name: "Aegis shield",
      level: 2,
      tags: ["tank", "shield"],
      k: { armor: 0.4 },
      desc: "Takes 40% less damage.",
    },
    {
      id: "medkit",
      slot: "gear",
      name: "Field medkit",
      level: 1,
      tags: ["medic"],
      k: { heal: 5 },
      desc: "Heals nearby soldiers.",
    },
    {
      id: "banner",
      slot: "gear",
      name: "War banner",
      level: 3,
      tags: ["aura"],
      k: { aura: 0.2 },
      desc: "Soldiers within 5 tiles hit 20% harder.",
    },
    {
      id: "thorns",
      slot: "gear",
      name: "Thorn mail",
      level: 2,
      tags: ["thorns"],
      k: { thorns: 0.5 },
      desc: "Hive that hits it takes half back.",
    },
    {
      id: "belt",
      slot: "gear",
      name: "Ammo belt",
      level: 1,
      tags: ["rapid"],
      rate: 0.85,
      desc: "Fires 15% faster.",
    },
    {
      id: "deadman",
      slot: "gear",
      name: "Dead-man's switch",
      level: 2,
      tags: ["martyr", "explosive"],
      k: { martyr: 15 },
      desc: "Blows up when the soldier falls.",
    },
    {
      id: "reactor",
      slot: "gear",
      name: "Micro reactor",
      level: 4,
      tags: ["overcharge", "nova"],
      dmg: 1.2,
      k: { nova: 2, novaEvery: 12, novaR: 2.5 },
      desc: "Harder hits and a small nova now and then.",
    },
  ],
  pe = Object.fromEntries(Dt.map((e) => [e.id, e])),
  Ha = { weapon: 1, ammo: 2, mod: 3, gear: 1 },
  Us = { weapon: "Weapon", ammo: "Ammo", mod: "Mods", gear: "Gear" },
  dt = [
    {
      id: "shatter",
      tier: 1,
      name: "Shatter",
      needs: ["cryo", "explosive"],
      desc: "Frozen swarms take triple damage from blasts.",
      apply: (e) => {
        e.shatter = Math.max(e.shatter, 3);
      },
    },
    {
      id: "superconductor",
      tier: 1,
      name: "Superconductor",
      needs: ["cryo", "shock"],
      desc: "+3 chain jumps, and the chains chill.",
      apply: (e) => {
        (e.chain += 3), (e.chainChill = 1);
      },
    },
    {
      id: "plasma",
      tier: 1,
      name: "Plasma Storm",
      needs: ["burn", "shock"],
      desc: "Every chain jump sets its swarm alight.",
      apply: (e) => {
        (e.chainIgnite = 1), (e.burn = Math.max(e.burn, 4));
      },
    },
    {
      id: "meltdown",
      tier: 1,
      name: "Meltdown",
      needs: ["burn", "acid"],
      desc: "Burning acid: burn ×2.5.",
      apply: (e) => {
        e.burn *= 2.5;
      },
    },
    {
      id: "thermal",
      tier: 1,
      name: "Thermal Shock",
      needs: ["burn", "cryo"],
      desc: "Fire and ice: damage ×1.6, effects ×1.5.",
      apply: (e, t) => {
        (t.dmg *= 1.6), (e.amp += 0.5);
      },
    },
    {
      id: "blackhole",
      tier: 1,
      name: "Black Hole",
      needs: ["void", "explosive"],
      desc: "Blasts twice as wide, and drag twice as hard.",
      apply: (e) => {
        (e.splash *= 2), (e.pull = Math.max(3, e.pull * 2));
      },
    },
    {
      id: "horizon",
      tier: 1,
      name: "Event Horizon",
      needs: ["void", "shock"],
      desc: "Chains reach twice as far.",
      apply: (e) => {
        (e.chainR *= 2), (e.chain += 1);
      },
    },
    {
      id: "pinball",
      tier: 1,
      name: "Pinball",
      needs: ["ricochet", "pierce"],
      desc: "+4 bounces.",
      apply: (e) => {
        e.bounce += 4;
      },
    },
    {
      id: "hydra",
      tier: 1,
      name: "Hydra",
      needs: ["split", "ricochet"],
      desc: "+2 targets and +2 bounces: every split bounces.",
      apply: (e) => {
        (e.split += 2), (e.bounce += 2);
      },
    },
    {
      id: "glasscannon",
      tier: 1,
      name: "Glass Cannon",
      needs: ["crit", "overcharge"],
      desc: "Crits hit ×4 harder.",
      apply: (e, t) => {
        (e.critMul += 4), (t.hp *= 0.8);
      },
    },
    {
      id: "bloodmill",
      tier: 1,
      name: "Bloodmill",
      needs: ["leech", "rapid"],
      desc: "Leech ×3.",
      apply: (e) => {
        e.leech *= 3;
      },
    },
    {
      id: "supernova",
      tier: 1,
      name: "Supernova",
      needs: ["nova", "overcharge"],
      desc: "Novas twice as wide and three times as hard.",
      apply: (e) => {
        (e.novaR *= 2), (e.nova *= 3);
      },
    },
    {
      id: "chainreaction",
      tier: 1,
      name: "Chain Reaction",
      needs: ["explosive", "martyr"],
      desc: "Every kill sets off a small blast.",
      apply: (e) => {
        (e.killBlast = Math.max(e.killBlast, 1.5)), (e.martyr *= 3);
      },
    },
    {
      id: "acidrain",
      tier: 1,
      name: "Acid Rain",
      needs: ["acid", "split"],
      desc: "Acid ×2 and wider splashes.",
      apply: (e) => {
        (e.acid *= 2), (e.splash += 0.5);
      },
    },
    {
      id: "railstorm",
      tier: 1,
      name: "Railstorm",
      needs: ["railgun", "shock"],
      desc: "Every body a slug passes through arcs on.",
      apply: (e) => {
        (e.chain += 3), (e.chainR += 1);
      },
    },
    {
      id: "abszero",
      tier: 2,
      name: "Absolute Zero",
      needs: ["cryo", "cryoammo", "amp"],
      desc: "Two chills freeze a swarm solid.",
      apply: (e) => {
        e.freezeAt = 2;
      },
    },
    {
      id: "inferno",
      tier: 2,
      name: "Inferno Engine",
      needs: ["flamer", "incendiary", "amp"],
      desc: "Burn ×4, and fire spreads swarm to swarm.",
      apply: (e) => {
        (e.burn *= 4), (e.wildfire = 1);
      },
    },
    {
      id: "lightninggod",
      tier: 2,
      name: "Lightning God",
      needs: ["tesla", "shock", "prism"],
      desc: "+8 chain jumps.",
      apply: (e) => {
        e.chain += 8;
      },
    },
    {
      id: "doommortar",
      tier: 2,
      name: "Doom Mortar",
      needs: ["mortar", "cluster"],
      desc: "Shells burst into five bomblets.",
      apply: (e) => {
        e.bomblets = 5;
      },
    },
    {
      id: "gallery",
      tier: 2,
      name: "Executioner's Gallery",
      needs: ["sniper", "executioner"],
      desc: "Executes below 60%, and +20% crit.",
      apply: (e) => {
        (e.execute = 0.6), (e.crit += 0.2);
      },
    },
    {
      id: "bullethell",
      tier: 2,
      name: "Bullet Hell",
      needs: ["minigun", "twin", "quickload"],
      desc: "Rate doubled again.",
      apply: (e, t) => {
        t.rate *= 0.5;
      },
    },
    {
      id: "saint",
      tier: 2,
      name: "Hard-light Saint",
      needs: ["blade", "leech", "shield"],
      desc: "Leech ×2 and 20% more armour.",
      apply: (e) => {
        (e.leech *= 2), (e.armor = Math.min(0.85, e.armor + 0.2));
      },
    },
    {
      id: "gravitywell",
      tier: 2,
      name: "Gravity Well",
      needs: ["singularity", "gravitic"],
      desc: "Drag ×3 and blasts a tile wider.",
      apply: (e) => {
        (e.pull *= 3), (e.splash += 1);
      },
    },
    {
      id: "avalanche",
      tier: 2,
      name: "Toxic Avalanche",
      needs: ["acid", "acidammo", "explosive"],
      desc: "Acid ×2, blasts ×1.5.",
      apply: (e) => {
        (e.acid *= 2), (e.splash *= 1.5);
      },
    },
    {
      id: "judgement",
      tier: 2,
      name: "Beacon Judgement",
      needs: ["beam", "blessed", "amp"],
      desc: "Blessed damage ×3.",
      apply: (e) => {
        e.blessed *= 3;
      },
    },
    {
      id: "overclock",
      tier: 2,
      name: "Overclocked",
      needs: ["overcharge", "twin", "rapid"],
      desc: "Damage ×1.5 and a fifth faster, health ×0.7.",
      apply: (e, t) => {
        (t.dmg *= 1.5), (t.rate *= 0.8), (t.hp *= 0.7);
      },
    },
    {
      id: "unkillable",
      tier: 2,
      name: "The Unkillable",
      needs: ["tank", "regen", "leech"],
      desc: "Health ×1.5, regen ×2.",
      apply: (e, t) => {
        (t.hp *= 1.5), (e.regen *= 2);
      },
    },
    {
      id: "warlord",
      tier: 2,
      name: "Warlord",
      needs: ["aura", "berserk"],
      desc: "The banner gives +30% more.",
      apply: (e) => {
        e.aura += 0.3;
      },
    },
    {
      id: "fractal",
      tier: 2,
      name: "Fractal Swarm",
      needs: ["shotgun", "cluster", "splitter"],
      desc: "Targets doubled.",
      apply: (e) => {
        e.split *= 2;
      },
    },
    {
      id: "thornking",
      tier: 2,
      name: "Thorn King",
      needs: ["thorns", "tank", "leech"],
      desc: "Reflects double, and heals off it.",
      apply: (e) => {
        (e.thorns *= 2), (e.leech += 0.05);
      },
    },
    {
      id: "bigbang",
      tier: 3,
      name: "Big Bang",
      needs: ["supernova", "blackhole"],
      desc: "Novas drag everything in first, then go off ×2.",
      apply: (e) => {
        (e.nova *= 2), (e.novaR *= 1.5), (e.pull += 4);
      },
    },
    {
      id: "apocalypse",
      tier: 3,
      name: "Apocalypse",
      needs: ["meltdown", "shatter", "plasma"],
      desc: "All damage ×2.",
      apply: (e, t) => {
        t.dmg *= 2;
      },
    },
    {
      id: "singularityprime",
      tier: 3,
      name: "Singularity Prime",
      needs: ["blackhole", "horizon", "gravitywell"],
      desc: "Drag 10 and blasts ×2.",
      apply: (e) => {
        (e.pull = Math.max(e.pull, 10)), (e.splash *= 2);
      },
    },
    {
      id: "stormfront",
      tier: 3,
      name: "Stormfront",
      needs: ["superconductor", "plasma", "lightninggod"],
      desc: "Chains ×2 and hit as hard as the shot.",
      apply: (e) => {
        (e.chain *= 2), (e.chainDmg = 1);
      },
    },
    {
      id: "deathblossom",
      tier: 3,
      name: "Death Blossom",
      needs: ["hydra", "pinball", "fractal"],
      desc: "Every target and bounce ×2.",
      apply: (e) => {
        (e.split *= 2), (e.bounce *= 2);
      },
    },
    {
      id: "immortal",
      tier: 3,
      name: "Immortal",
      needs: ["unkillable", "saint"],
      desc: "Armour 90%, and heals 6% a second.",
      apply: (e) => {
        (e.armor = 0.9), (e.regen += 0.06);
      },
    },
    {
      id: "godslayer",
      tier: 4,
      name: "Godslayer",
      needs: ["apocalypse", "bigbang"],
      desc: "All damage ×3. Everything is a combo now.",
      apply: (e, t) => {
        (t.dmg *= 3), (e.amp += 1);
      },
    },
  ],
  St = Object.fromEntries(dt.map((e) => [e.id, e]));
function Gs() {
  return {
    burn: 0,
    cryo: 0,
    acid: 0,
    chain: 0,
    chainR: 4,
    chainDmg: 0.6,
    split: 0,
    bounce: 0,
    crit: 0.05,
    critMul: 2,
    leech: 0,
    pull: 0,
    nova: 0,
    novaEvery: 10,
    novaR: 2.5,
    martyr: 0,
    execute: 0,
    regen: 0,
    armor: 0,
    aura: 0,
    thorns: 0,
    heal: 0,
    amp: 0,
    shatter: 1,
    chainIgnite: 0,
    chainChill: 0,
    killBlast: 0,
    wildfire: 0,
    doubleTap: 0,
    blessed: 0,
    berserk: 0,
    freezeAt: 5,
    bomblets: 0,
    splash: 0,
    pierce: 0,
    color: "#9fe8ff",
    combos: [],
    parts: [],
  };
}
function Za(e) {
  const t = new Set();
  for (const s of e) {
    const a = pe[s];
    if (a) {
      t.add(s);
      for (const n of a.tags) t.add(n);
    }
  }
  const i = [];
  for (let s = !0; s; ) {
    s = !1;
    for (const a of dt)
      !t.has(a.id) &&
        a.needs.every((n) => t.has(n)) &&
        (t.add(a.id), i.push(a), (s = !0));
  }
  return i;
}
function Ja(e) {
  var m, b, f;
  const t = B[At(e.frame, Math.max(1, Math.min(50, e.tier)), 0)] ?? B[e.frame],
    i = [e.weapon, ...e.ammo, ...e.mods, e.gear].filter((y) => pe[y]),
    s = Gs();
  s.parts = i;
  const n = {
    dmg: (t.dmg / t.rate) * 0.5,
    rate: 0.5,
    range: t.melee ? 7 : t.range,
    hp: t.hp,
    speed: t.speed,
  };
  let o = !1,
    d = !1,
    r = 0;
  for (const y of i) {
    const g = pe[y];
    if (
      (g.dmg && (n.dmg *= g.dmg),
      g.rate && (n.rate *= g.rate),
      g.range && (n.range *= g.range),
      g.hp && (n.hp *= g.hp),
      g.speed && (n.speed *= g.speed),
      g.rangeSet && (n.range = g.rangeSet),
      g.melee && (o = !0),
      g.shell && ((d = !0), (r = g.minRange ?? 6)),
      g.k)
    )
      for (const [v, M] of Object.entries(g.k)) {
        const $ = v;
        typeof M == "number" && (s[$] = (s[$] ?? 0) + M);
      }
    g.slot === "weapon" && g.color && (s.color = g.color);
  }
  const c = Za(i);
  for (const y of c) y.apply(s, n);
  s.combos = c.map((y) => y.id);
  const l = 1 + s.amp;
  (s.burn *= l),
    (s.cryo *= l),
    (s.acid *= l),
    (s.chain = Math.round(s.chain * (s.chain ? l : 1))),
    (s.pierce = Math.round(s.pierce)),
    (s.split = Math.round(s.split)),
    (s.bounce = Math.round(s.bounce));
  const u = Math.max(
      ce(At(e.frame, Math.max(1, Math.min(50, e.tier)), 0)),
      ...i.map((y) => pe[y].level),
    ),
    h = Math.round(
      t.cost * (1 + i.length * 0.12 + c.reduce((y, g) => y + g.tier * 0.15, 0)),
    );
  return {
    ...t,
    name: e.name || "Custom build",
    role: `${((m = pe[e.weapon]) == null ? void 0 : m.name) ?? "Custom"}${c.length ? ` • ${c.length} combo${c.length === 1 ? "" : "s"}` : ""}`,
    hp: Math.round(n.hp),
    speed: n.speed,
    range: Math.round(n.range * 10) / 10,
    dmg: Math.round(n.dmg * 10) / 10,
    rate: Math.max(0.03, n.rate),
    melee: o,
    shell: d,
    minRange: d ? r : void 0,
    splash: s.splash || void 0,
    pierce: s.pierce || void 0,
    heal: s.heal || t.heal,
    cost: h,
    kit: s,
    level: u,
    frame: e.frame,
    core: s.color,
    desc: `${(b = pe[e.weapon]) == null ? void 0 : b.name}; ${e.ammo
      .map((y) => {
        var g;
        return (g = pe[y]) == null ? void 0 : g.name;
      })
      .join(" + ")}; ${e.mods
      .map((y) => {
        var g;
        return (g = pe[y]) == null ? void 0 : g.name;
      })
      .join(", ")}; ${(f = pe[e.gear]) == null ? void 0 : f.name}.`,
  };
}
function _s() {
  const e = (i) => Dt.filter((s) => s.slot === i).length,
    t = (i, s) => {
      let a = 1;
      for (let n = 0; n < s; n++) a = (a * (i - n)) / (n + 1);
      return a;
    };
  return (
    Fe.length * 50 * e("weapon") * t(e("ammo"), 2) * t(e("mod"), 3) * e("gear")
  );
}
function es(e) {
  for (const t of Object.keys(B)) t.startsWith("forge:") && delete B[t];
  for (const t of e) B[`forge:${t.id}`] = Ja(t);
}
const Ys = [
    {
      id: "cryobomb",
      name: "Shatter Squad",
      frame: "grenadier",
      tier: 1,
      weapon: "launcher",
      ammo: ["cryoammo", "explosive"],
      mods: ["quickload", "heavy", "barrel"],
      gear: "belt",
    },
    {
      id: "storm",
      name: "Storm Callers",
      frame: "rifle",
      tier: 1,
      weapon: "tesla",
      ammo: ["incendiary", "shock"],
      mods: ["quickload", "barrel", "heavy"],
      gear: "belt",
    },
    {
      id: "saint",
      name: "Blade Saints",
      frame: "shield",
      tier: 1,
      weapon: "blade",
      ammo: ["hollow", "incendiary"],
      mods: ["leech", "heavy", "nanoforge"],
      gear: "aegis",
    },
  ],
  Ht = [
    {
      id: "armoured",
      name: "Armoured",
      level: 0,
      desc: "Glass plate: double health.",
      apply: (e) => {
        (e.hp *= 2), (e.radius *= 1.2);
      },
    },
    {
      id: "swift",
      name: "Swift",
      level: 0,
      desc: "Half as fast again.",
      apply: (e) => {
        e.speed *= 1.5;
      },
    },
    {
      id: "frenzied",
      name: "Frenzied",
      level: 0,
      desc: "Hits 70% harder and 30% faster.",
      apply: (e) => {
        (e.dmg *= 1.7), (e.rate *= 0.7);
      },
    },
    {
      id: "regen",
      name: "Regenerating",
      level: 0,
      desc: "Heals 3% a second.",
      apply: (e) => {
        e.regen += 0.03;
      },
    },
    {
      id: "volatile",
      name: "Volatile",
      level: 0,
      desc: "Bursts when killed.",
      apply: (e, t) => {
        (t.death += 35), (t.deathR = Math.max(t.deathR, 2.5));
      },
    },
    {
      id: "brood",
      name: "Brood-bearing",
      level: 0,
      desc: "Sheds broodlings.",
      apply: (e) => {
        e.spawns = !0;
      },
    },
    {
      id: "giant",
      name: "Giant",
      level: 1,
      desc: "Four times the health and twice the bite, but slower.",
      apply: (e) => {
        (e.hp *= 4), (e.dmg *= 2), (e.speed *= 0.7), (e.radius *= 1.6);
      },
    },
    {
      id: "carapace",
      name: "Carapace",
      level: 1,
      desc: "Shrugs off 6 damage from every hit (armour-piercing ignores it).",
      apply: (e, t) => {
        t.carapace += 6;
      },
    },
    {
      id: "reflective",
      name: "Reflective",
      level: 1,
      desc: "Sends 15% of a hit back at the shooter.",
      apply: (e, t) => {
        t.reflect += 0.15;
      },
    },
    {
      id: "fireproof",
      name: "Fireproof",
      level: 1,
      desc: "Cannot burn.",
      apply: (e, t) => {
        t.fireproof = 1;
      },
    },
    {
      id: "frostproof",
      name: "Frostproof",
      level: 1,
      desc: "Cannot be chilled or frozen.",
      apply: (e, t) => {
        t.frostproof = 1;
      },
    },
    {
      id: "insulated",
      name: "Insulated",
      level: 1,
      desc: "Chain lightning skips it.",
      apply: (e, t) => {
        t.insulated = 1;
      },
    },
    {
      id: "acidblood",
      name: "Acid blood",
      level: 1,
      desc: "Acid cannot melt it, and its death eats structures.",
      apply: (e, t) => {
        (t.acidproof = 1),
          (t.siege += 0.5),
          (t.death += 10),
          (t.deathR = Math.max(t.deathR, 2));
      },
    },
    {
      id: "adaptive",
      name: "Adaptive",
      level: 2,
      desc: "Every hit it survives hardens it, up to 50% less damage.",
      apply: (e, t) => {
        t.adaptCap = Math.max(t.adaptCap, 0.5);
      },
    },
    {
      id: "leaping",
      name: "Leaping",
      level: 1,
      desc: "Leaps onto soldiers up to 6 tiles away.",
      apply: (e, t) => {
        t.leap = Math.max(t.leap, 6);
      },
    },
    {
      id: "siege",
      name: "Siege-born",
      level: 1,
      desc: "Four times the damage to walls and structures.",
      apply: (e, t) => {
        (e.structDmg = Math.max(1, e.structDmg) * 4), (t.siege += 1);
      },
    },
    {
      id: "spore",
      name: "Spore-laden",
      level: 1,
      desc: "Its dead rise again as broodlings.",
      apply: (e, t) => {
        t.spore += 0.4;
      },
    },
    {
      id: "phantom",
      name: "Phantom",
      level: 2,
      desc: "A quarter of hits pass straight through it.",
      apply: (e, t) => {
        t.dodge = Math.min(0.75, t.dodge + 0.25);
      },
    },
    {
      id: "spitting",
      name: "Spitting",
      level: 1,
      desc: "Throws glass from range like a spitter.",
      apply: (e) => {
        e.range = Math.max(e.range, 5);
      },
    },
    {
      id: "hivemind",
      name: "Hivemind",
      level: 2,
      desc: "Takes 25% less damage and hits 25% harder.",
      apply: (e, t) => {
        (t.resist = 1 - (1 - t.resist) * 0.75), (e.dmg *= 1.25);
      },
    },
  ],
  Ie = Object.fromEntries(Ht.map((e) => [e.id, e])),
  ct = [
    {
      id: "fortress",
      name: "Living Fortress",
      needs: ["armoured", "regen"],
      desc: "Health ×1.5 and regen ×2.",
      apply: (e) => {
        (e.hp *= 1.5), (e.regen *= 2);
      },
    },
    {
      id: "tide",
      name: "Berserker Tide",
      needs: ["swift", "frenzied"],
      desc: "Faster still and harder still.",
      apply: (e) => {
        (e.speed *= 1.25), (e.dmg *= 1.3);
      },
    },
    {
      id: "plaguebomb",
      name: "Plague Bomb",
      needs: ["volatile", "spore"],
      desc: "Death bursts ×2 and twice the spores.",
      apply: (e, t) => {
        (t.death *= 2), (t.spore *= 2);
      },
    },
    {
      id: "titan",
      name: "Wallbreaker Titan",
      needs: ["giant", "siege"],
      desc: "Walls fold: structure damage ×3.",
      apply: (e) => {
        e.structDmg *= 3;
      },
    },
    {
      id: "mirror",
      name: "Mirror Shell",
      needs: ["reflective", "carapace"],
      desc: "Reflect ×2, carapace ×1.5.",
      apply: (e, t) => {
        (t.reflect *= 2), (t.carapace *= 1.5);
      },
    },
    {
      id: "evolver",
      name: "Evolver",
      needs: ["adaptive", "regen"],
      desc: "Hardens up to 85%.",
      apply: (e, t) => {
        t.adaptCap = 0.85;
      },
    },
    {
      id: "magma",
      name: "Magma Hive",
      needs: ["fireproof", "volatile"],
      desc: "Death bursts set the city alight.",
      apply: (e, t) => {
        (t.ignite = 1), (t.death *= 1.5);
      },
    },
    {
      id: "pouncer",
      name: "Pouncer",
      needs: ["leaping", "frenzied"],
      desc: "Leaps twice as far.",
      apply: (e, t) => {
        t.leap *= 2;
      },
    },
    {
      id: "ghost",
      name: "Ghost",
      needs: ["phantom", "swift"],
      desc: "Dodges almost half of all hits.",
      apply: (e, t) => {
        t.dodge = Math.min(0.8, t.dodge + 0.2);
      },
    },
    {
      id: "glacier",
      name: "Glacier",
      needs: ["frostproof", "armoured", "giant"],
      desc: "Health ×1.5.",
      apply: (e) => {
        e.hp *= 1.5;
      },
    },
    {
      id: "stormeater",
      name: "Storm Eater",
      needs: ["insulated", "reflective"],
      desc: "Reflect ×2.",
      apply: (e, t) => {
        t.reflect *= 2;
      },
    },
    {
      id: "mother",
      name: "Brood Mother",
      needs: ["giant", "brood", "spore"],
      desc: "Spores ×3.",
      apply: (e, t) => {
        t.spore *= 3;
      },
    },
    {
      id: "aciddrake",
      name: "Acid Titan",
      needs: ["acidblood", "giant"],
      desc: "Its death floods twice as wide.",
      apply: (e, t) => {
        (t.deathR *= 2), (t.death *= 2);
      },
    },
    {
      id: "artillery",
      name: "Glass Artillery",
      needs: ["spitting", "frenzied", "hivemind"],
      desc: "Spits from twice as far.",
      apply: (e) => {
        e.range *= 2;
      },
    },
    {
      id: "unmaking",
      name: "The Unmaking",
      needs: ["fortress", "evolver", "mirror"],
      desc: "Health ×2.",
      apply: (e) => {
        e.hp *= 2;
      },
    },
    {
      id: "choir",
      name: "Apocalypse Choir",
      needs: ["tide", "plaguebomb", "pouncer"],
      desc: "Everything ×1.5.",
      apply: (e, t) => {
        (e.dmg *= 1.5), (e.speed *= 1.2), (t.death *= 1.5);
      },
    },
    {
      id: "worldeater",
      name: "World Eater",
      needs: ["titan", "mother", "aciddrake"],
      desc: "Health ×3, structure damage ×3.",
      apply: (e) => {
        (e.hp *= 3), (e.structDmg *= 3);
      },
    },
  ];
function Xs() {
  return {
    carapace: 0,
    reflect: 0,
    dodge: 0,
    adaptCap: 0,
    resist: 0,
    fireproof: 0,
    frostproof: 0,
    insulated: 0,
    acidproof: 0,
    leap: 0,
    spore: 0,
    death: 0,
    deathR: 0,
    ignite: 0,
    siege: 0,
    names: [],
    combos: [],
    key: "",
  };
}
function Vs(e, t) {
  const i = Xs(),
    s = new Set(t.filter((a) => Ie[a]));
  for (const a of s) Ie[a].apply(e, i);
  for (let a = !0; a; ) {
    a = !1;
    for (const n of ct)
      !s.has(n.id) &&
        n.needs.every((o) => s.has(o)) &&
        (s.add(n.id), n.apply(e, i), i.combos.push(n.id), (a = !0));
  }
  return (
    (i.names = [...t.filter((a) => Ie[a])].sort()),
    (i.key = i.names.join("+")),
    i
  );
}
function pt(e) {
  const t = new Set(e),
    i = [];
  for (let s = !0; s; ) {
    s = !1;
    for (const a of ct)
      !t.has(a.id) &&
        a.needs.every((n) => t.has(n)) &&
        (t.add(a.id), i.push(a), (s = !0));
  }
  return i;
}
const x = {
  ground: 0,
  road: 1,
  bldg: 2,
  park: 3,
  water: 4,
  tree: 5,
  field: 6,
  rail: 7,
  cliff: 8,
  pier: 9,
  bridge: 10,
  gate: 11,
  plaza: 12,
  sand: 13,
  rubble: 14,
};
function ua(e) {
  let t = e >>> 0 || 1;
  return () => {
    t = (t + 1831565813) >>> 0;
    let i = t;
    return (
      (i = Math.imul(i ^ (i >>> 15), i | 1)),
      (i ^= i + Math.imul(i ^ (i >>> 7), i | 61)),
      ((i ^ (i >>> 14)) >>> 0) / 4294967296
    );
  };
}
function mt(e) {
  return e !== x.bldg && e !== x.water && e !== x.rail && e !== x.cliff;
}
class Te {
  constructor(t, i, s) {
    P(this, "tiles");
    P(this, "buildings", []);
    P(this, "r");
    (this.W = t),
      (this.H = i),
      (this.tiles = new Uint8Array(t * i)),
      (this.r = ua(s));
  }
  ri(t) {
    return Math.floor(this.r() * t);
  }
  at(t, i) {
    return t < 0 || i < 0 || t >= this.W || i >= this.H
      ? -1
      : this.tiles[i * this.W + t];
  }
  set(t, i, s) {
    t >= 0 &&
      i >= 0 &&
      t < this.W &&
      i < this.H &&
      (this.tiles[i * this.W + t] = s);
  }
  fill(t, i, s, a, n) {
    (t = Math.max(0, t)),
      (i = Math.max(0, i)),
      (s = Math.min(this.W, s)),
      (a = Math.min(this.H, a));
    for (let o = i; o < a; o++)
      this.tiles.fill(n, o * this.W + t, o * this.W + s);
  }
  house(t, i, s, a, n, o = x.ground, d) {
    for (let r = i; r < i + a; r++)
      for (let c = t; c < t + s; c++) if (this.at(c, r) !== o) return !1;
    return (
      this.fill(t, i, t + s, i + a, x.bldg),
      this.buildings.push({ x: t, y: i, w: s, h: a, ht: n, kind: d }),
      !0
    );
  }
  block(t, i, s, a, n, o = x.ground) {
    let d = i;
    for (; d < a - 1; ) {
      const r = Math.min(a - d, 3 + this.ri(4));
      let c = t;
      for (; c < s - 1; ) {
        const l = Math.min(s - c, 3 + this.ri(5));
        l >= 2 && r >= 2 && this.r() < 0.9 && this.house(c, d, l, r, n(), o),
          (c += l + 1);
      }
      d += r + 1;
    }
  }
  rows(t, i, s, a, n = x.ground) {
    for (let o = i; o + 2 <= a; o += 3)
      for (let d = t; d + 3 <= s; d += 4)
        this.r() < 0.86 && this.house(d, o, 3, 2, 1, n, "house");
  }
  park(t, i, s, a) {
    for (let n = i; n < a; n++)
      for (let o = t; o < s; o++)
        this.at(o, n) === x.ground &&
          this.set(o, n, this.r() < 0.35 ? x.tree : x.park);
  }
  prune() {
    this.buildings = this.buildings.filter((t) => {
      for (let i = t.y; i < t.y + t.h; i++)
        for (let s = t.x; s < t.x + t.w; s++)
          if (this.at(s, i) !== x.bldg) {
            for (let a = t.y; a < t.y + t.h; a++)
              for (let n = t.x; n < t.x + t.w; n++)
                this.at(n, a) === x.bldg && this.set(n, a, x.ground);
            return !1;
          }
      return !0;
    });
  }
  clear(t, i, s, a, n) {
    (this.buildings = this.buildings.filter((o) => {
      const d = o.x < s && o.x + o.w > t && o.y < a && o.y + o.h > i;
      return d && this.fill(o.x, o.y, o.x + o.w, o.y + o.h, x.ground), !d;
    })),
      this.fill(t, i, s, a, n);
  }
  border() {
    const { W: t, H: i } = this;
    for (let s = 0; s < t; s++)
      this.at(s, 0) !== x.water && this.set(s, 0, x.cliff),
        this.at(s, i - 1) !== x.water && this.set(s, i - 1, x.cliff);
    for (let s = 0; s < i; s++)
      this.at(0, s) !== x.water && this.set(0, s, x.cliff),
        this.at(t - 1, s) !== x.water && this.set(t - 1, s, x.cliff);
  }
}
function Ks(e) {
  const i = {
    gatefield: Qs,
    harbor: Zs,
    anchor: Js,
    grid: ei,
    delta: ti,
    canyon: ai,
    isles: si,
    highland: ii,
    sprawl: ni,
    fortress: oi,
  }[e.layout](e);
  return li(e, i);
}
function Qs(e) {
  const t = e.w,
    i = e.h,
    s = Math.max(0.3, Math.min(1, i / 2380)),
    a = new Te(t, i, e.seed * 7919 + 3),
    n = [];
  for (let f = 4; f < t - 6; f += 12 + a.ri(5)) n.push(f);
  const o = (f) => (f % 5 === 0 ? 3 : 2);
  n.forEach((f, y) => a.fill(f, 2, f + o(y), i - 2, x.road));
  const d = [1, ...n.map((f, y) => f + o(y)), t - 1],
    r = (f, y, g, v) => {
      const M = [];
      for (let L = y - 4; L > f + 2; L -= v + a.ri(3)) M.push(L);
      for (const L of M) a.fill(2, L, t - 2, L + 2, x.road);
      const $ = M.slice().reverse(),
        T = [f, ...$.map((L) => L + 2)],
        W = [...$, y];
      for (let L = 0; L < d.length - 1; L++) {
        const F = d[L] + 1,
          w = (n[L] ?? t - 1) - 1;
        if (!(w - F < 4))
          for (let k = 0; k < T.length; k++) {
            const A = T[k] + 1,
              E = W[k] - 1;
            if (!(E - A < 2)) {
              if (a.r() < 0.08) {
                a.park(F, A, w, E);
                continue;
              }
              g === "suburb"
                ? a.rows(F, A, w, E)
                : a.block(
                    F,
                    A,
                    w,
                    E,
                    () => 2 + a.ri(3) + (f < i * 0.4 ? 1 : 0),
                  );
            }
          }
      }
    },
    c = i - Math.min(170, Math.round(i * 0.18)),
    l = [];
  let u = c,
    h = 0;
  for (; u > 40; ) {
    const f = u - 3,
      y = Math.max(4, f - Math.round(230 * s)),
      g = y - 7,
      v = Math.max(4, g - Math.round(300 * s));
    if (
      (r(y, f, "suburb", 9),
      g > 12 && r(v, g - 1, "city", 11),
      a.fill(0, f, t, f + 3, x.rail),
      n.forEach((M, $) => {
        ($ + h) % 4 === 1 &&
          (a.fill(M - 1, f, M + 4, f + 3, x.road),
          l.push({ x: M - 4, y: f + 4 }, { x: M + 5, y: f + 4 }));
      }),
      g > 12)
    )
      for (let M = 0; M < t; M++) {
        const $ =
          g +
          Math.round(
            Math.sin(M * 0.021 + h) * 5 + Math.sin(M * 0.007 + h * 2) * 4,
          );
        for (let T = 0; T < 5; T++) {
          const W = a.at(M, $ + T);
          W !== -1 && a.set(M, $ + T, W === x.road ? x.bridge : x.water);
        }
      }
    a.prune(), (u = v - 2), h++;
  }
  a.fill(1, c + 3, t - 1, i - 1, x.field);
  for (let f = 8; f < t; f += 16 + a.ri(8))
    a.fill(f, c + 3, f + 1, i - 1, a.r() < 0.5 ? x.tree : x.ground);
  for (let f = c + 14; f < i; f += 12 + a.ri(6))
    a.fill(1, f, t - 1, f + 1, x.ground);
  a.buildings = a.buildings.filter((f) => f.y + f.h <= c + 3);
  for (let f = 0; f < 180; f++) {
    const y = 3 + a.ri(t - 10),
      g = c + 6 + a.ri(i - c - 12);
    a.house(y, g, 3 + a.ri(3), 2 + a.ri(2), 1, x.field, "barn");
  }
  n.forEach((f, y) => {
    y % 4 === 1 && a.fill(f, c + 3, f + 3, i - 2, x.road);
  });
  for (let f = c + 40; f < i - 20; f += 60) a.fill(2, f, t - 2, f + 3, x.road);
  a.prune();
  const m = Math.floor(t / 2) - 4,
    b = {
      x: m,
      y: i - 14,
      w: 8,
      h: 4,
      stage: 0,
      name: "Relief gate",
      kind: "gate",
    };
  return (
    a.clear(m - 34, i - 40, m + 42, i - 2, x.plaza),
    a.clear(m + 2, c + 40, m + 6, i - 40, x.road),
    l.push({ x: m - 8, y: i - 24 }, { x: m + 14, y: i - 24 }),
    a.border(),
    {
      b: a,
      start: { x: m + 4, y: i - 60 },
      reliefs: [b],
      presets: l,
      ships: [],
      names: [
        "The South Farms",
        "Railside",
        "The Low Suburbs",
        "Millbrook",
        "The River Wards",
        "Old Market",
        "The Signal Yards",
        "Hollow Street",
        "The North City",
        "The High Line",
        "Bellhouse",
        "Lanterns End",
      ],
      fracOk: () => !0,
    }
  );
}
function Zs(e) {
  const t = e.w,
    i = e.h,
    s = Math.round(t * 0.126),
    a = Math.max(60, Math.round(260 * Math.min(1, t / 2380))),
    n = new Te(t, i, e.seed * 7919 + 3);
  n.fill(0, 0, t, i, x.ground);
  const o = (f) =>
      s + Math.round(Math.sin(f * 0.011) * 26 + Math.sin(f * 0.045) * 5),
    d = [];
  for (let f = s + 130; f < t - 60; f += 80 + n.ri(30)) d.push(f);
  const r = (f, y) =>
      d[f] +
      Math.round(Math.sin(y * 0.02 + f * 2) * 9 + Math.sin(y * 0.09 + f) * 2),
    c = [];
  for (let f = 6; f < i - 6; f += 10 + n.ri(4)) c.push(f);
  for (const f of c) n.fill(o(f), f, t - 2, f + 2, x.road);
  for (let f = s + 30; f < t - 6; f += 13 + n.ri(6))
    n.fill(f, 2, f + 2, i - 2, x.road);
  for (let f = 0; f < c.length - 1; f++) {
    const y = c[f] + 3,
      g = c[f + 1] - 1;
    for (let M = s + 34; M < d[0] - 14; M += 11)
      n.house(M, y, 9, Math.min(4, g - y), 1 + n.ri(2), x.ground, "shed");
    let v = d[0] - 4;
    for (; v < t - 4; ) {
      const M = 6 + n.ri(6);
      if (n.r() < 0.08) n.park(v, y, v + M, g);
      else {
        const $ = v;
        n.block(v, y, v + M, g, () => 1 + n.ri(3) + Math.floor(($ / t) * 3));
      }
      v += M + 1;
    }
  }
  const l = [];
  for (let f = 0; f < d.length; f++) {
    const y = [];
    for (const g of c)
      (y.length === 0 || g - y[y.length - 1] > 90 + n.ri(40)) && y.push(g);
    for (let g = 0; g < i; g++) {
      const v = r(f, g),
        M = y.some(($) => g >= $ - 1 && g < $ + 4);
      for (let $ = 0; $ < 3; $++) n.set(v + $, g, M ? x.road : x.cliff);
    }
    n.prune();
    for (const g of y) {
      const v = r(f, g);
      n.clear(v - 6, g - 1, v + 9, g + 3, x.road),
        l.push({ x: v - 5, y: g - 4 });
    }
  }
  for (let f = 0; f < i; f++) {
    const y = o(f);
    n.fill(0, f, y, f + 1, x.water), n.set(y, f, x.sand);
  }
  n.prune();
  const u = [],
    h = [];
  let m = 0;
  for (let f = 60; f < i - 40; f += 140 + n.ri(30), m++) {
    const y = o(f);
    n.fill(y - a, f, y + 1, f + 4, x.pier),
      n.fill(y - a - 8, f - 3, y - a + 4, f + 7, x.pier),
      u.push({
        x: y - a - 6,
        y: f,
        w: 6,
        h: 4,
        stage: 0,
        name: `Pier ${m + 1}`,
        kind: "pier",
      }),
      n.clear(y + 1, f - 4, y + 12, f + 8, x.plaza),
      h.push(
        { x: y - a + 10, y: f - 6, len: 18 },
        { x: y - a + 10, y: f + 9, len: 14 },
        { x: y - Math.round(a * 0.75), y: f - 7, len: 22 },
      ),
      l.push({ x: y + 3, y: f - 3 });
  }
  for (let f = 4; f < i - 4; f++) {
    const y = 6 + Math.round(Math.sin((f / i) * Math.PI * 3) * 6);
    f % 37 > 3 && n.fill(y, f, y + 2, f + 1, x.cliff);
  }
  n.border();
  const b = u[Math.floor(u.length / 2)];
  return {
    b: n,
    start: { x: o(b.y) + 30, y: b.y },
    reliefs: u,
    presets: l,
    ships: h,
    names: [
      "The Middle Docks",
      "The North Docks",
      "The South Docks",
      "Ropewalk Terrace",
      "Gull Steps",
      "The Chandlery",
      "Lamp Terrace",
      "Saltwind",
      "The Long Stair",
      "The Heights",
      "Cape Ward",
      "Stormwatch",
    ],
    fracOk: (f) => f > s + 30,
  };
}
function Js(e) {
  const t = e.w,
    i = e.h,
    s = Math.floor(Math.min(t, i) / 2),
    a = new Te(t, i, e.seed * 7919 + 3),
    n = (r) => (Math.PI * 2) / r;
  for (let r = 0; r < i; r++)
    for (let c = 0; c < t; c++) {
      const l = c + 0.5 - s,
        u = r + 0.5 - s,
        h = Math.hypot(l, u);
      let m = x.ground;
      if (h < 18) m = x.plaza;
      else {
        const b = h % 32,
          f = Math.floor(h / 32) % 4 === 0;
        if (h > 30 && b < (f ? 3 : 2)) m = x.road;
        else {
          const y = h < 220 ? 12 : h < 520 ? 24 : 48,
            g = n(y),
            v = Math.atan2(u, l),
            M = Math.abs((((v % g) + g) % g) - g / 2);
          Math.abs(g / 2 - M) * h < 1.6 && (m = x.road);
        }
      }
      a.tiles[r * t + c] = m;
    }
  for (let r = 2; r < i - 6; r += 5)
    for (let c = 2; c < t - 6; c += 5) {
      const l = Math.hypot(c + 2 - s, r + 2 - s);
      if (l < 20) continue;
      if (a.r() < 0.06) {
        a.park(c, r, c + 4, r + 4);
        continue;
      }
      const u = l < 120 ? 5 : l < 300 ? 4 : l < 600 ? 3 : l < 850 ? 2 : 1;
      a.house(c, r, 3 + a.ri(2), 3 + a.ri(2), u + (a.r() < 0.2 ? 1 : 0)) ||
        a.house(c, r, 2, 2, u);
    }
  const o = [
      {
        x: s - 3,
        y: s - 3,
        w: 6,
        h: 6,
        stage: 0,
        name: "The Anchor",
        kind: "anchor",
      },
    ],
    d = [];
  for (const r of [64, 128, 256, 384, 512, 640, 768, 896].filter(
    (c) => c < s - 20,
  )) {
    const c = r < 300 ? 6 : 12;
    for (let l = 0; l < c; l++) {
      const u = ((l + 0.5) / c) * Math.PI * 2;
      d.push({
        x: Math.round(s + Math.cos(u) * (r - 4)) - 1,
        y: Math.round(s + Math.sin(u) * (r - 4)) - 1,
      });
    }
  }
  return (
    a.border(),
    {
      b: a,
      start: { x: s, y: s },
      reliefs: o,
      presets: d,
      ships: [],
      names: [
        "The Inner Rings",
        "The North Arc",
        "The East Arc",
        "The South Arc",
        "The West Arc",
        "Bellward",
        "The Clerks’ Quarter",
        "Second Answer",
        "The Long Spokes",
        "The Outer Wall",
        "The Rim",
        "Farside",
      ],
      fracOk: (r, c) => Math.hypot(r - s, c - s) > 40,
    }
  );
}
const Ca = [
    "North",
    "South",
    "East",
    "West",
    "Old",
    "New",
    "High",
    "Low",
    "Upper",
    "Lower",
    "Far",
    "Inner",
    "Outer",
    "Grey",
    "Bell",
    "Lantern",
  ],
  Ia = [
    "Market",
    "Quarter",
    "Wharf",
    "Row",
    "Green",
    "Yards",
    "Steps",
    "Commons",
    "Heights",
    "Mews",
    "Cross",
    "Ward",
    "Reach",
    "Hollow",
    "Gate",
    "Bank",
  ];
function Ne(e) {
  const t = [];
  for (; t.length < 16; ) {
    const i = `${Ca[Math.floor(e() * Ca.length)]} ${Ia[Math.floor(e() * Ia.length)]}`;
    t.includes(i) || t.push(i);
  }
  return t;
}
function Ue(e) {
  const t = [],
    i = Math.max(2, Math.round((e.W * e.H) / 4e4));
  for (let s = 0; s < i * 20 && t.length < i; s++) {
    const a = 4 + e.ri(e.W - 8),
      n = 4 + e.ri(e.H - 8);
    e.at(a, n) === x.road &&
      e.at(a + 1, n + 1) !== x.water &&
      t.push({ x: a + 2, y: n + 2 });
  }
  return t;
}
function nt(e, t, i = 0, s = [12, 5], a = [10, 4]) {
  const { W: n, H: o } = e,
    d = [],
    r = [];
  for (let l = 3; l < n - 4; l += s[0] + e.ri(s[1])) d.push(l);
  for (let l = 3; l < o - 4; l += a[0] + e.ri(a[1])) r.push(l);
  const c = (l, u, h) => {
    const m = e.at(l, u);
    m === x.ground || m === x.field || m === x.park || m === x.tree
      ? e.set(l, u, x.road)
      : m === x.water && i && h % i === 0 && e.set(l, u, x.bridge);
  };
  d.forEach((l, u) => {
    for (let h = 1; h < o - 1; h++) c(l, h, u), c(l + 1, h, u);
  }),
    r.forEach((l, u) => {
      for (let h = 1; h < n - 1; h++) c(h, l, u), c(h, l + 1, u);
    });
  for (let l = 0; l < d.length; l++)
    for (let u = 0; u < r.length; u++) {
      const h = d[l] + 3,
        m = (d[l + 1] ?? n - 2) - 1,
        b = r[u] + 3,
        f = (r[u + 1] ?? o - 2) - 1;
      if (!(m - h < 3 || f - b < 3)) {
        if (e.r() < 0.07) {
          e.park(h, b, m, f);
          continue;
        }
        e.block(h, b, m, f, () => t((h + m) / 2, (b + f) / 2));
      }
    }
}
const ts = (e, t, i, s, a, n = x.water) => {
    for (let o = 0; o < e.W; o++) {
      const d = Math.round(
        t + Math.sin(o * a + t) * i + Math.sin(o * a * 3.1) * i * 0.3,
      );
      for (let r = 0; r < s; r++) e.set(o, d + r, n);
    }
  },
  pa = (e, t, i, s, a, n = x.water) => {
    for (let o = 0; o < e.H; o++) {
      const d = Math.round(
        t + Math.sin(o * a + t) * i + Math.sin(o * a * 2.7) * i * 0.3,
      );
      for (let r = 0; r < s; r++) e.set(d + r, o, n);
    }
  };
function ei(e) {
  const t = e.w,
    i = e.h,
    s = new Te(t, i, e.seed * 7919 + 3);
  s.fill(0, 0, t, i, x.ground),
    i > 600 && ts(s, Math.round(i * 0.45), 12, 6, 0.006),
    t > 1600 && pa(s, Math.round(t * 0.6), 14, 5, 0.005),
    nt(
      s,
      (a, n) =>
        1 +
        Math.min(
          4,
          Math.floor(
            4 *
              (1 -
                Math.hypot(a - t / 2, n - i / 2) / Math.hypot(t / 2, i / 2)) +
              s.r() * 1.5,
          ),
        ),
      2,
    ),
    s.prune();
  for (let a = 0; a < Math.max(1, Math.round((t * i) / 4e5)); a++) {
    const n = 20 + s.ri(t - 60),
      o = 20 + s.ri(i - 60);
    s.clear(n, o, n + 24, o + 18, x.plaza);
  }
  return (
    s.border(),
    {
      b: s,
      start: { x: Math.round(t / 2), y: i - 25 },
      reliefs: [],
      presets: Ue(s),
      ships: [],
      names: Ne(s.r),
      fracOk: () => !0,
    }
  );
}
function ti(e) {
  const t = e.w,
    i = e.h,
    s = new Te(t, i, e.seed * 7919 + 3);
  s.fill(0, 0, t, i, x.ground);
  for (let a = 90 + s.ri(60); a < i - 60; a += 110 + s.ri(80))
    ts(s, a, 18 + s.ri(14), 6 + s.ri(6), 0.004 + s.r() * 0.004);
  for (let a = 120 + s.ri(80); a < t - 60; a += 180 + s.ri(160))
    pa(s, a, 20, 5 + s.ri(4), 0.004 + s.r() * 0.003);
  return (
    nt(s, () => 1 + s.ri(3), 3, [13, 4], [11, 4]),
    s.prune(),
    s.border(),
    {
      b: s,
      start: { x: Math.round(t / 2), y: i - 25 },
      reliefs: [],
      presets: Ue(s),
      ships: [],
      names: Ne(s.r),
      fracOk: () => !0,
    }
  );
}
function ai(e) {
  const t = e.w,
    i = e.h,
    s = new Te(t, i, e.seed * 7919 + 3);
  s.fill(0, 0, t, i, x.cliff);
  const a = (o) =>
      t / 2 + Math.sin(o * 0.004) * t * 0.18 + Math.sin(o * 0.017) * t * 0.04,
    n = (o) => t * 0.28 + Math.sin(o * 0.009 + 1) * t * 0.06;
  for (let o = 0; o < i; o++) {
    const d = a(o),
      r = n(o);
    s.fill(Math.round(d - r), o, Math.round(d + r), o + 1, x.ground);
  }
  for (let o = 0; o < Math.round(i / 220); o++) {
    let d = 60 + s.ri(i - 120),
      r = a(d),
      c = s.r() < 0.5 ? -1 : 1;
    for (
      let l = 0;
      l < t &&
      ((r += c),
      (d += Math.round((s.r() - 0.5) * 2)),
      !(r < 2 || r > t - 3 || d < 2 || d > i - 3));
      l++
    )
      s.fill(Math.round(r), d - 3, Math.round(r) + 1, d + 3, x.ground);
  }
  return (
    pa(s, Math.round(t / 2) - 2, t * 0.15, 4, 0.004),
    nt(s, () => 1 + s.ri(3), 2, [11, 4], [10, 4]),
    s.prune(),
    s.border(),
    {
      b: s,
      start: { x: Math.round(a(i - 30)), y: i - 30 },
      reliefs: [],
      presets: Ue(s),
      ships: [],
      names: Ne(s.r),
      fracOk: () => !0,
    }
  );
}
function si(e) {
  const t = e.w,
    i = e.h,
    s = new Te(t, i, e.seed * 7919 + 3);
  s.fill(0, 0, t, i, x.water);
  const a = Math.max(4, Math.round((t * i) / 12e4)),
    n = [];
  for (let r = 0; r < a * 30 && n.length < a; r++) {
    const c = 40 + s.ri(Math.round(Math.min(t, i) * 0.12)),
      l = c + 10 + s.ri(Math.max(1, t - 2 * c - 20)),
      u = c + 10 + s.ri(Math.max(1, i - 2 * c - 20));
    n.every((h) => Math.hypot(h.x - l, h.y - u) > h.r + c + 25) &&
      n.push({ x: l, y: u, r: c });
  }
  for (const r of n)
    for (let c = r.y - r.r - 10; c < r.y + r.r + 10; c++)
      for (let l = r.x - r.r - 10; l < r.x + r.r + 10; l++) {
        const u = Math.atan2(c - r.y, l - r.x);
        Math.hypot(l - r.x, c - r.y) <
          r.r * (0.85 + 0.15 * Math.sin(u * 5 + r.x)) && s.set(l, c, x.ground);
      }
  nt(s, () => 1 + s.ri(3)), s.prune();
  const o = [0];
  for (; o.length < n.length; ) {
    let r = -1,
      c = -1,
      l = 1 / 0;
    for (const b of o)
      for (let f = 0; f < n.length; f++)
        if (!o.includes(f)) {
          const y = Math.hypot(n[b].x - n[f].x, n[b].y - n[f].y);
          y < l && ((l = y), (r = b), (c = f));
        }
    o.push(c);
    const u = n[r],
      h = n[c],
      m = Math.ceil(l);
    for (let b = 0; b <= m; b++) {
      const f = Math.round(u.x + ((h.x - u.x) * b) / m),
        y = Math.round(u.y + ((h.y - u.y) * b) / m);
      for (let g = -1; g <= 1; g++)
        for (let v = -1; v <= 1; v++) {
          const M = s.at(f + g, y + v);
          M === x.water
            ? s.set(f + g, y + v, x.bridge)
            : M === x.bldg &&
              s.clear(f + g, y + v, f + g + 1, y + v + 1, x.road);
        }
    }
  }
  s.border();
  const d = n.reduce((r, c) => (c.y > r.y ? c : r));
  return {
    b: s,
    start: { x: d.x, y: d.y },
    reliefs: [],
    presets: Ue(s),
    ships: [],
    names: Ne(s.r),
    fracOk: () => !0,
  };
}
function ii(e) {
  const t = e.w,
    i = e.h,
    s = new Te(t, i, e.seed * 7919 + 3);
  s.fill(0, 0, t, i, x.ground),
    nt(
      s,
      (o, d) =>
        1 +
        Math.floor(
          4 * (1 - Math.hypot(o - t / 2, d - i / 2) / Math.hypot(t / 2, i / 2)),
        ),
    );
  const a = { x: t / 2, y: i / 2 },
    n = Math.min(t, i) / 2;
  for (let o = 60; o < n - 30; o += 70 + s.ri(30)) {
    const d = [
        Math.PI / 2,
        ...Array.from({ length: 2 + s.ri(4) }, () => s.r() * Math.PI * 2),
      ],
      r = 0.4 / o;
    for (let c = 0; c < Math.PI * 2; c += r) {
      const l = o + Math.sin(c * 6 + o) * 6,
        u = d.some(
          (h) =>
            Math.abs(((c - h + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * o < 3,
        );
      for (let h = -1.5; h <= 1.5; h += 0.5) {
        const m = Math.round(a.x + Math.cos(c) * (l + h)),
          b = Math.round(a.y + Math.sin(c) * (l + h));
        s.at(m, b) !== -1 && s.set(m, b, u ? x.road : x.cliff);
      }
    }
    s.prune();
  }
  return (
    s.clear(
      Math.round(a.x) - 10,
      Math.round(a.y) - 10,
      Math.round(a.x) + 10,
      Math.round(a.y) + 10,
      x.plaza,
    ),
    s.border(),
    {
      b: s,
      start: { x: Math.round(t / 2), y: i - 25 },
      reliefs: [],
      presets: Ue(s),
      ships: [],
      names: Ne(s.r),
      fracOk: () => !0,
    }
  );
}
function ni(e) {
  const t = e.w,
    i = e.h,
    s = new Te(t, i, e.seed * 7919 + 3);
  s.fill(0, 0, t, i, x.ground);
  for (let o = 0; o < Math.round((t * i) / 15e4); o++) {
    const d = s.ri(t),
      r = s.ri(i),
      c = 8 + s.ri(25);
    for (let l = r - c; l < r + c; l++)
      for (let u = d - c; u < d + c; u++)
        Math.hypot(u - d, l - r) < c * (0.8 + 0.2 * Math.sin(u * 0.3)) &&
          s.set(u, l, x.water);
  }
  const a = [];
  for (let o = 0; o < Math.max(4, Math.round((t * i) / 6e4)); o++)
    a.push({ x: s.ri(t), y: s.ri(i), a: s.r() * 6.28, life: 300 + s.ri(600) });
  a.push({ x: t / 2, y: i - 20, a: -Math.PI / 2, life: i });
  let n = 0;
  for (; a.length; ) {
    const o = a.pop();
    for (
      ;
      o.life > 0 &&
      ((o.a += (s.r() - 0.5) * 0.25),
      (o.x += Math.cos(o.a)),
      (o.y += Math.sin(o.a)),
      !(o.x < 3 || o.y < 3 || o.x > t - 4 || o.y > i - 4));
      o.life--
    ) {
      const d = Math.round(o.x),
        r = Math.round(o.y);
      s.fill(d, r, d + 2, r + 2, s.at(d, r) === x.water ? x.bridge : x.road),
        s.r() < 0.012 &&
          n++ < Math.max(60, (t * i) / 4e3) &&
          a.push({
            x: o.x,
            y: o.y,
            a: o.a + (s.r() < 0.5 ? 1.4 : -1.4),
            life: 100 + s.ri(300),
          });
    }
  }
  for (let o = 0; o < (t * i) / 9; o++) {
    const d = 2 + s.ri(t - 6),
      r = 2 + s.ri(i - 6);
    s.at(d - 1, r) === x.road ||
    s.at(d + 3, r) === x.road ||
    s.at(d, r - 1) === x.road ||
    s.at(d, r + 3) === x.road
      ? s.house(d, r, 2 + s.ri(2), 2 + s.ri(2), 1, x.ground, "house")
      : s.r() < 0.02 && s.set(d, r, x.tree);
  }
  return (
    s.border(),
    {
      b: s,
      start: { x: Math.round(t / 2), y: i - 25 },
      reliefs: [],
      presets: Ue(s),
      ships: [],
      names: Ne(s.r),
      fracOk: () => !0,
    }
  );
}
function oi(e) {
  const t = e.w,
    i = e.h,
    s = new Te(t, i, e.seed * 7919 + 3);
  s.fill(0, 0, t, i, x.ground),
    nt(
      s,
      (d, r) =>
        1 +
        Math.floor(
          3 * (1 - Math.hypot(d - t / 2, r - i / 2) / Math.hypot(t / 2, i / 2)),
        ) +
        (s.r() < 0.2 ? 1 : 0),
    );
  const a = { x: Math.round(t / 2), y: Math.round(i / 2) },
    n = Math.min(t, i) / 2 - 20,
    o = Math.max(2, Math.min(7, Math.round(Math.min(t, i) / 260)));
  for (let d = 1; d <= o; d++) {
    const r = Math.round((n * d) / o),
      c = 4 + 2 * (d % 2);
    for (let l = a.y - r - 1; l <= a.y + r + 1; l++)
      for (let u = a.x - r - 1; u <= a.x + r + 1; u++) {
        if (
          Math.max(Math.abs(u - a.x), Math.abs(l - a.y)) !== r &&
          Math.max(Math.abs(u - a.x), Math.abs(l - a.y)) !== r + 1
        )
          continue;
        const h = Math.atan2(l - a.y, u - a.x),
          m = Array.from(
            { length: c },
            (b, f) => (f / c) * Math.PI * 2 + d * 0.4,
          ).some(
            (b) =>
              Math.abs(((h - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * r <
              3,
          );
        s.set(u, l, m ? x.road : x.cliff);
      }
    s.prune();
  }
  return (
    s.clear(a.x - 14, a.y - 14, a.x + 14, a.y + 14, x.plaza),
    s.border(),
    {
      b: s,
      start: { x: a.x, y: a.y },
      reliefs: [
        {
          x: a.x - 3,
          y: a.y - 3,
          w: 6,
          h: 6,
          stage: 0,
          name: "The Keep",
          kind: "anchor",
        },
      ],
      presets: Ue(s),
      ships: [],
      names: Ne(s.r),
      fracOk: (d, r) => Math.hypot(d - a.x, r - a.y) > 30,
    }
  );
}
function ri(e, t, i, s) {
  const { W: a, H: n, tiles: o } = e,
    d = [];
  for (let f = 0; d.length < 24e3 && f < 4e5; f++) {
    const y = Math.floor(s() * a * n);
    mt(o[y]) && d.push(y);
  }
  let r = [t.x],
    c = [t.y];
  for (; r.length < i; ) {
    let f = 0,
      y = -1;
    for (const g of d) {
      const v = g % a,
        M = (g / a) | 0;
      let $ = 1 / 0;
      for (let T = 0; T < r.length; T++)
        $ = Math.min($, (v - r[T]) ** 2 + (M - c[T]) ** 2);
      $ > y && ((y = $), (f = g));
    }
    r.push(f % a), c.push((f / a) | 0);
  }
  for (let f = 0; f < 10; f++) {
    const y = new Float64Array(i),
      g = new Float64Array(i),
      v = new Float64Array(i);
    for (const M of d) {
      const $ = M % a,
        T = (M / a) | 0;
      let W = 0,
        L = 1 / 0;
      for (let F = 0; F < i; F++) {
        const w = ($ - r[F]) ** 2 + (T - c[F]) ** 2;
        w < L && ((L = w), (W = F));
      }
      (y[W] += $), (g[W] += T), v[W]++;
    }
    (r = r.map((M, $) => (v[$] ? y[$] / v[$] : M))),
      (c = c.map((M, $) => (v[$] ? g[$] / v[$] : M)));
  }
  let l = 0,
    u = 1 / 0;
  for (let f = 0; f < i; f++) {
    const y = (t.x - r[f]) ** 2 + (t.y - c[f]) ** 2;
    y < u && ((u = y), (l = f));
  }
  const h = [...Array(i).keys()].sort(
      (f, y) =>
        (r[f] - r[l]) ** 2 +
        (c[f] - c[l]) ** 2 -
        ((r[y] - r[l]) ** 2 + (c[y] - c[l]) ** 2),
    ),
    m = new Uint8Array(i);
  h.forEach((f, y) => (m[f] = y));
  const b = new Uint8Array(a * n);
  for (let f = 0; f < n; f++)
    for (let y = 0; y < a; y++) {
      const g = y + Math.sin(f * 0.05) * 6,
        v = f + Math.sin(y * 0.05) * 6;
      let M = 0,
        $ = 1 / 0;
      for (let T = 0; T < i; T++) {
        const W = (g - r[T]) ** 2 + (v - c[T]) ** 2;
        W < $ && (($ = W), (M = T));
      }
      b[f * a + y] = m[M];
    }
  return {
    stageOf: b,
    centers: h.map((f) => ({ x: Math.round(r[f]), y: Math.round(c[f]) })),
  };
}
function li(e, t) {
  const { b: i } = t,
    s = i.W,
    a = i.H,
    n = ua(e.seed * 31 + 7),
    o = e.stages.length,
    { stageOf: d, centers: r } = ri(i, t.start, o, n),
    c = t.reliefs;
  for (const w of c) {
    if (w.kind !== "pier") continue;
    const k = new Set([w.y * s + w.x]),
      A = [w.y * s + w.x];
    let E = -1;
    for (; A.length; ) {
      const I = A.pop();
      for (const U of [I - 1, I + 1, I - s, I + s]) {
        if (U < 0 || U >= s * a || k.has(U)) continue;
        const z = i.tiles[U];
        z === x.pier
          ? (k.add(U), A.push(U))
          : mt(z) && z !== x.water && E < 0 && (E = d[U]);
      }
    }
    if (E >= 0) for (const I of k) d[I] = E;
  }
  for (const w of c) w.stage = d[w.y * s + w.x];
  const l = 170,
    u = (w) =>
      w === x.road ||
      w === x.ground ||
      w === x.plaza ||
      w === x.bldg ||
      w === x.park ||
      w === x.field;
  for (let w = 0; w < o; w++) {
    const k = [];
    for (let A = l / 2; A < a; A += l)
      for (let E = l / 2; E < s; E += l) {
        let I = -1,
          U = 1 / 0;
        for (let se = -40; se <= 40; se += 2)
          for (let ye = -40; ye <= 40; ye += 2) {
            const Ae = E + ye,
              xe = A + se;
            if (Ae < 20 || xe < 20 || Ae >= s - 20 || xe >= a - 20) continue;
            const N = xe * s + Ae;
            if (d[N] !== w || !u(i.tiles[N])) continue;
            const p = ye * ye + se * se;
            p < U && ((U = p), (I = N));
          }
        if (I < 0) continue;
        const z = I % s,
          J = (I / s) | 0;
        c.some((se) => Math.hypot(se.x - z, se.y - J) < l * 0.6) ||
          k.some((se) => Math.hypot(se.x - z, se.y - J) < l * 0.6) ||
          k.push({ x: z, y: J });
      }
    if (!k.length && !c.some((A) => A.stage === w)) {
      const A = r[w];
      k.push({
        x: Math.min(s - 20, Math.max(20, A.x)),
        y: Math.min(a - 20, Math.max(20, A.y)),
      });
    }
    k.forEach((A, E) => {
      i.clear(A.x - 9, A.y - 7, A.x + 9, A.y + 7, x.plaza),
        c.push({
          x: A.x - 3,
          y: A.y - 2,
          w: 6,
          h: 4,
          stage: w,
          name: `${t.names[w] ?? `District ${w + 1}`} airlift${k.length > 1 ? ` ${E + 1}` : ""}`,
          kind: "pad",
        });
    });
  }
  for (const w of t.presets) i.clear(w.x, w.y, w.x + 2, w.y + 2, x.plaza);
  const h = i.tiles,
    m = new Uint8Array(s * a),
    b = [],
    f = new Uint8Array(s * a);
  for (const w of t.presets)
    for (let k = w.y; k < w.y + 3; k++)
      for (let A = w.x; A < w.x + 3; A++)
        A >= 0 && k >= 0 && A < s && k < a && (f[k * s + A] = 1);
  const y = (w) => mt(h[w]) && !f[w],
    g = (w) => {
      let k = 0,
        A = 0;
      for (let E = 0; E < s * a; E++) d[E] === w && y(E) && (A++, m[E] && k++);
      return k < A * 0.3;
    };
  let v = 0;
  {
    let w = -1,
      k = 1 / 0;
    const A = t.start.x,
      E = t.start.y;
    for (let I = Math.max(0, E - 40); I < Math.min(a, E + 40); I++)
      for (let U = Math.max(0, A - 40); U < Math.min(s, A + 40); U++) {
        const z = I * s + U;
        if (d[z] === 0 && y(z)) {
          const J = (U - A) ** 2 + (I - E) ** 2;
          J < k && ((k = J), (w = z));
        }
      }
    w >= 0 && ((m[w] = 1), b.push(w));
  }
  for (let w = 0; w < o; w++) {
    if (w > 0) {
      for (let k = 0; k < s * a; k++)
        if (m[k]) {
          const A = k % s;
          ((A > 0 && d[k - 1] === w) ||
            (A < s - 1 && d[k + 1] === w) ||
            (k >= s && d[k - s] === w) ||
            (k < s * (a - 1) && d[k + s] === w)) &&
            b.push(k);
        }
    }
    for (; b.length; ) {
      const k = b.pop(),
        A = k % s,
        E = (k / s) | 0;
      if (A > 0) {
        const I = k - 1;
        !m[I] && d[I] <= w && y(I) && ((m[I] = w + 1), b.push(I));
      }
      if (A < s - 1) {
        const I = k + 1;
        !m[I] && d[I] <= w && y(I) && ((m[I] = w + 1), b.push(I));
      }
      if (E > 0) {
        const I = k - s;
        !m[I] && d[I] <= w && y(I) && ((m[I] = w + 1), b.push(I));
      }
      if (E < a - 1) {
        const I = k + s;
        !m[I] && d[I] <= w && y(I) && ((m[I] = w + 1), b.push(I));
      }
    }
    if (v < 6 && g(w)) {
      v++;
      for (const k of c)
        if (k.stage === w) {
          const A = k.y * s + k.x;
          !m[A] && y(A) && ((m[A] = w + 1), b.push(A));
        }
      if (!b.length) {
        let k = 0,
          A = 0,
          E = 0;
        for (let z = 0; z < s * a; z += 7)
          d[z] === w &&
            !m[z] &&
            y(z) &&
            ((k += z % s), (A += (z / s) | 0), E++);
        let I = -1,
          U = 1 / 0;
        (k /= E || 1), (A /= E || 1);
        for (let z = 0; z < s * a; z++)
          if (d[z] === w && !m[z] && y(z)) {
            const J = ((z % s) - k) ** 2 + (((z / s) | 0) - A) ** 2;
            J < U && ((U = J), (I = z));
          }
        I >= 0 && ((m[I] = w + 1), b.push(I));
      }
      b.length && w--;
    } else v = 0;
  }
  const M = (w, k, A) =>
      c.some(
        (E) =>
          Math.abs(E.x + E.w / 2 - w) < A &&
          Math.abs(E.y + E.h / 2 - k) < A &&
          Math.hypot(E.x + E.w / 2 - w, E.y + E.h / 2 - k) < A,
      ),
    $ = (w) => w === x.bridge || w === x.pier || w === x.gate || w === x.plaza,
    T = Array.from({ length: o }, () => []),
    W = Array.from({ length: o }, () => ({ x0: s, y0: a, x1: 0, y1: 0 }));
  for (let w = 0; w < s * a; w++) {
    const k = d[w],
      A = w % s,
      E = (w / s) | 0,
      I = W[k];
    A < I.x0 && (I.x0 = A),
      A > I.x1 && (I.x1 = A),
      E < I.y0 && (I.y0 = E),
      E > I.y1 && (I.y1 = E),
      m[w] === k + 1 && T[k].push(w);
  }
  const L = e.stages.map((w, k) => {
      const A = T[k],
        E = r[k];
      let I = { x: E.x, y: E.y },
        U = 1 / 0;
      for (let N = 0; N < A.length; N += 7) {
        const p = A[N],
          S = ((p % s) - E.x) ** 2 + (((p / s) | 0) - E.y) ** 2;
        S < U && ((U = S), (I = { x: p % s, y: (p / s) | 0 }));
      }
      const z = A.filter(
          (N) =>
            !$(h[N]) &&
            t.fracOk(N % s, (N / s) | 0) &&
            !M(N % s, (N / s) | 0, 55),
        ),
        J = [];
      for (let N = 0; N < 4e3 && J.length < w.fractures; N++) {
        const p = z[Math.floor(n() * z.length)];
        if (p === void 0) break;
        const S = p % s,
          H = (p / s) | 0;
        J.every((D) => Math.hypot(D.x - S, D.y - H) > (N < 2e3 ? 60 : 30)) &&
          J.push({ x: S, y: H });
      }
      if (J.length < w.fractures) {
        const N = z.length ? z : A.filter((p) => !$(h[p]));
        for (let p = 0; p < 6e3 && J.length < w.fractures && N.length; p++) {
          const S = N[Math.floor(n() * N.length)],
            H = S % s,
            D = (S / s) | 0;
          J.every((q) => Math.hypot(q.x - H, q.y - D) > (p < 3e3 ? 12 : 3)) &&
            J.push({ x: H, y: D });
        }
      }
      const se = [],
        ye = [];
      for (let N = 0; N < A.length; N += 2) {
        const p = A[N];
        if ($(h[p])) continue;
        const S = p % s,
          H = (p / s) | 0;
        M(S, H, 14) ||
          (ye.push(p),
          (h[p - 1] === x.bldg ||
            h[p + 1] === x.bldg ||
            h[p - s] === x.bldg ||
            h[p + s] === x.bldg) &&
            se.push(p));
      }
      const Ae = [];
      let xe = w.civs;
      for (let N = 0; xe > 0; N++) {
        const p = Math.min(xe, Math.round(fa * (0.6 + n() * 0.8)));
        xe -= p;
        const S = n() < 0.8 && se.length ? se : ye,
          H = S[Math.floor(n() * S.length)];
        Ae.push({
          x: (H % s) + 0.2 + n() * 0.6,
          y: ((H / s) | 0) + 0.2 + n() * 0.6,
          n: p,
        });
      }
      return {
        fractures: J,
        civs: Ae,
        focus: I,
        name: t.names[k] ?? `District ${k + 1}`,
        box: W[k],
        pool: {
          homes: Int32Array.from(se),
          open: Int32Array.from(ye),
          far: Int32Array.from(z.filter((N, p) => p % 3 === 0)),
        },
      };
    }),
    F = new Int32Array(s * a).fill(-1);
  return (
    i.buildings.forEach((w, k) => {
      for (let A = w.y; A < w.y + w.h; A++)
        for (let E = w.x; E < w.x + w.w; E++) F[A * s + E] = k;
    }),
    {
      w: s,
      h: a,
      tiles: h,
      stageOf: d,
      bldgAt: F,
      layout: e.layout,
      reliefs: c,
      buildings: i.buildings,
      stages: L,
      presets: t.presets,
      ships: t.ships,
      landing: { x: Math.round(t.start.x), y: Math.round(t.start.y) },
    }
  );
}
const Ce = 4;
class Je {
  constructor(t, i, s, a) {
    P(this, "cw");
    P(this, "ch");
    P(this, "head");
    P(this, "next", new Int32Array(1024));
    P(this, "items", []);
    (this.x0 = t),
      (this.y0 = i),
      (this.cw = Math.ceil(s / Ce)),
      (this.ch = Math.ceil(a / Ce)),
      (this.head = new Int32Array(this.cw * this.ch));
  }
  build(t, i) {
    this.head.fill(-1),
      (this.items.length = 0),
      this.next.length < t.length && (this.next = new Int32Array(t.length * 2));
    for (const s of t) {
      if (!i(s)) continue;
      const a = Math.min(this.cw - 1, Math.max(0, ((s.x - this.x0) / Ce) | 0)),
        o =
          Math.min(this.ch - 1, Math.max(0, ((s.y - this.y0) / Ce) | 0)) *
            this.cw +
          a,
        d = this.items.length;
      this.items.push(s), (this.next[d] = this.head[o]), (this.head[o] = d);
    }
  }
  each(t, i, s, a) {
    (t -= this.x0), (i -= this.y0);
    const n = Math.max(0, ((t - s) / Ce) | 0),
      o = Math.min(this.cw - 1, ((t + s) / Ce) | 0),
      d = Math.max(0, ((i - s) / Ce) | 0),
      r = Math.min(this.ch - 1, ((i + s) / Ce) | 0);
    for (let c = d; c <= r; c++)
      for (let l = n; l <= o; l++)
        for (let u = this.head[c * this.cw + l]; u >= 0; u = this.next[u])
          if (a(this.items[u])) return;
  }
}
const ta = 1073741823;
class Ct {
  constructor(t, i, s, a) {
    P(this, "d");
    P(this, "spare");
    (this.x0 = t),
      (this.y0 = i),
      (this.w = s),
      (this.h = a),
      (this.d = new Int32Array(s * a).fill(ta));
  }
  li(t, i) {
    return (
      (t -= this.x0),
      (i -= this.y0),
      t < 0 || i < 0 || t >= this.w || i >= this.h ? -1 : i * this.w + t
    );
  }
  at(t, i) {
    const s = this.li(t, i);
    return s < 0 || this.d[s] >= ta ? 1e9 : this.d[s] / 10;
  }
}
const as = new Int32Array(16),
  ss = new Int32Array(16);
for (let e = 0; e < 16; e++) {
  const t =
    e === x.road || e === x.bridge || e === x.pier || e === x.plaza
      ? 8
      : e === x.field
        ? 12
        : e === x.tree
          ? 15
          : e === x.rubble
            ? 16
            : 10;
  (as[e] = t), (ss[e] = Math.round(t * 1.41));
}
let is = {};
const aa = new Map(),
  sa = new Map(),
  $e = (e, t) => is[`${e}.${t}`] ?? 0;
function X(e) {
  let t = aa.get(e);
  if (!t) {
    const i = B[e],
      s = da(e);
    (t = {
      ...i,
      dmg: i.dmg * me("dmg", $e(s, "dmg")),
      range: i.range * me("range", $e(s, "range")),
      rate: i.rate * me("rate", $e(s, "rate")),
      hp: Math.round(i.hp * me("hp", $e(s, "hp"))),
      cost: Math.round(i.cost * me("cost", $e(s, "cost"))),
    }),
      aa.set(e, t);
  }
  return t;
}
function Se(e) {
  let t = sa.get(e);
  if (!t) {
    const i = _[e];
    (t = {
      ...i,
      hp: Math.round(i.hp * me("hp", $e(e, "hp"))),
      cost: Math.round(i.cost * me("cost", $e(e, "cost"))),
    }),
      i.dmg !== void 0 && (t.dmg = i.dmg * me("dmg", $e(e, "dmg"))),
      i.range !== void 0 && (t.range = i.range * me("range", $e(e, "range"))),
      i.rate !== void 0 && (t.rate = i.rate * me("rate", $e(e, "rate"))),
      sa.set(e, t);
  }
  return t;
}
const di = 4e3,
  ns = 30;
function fe(e) {
  return e.def.radius * (1 + Math.sqrt(e.n) * 0.22);
}
function ia(e) {
  return Math.min(e.n, 2 + Math.sqrt(e.n) * 1.6);
}
function os(e) {
  return Math.min(e.n, 2 + Math.sqrt(e.n) * 3.2);
}
const ci = 250,
  ma = 5,
  Mt = 40,
  It = 240,
  ya = 20;
function rs(e) {
  return Math.round(150 + e.w * e.h * 50 * (1 + e.ht * 0.4));
}
function hi(e, t, i, s, a = {}) {
  (is = a), aa.clear(), sa.clear();
  const n = Ks(e),
    o = n.w * n.h,
    d = n.buildings.length,
    r = {
      m: e,
      map: n,
      t: 0,
      supply: s,
      units: [],
      enemies: [],
      structs: [],
      civs: [],
      shots: [],
      shells: [],
      bursts: [],
      strikes: [],
      airCd: { gunship: 0, bomber: 0 },
      blocked: new Int32Array(o).fill(-1),
      friendly: new Uint8Array(o),
      slow: new Uint8Array(o),
      evacMask: new Uint8Array(o),
      zone: new Uint8Array(o),
      zoneVer: 0,
      zoneRect: { x0: 0, y0: 0, w: 0, h: 0 },
      dists: [],
      flowRR: 0,
      flowDirty: !0,
      flowT: 0,
      flowEvery: 1.5,
      flowStamp: 0,
      hiveTrail: new Float32Array(o),
      civTrail: new Float32Array(o),
      trailT: 0,
      win: { x0: 0, y0: 0, w: 1, h: 1 },
      frontier: [],
      structById: new Map(),
      openMask: new Uint8Array(o),
      eg: new Je(0, 0, 1, 1),
      cg: new Je(0, 0, 1, 1),
      ug: new Je(0, 0, 1, 1),
      bHp: new Float32Array(d),
      bDead: new Uint8Array(d),
      fires: new Map(),
      razed: [],
      fireT: 0,
      jumpCd: 0,
      dropCd: 0,
      radioF: new Map(),
      stage: 0,
      phase: "plan",
      results: [],
      evacuated: 0,
      fractured: 0,
      kills: 0,
      stageKills: 0,
      mutated: 0,
      stageMutated: 0,
      splits: 0,
      hiveN: 0,
      loot: 0,
      mutLogged: 0,
      waveEnd: 0,
      sites: [],
      wavePeople: 0,
      waveFractured: 0,
      savedBefore: 0,
      genome: [],
      evoT: 0,
      apexT: 0,
      apexKills: 0,
      banners: [],
      nextId: 1,
      log: [],
      dt: 0.05,
      rand: ua(e.seed + 99),
      level: i,
      dmgMul: 1 + (i - 1) * 0.04,
      incomeT: 0,
      battleT: 0,
    };
  n.buildings.forEach((h, m) => (r.bHp[m] = rs(h)));
  for (const h of n.presets) {
    const m = _.spire;
    r.structs.push({
      id: r.nextId++,
      type: "spire",
      tx: h.x,
      ty: h.y,
      w: m.w,
      h: m.h,
      hp: m.hp,
      maxHp: m.hp,
      built: 1,
      cd: 0,
      queue: [],
      prog: 0,
      preset: !0,
    });
  }
  ms(r), gt(r);
  const c = yt(r),
    l = ["harper", "anisia", "mia"];
  for (const h of t) for (let m = 0; m < (X(h).squad ?? 1); m++) l.push(h);
  l.forEach((h, m) => {
    const b = ba(r, c.x + c.w / 2, c.y - 2, m);
    ds(r, h, b.x, b.y);
  }),
    cs(r);
  const u = Math.floor(((e.diff ?? 1) - 1) / 0.24);
  for (let h = 0; h < u; h++) ga(r, !0);
  return (
    Y(
      r,
      `${e.place}: ${n.stages[0].name}, district 1 of ${e.stages.length}. The clock is stopped: draw walls and gates for safe zones, place defences, then start the outbreak.`,
      "info",
    ),
    r
  );
}
function ls(e) {
  return {
    x: e.map.landing.x,
    y: e.map.landing.y,
    w: 1,
    h: 1,
    name: "the landing zone",
  };
}
function Pe(e) {
  return e.structs.filter((t) => t.type === "evac" && t.hp > 0 && t.built >= 1);
}
function yt(e) {
  const t = e.map.stages[e.stage].focus,
    i = Pe(e);
  if (!i.length) return ls(e);
  const s = i.reduce((a, n) =>
    Math.hypot(n.tx - t.x, n.ty - t.y) < Math.hypot(a.tx - t.x, a.ty - t.y)
      ? n
      : a,
  );
  return { x: s.tx, y: s.ty, w: s.w, h: s.h, name: "the evacuation point" };
}
function ba(e, t, i, s) {
  for (let n = s; n < s + 4e3; n += 53) {
    const o = t + ((n % 12) - 6) * 0.9,
      d = i - Math.floor(n / 12) * 0.9;
    if (He(e, o, d, !0)) return { x: o, y: d };
    const r = i + 2 + Math.floor(n / 12) * 0.9;
    if (He(e, o, r, !0)) return { x: o, y: r };
  }
  return { x: t, y: i };
}
function ds(e, t, i, s) {
  const a = X(t),
    n = {
      id: e.nextId++,
      type: t,
      x: i,
      y: s,
      hp: a.hp,
      maxHp: a.hp,
      cd: 0,
      spread: 0,
      amove: !1,
      hold: !1,
      abilityCd: 0,
      facing: -Math.PI / 2,
      flash: 0,
      stuck: 0,
      retarget: e.rand() * 0.3,
    };
  return e.units.push(n), n;
}
function cs(e) {
  const t = e.stage,
    i = e.map.w,
    s = e.m.stages[t].civs,
    a = e.m.stages[t].fractures + Math.floor(t / 2),
    n = e.map.stages.slice(0, t + 1).map((r) => r.pool.open.length),
    o = n.reduce((r, c) => r + c, 0) || 1;
  (e.civs = []), (e.sites = []), (e.wavePeople = 0), (e.waveFractured = 0);
  const d = (r) => e.openMask[r] && e.blocked[r] < 0;
  for (let r = 0; r <= t; r++) {
    const c = e.map.stages[r].pool,
      l = n[r] / o,
      u = Math.max(1, Math.round(a * l));
    for (let m = 0, b = 0; m < 600 && b < u && c.far.length; m++) {
      const f = c.far[Math.floor(e.rand() * c.far.length)];
      if (!d(f) || e.zone[f]) continue;
      const y = f % i,
        g = (f / i) | 0;
      e.sites.some((v) => Math.abs(v.x - y) < 45 && Math.abs(v.y - g) < 45) ||
        (e.sites.push({ x: y, y: g }), b++);
    }
    let h = Math.round(s * l);
    for (let m = 0; h > 0 && m < 2e5; m++) {
      const b = e.rand() < 0.8 && c.homes.length ? c.homes : c.open;
      if (!b.length) break;
      const f = b[Math.floor(e.rand() * b.length)];
      if (!d(f)) continue;
      const y = Math.min(h, Math.round(fa * (0.6 + e.rand() * 0.8)));
      (h -= y),
        (e.wavePeople += y),
        e.civs.push({
          id: e.nextId++,
          x: (f % i) + 0.2 + e.rand() * 0.6,
          y: ((f / i) | 0) + 0.2 + e.rand() * 0.6,
          state: "idle",
          hp: ns,
          aware: 1 + e.rand() * 14,
          stage: t,
          facing: e.rand() * 6.28,
          n: y,
        });
    }
  }
}
function Y(e, t, i = "info") {
  e.log.push({ t: e.t, text: t, kind: i }), e.log.length > 60 && e.log.shift();
}
function qe(e, t, i, s, a, n = 1) {
  if (t !== "fracture" && (e.enemies.length >= di || e.hiveN >= ut)) return;
  t !== "fracture"
    ? ((n = Math.max(1, Math.min(n, ut - e.hiveN))), (e.hiveN += n))
    : (n = 1);
  const o = ze[t],
    d =
      (e.m.diff ?? 1) *
      (t === "fracture"
        ? 1 + e.stage * 0.2
        : 1 + e.stage * 0.06 + e.battleT / 4e3),
    r = {
      id: e.nextId++,
      type: t,
      x: i,
      y: s,
      hp: o.hp * d,
      maxHp: o.hp * d,
      cd: 0,
      state: a,
      slowUntil: 0,
      spawnCd: 1 + e.rand() * e.m.emit,
      think: e.rand() * 0.4,
      facing: e.rand() * 6.28,
      flash: 0,
      lx: i,
      ly: s,
      stuckT: 0,
      def: o,
      born: e.t,
      mutT: e.rand() * Xa,
      n,
    };
  if (t === "fracture") r.splitT = It * (0.8 + e.rand() * 0.4);
  else if (
    ((r.n0 = n),
    e.genome.length && e.rand() < Math.min(0.7, 0.25 + e.genome.length * 0.05))
  ) {
    const c = [...e.genome],
      l = [],
      u = 1 + Math.floor(e.rand() * Math.min(4, c.length));
    for (; l.length < u; )
      l.push(c.splice(Math.floor(e.rand() * c.length), 1)[0]);
    fs(r, l);
  }
  return e.enemies.push(r), r;
}
const fi = 120,
  hs = 80;
function fs(e, t) {
  const i = e.def,
    s = {
      hp: e.maxHp,
      speed: i.speed,
      dmg: i.dmg,
      rate: i.rate,
      radius: i.radius,
      regen: i.regen ?? 0,
      structDmg: i.structDmg ?? 1,
      spawns: !!i.spawns,
      range: i.ranged ? (i.range ?? 0) : 0,
    },
    a = Vs(s, t);
  (e.def = {
    ...i,
    speed: s.speed,
    dmg: s.dmg,
    rate: s.rate,
    radius: s.radius,
    regen: s.regen || void 0,
    structDmg: s.structDmg,
    spawns: s.spawns,
    range: s.range || i.range,
    ranged: i.ranged || s.range >= 3,
    volatile: a.death || i.volatile,
  }),
    (e.maxHp = e.hp = s.hp),
    (e.tr = a);
}
function ga(e, t = !1) {
  const i = e.units
      .filter((u) => u.hp > 0)
      .map((u) => X(u.type).kit)
      .filter((u) => !!u),
    s = {};
  for (const u of Ht)
    !e.genome.includes(u.id) &&
      u.level <= 1 + e.genome.length / 2 &&
      (s[u.id] = 1);
  const a = (u, h) => {
    s[u] !== void 0 && (s[u] += h);
  };
  for (const u of i)
    u.burn && a("fireproof", 0.3),
      u.cryo && a("frostproof", 0.3),
      u.chain && a("insulated", 0.3),
      u.acid && a("acidblood", 0.3),
      u.pierce > 4 && a("carapace", 0.2),
      u.crit > 0.2 && a("phantom", 0.2);
  const n = Object.keys(s);
  if (!n.length) return;
  let o = e.rand() * n.reduce((u, h) => u + s[h], 0),
    d = n[0];
  for (const u of n)
    if (((o -= s[u]), o <= 0)) {
      d = u;
      break;
    }
  const r = new Set(pt(e.genome).map((u) => u.id));
  e.genome.push(d);
  const c = pt(e.genome).filter((u) => !r.has(u.id));
  if (t) return;
  const l = s[d] > 1.5 ? " It is adapting to your army." : "";
  Y(e, `The Hive evolves: ${Ie[d].name}. ${Ie[d].desc}${l}`, "warn");
  for (const u of c) Y(e, `Hive combo unlocked: ${u.name}! ${u.desc}`, "bad");
}
function ui(e) {
  const t = e.enemies.filter((o) => o.type === "fracture" && o.hp > 0);
  if (!t.length) return;
  const i = t[Math.floor(e.rand() * t.length)],
    s = ["bulwark", "carrier", "grunt", "spitter"],
    a = qe(
      e,
      s[Math.floor(e.rand() * s.length)],
      i.x + 1.5,
      i.y + 1.5,
      "march",
      1,
    );
  if (!a) return;
  (a.tr = void 0),
    (a.def = ze[a.type]),
    fs(a, e.genome),
    (a.maxHp = a.hp =
      2500 *
      (e.m.diff ?? 1) *
      (1 + e.stage * 0.15) *
      (1 + e.genome.length * 0.3)),
    (a.def = { ...a.def, radius: a.def.radius * 2.2 }),
    (a.tr.apex = !0),
    (a.n0 = 1);
  const n = pt(e.genome);
  Y(
    e,
    `An Apex has torn free: ${e.genome.map((o) => Ie[o].name).join(", ")}${n.length ? `, with ${n.map((o) => o.name).join(", ")}` : ""}. ${Math.round(a.maxHp).toLocaleString()} health.`,
    "bad",
  ),
    e.bursts.length < 200 &&
      e.bursts.push({ x: a.x, y: a.y, r: 4, t: 1, color: "#ff2d7a" });
}
function pi(e, t, i) {
  if (t.mut || t.type === "fracture") return;
  const s = Object.keys(Ta),
    a = s[Math.floor(e.rand() * s.length)],
    n = { ...t.def };
  if (a === "armoured") (t.maxHp *= 2), (t.hp *= 2), (n.radius *= 1.25);
  else if (a === "swift") n.speed *= 1.5;
  else if (a === "frenzied") (n.dmg *= 1.7), (n.rate *= 0.7);
  else if (a === "regen") n.regen = 0.03;
  else if (a === "volatile") n.volatile = 35;
  else if (a === "brood") n.spawns = !0;
  else if (a === "morph") {
    const o = ["grunt", "runner", "bulwark", "spitter", "carrier"],
      d = o.filter((l) => l !== t.type)[Math.floor(e.rand() * (o.length - 1))],
      r = t.hp / t.maxHp,
      c = t.maxHp / ze[t.type].hp;
    (t.type = d),
      (t.maxHp = ze[d].hp * c),
      (t.hp = t.maxHp * r),
      Object.assign(n, ze[d]);
  }
  (t.def = n),
    (t.mut = a),
    (t.flash = 0.3),
    (e.mutated += t.n),
    (e.stageMutated += t.n),
    e.bursts.length < 200 &&
      e.bursts.push({ x: t.x, y: t.y, r: 1.4, t: 0.5, color: "#ff4fa0" }),
    e.mutLogged === 0
      ? ((e.mutLogged = 1),
        Y(
          e,
          `The Hive is mutating: swarms that survive ${ha} s can change at random. First seen: ${Ta[a].name.toLowerCase()}, ${t.n} bodies.`,
          "warn",
        ))
      : e.stageMutated >= e.mutLogged * 1e4 &&
        ((e.mutLogged = Math.floor(e.stageMutated / 1e4) + 1),
        Y(
          e,
          `${e.stageMutated.toLocaleString()} Hive bodies have mutated in this district.`,
          "warn",
        ));
}
function Le(e, t = "roof") {
  const i = e.w * e.h,
    s = Math.min(e.h * 0.8, e.ht * 0.55);
  if (t === "roofmortar") {
    const n = Math.max(1, Math.min(3, 1 + Math.floor(i / 16)));
    return {
      guns: n,
      range:
        Math.round((18 + e.ht * 4 + Math.min(3, Math.sqrt(i) * 0.4)) * 30) / 10,
      minRange: 6,
      dmg: 55 + e.ht * 5,
      rate: 4,
      splash: 2.4,
      cost: 80 + n * 50 + e.ht * 20,
      lift: s,
    };
  }
  const a = Math.max(1, Math.min(5, 1 + Math.floor(i / 10)));
  return {
    guns: a,
    range:
      Math.round((5 + e.ht * 2.5 + Math.min(3, Math.sqrt(i) * 0.4)) * 10) / 10,
    minRange: 0,
    dmg: 10 + e.ht * 2,
    rate: 0.5,
    splash: 0,
    cost: 30 + a * 25 + e.ht * 15,
    lift: s,
  };
}
function qt(e, t, i) {
  if (t < 0 || i < 0 || t >= e.map.w || i >= e.map.h) return -1;
  const s = e.map.bldgAt[i * e.map.w + t];
  return s >= 0 && !e.bDead[s] ? s : -1;
}
const jt = (e) => e === "roof" || e === "roofmortar";
function mi(e, t, i) {
  return t < 0 || i < 0 || t >= e.map.w || i >= e.map.h
    ? x.cliff
    : e.map.tiles[i * e.map.w + t];
}
function Ft(e, t, i) {
  return t < 0 || i < 0 || t >= e.map.w || i >= e.map.h
    ? !1
    : e.openMask[i * e.map.w + t] === 1;
}
function yi(e, t, i) {
  return (
    t >= 0 &&
    i >= 0 &&
    t < e.map.w &&
    i < e.map.h &&
    e.map.stageOf[i * e.map.w + t] > e.stage
  );
}
function He(e, t, i, s) {
  const a = Math.floor(t),
    n = Math.floor(i);
  if (!Ft(e, a, n)) return !1;
  const o = n * e.map.w + a;
  return !(e.blocked[o] >= 0 && !(s && e.friendly[o]));
}
function us(e, t, i) {
  return e.structs.find(
    (s) => t >= s.tx && t < s.tx + s.w && i >= s.ty && i < s.ty + s.h,
  );
}
function et(e, t, i) {
  const s = e.win;
  return t >= s.x0 && i >= s.y0 && t < s.x0 + s.w && i < s.y0 + s.h;
}
const ps = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  tt = ps.map((e) => e[0]),
  at = ps.map((e) => e[1]);
function ms(e) {
  const t = e.map.w,
    i = e.map.h;
  for (let c = 0; c < t * i; c++)
    e.openMask[c] = e.map.stageOf[c] <= e.stage && mt(e.map.tiles[c]) ? 1 : 0;
  const s = (c) => {
      const l = Math.max(0, c.x0 - Mt),
        u = Math.max(0, c.y0 - Mt),
        h = Math.min(t, c.x1 + Mt + 1),
        m = Math.min(i, c.y1 + Mt + 1);
      return { x0: l, y0: u, w: h - l, h: m - u };
    },
    a = e.map.stages
      .slice(0, e.stage + 1)
      .map((c) => c.box)
      .reduce((c, l) => ({
        x0: Math.min(c.x0, l.x0),
        y0: Math.min(c.y0, l.y0),
        x1: Math.max(c.x1, l.x1),
        y1: Math.max(c.y1, l.y1),
      }));
  e.win = s(a);
  const { x0: n, y0: o, w: d, h: r } = e.win;
  for (let c = 0; c <= e.stage; c++) {
    const l = s(e.map.stages[c].box);
    e.dists[c] ||
      (e.dists[c] = {
        win: l,
        hive: new Ct(l.x0, l.y0, l.w, l.h),
        civ: new Ct(l.x0, l.y0, l.w, l.h),
        dirty: !0,
      }),
      (e.dists[c].dirty = !0);
  }
  (e.eg = new Je(n, o, d, r)),
    (e.cg = new Je(n, o, d, r)),
    (e.ug = new Je(n, o, d, r)),
    (e.frontier = []);
  for (let c = Math.max(1, o); c < Math.min(i - 1, o + r); c++)
    for (let l = Math.max(1, n); l < Math.min(t - 1, n + d); l++) {
      const u = c * t + l;
      if (e.openMask[u])
        for (let h = 0; h < 4; h++) {
          const m = (c + at[h]) * t + l + tt[h];
          if (e.map.stageOf[m] > e.stage && mt(e.map.tiles[m])) {
            e.frontier.push(u);
            break;
          }
        }
    }
}
function va(e, t, i) {
  const s =
    e.map.stageOf[
      Math.max(0, Math.min(e.map.h - 1, i)) * e.map.w +
        Math.max(0, Math.min(e.map.w - 1, t))
    ];
  return e.dists[Math.min(s, e.stage)];
}
function ys(e, t, i) {
  return va(e, t, i).hive.at(t, i);
}
function bi(e) {
  const t = e.map.w,
    { x0: i, y0: s, w: a, h: n } = e.win,
    o = new Uint8Array(a * n),
    d = [],
    r = (m, b) => {
      const f = m - i,
        y = b - s;
      if (f < 0 || y < 0 || f >= a || y >= n) return;
      const g = y * a + f,
        v = b * t + m;
      !o[g] && e.openMask[v] && e.blocked[v] < 0 && ((o[g] = 1), d.push(g));
    };
  for (const m of e.sites) r(m.x, m.y);
  for (const m of e.enemies) r(Math.floor(m.x), Math.floor(m.y));
  for (const m of e.frontier) r(m % t, (m / t) | 0);
  for (; d.length; ) {
    const m = d.pop(),
      b = (m % a) + i,
      f = ((m / a) | 0) + s;
    r(b + 1, f), r(b - 1, f), r(b, f + 1), r(b, f - 1);
  }
  let c = 1 / 0,
    l = 1 / 0,
    u = -1,
    h = -1;
  for (let m = 0; m < n; m++)
    for (let b = 0; b < a; b++) {
      const f = (m + s) * t + b + i,
        y =
          !o[m * a + b] && e.blocked[f] < 0 && !e.evacMask[f] && e.openMask[f]
            ? 1
            : 0;
      y !== e.zone[f] &&
        ((e.zone[f] = y),
        b < c && (c = b),
        b > u && (u = b),
        m < l && (l = m),
        m > h && (h = m));
    }
  u >= 0 &&
    (e.zoneVer++,
    (e.zoneRect = { x0: i + c, y0: s + l, w: u - c + 1, h: h - l + 1 }));
}
function gi(e) {
  return Pe(e);
}
const Yt = [];
function Pt(e, t, i, s, a) {
  const n = e.map.w,
    o =
      t.spare && t.spare.length === t.d.length
        ? t.spare
        : new Int32Array(t.d.length);
  o.fill(ta);
  const d = Yt[a] ?? (Yt[a] = Array.from({ length: 256 }, () => []));
  for (const c of d) c.length = 0;
  let r = 0;
  for (const c of i) {
    const l = t.li(c % n, (c / n) | 0);
    l < 0 || o[l] === 0 || ((o[l] = 0), d[0].push(l), r++);
  }
  return { F: t, d: o, bk: d, cur: 0, count: r, hive: s === "hive" };
}
function wa(e, t, i) {
  const s = e.map.w,
    a = e.map.tiles,
    n = e.openMask,
    o = e.blocked,
    d = e.friendly,
    { hive: r, d: c, bk: l } = t,
    { x0: u, y0: h, w: m, h: b } = t.F;
  let { cur: f, count: y } = t;
  for (; y > 0 && i > 0; ) {
    const g = l[f & 255];
    for (; g.length && i > 0; ) {
      const v = g.pop();
      if ((y--, c[v] !== f)) continue;
      i--;
      const M = v % m,
        $ = (v / m) | 0,
        T = M + u,
        W = $ + h;
      for (let L = 0; L < 8; L++) {
        const F = M + tt[L],
          w = $ + at[L];
        if (F < 0 || w < 0 || F >= m || w >= b) continue;
        const k = (W + at[L]) * s + T + tt[L];
        if (!n[k]) continue;
        if (L >= 4) {
          const U = W * s + T + tt[L],
            z = (W + at[L]) * s + T;
          if (!n[U] || !n[z] || o[U] >= 0 || o[z] >= 0) continue;
        }
        let A = 0;
        if (o[k] >= 0) {
          if (r) A = 140;
          else if (!d[k]) continue;
        }
        const E = f + (L >= 4 ? ss[a[k]] : as[a[k]]) + A,
          I = w * m + F;
        E < c[I] && ((c[I] = E), l[E & 255].push(I), y++);
      }
    }
    g.length || f++;
  }
  return (
    (t.cur = f),
    (t.count = y),
    y > 0 ? !1 : ((t.F.spare = t.F.d), (t.F.d = c), !0)
  );
}
function na(e, t, i, s) {
  wa(e, Pt(e, t, i, s, 3), 1 / 0);
}
const vi = 6e4,
  wi = 6;
function Pa(e, t) {
  const i = e.map.w,
    { x0: s, y0: a, w: n, h: o } = t.win,
    d = [];
  for (const r of gi(e))
    if (r.tx >= s && r.ty >= a && r.tx < s + n && r.ty < a + o)
      for (let c = r.ty; c < r.ty + r.h; c++)
        for (let l = r.tx; l < r.tx + r.w; l++) d.push(c * i + l);
  for (let r = a; r < a + o; r++)
    for (let c = s; c < s + n; c++) e.zone[r * i + c] && d.push(r * i + c);
  return d;
}
function La(e, t = !0) {
  if (t && e.flowDirty) {
    bi(e);
    for (const s of e.dists) s.dirty = !0;
    (e.flowDirty = !1), e.flowStamp++;
  }
  const i =
    e.phase === "plan" ||
    e.civs.some((s) => s.state === "flee" || s.state === "idle");
  if (e.phase === "plan") {
    for (const s of e.dists) {
      if (!s.dirty) continue;
      const a = Pa(e, s);
      na(e, s.hive, a, "hive"),
        i && na(e, s.civ, a, "friendly"),
        (s.dirty = !1);
    }
    e.flow = void 0;
    return;
  }
  if (!e.flow)
    for (let s = -1; s < e.dists.length; s++) {
      const a =
          s < 0
            ? Math.min(e.stage, e.dists.length - 1)
            : (e.flowRR + s) % e.dists.length,
        n = e.dists[a];
      if (!n || !n.dirty) continue;
      const o = Pa(e, n);
      (e.flow = {
        D: n,
        stamp: e.flowStamp,
        jobs: [
          Pt(e, n.hive, o, "hive", 0),
          ...(i ? [Pt(e, n.civ, o, "friendly", 1)] : []),
        ],
      }),
        (e.flowRR = (a + 1) % e.dists.length);
      break;
    }
}
function xi(e) {
  const t = e.flow;
  if (!t) return !1;
  const i = t.jobs[0];
  return (
    wa(e, i, Math.max(vi, Math.ceil(i.d.length / wi))) && t.jobs.shift(),
    t.jobs.length
      ? !1
      : (t.stamp === e.flowStamp && (t.D.dirty = !1), (e.flow = void 0), !0)
  );
}
function gt(e) {
  e.blocked.fill(-1),
    e.friendly.fill(0),
    e.slow.fill(0),
    e.evacMask.fill(0),
    (e.structById = new Map(e.structs.map((i) => [i.id, i])));
  const t = e.map.w;
  for (const i of e.structs) {
    if (i.type === "gate") continue;
    const s = Se(i.type);
    if (i.type === "evac") {
      for (let a = i.ty; a < i.ty + i.h; a++)
        for (let n = i.tx; n < i.tx + i.w; n++) e.evacMask[a * t + n] = 1;
      continue;
    }
    if (s.slow && s.fire === "trap")
      for (let a = i.ty; a < i.ty + i.h; a++)
        for (let n = i.tx; n < i.tx + i.w; n++)
          e.slow[a * t + n] = Math.max(e.slow[a * t + n], 1);
    if (i.type === "stasis") {
      const a = s.range ?? 7,
        n = i.tx + 0.5,
        o = i.ty + 0.5;
      for (let d = Math.floor(o - a); d <= o + a; d++)
        for (let r = Math.floor(n - a); r <= n + a; r++)
          r >= 0 &&
            d >= 0 &&
            r < t &&
            d < e.map.h &&
            (r + 0.5 - n) ** 2 + (d + 0.5 - o) ** 2 <= a * a &&
            (e.slow[d * t + r] = 2);
    }
    if (i.type === "light") {
      const a = s.range ?? 4,
        n = i.tx + 0.5,
        o = i.ty + 0.5;
      for (let d = Math.floor(o - a); d <= o + a; d++)
        for (let r = Math.floor(n - a); r <= n + a; r++)
          r >= 0 &&
            d >= 0 &&
            r < t &&
            d < e.map.h &&
            (r + 0.5 - n) ** 2 + (d + 0.5 - o) ** 2 <= a * a &&
            (e.slow[d * t + r] = 1);
    }
    if (s.blocks)
      for (let a = i.ty; a < i.ty + i.h; a++)
        for (let n = i.tx; n < i.tx + i.w; n++) {
          const o = a * t + n;
          (e.blocked[o] = i.id), s.friendly && (e.friendly[o] = 1);
        }
  }
  e.flowDirty = !0;
}
function oe(e, t, i, s, a, n) {
  let o = !1;
  const d = t.x + i;
  He(e, d + Math.sign(i) * a, t.y, n) && ((t.x = d), (o = Math.abs(i) > 1e-4));
  const r = t.y + s;
  return (
    He(e, t.x, r + Math.sign(s) * a, n) &&
      ((t.y = r), (o = o || Math.abs(s) > 1e-4)),
    o
  );
}
function j(e, t) {
  return Math.hypot(e.x - t.x, e.y - t.y);
}
const Re = (e) => ({ x: e.tx + e.w / 2, y: e.ty + e.h / 2 });
function Oe(e, t, i, s, a, n, o) {
  const d = Math.atan2(s - t.y, i - t.x),
    r = Math.hypot(i - t.x, s - t.y);
  return oe(
    e,
    t,
    Math.cos(d) * Math.min(a, r),
    Math.sin(d) * Math.min(a, r),
    n,
    o,
  );
}
function Ye(e, t, i) {
  const s = Math.floor(t),
    a = Math.floor(i);
  if (
    !(
      s < 0 ||
      a < 0 ||
      s >= e.map.w ||
      a >= e.map.h ||
      !e.evacMask[a * e.map.w + s]
    )
  )
    return e.structs.find(
      (n) =>
        n.type === "evac" &&
        n.hp > 0 &&
        n.built >= 1 &&
        t >= n.tx &&
        t <= n.tx + n.w &&
        i >= n.ty &&
        i <= n.ty + n.h,
    );
}
function Mi(e, t, i) {
  const s = Math.floor(t),
    a = Math.floor(i);
  return (
    s >= 0 &&
    a >= 0 &&
    s < e.map.w &&
    a < e.map.h &&
    e.zone[a * e.map.w + s] === 1
  );
}
function ki(e, t, i, s) {
  let a = Math.floor(i),
    n = Math.floor(s);
  if (!He(e, a + 0.5, n + 0.5, !0)) {
    let h,
      m = 1e9;
    for (let b = 1; b < 8 && !h; b++)
      for (let f = -b; f <= b; f++)
        for (let y = -b; y <= b; y++)
          if (He(e, a + y + 0.5, n + f + 0.5, !0)) {
            const g = y * y + f * f;
            g < m && ((m = g), (h = { x: a + y, y: n + f }));
          }
    if (!h) return;
    (a = h.x), (n = h.y);
  }
  let o = a,
    d = n,
    r = a,
    c = n;
  for (const h of t)
    (o = Math.min(o, Math.floor(h.x))),
      (d = Math.min(d, Math.floor(h.y))),
      (r = Math.max(r, Math.floor(h.x))),
      (c = Math.max(c, Math.floor(h.y)));
  const l = 60;
  (o = Math.max(0, o - l)),
    (d = Math.max(0, d - l)),
    (r = Math.min(e.map.w, r + l + 1)),
    (c = Math.min(e.map.h, c + l + 1));
  const u = new Ct(o, d, r - o, c - d);
  return na(e, u, [n * e.map.w + a], "friendly"), u;
}
function bs(e, t, i, s, a) {
  const n = new Set(t),
    o = e.units.filter((y) => n.has(y.id) && y.hp > 0);
  if (!o.length) return 0;
  const d = ki(e, o, i, s),
    r = o.filter((y) => !!d && d.at(Math.floor(y.x), Math.floor(y.y)) < 1e8);
  if (!r.length) return 0;
  const c = Math.max(1, Math.ceil(Math.sqrt(r.length * 1.6))),
    l = 0.85,
    u = r.reduce((y, g) => y + g.x, 0) / r.length,
    h = r.reduce((y, g) => y + g.y, 0) / r.length,
    m = Math.atan2(s - h, i - u),
    b = Math.cos(m),
    f = Math.sin(m);
  return (
    r.sort(
      (y, g) =>
        (y.x - u) * -f + (y.y - h) * b - ((g.x - u) * -f + (g.y - h) * b),
    ),
    r.forEach((y, g) => {
      const v = (g % c) - (c - 1) / 2,
        M = Math.floor(g / c);
      let $ = i + v * l * -f - M * l * b,
        T = s + v * l * b - M * l * f;
      He(e, $, T, !0) || (($ = i), (T = s)),
        (y.dest = { x: $, y: T }),
        (y.field = d),
        (y.spread = Math.max(2, Math.sqrt(r.length) * 0.7)),
        (y.amove = a),
        (y.hold = !1),
        (y.target = void 0),
        (y.stuck = 0);
    }),
    r.length
  );
}
function $i(e, t, i) {
  const s = e.enemies.find((n) => n.id === i);
  if (!s) return;
  bs(e, t, s.x, s.y, !0);
  const a = new Set(t);
  for (const n of e.units) a.has(n.id) && (n.target = s);
}
function Ba(e, t) {
  const i = new Set(t);
  for (const s of e.units)
    i.has(s.id) && ((s.hold = !0), (s.field = void 0), (s.dest = void 0));
}
function Si(e, t, i, s) {
  if (e.jumpCd > e.t)
    return `The gates are recharging: ${Math.ceil(e.jumpCd - e.t)} s`;
  const a = Pe(e);
  if (a.length < 2) return "You need two evacuation points to jump between";
  const n = a.reduce((c, l) =>
      j(Re(l), { x: i, y: s }) < j(Re(c), { x: i, y: s }) ? l : c,
    ),
    o = new Set(t),
    d = e.units.filter(
      (c) =>
        o.has(c.id) && c.hp > 0 && a.some((l) => l !== n && j(c, Re(l)) < 14),
    );
  if (!d.length)
    return "Soldiers must stand within 14 tiles of another evacuation point to jump";
  const r = Re(n);
  return (
    d.forEach((c, l) => {
      const u = ba(e, r.x, n.ty - 2, l);
      (c.x = u.x),
        (c.y = u.y),
        (c.dest = void 0),
        (c.field = void 0),
        (c.target = void 0);
    }),
    e.bursts.push({ x: r.x, y: r.y, r: 6, t: 0.8, color: "#ffd27a" }),
    e.phase === "battle" && (e.jumpCd = e.t + ya),
    Y(e, `${d.length} soldiers step through to the evacuation point.`, "radio"),
    d.length
  );
}
const gs = 30,
  vs = 20,
  Ti = 3;
function Ai(e, t, i, s) {
  const a = e.structs.filter(
    (c) => c.type === "airfield" && c.hp > 0 && c.built >= 1,
  );
  if (!a.length) return "Build an airfield first (Base tab)";
  if (e.phase === "battle" && e.dropCd > e.t)
    return `The planes are turning round: ${Math.ceil(e.dropCd - e.t)} s`;
  const n = Math.floor(i),
    o = Math.floor(s);
  if (!Ft(e, n, o) || e.map.stageOf[o * e.map.w + n] > e.stage)
    return "Drop onto open ground in a district that has opened";
  const d = new Set(t);
  let r = e.units.filter(
    (c) =>
      d.has(c.id) &&
      c.hp > 0 &&
      !c.air &&
      !X(c.type).seats &&
      !X(c.type).shell &&
      a.some((l) => j(c, Re(l)) < 14),
  );
  if (!r.length)
    return "Paratroopers board at an airfield: select soldiers within 14 tiles of one";
  if (((r = r.slice(0, gs * a.length)), e.phase === "battle")) {
    const c = r.length * Ti;
    if (e.supply < c) return `Need ${c} supply to fly ${r.length} soldiers`;
    (e.supply -= c), (e.dropCd = e.t + vs);
  }
  return (
    r.forEach((c, l) => {
      const u = ba(e, i, s, l),
        h =
          e.phase === "battle"
            ? 2.5 + Math.min(6, j(c, u) / 45) + (l % 6) * 0.15
            : 0;
      h > 0 &&
        ((c.air = e.t + h), (c.airX = c.x), (c.airY = c.y), (c.airT0 = e.t)),
        (c.x = u.x),
        (c.y = u.y),
        (c.dest = void 0),
        (c.field = void 0),
        (c.target = void 0),
        (c.hold = !1);
    }),
    e.phase !== "battle" &&
      e.bursts.push({ x: i, y: s, r: 5, t: 0.8, color: "#c8d6ff" }),
    Y(
      e,
      `${r.length} paratroopers ${e.phase === "battle" ? "are in the air" : "drop into position"}.`,
      "radio",
    ),
    r.length
  );
}
function Xe(e, t, i, s) {
  const a = Se(t);
  if (a.level > e.level) return `Unlocks at account level ${a.level}`;
  if (jt(t)) {
    const n = qt(e, i, s);
    if (n < 0) return "Pick a standing city building";
    const o = e.map.buildings[n];
    if (e.map.stageOf[o.y * e.map.w + o.x] > e.stage)
      return "That district has not opened yet";
    if (e.structs.some((r) => r.roof === n))
      return "That roof is already armed";
    if (e.fires.has(n)) return "That building is on fire";
    const d = Le(o, t);
    return e.supply < d.cost ? `Needs ${d.cost} supply` : void 0;
  }
  if (e.supply < a.cost) return `Needs ${a.cost} supply`;
  for (let n = s; n < s + a.h; n++)
    for (let o = i; o < i + a.w; o++) {
      if ((mi(e, o, n), yi(e, o, n))) return "That district has not opened yet";
      if (!Ft(e, o, n)) return "Cannot build here";
      if (
        e.evacMask[n * e.map.w + o] ||
        (t === "evac" &&
          e.structs.some(
            (d) =>
              d.type === "evac" &&
              o >= d.tx &&
              o < d.tx + d.w &&
              n >= d.ty &&
              n < d.ty + d.h,
          )) ||
        e.blocked[n * e.map.w + o] >= 0 ||
        e.structs.some(
          (d) =>
            (d.type === "mine" || d.type === "spikes") &&
            o >= d.tx &&
            o < d.tx + d.w &&
            n >= d.ty &&
            n < d.ty + d.h,
        )
      )
        return "Occupied";
      if (
        a.blocks &&
        !a.friendly &&
        e.units.some(
          (d) => d.hp > 0 && Math.floor(d.x) === o && Math.floor(d.y) === n,
        )
      )
        return "Someone is standing there";
      if (e.phase === "battle" && a.blocks) {
        let d = !1;
        if (
          (e.eg.each(
            o + 0.5,
            n + 0.5,
            1,
            (r) => (d = Math.floor(r.x) === o && Math.floor(r.y) === n),
          ),
          d)
        )
          return "The Hive is standing there";
      }
    }
}
function ws(e, t, i, s, a = !0) {
  const n = Xe(e, t, i, s);
  if (n) return n;
  const o = Se(t),
    d = e.phase === "plan";
  if (jt(t)) {
    const c = qt(e, i, s),
      l = e.map.buildings[c];
    e.supply -= Le(l, t).cost;
    const u = {
      id: e.nextId++,
      type: t,
      tx: l.x,
      ty: l.y,
      w: l.w,
      h: l.h,
      hp: d ? o.hp : o.hp * 0.25,
      maxHp: o.hp,
      built: d ? 1 : 0,
      cd: 0,
      queue: [],
      prog: 0,
      roof: c,
    };
    e.structs.push(u), e.structById.set(u.id, u);
    return;
  }
  e.supply -= o.cost;
  const r = {
    id: e.nextId++,
    type: t,
    tx: i,
    ty: s,
    w: o.w,
    h: o.h,
    hp: d ? o.hp : o.hp * 0.25,
    maxHp: o.hp,
    built: d ? 1 : 0,
    cd: 0,
    queue: [],
    prog: 0,
  };
  if ((e.structs.push(r), a)) gt(e);
  else if ((e.structById.set(r.id, r), o.blocks))
    for (let c = s; c < s + o.h; c++)
      for (let l = i; l < i + o.w; l++)
        (e.blocked[c * e.map.w + l] = r.id),
          o.friendly && (e.friendly[c * e.map.w + l] = 1);
}
function xs(e, t, i, s) {
  const a = [{ x: e, y: t }];
  let n = e,
    o = t,
    d = 0;
  const r = Math.sign(i - e),
    c = Math.sign(s - t),
    l = Math.abs(i - e),
    u = Math.abs(s - t);
  if (l >= u)
    for (let h = 0; h < l; h++)
      (n += r),
        (d += u),
        d * 2 >= l && ((o += c), (d -= l), a.push({ x: n - r, y: o })),
        a.push({ x: n, y: o });
  else
    for (let h = 0; h < u; h++)
      (o += c),
        (d += l),
        d * 2 >= u && ((n += r), (d -= u), a.push({ x: n, y: o - c })),
        a.push({ x: n, y: o });
  return a.slice(0, 600);
}
function Ri(e, t, i, s, a, n) {
  let o = 0;
  for (const d of xs(i, s, a, n)) {
    if (e.supply < Se(t).cost) break;
    ws(e, t, d.x, d.y, !1) || o++;
  }
  return gt(e), o;
}
function Ei(e, t) {
  return t.roof !== void 0 && jt(t.type)
    ? Le(e.map.buildings[t.roof], t.type).cost
    : Se(t.type).cost;
}
function Wa(e, t, i) {
  const s = us(e, t, i);
  return !s || s.type === "gate" || s.preset
    ? !1
    : ((e.supply += Math.floor(
        Ei(e, s) * (s.built >= 1 && e.phase === "battle" ? 0.5 : 1),
      )),
      (e.structs = e.structs.filter((a) => a !== s)),
      gt(e),
      !0);
}
function Ms(e) {
  let t = 0;
  for (const i of e.units) i.hp > 0 && !X(i.type).hero && t++;
  for (const i of e.structs) for (const s of i.queue) t += X(s).squad ?? 1;
  return t;
}
function Hi(e, t, i) {
  var o;
  const s = e.structById.get(t) ?? e.structs.find((d) => d.id === t);
  if (!s || s.type === "gate") return "No building";
  if (!((o = Se(s.type).trains) != null && o.includes(da(i))))
    return "Not trained here";
  if (s.built < 1) return "Still under construction";
  if (ce(i) > e.level) return `Unlocks at account level ${ce(i)}`;
  const n = X(i);
  if (e.supply < n.cost) return `Needs ${n.cost} supply`;
  if (Ms(e) + (n.squad ?? 1) > Zt)
    return `The army is at its ${Zt}-soldier cap`;
  if (s.queue.length >= 10) return "Queue full";
  (e.supply -= n.cost), s.queue.push(i);
}
function Ci(e) {
  if (e.phase === "plan") {
    if (!Pe(e).length)
      return "Build an evacuation point first (V): people need somewhere to be flown out from";
    (e.waveEnd = e.t + Oa(e)),
      (e.phase = "battle"),
      (e.stageKills = 0),
      (e.stageMutated = 0);
    for (const t of e.sites) ks(e, t.x + 0.5, t.y + 0.5, 10 + e.stage * 3);
    (e.flowDirty = !0),
      Y(
        e,
        `The city fractures in ${e.sites.length} places across ${e.stage + 1} district${e.stage ? "s" : ""}. Hold for ${Math.round(Oa(e) / 60)} minutes and the fractures burn out; artillery can seal them sooner.`,
        "warn",
      );
  }
}
function ks(e, t, i, s) {
  qe(e, "fracture", t, i, "march");
  for (const a of e.civs)
    a.state === "idle" &&
      a.stage === e.stage &&
      Math.abs(a.x - t) < 26 &&
      Math.abs(a.y - i) < 26 &&
      Math.hypot(a.x - t, a.y - i) < 26 &&
      (a.aware = e.rand() * 1.5);
  for (let a = 0; a < s; a++)
    qe(
      e,
      "grunt",
      t + (e.rand() - 0.5) * 3,
      i + (e.rand() - 0.5) * 3,
      "march",
      Math.round(Rt * (0.6 + e.rand() * 0.8)),
    );
  e.bursts.push({ x: t, y: i, r: 6, t: 1, color: "#b36cff" });
}
function Ii(e, t, i, s) {
  const a = e.units.find((o) => o.id === t);
  if (!a || a.hp <= 0) return "Unavailable";
  const n = X(a.type);
  if (!n.ability) return "No ability";
  if (a.abilityCd > 0)
    return `${n.ability.name} recharging ${Math.ceil(a.abilityCd)}s`;
  if (a.type === "harper")
    (e.bastion = { x: a.x, y: a.y, until: e.t + 8 }),
      e.bursts.push({ x: a.x, y: a.y, r: ma, t: 0.6, color: "#7fc4ff" }),
      Y(e, "Harper: “On me. Nothing gets through.”", "radio");
  else if (a.type === "anisia") {
    const o = Math.atan2(s - a.y, i - a.x),
      d = Math.min(8, Math.hypot(i - a.x, s - a.y)),
      r = a.x,
      c = a.y;
    for (let l = 0; l < d; l += 0.25)
      oe(e, a, Math.cos(o) * 0.25, Math.sin(o) * 0.25, n.radius, !0);
    e.eg.each((r + a.x) / 2, (c + a.y) / 2, d / 2 + 2, (l) => {
      const u = Math.max(
        0,
        Math.min(
          1,
          ((l.x - r) * (a.x - r) + (l.y - c) * (a.y - c)) /
            Math.max(0.01, (a.x - r) ** 2 + (a.y - c) ** 2),
        ),
      );
      Math.hypot(r + (a.x - r) * u - l.x, c + (a.y - c) * u - l.y) <
        1.3 + fe(l) && ne(e, l, 90 * e.dmgMul, Math.ceil(l.n * 0.4));
    }),
      e.shots.push({
        x: r,
        y: c,
        tx: a.x,
        ty: a.y,
        t: 0.25,
        color: "#ff6a5a",
        width: 4,
      }),
      (a.field = void 0),
      (a.dest = void 0);
  } else if (a.type === "mia") {
    e.eg.each(a.x, a.y, 10, (d) => {
      j(d, a) < 10 && (d.slowUntil = e.t + 6);
    });
    let o = 0;
    for (const d of e.civs)
      d.state === "idle" &&
        d.stage <= e.stage &&
        Math.abs(d.x - a.x) < 24 &&
        Math.abs(d.y - a.y) < 24 &&
        j(d, a) < 24 &&
        ((d.state = "flee"), (d.aware = 0), o++);
    e.bursts.push({ x: a.x, y: a.y, r: 12, t: 0.8, color: "#bfe2ff" }),
      Y(e, `Mia howls. ${o} people hear it and run for safety.`, "radio");
  }
  a.abilityCd = n.ability.cd * (1 - Math.min(0.3, (e.level - 1) * 0.05));
}
function Pi(e, t, i, s) {
  const a = lt[t];
  if (a.level > e.level) return `Unlocks at account level ${a.level}`;
  if (e.phase !== "battle") return "Air support flies once the outbreak starts";
  if (e.airCd[t] > e.t)
    return `${a.name} rearming ${Math.ceil(e.airCd[t] - e.t)}s`;
  if (e.supply < a.cost) return `Needs ${a.cost} supply`;
  (e.supply -= a.cost),
    (e.airCd[t] = e.t + a.cd),
    e.strikes.push({
      type: t,
      x: i,
      y: s,
      t: e.t + (t === "bomber" ? 3 : 1),
      until: e.t + (t === "bomber" ? 3.6 : 13),
    }),
    Y(e, `${a.name} inbound.`, "radio");
}
function Nt(e, t, i, s, a, n) {
  const o = e.map.w,
    d = new Set();
  for (let r = Math.floor(i - s); r <= i + s; r++)
    for (let c = Math.floor(t - s); c <= t + s; c++) {
      if (
        c < 0 ||
        r < 0 ||
        c >= o ||
        r >= e.map.h ||
        (c + 0.5 - t) ** 2 + (r + 0.5 - i) ** 2 > s * s
      )
        continue;
      const l = e.map.bldgAt[r * o + c];
      l >= 0 && !e.bDead[l] && d.add(l);
    }
  for (const r of d) Li(e, r, a, n);
}
function Li(e, t, i, s) {
  if (!e.bDead[t]) {
    e.bHp[t] -= i;
    for (const a of e.structs) a.roof === t && (a.hp -= i * 0.3);
    if (e.bHp[t] <= 0) {
      Ss(e, t);
      return;
    }
    s > 0 && !e.fires.has(t) && e.rand() < s && $s(e, t);
  }
}
function $s(e, t) {
  e.bDead[t] ||
    e.fires.has(t) ||
    (e.fires.set(t, 25 + e.rand() * 30),
    (e.fires.size === 1 || e.fires.size % 20 === 0) &&
      Y(
        e,
        `Fire in the city: ${e.fires.size} building${e.fires.size > 1 ? "s" : ""} burning.`,
        "warn",
      ));
}
function Ss(e, t) {
  if (e.bDead[t]) return;
  const i = e.map.buildings[t],
    s = e.map.w;
  (e.bDead[t] = 1), (e.bHp[t] = 0), e.fires.delete(t);
  for (let a = i.y; a < i.y + i.h; a++)
    for (let n = i.x; n < i.x + i.w; n++) {
      const o = a * s + n;
      (e.map.tiles[o] = x.rubble),
        e.map.stageOf[o] <= e.stage && (e.openMask[o] = 1);
    }
  for (const a of e.structs)
    a.roof === t &&
      ((a.hp = 0),
      Y(e, `${Se(a.type).name} lost when the building came down.`, "bad"));
  e.razed.push(t),
    (e.flowDirty = !0),
    e.bursts.length < 200 &&
      e.bursts.push({
        x: i.x + i.w / 2,
        y: i.y + i.h / 2,
        r: Math.max(i.w, i.h) * 0.8,
        t: 0.8,
        color: "#ff9a4a",
      }),
    (e.razed.length === 1 || e.razed.length % 25 === 0) &&
      Y(
        e,
        `${e.razed.length} building${e.razed.length > 1 ? "s" : ""} destroyed. Rubble opens new ways through, for the Hive too.`,
        "warn",
      );
}
function Bi(e, t) {
  if (!e.fires.size) return;
  e.fireT += t;
  const i = e.fireT >= 0.5;
  i && (e.fireT = 0);
  const s = e.map.w;
  for (const [a, n] of [...e.fires]) {
    const o = e.map.buildings[a];
    e.bHp[a] -= rs(o) * 0.03 * t;
    for (const l of e.structs) l.roof === a && (l.hp -= 15 * t);
    if (e.bHp[a] <= 0) {
      Ss(e, a);
      continue;
    }
    if (n - t <= 0) {
      e.fires.delete(a);
      continue;
    }
    if ((e.fires.set(a, n - t), !i)) continue;
    const d = o.x + o.w / 2,
      r = o.y + o.h / 2,
      c = Math.max(o.w, o.h) / 2 + 1.2;
    if (
      (et(e, d, r) &&
        (e.ug.each(d, r, c, (l) => {
          Math.abs(l.x - d) < o.w / 2 + 1.2 &&
            Math.abs(l.y - r) < o.h / 2 + 1.2 &&
            vt(e, l, 4);
        }),
        e.cg.each(d, r, c, (l) => {
          Math.abs(l.x - d) < o.w / 2 + 1.2 &&
            Math.abs(l.y - r) < o.h / 2 + 1.2 &&
            wt(e, l, 4);
        }),
        e.eg.each(d, r, c, (l) => {
          l.type !== "fracture" &&
            Math.abs(l.x - d) < o.w / 2 + 1.2 &&
            Math.abs(l.y - r) < o.h / 2 + 1.2 &&
            ne(e, l, 6, Math.ceil(l.n * 0.5));
        })),
      e.rand() < 0.08)
    ) {
      const l = o.x - 2 + Math.floor(e.rand() * (o.w + 4)),
        u = o.y - 2 + Math.floor(e.rand() * (o.h + 4));
      if (l >= 0 && u >= 0 && l < s && u < e.map.h) {
        const h = e.map.bldgAt[u * s + l];
        h >= 0 && h !== a && $s(e, h);
      }
    }
  }
}
function Ee(e, t, i, s) {
  e.eg.each(t, i, s, (a) => {
    a.state === "chase" ||
      a.type === "fracture" ||
      ((a.x - t) ** 2 + (a.y - i) ** 2 < s * s &&
        ((a.state = "investigate"), (a.inv = { x: t, y: i })));
  });
}
const Wi = {
  grunt: 0.5,
  runner: 0.5,
  spitter: 0.5,
  bulwark: 6,
  carrier: 4,
  brood: 0,
};
function ne(e, t, i, s = 1, a = !1) {
  if (t.hp <= 0) return;
  if (((t.flash = 0.1), t.type === "fracture")) {
    (t.hp -= i),
      t.hp <= 0 &&
        (e.kills++,
        e.stageKills++,
        (e.supply += 150),
        Y(e, "Fracture sealed.", "good"),
        e.bursts.push({ x: t.x, y: t.y, r: 5, t: 0.8, color: "#7fc4ff" }),
        (e.flowDirty = !0),
        e.enemies.some((d) => d.type === "fracture" && d.hp > 0) ||
          Y(
            e,
            "Every fracture in this district is sealed. The Hive left behind is coming apart.",
            "good",
          ));
    return;
  }
  const n = t.tr;
  if (n) {
    if (n.dodge && s <= 1 && e.rand() < n.dodge) return;
    if (
      (n.carapace && !a && (i = Math.max(i * 0.15, i - n.carapace)),
      n.resist && (i *= 1 - n.resist),
      n.adaptCap)
    ) {
      const d = t.adapt ?? 0;
      (i *= 1 - d),
        (t.adapt = Math.min(
          n.adaptCap,
          d + Math.min(0.004, (i / t.maxHp) * 0.02),
        ));
    }
  }
  t.acidUntil !== void 0 && t.acidUntil > e.t && (i *= 1 + (t.acidAmp ?? 0));
  let o = 0;
  if (s <= 1)
    (t.hp -= i), t.hp <= 0 && ((o = 1), t.n--, (t.hp = t.n > 0 ? t.maxHp : 0));
  else {
    for (t.hp -= i * Math.min(s, t.n); t.hp <= 0 && t.n > 0; )
      t.n--, o++, t.n > 0 && (t.hp += t.maxHp);
    t.n <= 0 && (t.hp = 0);
  }
  if (o) {
    if (
      ((e.kills += o),
      (e.stageKills += o),
      (e.hiveN -= o),
      (e.loot += (o * (Wi[t.type] ?? 0.5)) / 10),
      e.loot >= 1)
    ) {
      const d = Math.floor(e.loot);
      (e.supply += d), (e.loot -= d);
    }
    if (
      (t.def.volatile &&
        (t.n === 0 || e.rand() < o / 10) &&
        zi(
          e,
          t.x,
          t.y,
          (n == null ? void 0 : n.deathR) || 2.5,
          t.def.volatile,
          n != null && n.ignite ? 1 : 0.2,
        ),
      n)
    ) {
      if (
        n.spore &&
        ((t.sporeAcc = (t.sporeAcc ?? 0) + o * n.spore), t.sporeAcc >= 3)
      ) {
        const d = Math.floor(t.sporeAcc);
        (t.sporeAcc -= d), qe(e, "brood", t.x, t.y, "march", d);
      }
      n.apex &&
        t.n <= 0 &&
        (e.apexKills++,
        (e.supply += 400),
        Y(e, "Apex destroyed! +400 supply.", "good"),
        e.bursts.length < 200 &&
          e.bursts.push({ x: t.x, y: t.y, r: 5, t: 1, color: "#ffffff" }));
    }
  }
}
function zi(e, t, i, s, a, n = 0.2) {
  e.ug.each(t, i, s, (r) => {
    j(r, { x: t, y: i }) < s && vt(e, r, a);
  }),
    e.cg.each(t, i, s, (r) => {
      j(r, { x: t, y: i }) < s && wt(e, r, a);
    });
  const o = e.map.w,
    d = new Set();
  for (let r = Math.floor(i - s); r <= i + s; r++)
    for (let c = Math.floor(t - s); c <= t + s; c++) {
      if (c < 0 || r < 0 || c >= o || r >= e.map.h) continue;
      const l = e.blocked[r * o + c];
      if (l >= 0) {
        const u = e.structById.get(l);
        u && d.add(u);
      }
    }
  for (const r of d) r.hp -= a;
  Nt(e, t, i, s, a * 3, n),
    e.bursts.length < 200 &&
      e.bursts.push({
        x: t,
        y: i,
        r: s,
        t: 0.4,
        color: n > 0.5 ? "#ff7a2a" : "#ff4fa0",
      });
}
function vt(e, t, i) {
  if (t.hp <= 0) return;
  e.bastion && e.t < e.bastion.until && j(t, e.bastion) < ma && (i *= 0.25);
  const s = X(t.type).kit;
  s != null && s.armor && (i *= 1 - s.armor),
    (t.hp -= i),
    (t.flash = 0.12),
    t.hp <= 0 &&
      ((t.hp = 0),
      (t.field = void 0),
      (t.dest = void 0),
      s != null &&
        s.martyr &&
        bt(e, void 0, s, t.x, t.y, 3.5, X(t.type).dmg * s.martyr * e.dmgMul),
      X(t.type).hero &&
        ((t.respawnAt = e.t + 40),
        Y(
          e,
          `${X(t.type).name} is down. Back at ${yt(e).name} in 40 s.`,
          "bad",
        )));
}
function wt(e, t, i, s) {
  if (t.state === "dead" || t.state === "saved") return;
  t.hp -= i;
  let a = 0;
  for (; t.hp <= 0 && t.n > 0; ) t.n--, a++, t.n > 0 && (t.hp += ns);
  if (!a) return;
  (e.fractured += a), (e.waveFractured += a);
  let n = 0;
  for (let o = 0; o < a; o++) e.rand() < 0.65 && n++;
  n &&
    (s &&
    s.type !== "fracture" &&
    s.hp > 0 &&
    s.n + n <= Va &&
    e.hiveN + n <= ut
      ? ((s.n += n), (e.hiveN += n))
      : qe(e, e.rand() < 0.15 ? "runner" : "grunt", t.x, t.y, "march", n)),
    t.n <= 0 && ((t.state = "dead"), (t.hp = 0)),
    e.bursts.length < 200 &&
      e.bursts.push({ x: t.x, y: t.y, r: 0.9, t: 0.5, color: "#b36cff" }),
    Math.floor(e.fractured / 5e3) !== Math.floor((e.fractured - a) / 5e3) &&
      Y(
        e,
        `Civilians are being fractured: ${e.fractured.toLocaleString()} so far.`,
        "bad",
      );
}
function je(e, t, i, s, a) {
  e.eg.each(t, i, s + 2, (n) => {
    const o = n.type === "fracture" ? 0 : fe(n);
    (n.x - t) ** 2 + (n.y - i) ** 2 < (s + o) ** 2 &&
      ne(
        e,
        n,
        a,
        n.type === "fracture"
          ? 1
          : Math.max(
              1,
              Math.ceil(n.n * Math.min(1, (s / Math.max(0.3, o)) ** 2)),
            ),
      );
  }),
    e.bursts.length < 200 &&
      e.bursts.push({ x: t, y: i, r: s, t: 0.35, color: "#ffcf6b" });
}
function oa(e, t, i, s = 1, a = 1) {
  if (t.type === "fracture" || t.hp <= 0) return;
  const n = t.tr;
  i.burn * s > 0 &&
    !(n != null && n.fireproof) &&
    ((t.burnUntil = e.t + 4),
    (t.burnDps = Math.max(t.burnDps ?? 0, i.burn * s * e.dmgMul)),
    i.wildfire && (t.wild = 1)),
    i.cryo * a > 0 &&
      !(n != null && n.frostproof) &&
      ((t.chill = (t.chill ?? 0) + i.cryo * a),
      t.chill >= i.freezeAt &&
        ((t.chill = 0),
        (t.frozenUntil = e.t + 1.6),
        e.bursts.length < 200 &&
          e.bursts.push({
            x: t.x,
            y: t.y,
            r: fe(t) + 0.4,
            t: 0.4,
            color: "#bfefff",
          }))),
    i.acid > 0 &&
      !(n != null && n.acidproof) &&
      ((t.acidUntil = e.t + 5), (t.acidAmp = Math.max(t.acidAmp ?? 0, i.acid)));
}
function xa(e, t, i, s, a) {
  e.eg.each(t, i, s, (n) => {
    var l;
    if (n.type === "fracture" || n.hp <= 0) return;
    const o = t - n.x,
      d = i - n.y,
      r = Math.hypot(o, d);
    if (r < 0.3 || r > s) return;
    const c = Math.min(r - 0.2, a * ((l = n.tr) != null && l.apex ? 0.2 : 1));
    oe(e, n, (o / r) * c, (d / r) * c, 0.1, !1);
  });
}
function bt(e, t, i, s, a, n, o) {
  const d = i.parts.includes("ap");
  e.eg.each(s, a, n + 2, (r) => {
    const c = r.type === "fracture" ? 0 : fe(r);
    if ((r.x - s) ** 2 + (r.y - a) ** 2 >= (n + c) ** 2) return;
    let l = o;
    i.shatter > 1 &&
      r.frozenUntil !== void 0 &&
      r.frozenUntil > e.t &&
      (l *= i.shatter),
      ne(
        e,
        r,
        l,
        r.type === "fracture"
          ? 1
          : Math.max(
              1,
              Math.ceil(r.n * Math.min(1, (n / Math.max(0.3, c)) ** 2)),
            ),
        d,
      ),
      oa(e, r, i);
  }),
    t && i.leech && (t.hp = Math.min(t.maxHp, t.hp + o * i.leech)),
    e.bursts.length < 200 &&
      e.bursts.push({ x: s, y: a, r: n, t: 0.3, color: i.color });
}
function ra(e, t, i, s, a, n = 0) {
  var r;
  if (s.hp <= 0) return;
  let o = a;
  e.rand() < i.crit && (o *= i.critMul),
    i.blessed && (s.mut || s.tr) && (o *= 1 + i.blessed),
    i.execute &&
      (s.type === "fracture"
        ? s.hp < s.maxHp * i.execute
        : s.n <= (s.n0 ?? s.n) * i.execute) &&
      (o *= 3);
  const d = s.n;
  if (
    (i.pull && xa(e, s.x, s.y, i.pull + 1, Math.min(1.2, i.pull * 0.3)),
    i.splash
      ? bt(e, t, i, s.x, s.y, i.splash, o)
      : (i.shatter > 1 &&
          s.frozenUntil !== void 0 &&
          s.frozenUntil > e.t &&
          (o *= i.shatter),
        ne(e, s, o, Math.max(1, i.pierce || 1), i.parts.includes("ap")),
        oa(e, s, i),
        i.leech && (t.hp = Math.min(t.maxHp, t.hp + o * i.leech))),
    (r = s.tr) != null &&
      r.reflect &&
      vt(e, t, Math.min(t.maxHp * 0.12, o * s.tr.reflect)),
    i.killBlast && s.n < d && je(e, s.x, s.y, i.killBlast, o * 0.5),
    i.chain && n === 0)
  ) {
    let c = s;
    const l = new Set([s]);
    for (let u = 0; u < Math.min(40, i.chain); u++) {
      let h,
        m = i.chainR * i.chainR;
      if (
        (e.eg.each(c.x, c.y, i.chainR, (f) => {
          var g;
          if (l.has(f) || f.hp <= 0 || ((g = f.tr) != null && g.insulated))
            return;
          const y = (f.x - c.x) ** 2 + (f.y - c.y) ** 2;
          y < m && ((m = y), (h = f));
        }),
        !h)
      )
        break;
      const b = h;
      l.add(b),
        ne(e, b, o * i.chainDmg, b.type === "fracture" ? 1 : Math.min(b.n, 3)),
        oa(e, b, i, i.chainIgnite ? 1 : 0, i.chainChill ? 1 : 0),
        we(e, {
          x: c.x,
          y: c.y,
          tx: b.x,
          ty: b.y,
          t: 0.1,
          color: i.chainIgnite ? "#ffb070" : "#bcd8ff",
          width: 1.5,
        }),
        (c = b);
    }
  }
  if (i.bounce && n < i.bounce && n < 30) {
    let c,
      l = 25;
    if (
      (e.eg.each(s.x, s.y, 5, (u) => {
        if (u === s || u.hp <= 0) return;
        const h = (u.x - s.x) ** 2 + (u.y - s.y) ** 2;
        h < l && ((l = h), (c = u));
      }),
      c)
    ) {
      const u = c;
      we(e, {
        x: s.x,
        y: s.y,
        tx: u.x,
        ty: u.y,
        t: 0.07,
        color: i.color,
        width: 1,
      }),
        ra(e, t, i, u, a * 0.8, n + 1);
    }
  }
}
function Oi(e, t, i, s, a) {
  let n = i.dmg * e.dmgMul;
  for (const d of e.banners)
    d !== t &&
      (d.x - t.x) ** 2 + (d.y - t.y) ** 2 < 25 &&
      (n *= 1 + X(d.type).kit.aura);
  s.berserk && (n *= 1 + (1 - t.hp / t.maxHp));
  const o = [a];
  if (s.split) {
    const d = i.range * i.range;
    e.eg.each(t.x, t.y, i.range, (r) => {
      o.length > s.split ||
        r === a ||
        r.hp <= 0 ||
        ((r.x - t.x) ** 2 + (r.y - t.y) ** 2 < d && o.push(r));
    });
  }
  for (const d of o)
    ra(e, t, s, d, n),
      i.melee ||
        we(e, {
          x: t.x,
          y: t.y,
          tx: d.x,
          ty: d.y,
          t: 0.08,
          color: s.color,
          width: s.pierce > 6 ? 2.5 : 1.2,
        });
  i.melee &&
    e.bursts.length < 200 &&
    e.bursts.push({ x: a.x, y: a.y, r: 0.6, t: 0.12, color: s.color }),
    s.doubleTap && e.rand() < s.doubleTap && ra(e, t, s, a, n),
    (t.shots = (t.shots ?? 0) + 1),
    s.nova &&
      t.shots % Math.max(1, Math.round(s.novaEvery)) === 0 &&
      (s.pull && xa(e, t.x, t.y, s.novaR + 3, 2),
      bt(e, t, s, t.x, t.y, s.novaR, n * s.nova));
}
function Di(e, t, i) {
  var o;
  const s = X(i);
  if (ce(i) > e.level) return `Unlocks at account level ${ce(i)}`;
  const a = e.units.filter(
    (d) => t.includes(d.id) && d.hp > 0 && !X(d.type).hero && d.type !== i,
  );
  if (!a.length) return "Select soldiers to refit";
  let n = 0;
  if (e.phase === "battle") {
    const d = e.structs.filter(
        (c) =>
          (c.type === "barracks" ||
            c.type === "workshop" ||
            c.type === "motorpool") &&
          c.built >= 1,
      ),
      r = a.filter((c) => d.some((l) => j(c, Re(l)) < 14));
    if (!r.length)
      return "In battle, soldiers refit within 14 tiles of a barracks, workshop or motor pool";
    if (
      ((a.length = 0),
      a.push(...r),
      (n = Math.ceil((s.cost / (s.squad ?? 1)) * 0.5) * a.length),
      e.supply < n)
    )
      return `Needs ${n} supply`;
  }
  e.supply -= n;
  for (const d of a) {
    const r = d.hp / d.maxHp;
    (d.type = i),
      (d.maxHp = s.hp),
      (d.hp = Math.max(1, s.hp * r)),
      (d.target = void 0),
      (d.shots = 0),
      e.bursts.length < 200 &&
        e.bursts.push({
          x: d.x,
          y: d.y,
          r: 0.8,
          t: 0.3,
          color: ((o = s.kit) == null ? void 0 : o.color) ?? s.core,
        });
  }
  Y(
    e,
    `${a.length} soldier${a.length === 1 ? "" : "s"} refitted as ${s.name}${n ? ` for ${n} supply` : ""}.`,
    "good",
  );
}
function ht(e, t, i, s, a = 0) {
  let n,
    o = s * s;
  const d = a * a;
  return (
    e.eg.each(t, i, s, (r) => {
      if (r.hp <= 0) return;
      const c = (r.x - t) ** 2 + (r.y - i) ** 2;
      if (c < d) return;
      const l = c + (r.type === "fracture" ? 9 : 0);
      l < o && ((o = l), (n = r));
    }),
    n
  );
}
function Ma(e, t, i, s, a) {
  let n,
    o = 0,
    d = 0;
  const r = a * a;
  return (
    e.eg.each(t, i, s, (c) => {
      if (c.hp <= 0 || d++ > 60) return;
      const l = (c.x - t) ** 2 + (c.y - i) ** 2;
      if (l < r || l > s * s) return;
      let u = 0;
      e.eg.each(c.x, c.y, 2.5, (h) => {
        (h.x - c.x) ** 2 + (h.y - c.y) ** 2 < 6 && (u += h.n);
      }),
        c.type === "fracture" && (u += 200),
        u > o && ((o = u), (n = c));
    }),
    n
  );
}
function we(e, t) {
  e.shots.length < 500 && e.shots.push(t);
}
function qi(e, t) {
  if (e.outcome) return;
  if (e.phase === "plan")
    (e.flowDirty || e.dists.some((n) => n.dirty)) && La(e);
  else {
    if (!e.flow) {
      const n = e.flowDirty && e.t >= e.flowT;
      n && (e.flowT = e.t + e.flowEvery),
        (n || e.dists.some((o) => o.dirty)) && La(e, n);
    }
    e.flow && xi(e);
  }
  const i = (n) => n.hp > 0,
    s = (n) => n.hp > 0 && n.air === void 0;
  if ((e.ug.build(e.units, s), e.phase === "plan")) {
    e.eg.build(e.enemies, i), za(e, t);
    return;
  }
  (e.t += t), (e.battleT += t), (e.dt = t);
  for (const n of e.structs) n.type === "evac" && (n.taken = 0);
  Math.floor(e.t * 2) !== Math.floor((e.t - t) * 2) && ji(e),
    (e.incomeT += t),
    e.incomeT >= 5 &&
      ((e.incomeT -= 5),
      (e.supply +=
        20 +
        e.structs.reduce(
          (n, o) =>
            n +
            (o.type !== "gate" && o.built >= 1 ? (Se(o.type).income ?? 0) : 0),
          0,
        ))),
    e.eg.build(e.enemies, i),
    e.cg.build(
      e.civs,
      (n) =>
        (n.state === "idle" || n.state === "flee" || n.state === "shelter") &&
        n.stage === e.stage,
    ),
    za(e, t),
    Gi(e, t),
    Yi(e, t),
    Xi(e, t),
    Ni(e, t),
    Bi(e, t);
  for (const n of e.shells)
    if (((n.t += t), n.t >= n.dur))
      if (n.hostile) {
        e.ug.each(n.tx, n.ty, n.splash, (r) => {
          j(r, { x: n.tx, y: n.ty }) < n.splash && vt(e, r, n.dmg);
        }),
          e.cg.each(n.tx, n.ty, n.splash, (r) => {
            j(r, { x: n.tx, y: n.ty }) < n.splash && wt(e, r, n.dmg);
          });
        const o = e.blocked[Math.floor(n.ty) * e.map.w + Math.floor(n.tx)];
        if (o >= 0) {
          const r = e.structById.get(o);
          r && (r.hp -= n.dmg);
        }
        const d = e.map.bldgAt[Math.floor(n.ty) * e.map.w + Math.floor(n.tx)];
        if (d >= 0) for (const r of e.structs) r.roof === d && (r.hp -= n.dmg);
      } else {
        if (n.kit) {
          if (n.kit.bomblets)
            for (let o = 0; o < n.kit.bomblets; o++)
              bt(
                e,
                n.by,
                n.kit,
                n.tx + (e.rand() - 0.5) * n.splash * 2.4,
                n.ty + (e.rand() - 0.5) * n.splash * 2.4,
                n.splash * 0.7,
                n.dmg * 0.6,
              );
          else bt(e, n.by, n.kit, n.tx, n.ty, n.splash, n.dmg);
          n.kit.pull && xa(e, n.tx, n.ty, n.splash + n.kit.pull, 1.5);
        } else je(e, n.tx, n.ty, n.splash, n.dmg);
        Nt(e, n.tx, n.ty, n.splash * 0.8, n.dmg * 1.5, 0.3);
      }
  e.shells = e.shells.filter((n) => n.t < n.dur);
  for (const n of e.shots) n.t -= t;
  e.shots = e.shots.filter((n) => n.t > 0);
  for (const n of e.bursts) n.t -= t;
  (e.bursts = e.bursts.filter((n) => n.t > 0)),
    (e.enemies = e.enemies.filter(i)),
    (e.hiveN = 0);
  for (const n of e.enemies) n.type !== "fracture" && (e.hiveN += n.n);
  const a = e.structs.filter((n) => n.hp <= 0 && n.type !== "gate");
  if ((a.some((n) => n.type === "evac") && (e.flowDirty = !0), a.length)) {
    (e.structs = e.structs.filter((n) => !a.includes(n))), gt(e);
    for (const n of a)
      n.type !== "mine" &&
        n.type !== "wall" &&
        !(n.roof !== void 0 && e.bDead[n.roof]) &&
        Y(
          e,
          `${Se(n.type).name} destroyed${n.type === "zgate" ? ": the zone is breached" : ""}.`,
          "bad",
        );
    a.some((n) => n.type === "wall") &&
      Y(e, "A zone wall is down: the zone is breached.", "bad");
  }
  if (((e.trailT += t), e.trailT > 0.5)) {
    e.trailT = 0;
    const n = e.map.w,
      { x0: o, y0: d, w: r, h: c } = e.win;
    for (const l of e.civs)
      l.state === "flee" &&
        (e.civTrail[Math.floor(l.y) * n + Math.floor(l.x)] +=
          0.5 * (1 + Math.sqrt(l.n) * 0.2));
    for (let l = d; l < d + c; l++)
      for (let u = l * n + o, h = u + r; u < h; u++)
        e.hiveTrail[u] > 0.001 && (e.hiveTrail[u] *= 0.985),
          e.civTrail[u] > 0.001 && (e.civTrail[u] *= 0.95);
  }
  if (!Pe(e).length && !e.structs.some((n) => n.type === "evac" && n.hp > 0)) {
    (e.outcome = "lose"), (e.loseReason = "Every evacuation point fell.");
    return;
  }
  e.enemies.some(
    (n) =>
      n.type === "fracture" || ys(e, Math.floor(n.x), Math.floor(n.y)) < 1e8,
  ) || Fi(e);
}
function ji(e) {
  const t = e.map.w;
  for (const i of e.enemies)
    if (e.zone[Math.floor(i.y) * t + Math.floor(i.x)]) {
      e.flowDirty = !0;
      return;
    }
}
function Fi(e) {
  const t = e.stage,
    i = e.civs.filter((n) => n.stage === t),
    s = (n) => i.reduce((o, d) => o + (n(d) ? d.n : 0), 0),
    a = {
      civs: e.wavePeople,
      evacuated: s((n) => n.state === "saved"),
      sheltered: s((n) => n.state === "shelter"),
      fractured: e.waveFractured,
      kills: e.stageKills,
    };
  if (
    ((e.savedBefore += a.evacuated + a.sheltered),
    e.results.push(a),
    (e.enemies = []),
    (e.hiveN = 0),
    (e.mutLogged = 0),
    t + 1 >= e.m.stages.length)
  ) {
    (e.outcome = "win"),
      Y(e, `${e.m.place} is quiet. Every fracture is sealed.`, "good");
    return;
  }
  (e.stage = t + 1), (e.supply += e.m.stages[e.stage].budget);
  for (const n of e.structs) n.type === "evac" && n.hp > 0 && (n.hp = n.maxHp);
  ms(e),
    cs(e),
    ga(e),
    (e.phase = "plan"),
    (e.flowDirty = !0),
    Y(
      e,
      `District ${t + 1} cleared: ${a.evacuated + a.sheltered} of ${a.civs} saved. ${e.map.stages[e.stage].name} opens, and the whole city is re-rolled: ${e.wavePeople.toLocaleString()} people and ${e.sites.length} fracture sites across ${e.stage + 1} districts. +${e.m.stages[e.stage].budget} supply; evacuation points repaired. The clock is stopped again.`,
      "good",
    );
}
function Ni(e, t) {
  for (const i of e.strikes)
    if (!(e.t < i.t || e.t > i.until)) {
      if (i.type === "gunship") {
        if (
          (e.eg.each(i.x, i.y, 7, (s) => {
            j(s, i) < 7 && ne(e, s, 24 * e.dmgMul * t, s.n);
          }),
          e.rand() < t * 16)
        ) {
          const s = e.rand() * 6.28,
            a = e.rand() * 7;
          we(e, {
            x: i.x + Math.cos(e.t) * 8,
            y: i.y + Math.sin(e.t) * 8,
            tx: i.x + Math.cos(s) * a,
            ty: i.y + Math.sin(s) * a,
            t: 0.08,
            color: "#ffe29a",
            width: 1.5,
          });
        }
      } else if (i.type === "bomber" && !i.done) {
        i.done = !0;
        for (let s = i.y - 12; s <= i.y + 12; s += 1.5)
          je(e, i.x, s, 2.4, 160 * e.dmgMul), Nt(e, i.x, s, 2.2, 260, 0.45);
        Ee(e, i.x, i.y, 20);
      }
    }
  e.strikes = e.strikes.filter((i) => e.t <= i.until + 0.5);
}
function Lt(e, t, i) {
  const s = Math.floor(t),
    a = Math.floor(i),
    n = e.li(s, a);
  if (n < 0) return;
  let o = e.d[n],
    d = -1,
    r = -1;
  for (let c = 0; c < 8; c++) {
    const l = e.li(s + tt[c], a + at[c]);
    if (l < 0) continue;
    const u = e.d[l];
    u < o && ((o = u), (d = s + tt[c]), (r = a + at[c]));
  }
  return d < 0 ? void 0 : { x: d + 0.5, y: r + 0.5 };
}
function za(e, t) {
  e.banners = e.units.filter((i) => {
    var s;
    return (
      i.hp > 0 && (((s = X(i.type).kit) == null ? void 0 : s.aura) ?? 0) > 0
    );
  });
  for (const i of e.units) {
    if (i.hp <= 0) {
      if (i.respawnAt !== void 0 && e.t >= i.respawnAt) {
        const a = yt(e);
        (i.respawnAt = void 0),
          (i.hp = i.maxHp),
          (i.x = a.x + a.w / 2),
          (i.y = a.y - 1.5),
          (i.field = void 0),
          (i.dest = void 0),
          (i.target = void 0),
          Y(e, `${X(i.type).name} is back at ${a.name}.`, "good");
      }
      continue;
    }
    if (i.air !== void 0) {
      if (e.t < i.air) continue;
      (i.air = i.airX = i.airY = i.airT0 = void 0),
        e.bursts.push({ x: i.x, y: i.y, r: 1.2, t: 0.4, color: "#c8d6ff" });
    }
    const s = X(i.type);
    if (
      ((i.cd -= t),
      (i.abilityCd = Math.max(0, i.abilityCd - t)),
      (i.flash = Math.max(0, i.flash - t)),
      (i.retarget -= t),
      i.hp < i.maxHp &&
        (i.hp = Math.min(
          i.maxHp,
          i.hp + (2 + (s.kit ? s.kit.regen * i.maxHp : 0)) * t,
        )),
      s.heal &&
        e.phase === "battle" &&
        e.ug.each(i.x, i.y, 3, (a) => {
          a.hp < a.maxHp &&
            j(i, a) < 3 &&
            (a.hp = Math.min(a.maxHp, a.hp + s.heal * t));
        }),
      s.shell)
    ) {
      if (e.phase === "battle" && !i.dest && i.cd <= 0 && et(e, i.x, i.y)) {
        const a = Ma(e, i.x, i.y, s.range, s.minRange ?? 0);
        a
          ? ((i.cd = s.rate * (0.9 + e.rand() * 0.2)),
            (i.facing = Math.atan2(a.y - i.y, a.x - i.x)),
            e.shells.push({
              x: i.x,
              y: i.y,
              tx: a.x + (e.rand() - 0.5) * 1.5,
              ty: a.y + (e.rand() - 0.5) * 1.5,
              t: 0,
              dur: 1 + j(i, a) / 18,
              dmg: s.dmg * e.dmgMul,
              splash: s.splash ?? 2,
              hostile: !1,
              kit: s.kit,
              by: i,
            }),
            Ee(e, i.x, i.y, 16))
          : (i.cd = 0.5);
      }
    } else {
      i.target && i.target.hp <= 0 && (i.target = void 0);
      const a = !!i.dest;
      let n = i.target;
      if (
        (n && j(i, n) > s.range + 6 && !a && (i.target = n = void 0),
        !n &&
          e.phase === "battle" &&
          (!a || i.amove || !s.melee) &&
          i.retarget <= 0 &&
          et(e, i.x, i.y) &&
          ((i.retarget = 0.2 + e.rand() * 0.15),
          (n = ht(
            e,
            i.x,
            i.y,
            s.melee ? (i.hold || a ? s.range + 0.6 : 5) : s.range,
          )),
          n && (i.target = n)),
        n)
      ) {
        const o = j(i, n);
        if (o <= s.range + (n.type === "fracture" ? n.def.radius : fe(n))) {
          if (((i.facing = Math.atan2(n.y - i.y, n.x - i.x)), i.cd <= 0)) {
            i.cd = s.rate * (0.9 + e.rand() * 0.2);
            const d = s.dmg * e.dmgMul;
            s.kit
              ? Oi(e, i, s, s.kit, n)
              : s.splash
                ? je(e, n.x, n.y, s.splash, d)
                : ne(e, n, d, s.pierce ?? 1),
              s.kit
                ? e.rand() < 0.2 && Ee(e, i.x, i.y, 8)
                : s.melee
                  ? e.bursts.length < 200 &&
                    e.bursts.push({
                      x: n.x,
                      y: n.y,
                      r: 0.5,
                      t: 0.12,
                      color: s.core,
                    })
                  : (we(e, {
                      x: i.x,
                      y: i.y,
                      tx: n.x,
                      ty: n.y,
                      t: 0.07,
                      color: i.type === "marksman" ? "#bfffe0" : "#9fe8ff",
                      width: i.type === "marksman" ? 2 : 1,
                    }),
                    e.rand() < 0.2 &&
                      Ee(e, i.x, i.y, i.type === "gunner" ? 12 : 8));
          }
          if (!a || (i.amove && (s.melee || o < 3.5))) continue;
        } else if (s.melee && !a && !i.hold && o < 6) {
          Oe(e, i, n.x, n.y, s.speed * t, s.radius, !0);
          continue;
        } else a || (i.target = void 0);
      }
    }
    if (i.dest) {
      const a = s.speed * t,
        n = i.field ? i.field.at(Math.floor(i.x), Math.floor(i.y)) : 0;
      if (i.field && n >= 1e8) {
        (i.dest = void 0), (i.field = void 0);
        continue;
      }
      const o = !!i.field && n > i.spread,
        d = j(i, i.dest);
      let r = !1;
      if (o && i.field) {
        const c = Lt(i.field, i.x, i.y);
        c &&
          ((i.facing = Math.atan2(c.y - i.y, c.x - i.x)),
          (r =
            oe(
              e,
              i,
              Math.cos(i.facing) * a,
              Math.sin(i.facing) * a,
              s.radius * 0.7,
              !0,
            ) ||
            oe(
              e,
              i,
              Math.cos(i.facing) * a,
              Math.sin(i.facing) * a,
              0.05,
              !0,
            )));
      } else {
        if (d < 0.25) {
          (i.dest = void 0), (i.field = void 0), (i.stuck = 0);
          continue;
        }
        if (
          ((i.facing = Math.atan2(i.dest.y - i.y, i.dest.x - i.x)),
          (r = Oe(e, i, i.dest.x, i.dest.y, a, s.radius * 0.7, !0)),
          !r && i.field)
        ) {
          const c = Lt(i.field, i.x, i.y);
          c && (r = Oe(e, i, c.x, c.y, a, 0.05, !0));
        }
      }
      !r || (!o && j(i, i.dest) > d - a * 0.2)
        ? (i.stuck += t)
        : (i.stuck = Math.max(0, i.stuck - t)),
        i.stuck > 1.5 &&
          ((i.stuck = 0),
          (!o || d < 3) && ((i.dest = void 0), (i.field = void 0)));
    }
  }
  for (const i of e.units) {
    if (i.hp <= 0 || !et(e, i.x, i.y)) continue;
    const s = X(i.type).radius;
    e.ug.each(i.x, i.y, 1.2, (a) => {
      if (a.id <= i.id) return;
      const n = a.x - i.x,
        o = a.y - i.y,
        d = Math.hypot(n, o),
        r = (s + X(a.type).radius) * 0.9;
      if (d > 0.001 && d < r) {
        const c = (r - d) / 2;
        oe(e, i, (-n / d) * c, (-o / d) * c, 0.2, !0),
          oe(e, a, (n / d) * c, (o / d) * c, 0.2, !0);
      }
    });
  }
}
const Ze = 90;
function Ui(e) {
  const t = e.structs.filter(
    (s) => s.type === "radio" && s.hp > 0 && s.built >= 1,
  );
  for (const s of [...e.radioF.keys()])
    t.some((a) => a.id === s) || e.radioF.delete(s);
  let i = 1;
  for (const s of t) {
    const a = e.radioF.get(s.id);
    if (a && a.stamp === e.flowStamp) continue;
    if (i-- <= 0) break;
    const n = e.map.w,
      o = e.map.h,
      d = Math.max(0, s.tx - Ze),
      r = Math.max(0, s.ty - Ze),
      c = Math.min(n, s.tx + s.w + Ze),
      l = Math.min(o, s.ty + s.h + Ze),
      u = (a == null ? void 0 : a.F) ?? new Ct(d, r, c - d, l - r),
      h = [];
    for (let m = s.ty; m < s.ty + s.h; m++)
      for (let b = s.tx; b < s.tx + s.w; b++) h.push(m * n + b);
    wa(e, Pt(e, u, h, "friendly", 2), 1 / 0),
      e.radioF.set(s.id, { F: u, stamp: e.flowStamp });
  }
  return t.filter((s) => e.radioF.has(s.id));
}
function Gi(e, t) {
  const i = e.map.w,
    s = Ui(e),
    a = 2.25 * t;
  for (const n of e.civs) {
    if (n.state === "dead" || n.state === "saved" || n.stage !== e.stage)
      continue;
    const o = Math.floor(n.x),
      d = Math.floor(n.y),
      r = d * i + o;
    if (n.state === "shelter") {
      if (!e.zone[r]) {
        n.state = "flee";
        continue;
      }
      e.rand() < t * 0.5 && (n.facing += (e.rand() - 0.5) * 3);
      const h = n.x + Math.cos(n.facing) * t * 0.4,
        m = n.y + Math.sin(n.facing) * t * 0.4;
      Mi(e, h, m) && oe(e, n, h - n.x, m - n.y, 0.2, !0);
      continue;
    }
    if (e.evacMask[r] && Ye(e, n.x, n.y)) {
      (n.state = "saved"),
        (e.evacuated += n.n),
        (e.supply += Math.round(n.n / 60));
      continue;
    }
    if (e.zone[r]) {
      n.state = "shelter";
      continue;
    }
    let c;
    if (s.length) {
      let h = Ze * Ze;
      for (const m of s) {
        const b = m.tx + m.w / 2 - n.x,
          f = m.ty + m.h / 2 - n.y,
          y = b * b + f * f;
        if (y < h && y > 12) {
          const g = e.radioF.get(m.id).F;
          g.at(o, d) < 1e8 && ((h = y), (c = g));
        }
      }
    }
    if (n.state === "idle") {
      (n.aware -= t * (c ? 8 : 1)), n.aware <= 0 && (n.state = "flee");
      continue;
    }
    let l = va(e, o, d).civ;
    c && l.at(o, d) > 10 && (l = c);
    const u = l.at(o, d) < 1e8 ? Lt(l, n.x, n.y) : void 0;
    u
      ? ((n.facing = Math.atan2(u.y - n.y, u.x - n.x) + (e.rand() - 0.5) * 0.3),
        oe(e, n, Math.cos(n.facing) * a, Math.sin(n.facing) * a, 0.2, !0) ||
          oe(e, n, Math.cos(n.facing) * a, Math.sin(n.facing) * a, 0.02, !0))
      : (e.rand() < t * 0.3 && (n.facing += (e.rand() - 0.5) * 3),
        oe(
          e,
          n,
          Math.cos(n.facing) * t * 0.3,
          Math.sin(n.facing) * t * 0.3,
          0.2,
          !0,
        ));
  }
}
function Oa(e) {
  return Fs + e.stage * 30;
}
function _i(e, t) {
  for (let i = 0; i < 40; i++) {
    const s = e.rand() * Math.PI * 2,
      a = 18 + e.rand() * 22,
      n = Math.floor(t.x + Math.cos(s) * a),
      o = Math.floor(t.y + Math.sin(s) * a);
    if (
      !(
        !Ft(e, n, o) ||
        e.map.stageOf[o * e.map.w + n] > e.stage ||
        e.blocked[o * e.map.w + n] >= 0 ||
        e.zone[o * e.map.w + n] ||
        ys(e, n, o) >= 1e8
      )
    ) {
      ks(e, n + 0.5, o + 0.5, 6),
        e.splits++,
        Y(
          e,
          `A fracture has split. ${e.enemies.filter((d) => d.type === "fracture").length} are open now.`,
          "bad",
        ),
        (e.flowDirty = !0);
      return;
    }
  }
}
function Yi(e, t) {
  var d, r, c, l, u;
  if (
    e.waveEnd &&
    e.t >= e.waveEnd &&
    e.enemies.some((h) => h.type === "fracture")
  ) {
    for (const h of e.enemies)
      h.type === "fracture" &&
        ((h.hp = 0),
        e.bursts.push({ x: h.x, y: h.y, r: 5, t: 0.8, color: "#7fc4ff" }));
    (e.waveEnd = 0),
      (e.flowDirty = !0),
      Y(
        e,
        "You held. The fractures burn out, and the Hive left behind is coming apart.",
        "good",
      );
  }
  const i = e.enemies.filter((h) => h.type === "fracture").length,
    s = i === 0,
    a = e.map.w,
    n = Math.ceil(e.sites.length * 1.5);
  s ||
    ((e.evoT += t),
    e.evoT >= fi && ((e.evoT = 0), ga(e)),
    e.genome.length >= 2 &&
      ((e.apexT += t), e.apexT >= hs && ((e.apexT = 0), ui(e))));
  for (const h of e.enemies) {
    if (h.hp <= 0) continue;
    const m = h.def;
    if (
      ((h.cd -= t), (h.flash = Math.max(0, h.flash - t)), h.type === "fracture")
    ) {
      if (((h.spawnCd -= t), h.spawnCd <= 0)) {
        h.spawnCd =
          e.m.emit *
          Math.max(0.55, 1 - e.battleT / 2500) *
          (h.hp < h.maxHp * 0.5 ? 0.6 : 1);
        const g = Object.entries(e.m.mix),
          v = g.reduce(($, [, T]) => $ + T, 0),
          M = e.m.burst + Math.floor(e.stage / 2);
        for (let $ = 0; $ < M; $++) {
          let T = e.rand() * v,
            W = "grunt";
          for (const [L, F] of g)
            if (((T -= F), T <= 0)) {
              W = L;
              break;
            }
          qe(
            e,
            W,
            h.x + (e.rand() - 0.5) * 2.5,
            h.y + (e.rand() - 0.5) * 2.5,
            "march",
            Math.round(
              W === "bulwark" || W === "carrier"
                ? Rt * 0.2
                : Rt * (0.6 + e.rand() * 0.8),
            ),
          );
        }
      }
      (h.splitT = (h.splitT ?? It) - t),
        h.splitT <= 0 && ((h.splitT = It), i < n && _i(e, h));
      continue;
    }
    if (
      s &&
      (ne(e, h, h.maxHp * 0.06 * t * Math.max(1, h.n / 5), h.n), h.hp <= 0)
    )
      continue;
    if (
      (!h.mut &&
        e.t - h.born >= ha &&
        ((h.mutT -= t),
        h.mutT <= 0 && ((h.mutT = Xa), e.rand() < js && pi(e, h))),
      m.regen &&
        h.hp < h.maxHp &&
        (h.hp = Math.min(h.maxHp, h.hp + h.maxHp * m.regen * t)),
      h.burnUntil !== void 0 && h.burnUntil > e.t)
    ) {
      if ((ne(e, h, (h.burnDps ?? 0) * t, Math.min(h.n, 25)), h.hp <= 0))
        continue;
      h.wild &&
        e.rand() < t &&
        e.eg.each(h.x, h.y, 2.5, (g) => {
          var v;
          g !== h &&
            g.type !== "fracture" &&
            !((v = g.tr) != null && v.fireproof) &&
            !(g.burnUntil !== void 0 && g.burnUntil > e.t) &&
            ((g.burnUntil = e.t + 3),
            (g.burnDps = (h.burnDps ?? 0) * 0.7),
            (g.wild = 1));
        });
    }
    if (h.frozenUntil !== void 0 && h.frozenUntil > e.t) continue;
    let b = m.speed * (e.t < h.slowUntil ? 0.5 : 1);
    h.chill &&
      ((b *= 1 - Math.min(0.6, h.chill * 0.12)),
      (h.chill = Math.max(0, h.chill - t * 0.8)));
    const f = Math.floor(h.y) * a + Math.floor(h.x);
    if (
      ((e.hiveTrail[f] += t * 0.3 * (1 + Math.sqrt(h.n) * 0.3)),
      e.slow[f] && (b *= e.slow[f] === 2 ? 0.25 : 0.5),
      e.bastion && e.t < e.bastion.until && j(h, e.bastion) < ma - 0.2)
    ) {
      Oe(
        e,
        h,
        h.x * 2 - e.bastion.x,
        h.y * 2 - e.bastion.y,
        3 * t,
        m.radius,
        !1,
      );
      continue;
    }
    if (
      (m.spawns &&
        ((h.spawnCd -= t),
        h.spawnCd <= 0 &&
          ((h.spawnCd = h.mut === "brood" ? 6 : 5),
          qe(
            e,
            "brood",
            h.x,
            h.y,
            "march",
            Math.max(2, Math.round(h.n * 0.4)),
          ))),
      (h.think -= t),
      h.think <= 0)
    ) {
      h.think = 0.35 + e.rand() * 0.25;
      let g = 144,
        v,
        M;
      const $ = h.type === "runner" || h.type === "brood" ? 0.5 : 0.8;
      e.cg.each(h.x, h.y, 12, (T) => {
        if (T.state === "shelter" || T.state === "saved" || T.state === "dead")
          return;
        const W = ((T.x - h.x) ** 2 + (T.y - h.y) ** 2) * $;
        W < g && ((g = W), (M = T));
      }),
        e.ug.each(h.x, h.y, 12, (T) => {
          const W = (T.x - h.x) ** 2 + (T.y - h.y) ** 2;
          W < g && ((g = W), (v = T));
        }),
        (h.tu = v),
        (h.tc = v ? void 0 : M),
        h.tu || h.tc
          ? (h.state = "chase")
          : h.state === "chase" && (h.state = "march");
    }
    h.tu && h.tu.hp <= 0 && (h.tu = void 0),
      h.tc && h.tc.state !== "flee" && h.tc.state !== "idle" && (h.tc = void 0);
    const y = h.tu ?? h.tc;
    if (y) {
      const g = h.tu ? X(h.tu.type).radius : 0.2,
        v = Math.hypot(y.x - h.x, y.y - h.y),
        M = (m.range ?? 0.4) + fe(h) + g;
      if (
        ((h.facing = Math.atan2(y.y - h.y, y.x - h.x)),
        h.tu &&
          (d = h.tr) != null &&
          d.leap &&
          v > M &&
          v < h.tr.leap &&
          (h.leapAt ?? 0) <= e.t)
      ) {
        const $ = y.x - Math.cos(h.facing) * M * 0.8,
          T = y.y - Math.sin(h.facing) * M * 0.8;
        He(e, $, T, !1)
          ? ((h.x = $),
            (h.y = T),
            (h.leapAt = e.t + 5),
            e.bursts.length < 200 &&
              e.bursts.push({ x: $, y: T, r: 1.2, t: 0.3, color: "#ff4fa0" }))
          : (h.leapAt = e.t + 2);
      }
      if (Math.hypot(y.x - h.x, y.y - h.y) <= M) {
        if (h.cd <= 0) {
          h.cd = m.rate;
          const $ = ia(h);
          if (m.ranged)
            e.shells.push({
              x: h.x,
              y: h.y,
              tx: y.x,
              ty: y.y,
              t: 0,
              dur: 0.6,
              dmg: m.dmg * (1 + Math.sqrt(h.n) * 0.6),
              splash: 0.8 + Math.sqrt(h.n) * 0.1,
              hostile: !0,
            });
          else if (h.tu) {
            vt(e, h.tu, m.dmg * $);
            const T = (r = X(h.tu.type).kit) == null ? void 0 : r.thorns;
            T && ne(e, h, m.dmg * T, Math.ceil($));
          } else wt(e, h.tc, m.dmg * os(h), h);
        }
        continue;
      }
      Oe(e, h, y.x, y.y, b * t, m.radius * 0.8, !1) || Xt(e, h, b * t);
      continue;
    }
    if (h.state === "investigate" && h.inv) {
      Math.hypot(h.inv.x - h.x, h.inv.y - h.y) < 1.5
        ? ((h.state = "march"), (h.inv = void 0))
        : Oe(e, h, h.inv.x, h.inv.y, b * t, m.radius * 0.8, !1) ||
          Xt(e, h, b * t);
      continue;
    }
    Xt(e, h, b * t);
  }
  const o = e.eg;
  for (let h = 0; h < o.head.length; h++) {
    let m = 0;
    for (let b = o.head[h]; b >= 0 && m < 24; b = o.next[b], m++) {
      const f = o.items[b];
      if (f.type === "fracture") continue;
      let y = 0;
      for (let g = o.next[b]; g >= 0 && y < 4; g = o.next[g], y++) {
        const v = o.items[g];
        if (v.type === "fracture") continue;
        const M = v.x - f.x,
          $ = v.y - f.y,
          T = Math.hypot(M, $),
          W = fe(f) + fe(v);
        if (
          T < W &&
          f.type === v.type &&
          f.mut === v.mut &&
          ((c = f.tr) == null ? void 0 : c.key) ===
            ((l = v.tr) == null ? void 0 : l.key) &&
          !((u = f.tr) != null && u.apex) &&
          f.hp > 0 &&
          v.hp > 0 &&
          (f.n < 12 || v.n < 12) &&
          f.n + v.n <= Va
        ) {
          (f.n += v.n), (v.n = 0), (v.hp = 0);
          continue;
        }
        if (T > 0.001 && T < W) {
          const L = (W - T) / 2;
          oe(e, f, (-M / T) * L, (-$ / T) * L, 0.15, !1),
            oe(e, v, (M / T) * L, ($ / T) * L, 0.15, !1);
        }
      }
    }
  }
}
function Xt(e, t, i) {
  const s = t.def,
    a = e.map.w,
    n = Math.floor(t.x),
    o = Math.floor(t.y),
    d = o * a + n,
    r = va(e, n, o).hive,
    c = r.at(n, o);
  if (c < 2) {
    const g =
      Ye(e, t.x, t.y) ??
      Ye(e, t.x, t.y + 0.7) ??
      Ye(e, t.x + 0.7, t.y) ??
      Ye(e, t.x - 0.7, t.y) ??
      Ye(e, t.x, t.y - 0.7);
    if (g) {
      if (t.cd <= 0) {
        t.cd = s.rate;
        const v = Math.min(
          s.dmg * ia(t) * (s.structDmg ?? 1),
          ci * e.dt - (g.taken ?? 0),
        );
        v > 0 && ((g.hp -= v), (g.taken = (g.taken ?? 0) + v));
      }
      return;
    }
  }
  if (c <= 0.01 && e.zone[d]) {
    let g;
    if (
      (e.cg.each(t.x, t.y, 6, (v) =>
        v.state === "shelter" ? ((g = v), !0) : !1,
      ),
      g)
    ) {
      j(g, t) < fe(t) + 0.6
        ? t.cd <= 0 && ((t.cd = s.rate), wt(e, g, s.dmg * os(t), t))
        : Oe(e, t, g.x, g.y, i, s.radius * 0.7, !1);
      return;
    }
  }
  const l = Lt(r, t.x, t.y);
  if (!l) {
    oe(e, t, (e.rand() - 0.5) * i, (e.rand() - 0.5) * i, s.radius, !1);
    return;
  }
  const u = Math.floor(l.y) * a + Math.floor(l.x),
    h = e.blocked[u] >= 0 ? e.structById.get(e.blocked[u]) : void 0;
  if (h && Math.hypot(l.x - t.x, l.y - t.y) < 1.2 + fe(t)) {
    (t.facing = Math.atan2(l.y - t.y, l.x - t.x)),
      t.cd <= 0 &&
        ((t.cd = s.rate), (h.hp -= s.dmg * ia(t) * (s.structDmg ?? 1)));
    return;
  }
  const m = l.x - n - 0.5,
    b = l.y - o - 0.5,
    f = Math.hypot(m, b) || 1,
    y = (((t.id * 0.618034) % 1) - 0.5) * 1.6;
  (t.facing =
    Math.atan2(l.y + (m / f) * y - t.y, l.x - (b / f) * y - t.x) +
    (e.rand() - 0.5) * 0.3),
    oe(
      e,
      t,
      Math.cos(t.facing) * i,
      Math.sin(t.facing) * i,
      s.radius * 0.7,
      !1,
    ) || oe(e, t, Math.cos(t.facing) * i, Math.sin(t.facing) * i, 0.05, !1),
    Math.hypot(t.x - t.lx, t.y - t.ly) < i * 0.2
      ? (t.stuckT += i / Math.max(0.01, s.speed))
      : (t.stuckT = 0),
    (t.lx = t.x),
    (t.ly = t.y),
    t.stuckT > 3 &&
      e.blocked[u] < 0 &&
      ((t.x = l.x), (t.y = l.y), (t.stuckT = 0));
}
function Xi(e, t) {
  const i = e.structs.filter((s) => s.type === "workshop" && s.built >= 1);
  for (const s of e.structs) {
    const a = Re(s);
    if (s.type === "gate") continue;
    if (s.type === "evac" && s.built >= 1) {
      if (s.hp <= 0 || !et(e, a.x, a.y)) continue;
      if (((s.cd -= t), s.cd <= 0)) {
        const r = ht(e, a.x, a.y, 12);
        (s.cd = 0.2),
          r &&
            r.type !== "fracture" &&
            (ne(e, r, 22 * e.dmgMul, 3),
            we(e, {
              x: a.x + (e.rand() - 0.5) * s.w,
              y: a.y - 1,
              tx: r.x,
              ty: r.y,
              t: 0.07,
              color: "#ffd27a",
              width: 2,
            }));
      }
      continue;
    }
    const n = et(e, a.x, a.y),
      o = Se(s.type);
    let d = 1;
    if (
      ((s.built < 1 || s.hp < s.maxHp) &&
        n &&
        e.ug.each(a.x, a.y, 3 + s.w / 2, (r) => {
          j(r, a) < 3 + s.w / 2 && (d += X(r.type).builder ?? 0.5);
        }),
      i.length && i.some((r) => r !== s && j(Re(r), a) < 6) && (d *= 2),
      s.built < 1)
    ) {
      (s.built = Math.min(1, s.built + (d * t) / o.buildTime)),
        (s.hp = Math.min(
          s.maxHp,
          s.hp + (s.maxHp * 0.75 * d * t) / o.buildTime,
        ));
      continue;
    }
    if (
      (s.hp < s.maxHp &&
        d > 1 &&
        (s.hp = Math.min(s.maxHp, s.hp + (d - 1) * 8 * t)),
      s.queue.length)
    ) {
      const r = s.queue[0];
      if (((s.prog += t), s.prog >= (X(r).train ?? 10))) {
        (s.prog = 0), s.queue.shift();
        for (let c = 0; c < (X(r).squad ?? 1); c++) {
          let l = a.x,
            u = s.ty + s.h + 0.6;
          for (let h = 0; h < 30 && !He(e, l, u, !0); h++)
            (l = a.x + ((h + c) % 7) - 3),
              (u = s.ty + s.h + 0.6 + Math.floor(h / 7));
          ds(e, r, l + (e.rand() - 0.5) * 0.6, u + (e.rand() - 0.5) * 0.4);
        }
        Y(e, `${X(r).name} ready at the ${o.name.toLowerCase()}.`, "good");
      }
    }
    if (n) {
      if (
        (s.type === "medtent" &&
          e.ug.each(a.x, a.y, 5, (r) => {
            r.hp < r.maxHp &&
              j(r, a) < 5 &&
              (r.hp = Math.min(r.maxHp, r.hp + 8 * t));
          }),
        (s.cd -= t),
        s.type === "mine")
      ) {
        let r = !1;
        e.eg.each(
          a.x,
          a.y,
          1,
          (c) => (r = c.type !== "fracture" && j(c, a) < 0.8),
        ),
          r &&
            (je(e, a.x, a.y, o.range, o.dmg * e.dmgMul),
            (s.hp = 0),
            Ee(e, a.x, a.y, 10));
        continue;
      }
      if (s.roof !== void 0 && jt(s.type)) {
        if (s.cd > 0) continue;
        const r = e.map.buildings[s.roof],
          c = Le(r, s.type),
          l = a.x,
          u = a.y - c.lift;
        if (s.type === "roofmortar") {
          const m = Ma(e, a.x, a.y, c.range, c.minRange);
          if (!m) {
            s.cd = 0.5;
            continue;
          }
          for (let b = 0; b < c.guns; b++) {
            const f = (e.rand() - 0.5) * 2,
              y = (e.rand() - 0.5) * 2;
            e.shells.push({
              x: l,
              y: u,
              tx: m.x + f,
              ty: m.y + y,
              t: -b * 0.25,
              dur: 1 + j(a, m) / 18,
              dmg: c.dmg * e.dmgMul,
              splash: c.splash,
              hostile: !1,
            });
          }
          (s.cd = c.rate * (0.9 + e.rand() * 0.2)), Ee(e, a.x, a.y, 14);
          continue;
        }
        const h = [];
        if (
          (e.eg.each(a.x, a.y, c.range, (m) => {
            if (m.hp <= 0) return;
            const b = Math.hypot(m.x - a.x, m.y - a.y);
            b <= c.range &&
              h.push({ e: m, d: b + (m.type === "fracture" ? 3 : 0) });
          }),
          !h.length)
        ) {
          s.cd = 0.25;
          continue;
        }
        h.sort((m, b) => m.d - b.d);
        for (let m = 0; m < c.guns; m++) {
          const b = h[m % h.length].e;
          ne(e, b, c.dmg * e.dmgMul, 2),
            we(e, {
              x: l + ((m % 3) - 1) * Math.min(1, r.w / 3),
              y: u,
              tx: b.x,
              ty: b.y,
              t: 0.07,
              color: "#7fe8ff",
              width: 1.5,
            });
        }
        (s.cd = c.rate * (0.9 + e.rand() * 0.2)),
          e.rand() < 0.2 && Ee(e, a.x, a.y, 8);
        continue;
      }
      !o.fire || s.cd > 0 || Vi(e, s, o, a);
    }
  }
}
function Vi(e, t, i, s) {
  var d, r, c;
  const a = (i.dmg ?? 0) * e.dmgMul,
    n = i.range ?? 0,
    o = {
      x: s.x,
      y: s.y - (t.type === "spire" || t.type === "storm" ? 1.5 : 0),
    };
  switch (i.fire) {
    case "bullet": {
      let l;
      if (i.prefer === "heavy") {
        let u = -1;
        e.eg.each(s.x, s.y, n, (h) => {
          if (h.hp <= 0 || j(h, s) > n) return;
          const m = h.maxHp + (h.mut ? 50 : 0);
          m > u && ((u = m), (l = h));
        });
      } else l = ht(e, s.x, s.y, n, i.minRange ?? 0);
      if (!l) {
        t.cd = 0.25;
        return;
      }
      (t.cd = i.rate),
        i.splash ? je(e, l.x, l.y, i.splash, a) : ne(e, l, a, i.pierce ?? 1),
        we(e, {
          x: o.x,
          y: o.y,
          tx: l.x,
          ty: l.y,
          t: 0.08,
          color:
            ((d = i.look) == null ? void 0 : d.c) ??
            (t.type === "tower" ? "#bfffe0" : "#7fe8ff"),
          width:
            t.type === "spire" || t.type === "sniper" || t.type === "cannon"
              ? 2.5
              : 1.5,
        }),
        e.rand() < 0.2 && Ee(e, s.x, s.y, 7);
      return;
    }
    case "shell": {
      const l = Ma(e, s.x, s.y, n, i.minRange ?? 0);
      if (!l) {
        t.cd = 0.5;
        return;
      }
      t.cd = i.rate * (0.9 + e.rand() * 0.2);
      const u = i.salvo ?? 1;
      for (let h = 0; h < u; h++) {
        const m = u > 1 ? 3 : 0.8;
        e.shells.push({
          x: s.x,
          y: s.y,
          tx: l.x + (e.rand() - 0.5) * m,
          ty: l.y + (e.rand() - 0.5) * m,
          t: -h * 0.15,
          dur: 1 + j(s, l) / (t.type === "howitzer" ? 30 : 18),
          dmg: a,
          splash: i.splash,
          hostile: !1,
        });
      }
      Ee(e, s.x, s.y, 14);
      return;
    }
    case "flame": {
      let l = !1;
      e.eg.each(s.x, s.y, n + 1.5, (u) => {
        u.type === "fracture" ||
          j(u, s) > n + fe(u) ||
          ((l = !0), ne(e, u, a, u.n));
      }),
        (t.cd = l ? i.rate : 0.3),
        l &&
          (e.bursts.length < 200 &&
            e.bursts.push({ x: s.x, y: s.y, r: n, t: 0.25, color: "#ff7a2a" }),
          e.rand() < 0.02 && Nt(e, s.x, s.y, n, 0, 0.3));
      return;
    }
    case "lance": {
      const l = ht(e, s.x, s.y, n);
      if (!l) {
        t.cd = 0.3;
        return;
      }
      t.cd = i.rate;
      const u = Math.atan2(l.y - s.y, l.x - s.x),
        h = s.x + Math.cos(u) * n,
        m = s.y + Math.sin(u) * n;
      e.eg.each((s.x + h) / 2, (s.y + m) / 2, n / 2 + 2, (b) => {
        const f = Math.max(
          0,
          Math.min(
            1,
            ((b.x - s.x) * (h - s.x) + (b.y - s.y) * (m - s.y)) / (n * n),
          ),
        );
        Math.hypot(s.x + (h - s.x) * f - b.x, s.y + (m - s.y) * f - b.y) <
          0.8 + (b.type === "fracture" ? 0 : fe(b)) &&
          ne(e, b, a, b.type === "fracture" ? 1 : Math.ceil(b.n * 0.5));
      }),
        we(e, {
          x: o.x,
          y: o.y,
          tx: h,
          ty: m,
          t: 0.18,
          color: "#9fd8ff",
          width: 4,
        });
      return;
    }
    case "chain": {
      let l = ht(e, s.x, s.y, n);
      if (!l) {
        t.cd = 0.3;
        return;
      }
      t.cd = i.rate;
      const u = new Set();
      let h = o.x,
        m = o.y;
      for (let b = 0; b < (i.chain ?? 5) && l; b++) {
        ne(e, l, a, t.type === "tesla" ? 6 : 3),
          u.add(l),
          we(e, {
            x: h,
            y: m,
            tx: l.x,
            ty: l.y,
            t: 0.12,
            color: ((r = i.look) == null ? void 0 : r.c) ?? "#bfe2ff",
            width: 3,
          }),
          (h = l.x),
          (m = l.y);
        let f,
          y = (i.splash ?? 2) ** 2;
        e.eg.each(h, m, i.splash ?? 2, (g) => {
          if (u.has(g) || g.hp <= 0) return;
          const v = (g.x - h) ** 2 + (g.y - m) ** 2;
          v < y && ((y = v), (f = g));
        }),
          (l = f);
      }
      return;
    }
    case "storm": {
      const l = [];
      if (
        (e.eg.each(s.x, s.y, n, (u) => {
          u.type !== "fracture" && l.length < 200 && j(u, s) <= n && l.push(u);
        }),
        !l.length)
      ) {
        t.cd = 0.5;
        return;
      }
      t.cd = i.rate;
      for (let u = 0; u < (i.salvo ?? 4); u++) {
        const h = l[Math.floor(e.rand() * l.length)];
        je(e, h.x, h.y, i.splash ?? 1.8, a),
          we(e, {
            x: h.x + 0.4,
            y: h.y - 8,
            tx: h.x,
            ty: h.y,
            t: 0.15,
            color: "#e8f4ff",
            width: 3,
          });
      }
      return;
    }
    case "pulse": {
      t.cd = i.rate;
      const l = t.type === "repulsor";
      let u = !1;
      e.eg.each(s.x, s.y, n + 1, (h) => {
        if (
          !(h.type === "fracture" || j(h, s) > n) &&
          ((u = !0), ne(e, h, a, h.n), l)
        ) {
          const m = Math.atan2(h.y - s.y, h.x - s.x);
          for (let b = 0; b < 8; b++)
            oe(
              e,
              h,
              Math.cos(m) * 0.5,
              Math.sin(m) * 0.5,
              h.def.radius * 0.7,
              !1,
            );
        }
      }),
        u &&
          e.bursts.length < 200 &&
          e.bursts.push({
            x: s.x,
            y: s.y,
            r: n,
            t: 0.4,
            color: ((c = i.look) == null ? void 0 : c.c) ?? "#9fe0ff",
          });
      return;
    }
    case "repair": {
      t.cd = i.rate;
      for (const l of e.structs)
        l !== t &&
          l.type !== "gate" &&
          l.hp > 0 &&
          l.hp < l.maxHp &&
          Math.abs(l.tx - s.x) < n + 3 &&
          Math.abs(l.ty - s.y) < n + 3 &&
          j(Re(l), s) < n &&
          (l.hp = Math.min(l.maxHp, l.hp + a * i.rate));
      return;
    }
    case "trap": {
      (t.cd = i.rate),
        e.eg.each(s.x, s.y, Math.max(t.w, t.h), (l) => {
          l.type !== "fracture" &&
            l.x >= t.tx &&
            l.x < t.tx + t.w &&
            l.y >= t.ty &&
            l.y < t.ty + t.h &&
            ne(e, l, a, l.n);
        });
      return;
    }
  }
}
function Ki(e) {
  let t = 0,
    i = 0;
  for (const s of e.structs)
    s.type === "evac" &&
      s.built >= 1 &&
      ((t += Math.max(0, s.hp)), (i += s.maxHp));
  return { hp: t, max: Math.max(1, i) };
}
function Ts(e) {
  const t = {
    total: e.wavePeople,
    idle: 0,
    flee: 0,
    shelter: 0,
    saved: 0,
    dead: e.waveFractured,
    savedAll: e.savedBefore,
  };
  for (const i of e.civs) i.state !== "dead" && (t[i.state] += i.n);
  return (t.savedAll += t.saved + t.shelter), t;
}
const We = 8,
  Qi = 4,
  Zi = 90,
  ie = 64,
  Vt = {
    [x.ground]: "#121418",
    [x.road]: "#1e2127",
    [x.bldg]: "#2c3036",
    [x.park]: "#14251a",
    [x.water]: "#0a1524",
    [x.tree]: "#132116",
    [x.field]: "#1b2716",
    [x.rail]: "#2a2a2e",
    [x.cliff]: "#26252a",
    [x.pier]: "#30353c",
    [x.bridge]: "#363b43",
    [x.gate]: "#3a2d14",
    [x.plaza]: "#252a31",
    [x.sand]: "#2b2922",
    [x.rubble]: "#2e2924",
  },
  Bt = ["#565a61", "#60646b", "#6b6f76", "#767a81", "#81858c", "#8c9097"];
function re(e, t) {
  let i = (e * 374761393 + t * 668265263) | 0;
  return (
    (i = Math.imul(i ^ (i >>> 13), 1274126177)),
    ((i ^ (i >>> 16)) >>> 0) / 4294967296
  );
}
function Da(e, t) {
  const i = parseInt(e.slice(1), 16),
    s = (a) => Math.max(0, Math.min(255, Math.round(a * t)));
  return `rgb(${s((i >> 16) & 255)},${s((i >> 8) & 255)},${s(i & 255)})`;
}
;module.exports = {B, ze, _, st, Fe, Tt, rt, lt, Ta, Aa, Et, Jt, xt, Ra, Dt, dt, Ys, Ht, ct, x, Ca, Ia, ps, Wi,
  fn: {Qe, me, _t, ca, Ks, hi, qi, Xe, ws, Ri, Wa, Ci, bs, $i, Ba, Si, Ai, Hi, Ii, Pi, Di, Ms, Ki, Ts, es, Ja, Le, X, Se}};
