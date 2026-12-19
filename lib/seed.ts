// Fake, made-up sample data for the sandbox. Nothing here comes from the live app.
import type {
  DB, Staff, Customer, Job, Stage, CalendarEvent, Lead, LeadStage, Task,
  PartsRequest, BoxPart, Post, Thread, TimeEntry, Bill, MeetingNote,
} from "./types";

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Jake","Marcus","Tyler","Chris","Derrick","Sean","Brandon","Kevin","Travis","Logan","Ethan","Mason","Cody","Austin","Hunter","Dylan","Garrett","Jordan","Wyatt","Blake","Trent","Colby","Reid","Shane","Grant","Dalton","Rhett","Bryce","Lance","Cole","Dean","Nolan","Ross","Wade","Clay","Brett","Kurt","Troy","Seth","Jared"];
const LAST = ["Harlan","Whitfield","Cross","Mercer","Tolliver","Kingsley","Ashby","Brannon","Caldwell","Dorsey","Easton","Fairbanks","Gentry","Holloway","Irwin","Jett","Keller","Lockhart","Maddox","Norwood","Overton","Pruitt","Quarles","Rowland","Sutter","Talley","Upshaw","Vance","Waller","Yates","Ziegler","Barlow","Colter","Danforth","Elkins","Forde","Gaines","Hadley","Ivers","Jessup"];
const CARS = [
  ["2023","Black","Chevrolet C8 Z06"],["2024","White","Chevrolet E-Ray"],["2019","Red","Chevrolet C7 Z06"],["2022","Gray","Chevrolet C8 Stingray"],
  ["2025","Black","Cadillac CT5-V Blackwing"],["2018","Blue","Chevrolet Camaro ZL1"],["2016","Silver","Cadillac CTS-V"],["2021","Orange","Ford Mustang GT500"],
  ["2024","White","Ford Raptor R"],["2015","Black","Chevrolet C7 Stingray"],["2008","Yellow","Chevrolet C6 Z06"],["2020","Green","Chevrolet Camaro SS"],
  ["2023","Blue","Chevrolet C8 Stingray"],["2026","Gray","Chevrolet C8 ZR1"],["2017","White","Chevrolet Silverado"],["2022","Red","Cadillac Escalade-V"],
  ["2012","Black","Chevrolet C6 ZR1"],["2019","White","Chevrolet C7 Grand Sport"],["2014","Silver","Chevrolet Camaro Z/28"],["2024","Black","Ford Mustang Dark Horse"],
];
const SCOPES = ["Twin Turbo","ProCharger","Headers / Cats","Cam Kit / Fuel System","Whipple Supercharger","Built Motor / Twin Turbo","Tune / Intake","Clutch / Driveshaft","Pulley / Tune","Kenne Bell / Heads / Cam","Ported Blower / Injectors","Transmission Build","Alignment / Wheels","Exhaust / Tune"];
const TECHS = ["Alex","Marcus","Tyler","Devon","Sam","Luis","Owen","Wes"];

const STAGE_COUNTS: [Stage, number][] = [
  ["scheduled", 2], ["booked", 14], ["checked_in", 1], ["awaiting_lift", 4], ["on_lift", 8],
  ["ready_for_tuning", 7], ["ready_for_delivery", 3], ["storage", 4], ["delivered", 9],
];

function iso(d: Date) { return d.toISOString().slice(0, 10); }
function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function uid(r: () => number) {
  const h = () => Math.floor(r() * 0x10000).toString(16).padStart(4, "0");
  return `${h()}${h()}-${h()}-4${h().slice(1)}-a${h().slice(1)}-${h()}${h()}${h()}`;
}

export function seed(): DB {
  const r = rng(31817);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const today = new Date();

  const staff: Staff[] = [
    { id: "s-owner", name: "Ron Mowen", email: "owner@sandbox.test", role: "owner", active: true, askVrQuestions: 4, askVrSearches: 1, payRate: 0 },
    { id: "s-office", name: "Dana Keller", email: "dana@sandbox.test", role: "bookkeeper", active: true, askVrQuestions: 2, askVrSearches: 0, payRate: 0 },
    { id: "s-sales", name: "Reese Holloway", email: "reese@sandbox.test", role: "sales", active: true, askVrQuestions: 6, askVrSearches: 2, payRate: 0 },
    { id: "s-parts", name: "Pat Dorsey", email: "pat@sandbox.test", role: "parts", active: true, askVrQuestions: 9, askVrSearches: 0, payRate: 0 },
    { id: "s-media", name: "Jamie Lockhart", email: "jamie@sandbox.test", role: "media", active: true, askVrQuestions: 1, askVrSearches: 0, payRate: 0 },
    ...TECHS.map((t, i): Staff => ({
      id: `s-tech-${i}`, name: `${t} ${LAST[i + 10]}`, email: `${t.toLowerCase()}@sandbox.test`,
      role: i === 7 ? "tuner" : "technician", board: t, active: true,
      askVrQuestions: Math.floor(r() * 5), askVrSearches: Math.floor(r() * 2), payRate: 28 + Math.round(r() * 8 * 100) / 100,
    })),
  ];

  const customers: Customer[] = [];
  for (let i = 0; i < 60; i++) {
    const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`;
    const area = pick(["404", "678", "770", "470", "706", "423", "865", "813"]);
    customers.push({
      id: uid(r), name,
      phone: `(${area}) 555-${String(1000 + Math.floor(r() * 8999)).slice(0, 4)}`,
      email: `${name.toLowerCase().replace(/[^a-z]/g, ".")}@example.com`,
      address: `${100 + Math.floor(r() * 900)} Example Rd, Cumming, GA 30040`,
      leadSource: pick(["Website form", "Phone", "Walk-in", "Quote log", "Referral"]),
      heardAbout: pick(["Instagram", "YouTube", "Friend", "Car show", "Google", "Other"]),
      hasGarage: i < 48,
      lastActiveMinutesAgo: i < 30 ? Math.floor(r() * 60 * 24 * 6) : null,
      lastActivity: pick(["Visited garage", "Visited garage", "Sent a message", "Signed a document", "Left feedback"]),
      notes: [],
    });
  }

  const jobs: Job[] = [];
  let inv = 31800; let ci = 0;
  for (const [stage, n] of STAGE_COUNTS) {
    for (let k = 0; k < n; k++) {
      const [year, color, car] = pick(CARS);
      const c = customers[ci++ % customers.length];
      const tech = stage === "scheduled" ? undefined : pick(TECHS);
      const billed = r() < 0.15 ? null : 8 + Math.round(r() * 40);
      const clocked = ["on_lift", "ready_for_tuning", "ready_for_delivery", "delivered"].includes(stage) ? Math.round(r() * (billed ?? 20) * 1.3 * 10) / 10 : 0;
      const bd = stage === "booked" ? addDays(today, Math.floor(r() * 70) - 25) : ["checked_in","awaiting_lift","on_lift","ready_for_tuning"].includes(stage) ? addDays(today, -Math.floor(r() * 40)) : undefined;
      const tags: string[] = [];
      if (r() < 0.3) tags.push(pick(["Waiting: Customer", "Waiting: Parts", "Awaiting parts"]));
      jobs.push({
        id: uid(r), invoice: String(inv++), customerId: c.id, year, color, car, scope: pick(SCOPES),
        stage, division: r() < 0.85 ? "performance" : "race", tech,
        buildDate: bd ? iso(bd) : undefined, tags, statusNote: "", location: stage === "on_lift" ? `Lift ${1 + Math.floor(r() * 12)}` : "",
        needsInfo: false, billedHours: billed, clockedHours: clocked,
        formSigned: ["ready_for_tuning","ready_for_delivery","delivered"].includes(stage) ? 13 : Math.floor(r() * 6),
        progressPhotos: ["on_lift","ready_for_tuning"].includes(stage) ? Math.floor(r() * 12) : 0,
        proPhotos: stage === "delivered" && r() < 0.5 ? 4 + Math.floor(r() * 8) : 0,
        dynoGraphs: stage === "delivered" ? 1 + Math.floor(r() * 2) : 0,
        deliveredOn: stage === "delivered" ? iso(addDays(today, -Math.floor(r() * 30))) : undefined,
        returning: r() < 0.15,
        forecastDays: bd ? ["M","T","W","R","F"].filter(() => r() < 0.6) : undefined,
        notes: [],
      });
    }
  }
  // a few delivered cars already posted to social
  jobs.filter(j => j.stage === "delivered" && j.proPhotos > 0).slice(0, 2).forEach(j => { j.postedOn = iso(today); j.postedBy = "Jamie"; });

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const events: CalendarEvent[] = [
    { id: uid(r), title: "Winter Cruise-In", month: "January", whenText: "January 17", location: "Cumming, GA", closed: false },
    { id: uid(r), title: "Southeast Corvette Meet", month: "March", whenText: "March 13-15", location: "Bowling Green, KY", closed: false },
    { id: uid(r), title: "Spring Dyno Day", month: "April", whenText: "April 11", location: "At the shop", closed: false },
    { id: uid(r), title: "Closed for Memorial Day", month: "May", whenText: "May 25", location: "", closed: true, startsOn: `${today.getFullYear() + 1}-05-25`, endsOn: `${today.getFullYear() + 1}-05-25` },
    { id: uid(r), title: "Muscle Car Fest", month: "July", whenText: "July 9-12", location: "Example Speedway, TN", closed: false },
    { id: uid(r), title: "Closed for Christmas", month: "December", whenText: "December 24-25", location: "", closed: true, startsOn: `${today.getFullYear()}-12-24`, endsOn: `${today.getFullYear()}-12-25` },
  ];
  void months;

  const leadStages: [LeadStage, number][] = [["new_lead", 2], ["initial_contact", 9], ["in_process", 7], ["quote_sent", 6], ["deposit", 3], ["won", 4], ["dead", 4]];
  const leads: Lead[] = [];
  let li = 0;
  for (const [stage, n] of leadStages) for (let k = 0; k < n; k++) {
    const name = `${FIRST[(li * 3 + 5) % FIRST.length]} ${LAST[(li * 11 + 3) % LAST.length]}`; li++;
    const [, , car] = pick(CARS);
    leads.push({
      id: uid(r), name, car: `${car} · ${pick(["M6", "A8", "A10", "DCT"])}`,
      source: pick(["Phone", "Website", "Quote log", "Instagram DM"]), owner: pick(["Reese", "Ron"]),
      ageDays: Math.floor(r() * 120), stage, phone: `(678) 555-${String(1000 + Math.floor(r() * 8999)).slice(0, 4)}`,
      email: `${name.toLowerCase().replace(/[^a-z]/g, ".")}@example.com`,
      tags: r() < 0.5 ? ["Follow up"] : [], inQuickBooks: false,
      deadReason: stage === "dead" ? pick(["Went with another shop", "Price", "Timing", "No response"]) : undefined,
    });
  }

  const tasks: Task[] = [
    { id: uid(r), title: "Clean out the stacker trailer and move it to the back lot", owners: ["Utility crew"], due: iso(addDays(today, -20)), from: "Ron", done: false },
    { id: uid(r), title: "Update C8 package pricing on the website", owners: ["Reese", "Ron"], due: iso(addDays(today, -6)), from: "Ron", done: false },
    { id: uid(r), title: "Order new lift pads for lifts 3 and 4", owners: ["Pat"], due: iso(addDays(today, 3)), from: "Alex", done: false },
    { id: uid(r), title: "Schedule dyno calibration", owners: ["Wes"], due: iso(addDays(today, 10)), from: "Ron", done: false },
    { id: uid(r), title: "Shoot delivery photos for this week's cars", owners: ["Jamie"], due: iso(addDays(today, 2)), from: "Ron", done: false },
    { id: uid(r), title: "Reconcile November vendor bills", owners: ["Dana"], from: "Ron", done: true, doneBy: "Dana" },
  ];

  const active = jobs.filter(j => ["on_lift", "awaiting_lift", "checked_in", "ready_for_tuning"].includes(j.stage));
  const partsRequests: PartsRequest[] = [
    { id: uid(r), jobId: active[0].id, part: "Passenger side injector harness", partNumber: "#12345678", status: "requested", requestedBy: "Alex", requestedOn: iso(addDays(today, -1)), reason: "Needed to adapt new pump", vendor: "", purchasingNote: "" },
    { id: uid(r), jobId: active[2].id, part: "Rear main seal", partNumber: "#87654321", status: "ordered", requestedBy: "Marcus", requestedOn: iso(addDays(today, -4)), reason: "Leaking on teardown", vendor: "Example Parts Co.", purchasingNote: "ETA Tuesday" },
  ];

  const boxParts: BoxPart[] = [];
  const VENDORS = ["Example Parts Co.", "Speed Supply", "Boost Warehouse", "Fuel Systems Direct", "Tune Shop Supply"];
  active.slice(0, 8).forEach((j, i) => {
    const names = ["Fuel injectors (set of 8)", "Intake manifold porting", "Heat exchanger", "Fuel pump upgrade", "Spark plugs (set)", "Intercooler bricks", "Clutch kit", "Driveshaft"];
    boxParts.push({ id: uid(r), jobId: j.id, name: names[i], description: "Sample part line from the invoice", qty: 1, vendor: i < 2 ? undefined : pick(VENDORS), cost: 120 + Math.round(r() * 2800), status: i < 5 ? "order" : "on_order", note: i === 3 ? "Backordered until end of month" : undefined });
  });

  const posts: Post[] = [
    { id: uid(r), author: "Jamie", shop: true, body: "Fresh off the dyno this afternoon. Big numbers coming soon. 🔥", at: addDays(today, -1).toISOString(), likes: 12, liked: false, comments: [] },
    { id: uid(r), author: "Cole", shop: false, body: "Picked mine up Saturday. Car drives like a dream. Thanks, team!", at: addDays(today, -3).toISOString(), likes: 25, liked: true, comments: [{ id: uid(r), author: "Jamie", body: "Glad you love it!", at: addDays(today, -3).toISOString() }] },
  ];

  const threads: Thread[] = customers.slice(0, 6).map((c, i): Thread => ({
    id: uid(r), customerId: c.id, channel: i < 2 ? "garage" : "text", unread: i === 0 ? 1 : i < 4 ? 2 : 0,
    messages: [
      { id: uid(r), fromShop: false, author: c.name, body: "Any update on the car this week?", at: addDays(today, -1).toISOString() },
      ...(i > 1 ? [{ id: uid(r), fromShop: true, author: "Reese", body: "It's on the lift now. We'll send progress photos today.", at: today.toISOString() }] : []),
    ],
  }));

  const time: TimeEntry[] = [];
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  TECHS.forEach((t) => {
    const mine = jobs.filter(j => j.tech === t && ["on_lift", "ready_for_tuning", "ready_for_delivery"].includes(j.stage));
    for (let d = 0; d < 5; d++) {
      const day = addDays(monday, d); if (day > today) break;
      const j = mine[d % Math.max(mine.length, 1)];
      time.push({ id: uid(r), staff: t, jobId: j?.id, hours: 5 + Math.round(r() * 30) / 10, day: iso(day) });
      if (r() < 0.3) time.push({ id: uid(r), staff: t, bucket: "MISC Projects", hours: 1, day: iso(day), reason: "Shop clean-up" });
    }
  });

  // keep each job's clocked total at least what the sample time clock shows
  jobs.forEach((j) => { const t = time.filter((e) => e.jobId === j.id).reduce((n, e) => n + e.hours, 0); if (t > j.clockedHours) j.clockedHours = Math.round(t * 10) / 10; });

  const openPOs: Bill[] = Array.from({ length: 6 }, (_, i) => ({ id: uid(r), po: String(32100 + i * 7), vendor: pick(VENDORS), total: r() < 0.2 ? null : Math.round(r() * 300000) / 100 }));

  const meetingNotes: MeetingNote[] = [
    { id: uid(r), kind: "Problem", area: "Shop / tools", urgency: "This week", body: "The tire machine on bay 2 is losing pressure.", from: "Anonymous", at: addDays(today, -2).toISOString() },
    { id: uid(r), kind: "Idea", area: "Customers", urgency: "Whenever", body: "Text customers when their car goes on the lift.", from: "Tyler", at: addDays(today, -1).toISOString() },
  ];

  return {
    staff, customers, jobs, events, leads, tasks, partsRequests, boxParts, posts, meetingNotes, threads, time, openPOs,
    quickbooks: { connected: true, mode: "sandbox", lastSync: today.toISOString(), openBalance: 48215.37, unpaidCount: 23 },
  };
}
