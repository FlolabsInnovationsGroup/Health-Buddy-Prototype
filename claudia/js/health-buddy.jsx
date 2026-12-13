const { useState, useRef, useEffect } = React;

/* ─── DATA (identical to mobile MVP) ─── */
const DAYS = ['S','M','T','W','T','F','S'];
const GOALS = [
  { id:1, label:"Drink 8 glasses of water daily", days:[false,false,false,false,false,false,false] },
  { id:2, label:"30 min walk, 5× per week", days:[false,false,false,false,false,false,false] },
  { id:3, label:<>Eat at least <em style={{fontStyle:'normal',color:'var(--t-500)',fontWeight:600}}>5 servings</em> of fruits & veggies</>, days:[false,false,false,false,false,false,false] },
  { id:4, label:"Track calories three times this week", days:[false,false,false,false,false,false,false] },
];
const MEDS = [
  { time:"8:00 AM", name:"Lisinopril", dose:"10 mg", done:true },
  { time:"1:00 PM", name:"Vitamin D", dose:"1000 IU", done:true },
  { time:"8:00 PM", name:"Metformin", dose:"500 mg", done:false },
];
const TIPS = [
  { quote:'"Taking small steps every day leads to lasting healthy habits."', tip:'Try drinking a glass of water first thing in the morning.' },
  { quote:'"Consistency is more important than perfection."', tip:'A 10-minute walk is better than no walk at all.' },
  { quote:'"Sleep is the foundation of every health goal."', tip:'Try to go to bed at the same time every night this week.' },
  { quote:'"Your habits today shape your health tomorrow."', tip:'Add one extra serving of vegetables to your next meal.' },
];
const APPOINTMENTS = [
  { id:1, type:"Primary Care", provider:"Dr. Liam Chen", date:"Jul 8, 2026", time:"10:00 AM", location:"Austin Family Medicine", status:"confirmed" },
  { id:2, type:"Cardiology", provider:"Dr. Amara Okafor", date:"Jul 15, 2026", time:"2:30 PM", location:"Heart Center · Vista Ridge", status:"confirmed" },
  { id:3, type:"Lab Work", provider:"Riverside Health", date:"Jul 18, 2026", time:"8:00 AM", location:"310 Riverside Dr", status:"pending" },
  { id:4, type:"Pharmacy", provider:"CVS Pharmacy", date:"Jul 20, 2026", time:"Any time", location:"540 Main St", status:"reminder" },
];
const REC_CATS_ATH = [
  { key:"labs", label:"Lab Results", count:9, last:"Jun 20", items:[
    { title:"Ferritin (iron stores)", date:"June 20", result:"62 ng/mL", note:"In range for endurance training." },
    { title:"Vitamin D", date:"May 18", result:"41 ng/mL", note:"Supports bone health and recovery." },
    { title:"Creatine Kinase", date:"Apr 30", result:"180 U/L", note:"Normal after heavy training week." },
    { title:"Electrolyte Panel", date:"Mar 12", result:"Normal", note:"Sodium and potassium within range." },
    { title:"Hemoglobin", date:"Feb 3", result:"14.8 g/dL", note:"Good oxygen-carrying capacity." },
  ]},
  { key:"imaging", label:"Imaging", count:3, last:"Jun 2", items:[
    { title:"Knee MRI (left)", date:"Jun 2", result:"Mild tendinopathy", note:"Patellar tendon irritation. Strength program and load management." },
    { title:"Ankle X-Ray (right)", date:"Mar 14", result:"No fracture", note:"Grade 1 sprain. Cleared to rehab." },
    { title:"Wrist X-Ray", date:"Nov 9", result:"Normal", note:"Contusion only. No bone injury." },
  ]},
  { key:"visits", label:"Visit Summaries", count:6, last:"Jun 24", items:[
    { title:"Athletic Trainer Evaluation", date:"Jun 24", result:"Cleared", note:"Full participation. Continue pre-practice mobility." },
    { title:"Physical Therapy Follow-up", date:"Jun 10", result:"Progressing", note:"Single-leg strength at 90% of right side." },
    { title:"Concussion Baseline Test", date:"Aug 12", result:"Complete", note:"Baseline recorded for return-to-play comparison." },
    { title:"Pre-Season Sports Physical", date:"Jul 28", result:"Cleared", note:"Cleared for full practice and competition." },
  ]},
  { key:"discharge", label:"Discharge Instructions", count:1, last:"Mar 14", items:[
    { title:"Ankle Sprain — Grade 1", date:"Mar 14", result:"Discharged", note:"Rest, ice, compression, elevation. Walk as tolerated. Return to play when pain-free with single-leg hop test." },
  ]},
  { key:"immuno", label:"Immunizations", count:7, last:"Jan 2026", items:[
    { title:"Influenza Vaccine", date:"Jan 5, 2026", result:"Complete", note:"Required for team travel." },
    { title:"Meningococcal (MenACWY)", date:"Aug 2025", result:"Complete", note:"Team housing requirement." },
    { title:"Tdap Booster", date:"Aug 2024", result:"Complete", note:"Next due 2034." },
    { title:"MMR (2 doses)", date:"2010", result:"Complete", note:"League eligibility on file." },
  ]},
  { key:"medhistory", label:"Medication History", count:5, last:"Jun 5", items:[
    { title:"Vitamin D 1000 IU", date:"Started Apr 2025", result:"Active", note:"Daily supplement for bone health." },
    { title:"Creatine 5 g", date:"Started Jan 2026", result:"Active", note:"Daily — approved by team physician." },
    { title:"Electrolyte tablets", date:"Started Jun 2025", result:"Active", note:"During training and games in the heat." },
    { title:"Ibuprofen 400 mg", date:"Mar 2026", result:"Completed", note:"5-day course for ankle sprain." },
  ]},
];
const REC_CATS = [
  { key:"labs", label:"Lab Results", count:24, last:"Jun 12", items:[
    { title:"A1C", date:"June 12", result:"6.8%", note:"Moving toward target range." },
    { title:"Cholesterol – LDL", date:"May 14", result:"110 mg/dL", note:"Heart health markers improving." },
    { title:"Vitamin D", date:"April 22", result:"38 ng/mL", note:"Supplement routine effective." },
    { title:"CBC", date:"March 3", result:"Normal", note:"All values within range." },
    { title:"Kidney Panel", date:"Feb 10", result:"Normal", note:"eGFR and creatinine within range." },
  ]},
  { key:"imaging", label:"Imaging", count:3, last:"Jun 10", items:[
    { title:"Chest X-Ray", date:"Jun 10", result:"Normal", note:"No acute issues." },
    { title:"Thyroid Ultrasound", date:"Mar 12", result:"Benign nodules", note:"Follow-up in 6 months." },
    { title:"Abdominal Ultrasound", date:"Jan 18", result:"Normal", note:"No abnormalities detected." },
  ]},
  { key:"visits", label:"Visit Summaries", count:4, last:"Jun 15", items:[
    { title:"Primary Care Visit", date:"Jun 15", result:"Routine", note:"BP stable. Continue medications." },
    { title:"Cardiology Consult", date:"May 20", result:"Normal EKG", note:"Lipid panel ordered." },
    { title:"Endocrinology Follow-up", date:"Apr 8", result:"Stable", note:"A1C trending down. Continue plan." },
    { title:"Annual Physical", date:"Feb 2", result:"Complete", note:"Preventive screenings up to date." },
  ]},
  { key:"discharge", label:"Discharge Instructions", count:1, last:"May 8", items:[
    { title:"ER Visit — Dehydration", date:"May 8", result:"Discharged", note:"Increase fluids. Follow up with primary care within 7 days." },
  ]},
  { key:"immuno", label:"Immunizations", count:8, last:"Jan 2026", items:[
    { title:"Influenza Vaccine", date:"Jan 5, 2026", result:"Complete", note:"Annual dose administered." },
    { title:"COVID-19 Booster", date:"Nov 12, 2025", result:"Complete", note:"Updated booster received." },
    { title:"Tdap Booster", date:"Aug 2024", result:"Complete", note:"Next due 2034." },
    { title:"Shingles (Shingrix) 2/2", date:"Mar 2024", result:"Complete", note:"Series complete." },
    { title:"Pneumococcal", date:"Oct 2023", result:"Complete", note:"One-time adult dose." },
  ]},
  { key:"medhistory", label:"Medication History", count:6, last:"Jun 5", items:[
    { title:"Lisinopril 10 mg", date:"Started Jan 2024", result:"Active", note:"Daily — blood pressure control." },
    { title:"Metformin 500 mg", date:"Started Mar 2024", result:"Active", note:"Twice daily — blood sugar management." },
    { title:"Vitamin D 1000 IU", date:"Started Apr 2025", result:"Active", note:"Daily supplement." },
    { title:"Atorvastatin 20 mg", date:"Jun 2023 – Feb 2024", result:"Discontinued", note:"Replaced after lipid panel improvement." },
    { title:"Amoxicillin 500 mg", date:"May 2026", result:"Completed", note:"10-day course — sinus infection." },
  ]},
];
const COM_EVENTS = [
  { id:1, title:"Saturday Yoga in the Park", date:"Jun 29", time:"7:00 AM", loc:"Riverside Park, Miami FL", cat:"Fitness", going:24 },
  { id:2, title:"Diabetes Support Group", date:"Jul 1", time:"6:00 PM", loc:"Health Flo Community Center", cat:"Support", going:12 },
  { id:3, title:"Heart Health Seminar", date:"Jul 5", time:"10:00 AM", loc:"Baptist Health Auditorium", cat:"Education", going:45 },
  { id:4, title:"5K Charity Walk — Mental Health", date:"Jul 8", time:"8:00 AM", loc:"Downtown Bayfront, Miami", cat:"Charity", going:200 },
  { id:5, title:"Nutrition & Wellness Workshop", date:"Jul 10", time:"5:30 PM", loc:"Miami Beach Community Hall", cat:"Education", going:30 },
  { id:6, title:"Seniors Fitness Circle", date:"Jul 12", time:"9:00 AM", loc:"Coral Gables Recreation Center", cat:"Fitness", going:18 },
];
const COM_TRIALS = [
  { id:1, title:"Type 2 Diabetes Management Study", org:"University of Miami", status:"Recruiting", match:"High", cond:"Diabetes", loc:"Miami, FL" },
  { id:2, title:"Hypertension Lifestyle Intervention", org:"Jackson Memorial", status:"Recruiting", match:"Medium", cond:"Hypertension", loc:"Miami, FL" },
  { id:3, title:"Sleep Quality & Cardiovascular Health", org:"NIH-sponsored", status:"Recruiting", match:"Medium", cond:"General", loc:"Remote" },
];
const CAT_COLORS = { Fitness:"#10b981", Support:"#8b5cf6", Education:"#3b82f6", Charity:"#ef4444", Nutrition:"#f59e0b" };
const MATCH_COLORS = { High:"#10b981", Medium:"#f97316", Low:"#94a3b8" };
const MED_SCHEDULE = [
  { time:"8:00 AM", meds:["Lisinopril 10 mg","Vitamin D 1000 IU"] },
  { time:"1:00 PM", meds:["Vitamin D 1000 IU"] },
  { time:"8:00 PM", meds:["Metformin 500 mg"] },
];
const CAL_DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
const CAL_DATES = [[null,null,1,2,3,4,5],[6,7,8,9,10,11,12],[13,14,15,16,17,18,19],[20,21,22,23,24,25,26],[27,28,29,30,31,null,null]];
const APPT_DATES = { 8:true, 15:true, 18:true, 20:true };
const MOOD_TREND = [{day:'Su',emoji:'😊'},{day:'Mo',emoji:'😐'},{day:'Tu',emoji:'😫'},{day:'We',emoji:'😊'},{day:'Th',emoji:'😊'},{day:'Fr',emoji:'😊'},{day:'Sa',emoji:'·'}];
const REC_RECIPES = {
  'High Protein|Breakfast':[{name:'Greek Yogurt Power Bowl',cal:320,time:'5 min'},{name:'Veggie Egg White Scramble',cal:280,time:'10 min'},{name:'Protein Overnight Oats',cal:350,time:'5 min'}],
  'High Protein|Lunch':[{name:'Grilled Chicken Quinoa Bowl',cal:450,time:'20 min'},{name:'Tuna & White Bean Salad',cal:380,time:'10 min'},{name:'Turkey Lettuce Wraps',cal:340,time:'15 min'}],
  'High Protein|Dinner':[{name:'Grilled Salmon & Quinoa',cal:480,time:'25 min'},{name:'Lean Beef Stir-Fry',cal:460,time:'20 min'},{name:'Baked Chicken & Lentils',cal:430,time:'35 min'}],
  'High Protein|Snacks':[{name:'Cottage Cheese & Berries',cal:180,time:'2 min'},{name:'Roasted Chickpeas',cal:150,time:'25 min'},{name:'Hard-Boiled Eggs & Hummus',cal:200,time:'12 min'}],
  'Heart Healthy|Breakfast':[{name:'Oatmeal with Walnuts & Berries',cal:310,time:'10 min'},{name:'Avocado Toast (Whole Grain)',cal:290,time:'5 min'},{name:'Anti-Inflammatory Smoothie',cal:220,time:'5 min'}],
  'Heart Healthy|Lunch':[{name:'Mediterranean Salad Bowl',cal:350,time:'10 min'},{name:'Lentil & Veggie Soup',cal:300,time:'30 min'},{name:'Whole Grain Veggie Wrap',cal:330,time:'10 min'}],
  'Heart Healthy|Dinner':[{name:'Baked Salmon & Asparagus',cal:420,time:'25 min'},{name:'Olive Oil Herb Chicken',cal:400,time:'30 min'},{name:'Vegetable Brown Rice Pilaf',cal:380,time:'35 min'}],
  'Heart Healthy|Snacks':[{name:'Handful of Almonds',cal:160,time:'1 min'},{name:'Apple with Peanut Butter',cal:190,time:'2 min'},{name:'Dark Chocolate & Walnuts',cal:170,time:'1 min'}],
  'Low Carb|Breakfast':[{name:'Spinach & Feta Omelet',cal:260,time:'10 min'},{name:'Chia Pudding (No Sugar)',cal:230,time:'5 min'},{name:'Avocado Baked Eggs',cal:280,time:'15 min'}],
  'Low Carb|Lunch':[{name:'Cobb Salad with Chicken',cal:390,time:'15 min'},{name:'Zucchini Noodle Bowl',cal:280,time:'15 min'},{name:'Cauliflower Rice Stir-Fry',cal:310,time:'20 min'}],
  'Low Carb|Dinner':[{name:'Garlic Butter Shrimp & Greens',cal:360,time:'15 min'},{name:'Stuffed Bell Peppers',cal:340,time:'40 min'},{name:'Grilled Steak & Broccoli',cal:450,time:'25 min'}],
  'Low Carb|Snacks':[{name:'Cucumber & Tzatziki',cal:110,time:'5 min'},{name:'Cheese & Olive Plate',cal:180,time:'2 min'},{name:'Celery with Almond Butter',cal:150,time:'2 min'}],
};
const RECIPES = [
  { name:"Anti-Inflammatory Smoothie", time:"5 min", tags:["Breakfast","Low Sugar"], cal:220 },
  { name:"Grilled Salmon & Quinoa", time:"25 min", tags:["Dinner","High Protein"], cal:480 },
  { name:"Mediterranean Salad Bowl", time:"10 min", tags:["Lunch","Heart Healthy"], cal:350 },
  { name:"Overnight Chia Pudding", time:"5 min", tags:["Breakfast","Fiber Rich"], cal:290 },
];
const FOOD_DB = {
  fish:{name:'Fish (grilled, 6 oz)',cal:280,protein:'34 g',carbs:'0 g',fat:'12 g',vitamins:'B12, D, Omega-3, Selenium'},
  salmon:{name:'Salmon (baked, 6 oz)',cal:350,protein:'39 g',carbs:'0 g',fat:'21 g',vitamins:'B12, D, Omega-3'},
  chicken:{name:'Chicken Breast (6 oz)',cal:280,protein:'53 g',carbs:'0 g',fat:'6 g',vitamins:'B6, B12, Niacin'},
  egg:{name:'Egg (1 large)',cal:70,protein:'6 g',carbs:'1 g',fat:'5 g',vitamins:'B12, D, Choline'},
  apple:{name:'Apple (1 medium)',cal:95,protein:'0.5 g',carbs:'25 g',fat:'0.3 g',vitamins:'C, Fiber, Potassium'},
  rice:{name:'Brown Rice (1 cup)',cal:220,protein:'5 g',carbs:'45 g',fat:'2 g',vitamins:'Magnesium, B1, Fiber'},
  yogurt:{name:'Greek Yogurt (1 cup)',cal:150,protein:'20 g',carbs:'9 g',fat:'4 g',vitamins:'Calcium, B12, Probiotics'},
  avocado:{name:'Avocado (1/2)',cal:160,protein:'2 g',carbs:'8 g',fat:'15 g',vitamins:'K, Folate, Potassium'},
};
const FOOD_CATS = [
  {name:'Protein',icon:'🍗',examples:'Chicken, salmon, eggs, tofu, lentils, turkey'},
  {name:'Fruits & Vegetables',icon:'🥦',examples:'Blueberries, spinach, broccoli, apples, carrots'},
  {name:'Grains & Starchy Carbs',icon:'🍞',examples:'Oats, quinoa, brown rice, whole grain bread, sweet potato'},
  {name:'Dairy',icon:'🥛',examples:'Greek yogurt, cottage cheese, milk, kefir'},
  {name:'Nuts, Seeds & Healthy Fats',icon:'🧭',examples:'Walnuts, almonds, chia seeds, avocado, olive oil'},
];
const FOODS = [
  { name:"Blueberries", benefit:"Antioxidants, brain health", icon:"🫐" },
  { name:"Salmon", benefit:"Omega-3, heart health", icon:"🐟" },
  { name:"Spinach", benefit:"Iron, vitamin K, folate", icon:"🥬" },
  { name:"Avocado", benefit:"Healthy fats, potassium", icon:"🥑" },
  { name:"Walnuts", benefit:"Omega-3, anti-inflammatory", icon:"🫘" },
  { name:"Greek Yogurt", benefit:"Protein, probiotics, calcium", icon:"🥛" },
];

function CheckIcon() {
  return <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
}

/* ─── DEVICE MENU ─── */
function DeviceMenu({ onClose }) {
  return (
    <div className="dev-menu">
      {[
        { icon:'🔔', label:'Notifications' },
        { icon:'📱', label:'Add Device' },
        { icon:'🔄', label:'Sync Devices' },
        { icon:'⚙️', label:'Device Settings' },
        { icon:'🚪', label:'Log Out', danger:true },
      ].map((item,i) => (
        <button key={i} className={`dev-item${item.danger?' danger':''}`} onClick={onClose}>
          <span style={{fontSize:16}}>{item.icon}</span>{item.label}
        </button>
      ))}
    </div>
  );
}

/* ─── HEALTH AI PANEL ─── */
function HealthAIPanel({ onClose, mode, athId, ctx }) {
  const isCoach = mode === 'athletic';
  const greeting = mode === 'athlete'
    ? (ctx==='progress'?window.FloInsights.progress(athId):window.FloInsights.summary(athId))
    : isCoach
    ? "Hi Coach Jordan! I'm your Coach AI. Ask me about athlete injuries, training knowledge, coaching strategies, and performance management."
    : "Hi Claudia! I'm your Health AI. Ask me about medications, symptoms, procedures, or anything health-related.";
  const [msgs, setMsgs] = useState([{ from:'ai', text: greeting }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [pFocus,setPFocus]=useState('');
  const [pSport,setPSport]=useState('');
  const [pAge,setPAge]=useState('');
  const [pPlayers,setPPlayers]=useState('');
  const PFOCUS=['Passing','Shooting','Defense','Speed & Agility','Strength','Conditioning','Teamwork','Recovery','Position Skills','Custom'];
  const [drills,setDrills]=useState(null);
  const [openDrill,setOpenDrill]=useState(null);
  const DRILL_LIB={
    'Passing':[
      {icon:'🎯',name:'Progressive Passing Ladder',focus:'Accuracy under range',time:'12 min',players:'Pairs',steps:['Partners start 5 yds apart, 10 clean catches.','Step back 5 yds after every 10 completions, out to 25 yds.','Passer must set feet before release — no drifting throws.','Track drops; last round is one-hand catches only.']},
      {icon:'⏱️',name:'Read & Release',focus:'Decision speed',time:'15 min',players:'6+',steps:['Two receivers run opposing routes, one defender picks a side.','Passer has 2.5 seconds to read and deliver.','Coach calls a live-ball whistle to force early reads.','Rotate every 4 reps so everyone throws.']},
    ],
    'Shooting':[
      {icon:'🏀',name:'Spot Shooting Circuit',focus:'Repeatable form',time:'12 min',players:'All',steps:['Five spots around the arc, 5 makes required at each.','Feet set, follow through held until ball lands.','Miss twice in a row — step in 3 ft and rebuild rhythm.','Log makes per spot to find the weak zone.']},
      {icon:'🔥',name:'Fatigue Finishing',focus:'Shooting tired',time:'10 min',players:'All',steps:['Sprint baseline to arc, catch and shoot immediately.','10 reps without rest, then 30 sec recovery.','Three rounds — compare make rate round 1 vs round 3.','Emphasize legs, not arms, as fatigue sets in.']},
    ],
    'Defense':[
      {icon:'🦵',name:'Defensive Footwork Drill',focus:'Quick reactions',time:'10 min',players:'All',steps:['Athletes mirror the coach’s hand direction in a low stance.','20 sec work / 20 sec rest, 6 rounds.','No crossing feet — shuffle and reset hips.','Add a ball to track in the final two rounds.']},
      {icon:'🛡️',name:'Tackling Technique Circuit',focus:'Form + safety',time:'15 min',players:'Pairs',steps:['Start on knees — wrap, squeeze, drive. No head contact.','Progress to walking speed, then half speed only.','Cue: eyes up, hips low, shoulder to chest.','Coach stops any rep with head-down contact immediately.']},
    ],
    'Speed & Agility':[
      {icon:'⚡',name:'Acceleration Wickets',focus:'Drive phase',time:'12 min',players:'All',steps:['6 mini hurdles spaced 3 ft, progressively widening.','Focus on shin angle and violent arm drive.','6 reps with full 45 sec recovery between.','Film one rep per athlete from the side.']},
      {icon:'🔄',name:'Change-of-Direction T',focus:'Deceleration',time:'10 min',players:'All',steps:['T-shaped cone setup, 10 yds up, 5 yds each side.','Sprint, plant outside foot, cut, sprint through.','Time each rep — best of 4 per athlete.','Coach watches for knee collapse on the plant.']},
    ],
    'Strength':[
      {icon:'🏋️',name:'Tempo Bodyweight Complex',focus:'Control + stability',time:'15 min',players:'All',steps:['3 sec down / 1 sec pause on squats, lunges, push-ups.','8 reps each, 3 rounds, minimal rest between exercises.','Form breaks end the set — quality over count.','Regress to box squats for anyone lacking depth.']},
      {icon:'🦶',name:'Posterior Chain Builder',focus:'Injury prevention',time:'12 min',players:'All',steps:['Nordic curl negatives — 3 sets of 5, slow lower.','Single-leg RDL, 8 per side, focus on hip hinge.','Glute bridge hold, 3 × 30 sec.','Key for hamstring injury reduction — twice weekly.']},
    ],
    'Conditioning':[
      {icon:'💨',name:'Game-Speed Intervals',focus:'Repeat sprint ability',time:'15 min',players:'All',steps:['20 sec max effort / 40 sec walk, 10 rounds.','Match the work interval to your sport’s longest play.','Track distance covered in round 1 vs round 10.','Stop any athlete whose form degrades badly.']},
      {icon:'🏃',name:'Position-Specific Circuit',focus:'Sport-specific engine',time:'18 min',players:'Groups of 4',steps:['4 stations matched to position demands, 3 min each.','Skill element inside every station — not just running.','One full rotation, 2 min break, repeat if time allows.','Monitor RPE; cap at 8/10 during season.']},
    ],
    'Teamwork':[
      {icon:'🤝',name:'Silent Possession',focus:'Non-verbal communication',time:'12 min',players:'8+',steps:['Small-sided game with no talking allowed.','Points only count on a completed team sequence.','Debrief: what replaced the talking?','Re-run with talking restored and compare.']},
      {icon:'🧩',name:'Constraint Scrimmage',focus:'Shared problem solving',time:'15 min',players:'10+',steps:['Add one constraint per round (two-touch, weak side only).','Teams get 60 sec to plan before each round.','Rotate a captain every round.','Coach only speaks between rounds.']},
    ],
    'Recovery':[
      {icon:'🧘',name:'Active Recovery Flow',focus:'Blood flow + mobility',time:'20 min',players:'All',steps:['10 min easy movement — bike, pool, or walk.','Dynamic mobility: hips, ankles, thoracic spine.','5 min breathing — 4 sec in, 6 sec out.','Keep heart rate under 130 the whole session.']},
      {icon:'💤',name:'Post-Session Reset',focus:'Down-regulation',time:'12 min',players:'All',steps:['Foam roll quads, hamstrings, calves — 60 sec each.','Static stretch only after training, 30 sec holds.','Rehydrate + protein within 30 min.','Log soreness so it appears in tomorrow’s check-in.']},
    ],
    'Position Skills':[
      {icon:'🎪',name:'Position Station Rotation',focus:'Role-specific technique',time:'20 min',players:'Groups by position',steps:['One station per position group, coach or captain leads.','6 min per station, two rotations.','Each group reports one thing they improved.','Finish with a combined team rep.']},
      {icon:'🎬',name:'Film-to-Field',focus:'Applying corrections',time:'15 min',players:'All',steps:['Show 3 clips of a recurring technical error.','Walk through the correction at half speed.','Live reps with a coach cue word for each athlete.','Re-film and compare on the spot.']},
    ],
  };
  const DRILL_DEFAULT=[
    {icon:'🏃',name:'Dynamic Warm-Up Block',focus:'Prep + activation',time:'10 min',players:'All',steps:['Light jog 3 min, then leg swings and hip openers.','Build-up runs at 50%, 75%, 90%.','Finish with 2 sport-specific movements.','No static stretching before competition.']},
    {icon:'🎯',name:'Skill Station Rotation',focus:'Focused reps',time:'20 min',players:'Groups of 4',steps:['3 stations, rotate every 6–7 min.','One coaching cue per station — keep it simple.','Finish with the skill under game pressure.','Cool down and gather quick feedback.']},
  ];
  const buildDrills=()=>{
    const base=DRILL_LIB[pFocus]||DRILL_DEFAULT;
    return base.map(d=>({...d,players:pPlayers?(pPlayers+' players'):d.players}));
  };
  const endRef = useRef(null);
  const QUICK = mode==='athlete'
    ? ["Suggestions from my progress","Insights on today's check-in","How is my sleep?","Why am I sore?","What should I eat today?","Explain my peak pattern"]
    : isCoach
    ? ["Injury & Recovery protocols","Training load management","Coaching & Leadership tips","Return-to-play guidelines"]
    : ["What is Lisinopril used for?","Side effects of Metformin","What is an A1C test?","Explain my blood pressure"];
  const COACH_REPLIES = {
    injury:"For soft tissue injuries, follow the PEACE & LOVE protocol: Protect, Elevate, Avoid anti-inflammatories early, Compress, Educate — then Load, Optimism, Vascularization, Exercise. Always consult a physio for grade 2+ strains.",
    training:"Training load management is key to performance. Use the acute:chronic workload ratio — keep it between 0.8–1.3 to reduce injury risk. Monitor HRV, sleep quality, and perceived exertion daily.",
    coaching:"Effective coaching combines clear communication, individualized feedback, and psychological safety. Build trust first — athletes perform best when they feel seen and supported, not just pushed.",
    return:"Return-to-play follows a 5-stage protocol: rest → light aerobic → sport-specific → non-contact drills → full contact → game. Each stage requires 24 hours symptom-free before progression.",
    default:"Great coaching question. Based on your team's current readiness data, I'd recommend reviewing individual check-ins before making training decisions. Would you like me to summarize any athlete's recent trend?",
  };
  const HEALTH_REPLIES = {
    lisinopril:"Lisinopril is an ACE inhibitor used to treat high blood pressure and heart failure. It helps relax blood vessels so your heart doesn't have to work as hard.",
    metformin:"Common Metformin side effects include nausea, diarrhea, and stomach upset — especially when starting. Taking it with food helps.",
    a1c:"An A1C test measures your average blood sugar over 2–3 months. Normal is below 5.7%. Your last reading was 6.8% — improved from 7.2%.",
    blood:"Blood pressure is written as systolic/diastolic (e.g. 120/80). Normal is below 120/80. Lisinopril helps manage elevated readings.",
    default:"That's a great health question. Based on your profile, I'd recommend discussing this with Dr. Liam Chen at your next visit on Jul 8.",
  };
  const REPLIES = isCoach ? COACH_REPLIES : HEALTH_REPLIES;
  function getReply(text) {
    if (mode==='athlete') return window.FloInsights.reply(athId,text);
    const t = text.toLowerCase();
    if (isCoach) {
      if (t.includes('injur')||t.includes('recover')) return REPLIES.injury;
      if (t.includes('train')||t.includes('load')||t.includes('workload')) return REPLIES.training;
      if (t.includes('coach')||t.includes('leader')) return REPLIES.coaching;
      if (t.includes('return')||t.includes('play')||t.includes('clearance')) return REPLIES.return;
    } else {
      if (t.includes('lisinopril')) return REPLIES.lisinopril;
      if (t.includes('metformin')) return REPLIES.metformin;
      if (t.includes('a1c')||t.includes('blood sugar')) return REPLIES.a1c;
      if (t.includes('blood pressure')||t.includes('bp')) return REPLIES.blood;
    }
    return REPLIES.default;
  }
  function send(text) {
    if (!text.trim()) return;
    setMsgs(m=>[...m,{from:'user',text}]);
    setInput('');
    setTyping(true);
    setTimeout(()=>{setMsgs(m=>[...m,{from:'ai',text:getReply(text)}]);setTyping(false);},1200);
  }
  useEffect(()=>{if(endRef.current)endRef.current.scrollTop=endRef.current.scrollHeight;},[msgs,typing]);
  return (
    <div className="ai-overlay" onClick={onClose}>
      <div className="ai-panel" onClick={e=>e.stopPropagation()}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 16px 12px',borderBottom:'1px solid var(--line)'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:34,height:34,borderRadius:'50%',background:'var(--t-500)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',font:'700 11px/1 var(--font)',flexShrink:0}}>AI</div>
            <div><div style={{font:'700 14px/1 var(--font)',color:'var(--ink)'}}>{isCoach?'Coach AI':'Health AI'}</div><div style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>Health Flo</div></div>
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',fontSize:18,padding:4}}>✕</button>
        </div>
        <div ref={endRef} style={{flex:1,overflowY:'auto',padding:'12px 14px',display:'flex',flexDirection:'column',gap:10,minHeight:0}}>
          {msgs.map((m,i)=>(
            <div key={i} style={{display:'flex',gap:8,alignItems:'flex-end',flexDirection:m.from==='user'?'row-reverse':'row'}}>
              {m.from==='ai'&&<div style={{width:24,height:24,borderRadius:'50%',background:'var(--t-500)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',font:'700 8px/1 var(--font)',flexShrink:0}}>AI</div>}
              <div style={{maxWidth:'78%',padding:'10px 12px',borderRadius:m.from==='user'?'14px 14px 4px 14px':'4px 14px 14px 14px',background:m.from==='user'?'var(--t-500)':'var(--bg)',color:m.from==='user'?'#fff':'var(--ink)',font:'400 13px/1.5 var(--font)',whiteSpace:'pre-line'}}>{m.text}</div>
            </div>
          ))}
          {typing&&<div style={{display:'flex',gap:8,alignItems:'flex-end'}}><div style={{width:24,height:24,borderRadius:'50%',background:'var(--t-500)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',font:'700 8px/1 var(--font)',flexShrink:0}}>AI</div><div style={{padding:'12px 16px',borderRadius:'4px 14px 14px 14px',background:'var(--bg)',display:'flex',gap:4}}>{[0,1,2].map(i=><span key={i} style={{width:7,height:7,borderRadius:'50%',background:'var(--faint)',display:'block',animation:`dot 1.2s ${i*.2}s infinite`}}/>)}</div></div>}
        </div>
        <div style={{display:'flex',gap:5,padding:'8px 12px',overflowX:'auto',borderTop:'1px solid var(--line)'}}>
          {QUICK.map((q,i)=><button key={i} onClick={()=>send(q)} style={{whiteSpace:'nowrap',background:'var(--t-50)',border:'1px solid var(--t-200)',borderRadius:999,padding:'6px 11px',font:'500 11px/1 var(--font)',color:'var(--t-600)',cursor:'pointer',flexShrink:0}}>{q}</button>)}
        </div>
        {isCoach&&<div style={{padding:'10px 14px',borderTop:'1px solid var(--line)',background:'var(--t-50)',maxHeight:280,overflowY:'auto'}}>
          <div style={{font:'700 10px/1 var(--font)',color:'var(--t-600)',letterSpacing:'.6px',textTransform:'uppercase',marginBottom:8}}>Practice Focus</div>
          <select value={pFocus} onChange={e=>setPFocus(e.target.value)} style={{width:'100%',border:'1px solid var(--t-200)',borderRadius:8,padding:'9px 10px',font:'500 12px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none'}}>
            <option value="">Select focus…</option>
            {PFOCUS.map(f=><option key={f} value={f}>{f}</option>)}
          </select>
          {pFocus&&<div style={{marginTop:8}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:8}}>
              <input value={pSport} onChange={e=>setPSport(e.target.value)} placeholder="Sport" style={{border:'1px solid var(--t-200)',borderRadius:8,padding:'8px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none'}}/>
              <input value={pAge} onChange={e=>setPAge(e.target.value)} placeholder="Age Group" style={{border:'1px solid var(--t-200)',borderRadius:8,padding:'8px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none'}}/>
            </div>
            <input value={pPlayers} onChange={e=>setPPlayers(e.target.value)} placeholder="Players (e.g. 12)" style={{width:'100%',border:'1px solid var(--t-200)',borderRadius:8,padding:'8px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none',marginBottom:8,boxSizing:'border-box'}}/>
            <button onClick={()=>{setDrills({focus:pFocus,sport:pSport,age:pAge,list:buildDrills()});setOpenDrill(0);}} style={{width:'100%',background:'var(--t-500)',border:'none',borderRadius:10,padding:'11px',font:'700 12px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Generate Drill</button>
          </div>}
          {drills&&<div style={{marginTop:10}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:7}}>
              <div style={{font:'700 10px/1 var(--font)',color:'var(--t-600)',letterSpacing:'.6px',textTransform:'uppercase'}}>Recommended Drills</div>
              <button onClick={()=>{setDrills(null);setOpenDrill(null);}} style={{background:'none',border:'none',font:'700 9px/1 var(--font)',color:'var(--faint)',cursor:'pointer',padding:'2px 4px'}}>Clear</button>
            </div>
            <div style={{font:'400 10px/1.3 var(--font)',color:'var(--faint)',marginBottom:8}}>{drills.focus}{drills.sport?' · '+drills.sport:''}{drills.age?' · '+drills.age:''}</div>
            <div style={{display:'flex',flexDirection:'column',gap:7}}>
              {drills.list.map((d,i)=>(
                <div key={i} style={{background:'#fff',border:'1px solid var(--t-200)',borderRadius:10,overflow:'hidden'}}>
                  <div style={{padding:'10px 11px'}}>
                    <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:7}}>
                      <span style={{fontSize:15}}>{d.icon}</span>
                      <span style={{font:'700 12px/1.2 var(--font)',color:'var(--ink)'}}>{d.name}</span>
                    </div>
                    <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
                      {[['Focus',d.focus],['Time',d.time],['Players',d.players]].map(([k,v])=>(
                        <span key={k} style={{font:'500 9px/1 var(--font)',color:'var(--t-600)',background:'var(--t-50)',border:'1px solid var(--t-200)',borderRadius:5,padding:'4px 6px'}}><b style={{fontWeight:700}}>{k}:</b> {v}</span>
                      ))}
                    </div>
                  </div>
                  <button onClick={()=>setOpenDrill(openDrill===i?null:i)} style={{width:'100%',textAlign:'left',background:'var(--t-50)',border:'none',borderTop:'1px solid var(--t-200)',padding:'8px 11px',font:'700 10px/1 var(--font)',color:'var(--t-600)',cursor:'pointer',display:'flex',alignItems:'center',gap:5}}>
                    <span style={{display:'inline-block',transform:openDrill===i?'rotate(90deg)':'none',transition:'transform .18s'}}>▶</span>
                    {openDrill===i?'Hide Instructions':'View Instructions'}
                  </button>
                  {openDrill===i&&<ol style={{margin:0,padding:'9px 11px 11px 26px',display:'flex',flexDirection:'column',gap:5}}>
                    {d.steps.map((s,si)=>(<li key={si} style={{font:'400 11px/1.45 var(--font)',color:'var(--ink)'}}>{s}</li>))}
                  </ol>}
                </div>
              ))}
            </div>
          </div>}
        </div>}
        <div style={{display:'flex',gap:8,padding:'10px 12px 14px',borderTop:'1px solid var(--line)'}}>
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send(input)} placeholder={mode==='athlete'?'Ask about sleep, soreness, nutrition...':'Ask about medications, symptoms...'} style={{flex:1,border:'1px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
          <button onClick={()=>send(input)} style={{background:'var(--t-500)',border:'none',borderRadius:10,width:40,height:40,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0}}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── HOME TAB ─── */
function HomeTab({ onNav }) {
  const [goals, setGoals] = useState(GOALS.map(g=>({...g,days:[...g.days]})));
  const [meds, setMeds] = useState(MEDS);
  const [tipIdx, setTipIdx] = useState(0);
  const [dashCalDay, setDashCalDay] = useState(9);
  const [apptModal, setApptModal] = useState(false);
  const [viewAppt, setViewAppt] = useState(null);
  const [editAppt, setEditAppt] = useState(false);
  const [newAppt, setNewAppt] = useState({type:'',provider:'',time:'',loc:''});
  const openAppt = day=>{ setDashCalDay(day); const monthName='Jul'; const existing=APPOINTMENTS.find(a=>a.date.startsWith(monthName+' '+day+',')); if(existing){ setViewAppt(existing); setEditAppt(false); } else { setNewAppt({type:'',provider:'',time:'',loc:''}); setApptModal(true); } };
  const saveAppt = ()=>{ if(!newAppt.type.trim()) return; setApptModal(false); };
  const [medModal, setMedModal] = useState(false);
  const [newMed, setNewMed] = useState({name:'',dose:'',time:''});
  const saveMed = ()=>{ if(!newMed.name.trim()) return; setMeds(ms=>[...ms,{time:newMed.time.trim()||'9:00 AM',name:newMed.name.trim(),dose:newMed.dose.trim(),done:false}]); setNewMed({name:'',dose:'',time:''}); setMedModal(false); };
  const [mood, setMood] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [intention, setIntention] = useState('');
  const [goalsOpen, setGoalsOpen] = useState(true);
  const [expandedGoals, setExpandedGoals] = useState(()=>Object.fromEntries(GOALS.map(g=>[g.id,true])));
  const [motOpen, setMotOpen] = useState(false);
  const [nutOpen, setNutOpen] = useState(false);
  const [addingGoal, setAddingGoal] = useState(false);
  const [newGoalText, setNewGoalText] = useState('');
  const [aiGoals, setAiGoals] = useState(false);
  const AI_SUGGESTED = [
    { label:'Drink 8 glasses of water daily', reason:'Hydration supports metabolism & energy' },
    { label:'30 min walk, 5x per week', reason:'Improves cardiovascular health' },
    { label:'Eat at least 5 servings of fruits & veggies', reason:'Supports weight loss goal' },
    { label:'Track calories three times this week', reason:'Builds awareness of eating habits' },
    { label:'Sleep 7-8 hours each night', reason:'Improves recovery & mood' },
    { label:'Meditate for 10 minutes each morning', reason:'Reduces stress & cortisol' },
    { label:'Take medications at the same time each day', reason:'Improves medication adherence' },
    { label:'Stretch for 10 minutes before bed', reason:'Reduces muscle tension' },
  ];
  const addGoal = (label) => {
    if (!label || !label.trim()) return;
    setGoals(gs=>[...gs,{id:Date.now(),label,days:[false,false,false,false,false,false,false]}]);
    setNewGoalText('');
    setAddingGoal(false);
    setAiGoals(false);
  };
  const [nutSection, setNutSection] = useState(null);
  const [recCat, setRecCat] = useState(null);
  const [recMeal, setRecMeal] = useState('Breakfast');
  const [libCat, setLibCat] = useState(null);
  const [foodQ, setFoodQ] = useState('');
  const [foodRes, setFoodRes] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [loggedTo, setLoggedTo] = useState(null);
  const searchFood = () => {
    const q = foodQ.trim().toLowerCase(); if(!q) return;
    setAiBusy(true); setFoodRes(null); setLoggedTo(null);
    setTimeout(()=>{
      const hit = Object.keys(FOOD_DB).find(k=>q.includes(k));
      setFoodRes(hit?FOOD_DB[hit]:{name:foodQ.trim(),cal:210,protein:'8 g',carbs:'22 g',fat:'9 g',vitamins:'Varies by preparation'});
      setAiBusy(false);
    },700);
  };
  const [checkinOpen, setCheckinOpen] = useState(false);
  const MEALS0 = {breakfast:0,lunch:0,dinner:0,snacks:0};
  const [macros, setMacros] = useState([{name:'Calories',goal:1800,unit:'',step:50,meals:{...MEALS0},sel:null},{name:'Protein',goal:90,unit:'g',step:5,meals:{...MEALS0},sel:null},{name:'Fat',goal:60,unit:'g',step:5,meals:{...MEALS0},sel:null}]);
  const [newTrack, setNewTrack] = useState('');
  const addTrack = () => { const n=newTrack.trim(); if(!n) return; setMacros(ms=>[...ms,{name:n,goal:null,unit:'',step:1,meals:{...MEALS0},sel:null,custom:true}]); setNewTrack(''); };
  const toggleDay = (gi,di) => setGoals(gs=>gs.map((g,i)=>i===gi?{...g,days:g.days.map((d,j)=>j===di?!d:d)}:g));
  const doneMeds = meds.filter(m=>m.done).length;
  const totalCal = Object.values(macros[0].meals).reduce((a,b)=>a+b,0);
  const weekChecks = goals.reduce((a,g)=>a+g.days.filter(Boolean).length,0);
  const nextAppt = APPOINTMENTS[0];

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14,maxWidth:1320,width:'100%',margin:'0 auto'}}>
      {/* Summary stat row */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:12}}>
        {[
          {lbl:'Next Appointment', val:nextAppt.date.replace(', 2026',''), sub:nextAppt.type+' · '+nextAppt.time, nav:'scheduler'},
          {lbl:'Goal Check-ins', val:weekChecks+' / '+(goals.length*7), sub:'habits checked this week', nav:null},
          {lbl:'Nutrition Today', val:totalCal+' / 1800', sub:'calories logged · '+(macros[1].meals.breakfast+macros[1].meals.lunch+macros[1].meals.dinner+macros[1].meals.snacks)+'g protein', nav:null},
        ].map((st,i)=>(
          <div key={i} className="card" onClick={st.nav?()=>onNav(st.nav):undefined} style={{padding:'14px 16px',cursor:st.nav?'pointer':'default'}}>
            <div style={{font:'600 10px/1 var(--font)',color:'var(--t-500)',letterSpacing:'.8px',textTransform:'uppercase',marginBottom:8}}>{st.lbl}</div>
            <div style={{font:'700 20px/1 var(--font)',color:'var(--ink)',marginBottom:5}}>{st.val}</div>
            <div style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)'}}>{st.sub}</div>
          </div>
        ))}
      </div>
      {/* Today's Health — 3-col row */}
      <div style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',textTransform:'uppercase',padding:'2px 0 8px'}}>TODAY'S HEALTH</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:12,alignItems:'stretch'}}>
        {/* Left col: Medications + Health & Nutrition */}
        <div style={{display:'flex',flexDirection:'column',gap:12,height:'100%'}}>
          <div className="card" style={{flex:1,display:'flex',flexDirection:'column'}}>
        <div className="card-hdr"><span className="card-title">Health &amp; Nutrition</span></div>
        <div style={{display:'flex',flexDirection:'column',gap:10,flex:1,justifyContent:'space-between'}}>
          {[{key:'recipes',label:'Healthy Recipes',icon:'🥗'},{key:'tracker',label:'Nutrition Tracker',icon:'📊'},{key:'library',label:'Health Foods Library',icon:'📚'}].map(s=>(
            <div key={s.key} style={{border:'1px solid var(--t-100)',borderRadius:12,overflow:'hidden'}}>
            <div style={{display:'flex',flexDirection:'row',alignItems:'center',gap:12,padding:'12px 16px',width:'100%',boxSizing:'border-box',background:'var(--t-50)',borderBottom:'1px solid var(--t-100)'}}>
              <span style={{fontSize:22}}>{s.icon}</span>
              <span style={{font:'600 13px/1.3 var(--font)',color:'var(--t-600)'}}>{s.label}</span>
            </div>
            <div style={{padding:'4px 14px 14px',background:'#fff'}}>
          {s.key==='recipes' && (
            <div style={{marginTop:8}}>
              <div style={{font:'700 10px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',marginBottom:8}}>RECOMMENDED</div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {['High Protein','Heart Healthy','Low Carb'].map(c=>(
                  <button key={c} onClick={()=>setRecCat(recCat===c?null:c)} style={{font:'600 12px/1 var(--font)',color:recCat===c?'#fff':'var(--t-600)',background:recCat===c?'var(--t-500)':'var(--t-50)',border:'1px solid',borderColor:recCat===c?'var(--t-500)':'var(--t-100)',borderRadius:999,padding:'8px 14px',cursor:'pointer',transition:'all .14s'}}>{c}</button>
                ))}
              </div>
              {recCat && (
                <div style={{marginTop:12}}>
                  <div style={{font:'700 10px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',marginBottom:8}}>FILTER BY MEAL</div>
                  <div style={{display:'flex',gap:0,border:'1px solid var(--t-100)',borderRadius:10,overflow:'hidden'}}>
                    {['Breakfast','Lunch','Dinner','Snacks'].map((m,i)=>(
                      <button key={m} onClick={()=>setRecMeal(m)} style={{flex:1,font:'600 12px/1 var(--font)',color:recMeal===m?'#fff':'var(--t-600)',background:recMeal===m?'var(--t-500)':'#fff',border:'none',borderLeft:i>0?'1px solid var(--t-100)':'none',padding:'9px 0',cursor:'pointer',transition:'all .14s'}}>{m}</button>
                    ))}
                  </div>
                  <div style={{marginTop:10,display:'flex',flexDirection:'column'}}>
                    {(REC_RECIPES[recCat+'|'+recMeal]||[]).map((r,i)=>(
                      <div key={r.name} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 2px',borderTop:i>0?'1px solid var(--line)':'none'}}>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{font:'600 12.5px/1.2 var(--font)',color:'var(--ink)',marginBottom:3}}>{r.name}</div>
                          <div style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>{r.cal} cal · ⏱ {r.time}</div>
                        </div>
                        <button style={{flexShrink:0,font:'600 11px/1 var(--font)',color:'var(--t-600)',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:8,padding:'7px 10px',cursor:'pointer'}}>View Recipe</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {s.key==='tracker' && (
            <div style={{marginTop:8}}>
              {macros.map((m,i)=>{const tot=Object.values(m.meals).reduce((a,b)=>a+b,0);return(
                <div key={m.name+i} style={{padding:'10px 0',borderTop:i>0?'1px solid var(--line)':'none'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
                    <span style={{font:'600 13px/1 var(--font)',color:'var(--ink)'}}>{m.name}</span>
                    <span style={{display:'flex',alignItems:'center',gap:6}}>
                      <span style={{font:'700 12px/1 var(--font)',color:'var(--t-500)'}}>{tot}{m.unit}{m.goal?' / '+m.goal+m.unit:''}</span>
                      {m.custom&&<button onClick={()=>setMacros(ms=>ms.filter((_,j)=>j!==i))} style={{background:'none',border:'none',cursor:'pointer',font:'400 13px/1 var(--font)',color:'var(--faint)',padding:0}}>×</button>}
                    </span>
                  </div>
                  {m.goal&&<div style={{background:'var(--line)',borderRadius:99,height:6,marginBottom:8}}><div style={{background:'var(--t-400)',height:'100%',borderRadius:99,width:Math.min(tot/m.goal*100,100)+'%',transition:'width .3s'}}/></div>}
                  <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                    {['breakfast','lunch','dinner','snacks'].map(ml=>(
                      <button key={ml} onClick={()=>setMacros(ms=>ms.map((x,j)=>j===i?{...x,sel:x.sel===ml?null:ml}:x))} style={{font:'600 11px/1 var(--font)',color:m.sel===ml?'#fff':'var(--t-600)',background:m.sel===ml?'var(--t-500)':'var(--t-50)',border:'1px solid',borderColor:m.sel===ml?'var(--t-500)':'var(--t-100)',borderRadius:999,padding:'5px 9px',cursor:'pointer',textTransform:'capitalize',transition:'all .14s'}}>{ml}</button>
                    ))}
                  </div>
                  {m.sel&&(
                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:8,background:'var(--bg)',borderRadius:8,padding:'7px 10px'}}>
                      <span style={{font:'500 12px/1 var(--font)',color:'var(--ink)',textTransform:'capitalize'}}>{m.sel}</span>
                      <div style={{display:'flex',alignItems:'center',gap:7}}>
                        <button onClick={()=>setMacros(ms=>ms.map((x,j)=>j===i?{...x,meals:{...x.meals,[m.sel]:Math.max(0,x.meals[m.sel]-x.step)}}:x))} style={{background:'var(--line)',border:'none',borderRadius:6,width:24,height:24,cursor:'pointer',font:'700 14px/1 var(--font)',color:'var(--ink)'}}>−</button>
                        <span style={{font:'600 13px/1 var(--font)',color:'var(--ink)',width:44,textAlign:'center'}}>{m.meals[m.sel]}{m.unit}</span>
                        <button onClick={()=>setMacros(ms=>ms.map((x,j)=>j===i?{...x,meals:{...x.meals,[m.sel]:x.meals[m.sel]+x.step}}:x))} style={{background:'var(--t-500)',border:'none',borderRadius:6,width:24,height:24,cursor:'pointer',font:'700 14px/1 var(--font)',color:'#fff'}}>+</button>
                      </div>
                    </div>
                  )}
                </div>
              );})}
              <div style={{display:'flex',gap:6,marginTop:10}}>
                <input value={newTrack} onChange={e=>setNewTrack(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTrack()} placeholder="Track something else, e.g. Water (cups)"
                  style={{flex:1,border:'1.5px solid var(--t-100)',borderRadius:9,padding:'8px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none'}}/>
                <button onClick={addTrack} style={{font:'600 12px/1 var(--font)',color:'#fff',background:'var(--t-500)',border:'none',borderRadius:9,padding:'0 14px',cursor:'pointer'}}>Add</button>
              </div>
            </div>
          )}
          {s.key==='library' && (
            <div style={{marginTop:8,display:'flex',flexDirection:'column',gap:6}}>
              {FOOD_CATS.map(c=>(
                <div key={c.name} className="food-cat" style={{border:'1px solid',borderColor:libCat===c.name?'var(--t-400)':'var(--t-100)',borderRadius:10,padding:'10px 12px',cursor:'pointer',transition:'all .14s',background:libCat===c.name?'var(--t-50)':'transparent'}} onClick={()=>{setLibCat(libCat===c.name?null:c.name);setFoodQ('');setFoodRes(null);setLoggedTo(null);}}>
                  <div style={{display:'flex',alignItems:'center',gap:10}}>
                    <span style={{fontSize:18,flexShrink:0}}>{c.icon}</span>
                    <span style={{font:'600 12.5px/1.2 var(--font)',color:'var(--ink)'}}>{c.name}</span>
                    <span style={{marginLeft:'auto',font:'700 12px/1 var(--font)',color:'var(--faint)',transform:libCat===c.name?'rotate(180deg)':'none',transition:'transform .14s'}}>▾</span>
                  </div>
                  <div className="food-cat-ex" style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',paddingLeft:28}}>{c.examples}</div>
                  {libCat===c.name && (
                    <div onClick={e=>e.stopPropagation()} style={{marginTop:10,cursor:'default'}}>
                      <div style={{display:'flex',gap:6}}>
                        <input value={foodQ} onChange={e=>setFoodQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&searchFood()} placeholder="✨ Ask AI — enter a food, e.g. fish"
                          style={{flex:1,border:'1.5px solid var(--t-100)',borderRadius:9,padding:'8px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none'}}/>
                        <button onClick={searchFood} style={{font:'600 12px/1 var(--font)',color:'#fff',background:'var(--t-500)',border:'none',borderRadius:9,padding:'0 14px',cursor:'pointer'}}>Search</button>
                      </div>
                      {aiBusy && <div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginTop:8}}>✨ AI is analyzing nutrition facts…</div>}
                      {foodRes && (
                        <div style={{marginTop:10,background:'#fff',border:'1px solid var(--t-100)',borderRadius:10,padding:'10px 12px'}}>
                          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                            <span style={{font:'600 12.5px/1.2 var(--font)',color:'var(--ink)'}}>{foodRes.name}</span>
                            <span style={{font:'700 12px/1 var(--font)',color:'var(--t-500)'}}>{foodRes.cal} cal</span>
                          </div>
                          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6,marginBottom:8}}>
                            {[['Protein',foodRes.protein],['Carbs',foodRes.carbs],['Fat',foodRes.fat]].map(([k,v])=>(
                              <div key={k} style={{background:'var(--bg)',borderRadius:8,padding:'7px 8px',textAlign:'center'}}>
                                <div style={{font:'700 12px/1 var(--font)',color:'var(--ink)',marginBottom:3}}>{v}</div>
                                <div style={{font:'400 10px/1 var(--font)',color:'var(--faint)'}}>{k}</div>
                              </div>
                            ))}
                          </div>
                          <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginBottom:10}}>Vitamins &amp; nutrients: {foodRes.vitamins}</div>
                          {loggedTo
                            ? <div style={{font:'600 12px/1 var(--font)',color:'#10b981'}}>✓ Logged {foodRes.cal} cal to {loggedTo}</div>
                            : <div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}>
                                <span style={{font:'600 11px/1 var(--font)',color:'var(--ink)'}}>Log to:</span>
                                {['breakfast','lunch','dinner','snacks'].map(ml=>(
                                  <button key={ml} onClick={()=>{setMacros(ms=>ms.map(x=>{const add=x.name==='Calories'?foodRes.cal:x.name==='Protein'?(parseInt(foodRes.protein)||0):x.name==='Fat'?(parseInt(foodRes.fat)||0):0;return add?{...x,meals:{...x.meals,[ml]:x.meals[ml]+add}}:x;}));setLoggedTo(ml);}} style={{font:'600 11px/1 var(--font)',color:'var(--t-600)',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:999,padding:'6px 10px',cursor:'pointer',textTransform:'capitalize'}}>{ml}</button>
                                ))}
                              </div>}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
            </div>
            </div>
          ))}
        </div>
      </div>
        </div>
        {/* Middle col: Medications + Upcoming Appointments */}
        <div style={{display:'flex',flexDirection:'column',gap:12,height:'100%'}}>
        <div className="card">
          <div className="card-hdr">
            <span className="card-title">Today's Medications</span>
            <button className="btn btn-teal btn-sm" onClick={()=>setMedModal(true)}>+ Add Medication</button>
          </div>
          {medModal && (
          <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setMedModal(false)}>
            <div style={{background:'var(--surface)',borderRadius:18,padding:24,width:380,maxWidth:'90vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',position:'relative'}} onClick={e=>e.stopPropagation()}>
              <button onClick={()=>setMedModal(false)} style={{position:'absolute',top:14,right:14,background:'none',border:'none',cursor:'pointer',font:'500 17px/1 var(--font)',color:'var(--faint)'}}>✕</button>
              <div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)',marginBottom:16}}>Add Medication</div>
              <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:16}}>
                {[{label:'Medication Name',key:'name',ph:'e.g. Lisinopril'},{label:'Dose',key:'dose',ph:'e.g. 10 mg'},{label:'Time',key:'time',ph:'e.g. 8:00 AM'}].map(f=>(
                  <div key={f.key}>
                    <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>{f.label}</div>
                    <input value={newMed[f.key]} onChange={e=>setNewMed(n=>({...n,[f.key]:e.target.value}))} placeholder={f.ph}
                      style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
                  </div>
                ))}
              </div>
              <div style={{display:'flex',gap:8}}>
                <button className="btn btn-outline" style={{flex:1}} onClick={()=>setMedModal(false)}>Cancel</button>
                <button className="btn btn-teal" style={{flex:1}} onClick={saveMed}>Save Medication</button>
              </div>
            </div>
          </div>
          )}
          <div className="med-count">{doneMeds} / {meds.length} <span>doses taken today</span></div>
          <div className="med-bar-track"><div className="med-bar-fill" style={{width:(doneMeds/meds.length*100)+'%'}}/></div>
          {meds.map((m,i)=>(
            <div key={i} className="med-row" onClick={()=>setMeds(ms=>ms.map((x,j)=>j===i?{...x,done:!x.done}:x))} style={{cursor:'pointer'}}>
              <div className={`med-check${m.done?' done':''}`}>{m.done&&<CheckIcon/>}</div>
              <span className="med-time">{m.time}</span>
              <span className="med-name"><strong>{m.name}</strong> {m.dose}</span>
            </div>
          ))}
        </div>
        {/* Upcoming Appointments (from Scheduler) */}
        <div className="card">
          <div className="card-hdr">
            <span className="card-title">Upcoming Appointments</span>
          </div>
          {APPOINTMENTS.slice(0,3).map(a=>(
            <div key={a.id} onClick={()=>{setViewAppt(a);setEditAppt(false);}} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'10px 0',borderTop:a.id===APPOINTMENTS[0].id?'none':'1px solid var(--line)',cursor:'pointer'}}>
              <div className="appt-icon" style={{flexShrink:0}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--t-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{font:'700 12.5px/1.2 var(--font)',color:'var(--ink)',marginBottom:2}}>{a.type}</div>
                <div style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)'}}>{a.provider}</div>
                <div style={{font:'600 11px/1 var(--font)',color:'var(--t-500)',marginTop:3}}>{a.date} · {a.time}</div>
              </div>
            </div>
          ))}
          {viewAppt && (
          <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setViewAppt(null)}>
            <div style={{background:'var(--surface)',borderRadius:18,padding:24,width:380,maxWidth:'90vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',position:'relative'}} onClick={e=>e.stopPropagation()}>
              <button onClick={()=>setViewAppt(null)} style={{position:'absolute',top:14,right:14,background:'none',border:'none',cursor:'pointer',font:'500 17px/1 var(--font)',color:'var(--faint)'}}>✕</button>
              <div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>{editAppt?'Edit Appointment':'Appointment Details'}</div>
              <div style={{font:'500 12px/1 var(--font)',color:'var(--t-500)',marginBottom:16}}>{viewAppt.status==='confirmed'?'✓ Confirmed':viewAppt.status}</div>
              {editAppt ? (
                <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:16}}>
                  {[{label:'Appointment Type',key:'type'},{label:'Provider',key:'provider'},{label:'Date',key:'date'},{label:'Time',key:'time'},{label:'Location',key:'location'}].map(f=>(
                    <div key={f.key}>
                      <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>{f.label}</div>
                      <input value={viewAppt[f.key]} onChange={e=>setViewAppt(v=>({...v,[f.key]:e.target.value}))}
                        style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:16}}>
                  {[['Type',viewAppt.type],['Provider',viewAppt.provider],['Date',viewAppt.date],['Time',viewAppt.time],['Location',viewAppt.location]].map(([k,v])=>(
                    <div key={k} style={{display:'flex',justifyContent:'space-between',gap:12,padding:'8px 0',borderBottom:'1px solid var(--line)'}}>
                      <span style={{font:'600 12px/1 var(--font)',color:'var(--faint)'}}>{k}</span>
                      <span style={{font:'500 13px/1.3 var(--font)',color:'var(--ink)',textAlign:'right'}}>{v}</span>
                    </div>
                  ))}
                </div>
              )}
              <div style={{display:'flex',gap:8}}>
                {editAppt
                  ? <><button className="btn btn-outline" style={{flex:1}} onClick={()=>setEditAppt(false)}>Cancel</button>
                    <button className="btn btn-teal" style={{flex:1}} onClick={()=>{setEditAppt(false);setViewAppt(null);}}>Save Changes</button></>
                  : <><button className="btn btn-outline" style={{flex:1}} onClick={()=>setViewAppt(null)}>Close</button>
                    <button className="btn btn-teal" style={{flex:1}} onClick={()=>setEditAppt(true)}>Edit</button></>}
              </div>
            </div>
          </div>
          )}
        </div>
        {/* Mini calendar */}
        <div className="card" style={{flex:1,display:'flex',flexDirection:'column'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
            <span style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>July 2026</span>
            <div style={{display:'flex',gap:8}}>
              <button style={{background:'none',border:'none',color:'var(--faint)',cursor:'pointer',fontSize:18}}>‹</button>
              <button style={{background:'none',border:'none',color:'var(--faint)',cursor:'pointer',fontSize:18}}>›</button>
            </div>
          </div>
          <div className="cal-grid" style={{marginBottom:6}}>
            {CAL_DAYS.map(d=><div key={d} style={{textAlign:'center',font:'600 10px/1 var(--font)',color:'var(--faint)',padding:'4px 0'}}>{d}</div>)}
          </div>
          {CAL_DATES.map((week,wi)=>(
            <div key={wi} className="cal-grid">
              {week.map((day,di)=>(
                <button key={di} onClick={()=>day&&openAppt(day)} style={{aspectRatio:'1'}}
                  className={`cal-cell${day===9?' today':''}${day===dashCalDay&&day!==9?' sel':''}${APPT_DATES[day]?' has-appt':''}`}>
                  {day||''}
                </button>
              ))}
            </div>
          ))}
          {apptModal && (
          <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setApptModal(false)}>
            <div style={{background:'var(--surface)',borderRadius:18,padding:24,width:380,maxWidth:'90vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',position:'relative'}} onClick={e=>e.stopPropagation()}>
              <button onClick={()=>setApptModal(false)} style={{position:'absolute',top:14,right:14,background:'none',border:'none',cursor:'pointer',font:'500 17px/1 var(--font)',color:'var(--faint)'}}>✕</button>
              <div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>Add Appointment</div>
              <div style={{font:'500 12px/1 var(--font)',color:'var(--t-500)',marginBottom:16}}>July {dashCalDay}, 2026</div>
              <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:16}}>
                {[{label:'Appointment Type',key:'type',ph:'e.g. Annual Physical'},{label:'Provider',key:'provider',ph:'e.g. Dr. Chen'},{label:'Time',key:'time',ph:'e.g. 10:30 AM'},{label:'Location',key:'loc',ph:'e.g. Baptist Health, Miami FL'}].map(f=>(
                  <div key={f.key}>
                    <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>{f.label}</div>
                    <input value={newAppt[f.key]} onChange={e=>setNewAppt(n=>({...n,[f.key]:e.target.value}))} placeholder={f.ph}
                      style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
                  </div>
                ))}
              </div>
              <div style={{display:'flex',gap:8}}>
                <button className="btn btn-outline" style={{flex:1}} onClick={()=>setApptModal(false)}>Cancel</button>
                <button className="btn btn-teal" style={{flex:1}} onClick={saveAppt}>Add Appointment</button>
              </div>
            </div>
          </div>
          )}
        </div>
        </div>
        {/* Right col: Check-In & Motivation + Weekly Wellness Goals */}
        <div style={{display:'flex',flexDirection:'column',gap:12,height:'100%'}}>
        <div className="card">
          <div className="card-hdr">
            <span className="card-title">Check-In &amp; Motivation</span>
            <div style={{display:'flex',alignItems:'center',gap:6}}>
              <button className="mot-arrow" onClick={()=>setTipIdx(i=>(i-1+TIPS.length)%TIPS.length)}>‹</button>
              {TIPS.map((_,i)=><button key={i} className={`mot-dot${tipIdx===i?' on':''}`} onClick={()=>setTipIdx(i)}/>)}
              <button className="mot-arrow" onClick={()=>setTipIdx(i=>(i+1)%TIPS.length)}>›</button>
            </div>
          </div>
          <div style={{background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:10,padding:'10px 12px',marginBottom:12}}>
            <div className="mot-eyebrow">WELLNESS TIP</div>
            <div className="mot-quote" style={{marginBottom:8}}>{TIPS[tipIdx].quote}</div>
            <div className="mot-tip"><span style={{fontSize:14}}>💡</span><span className="mot-tip-text">{TIPS[tipIdx].tip}</span></div>
          </div>
          <p style={{font:'600 13px/1 var(--font)',color:'var(--ink)',marginBottom:10}}>How are you feeling today?</p>
          <div className="mood-row">
            {['😫','😐','😊','😁'].map((e,i)=><button key={i} className={`mood-btn${mood===i?' on':''}`} onClick={()=>setMood(i)}>{e}</button>)}
          </div>
          <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:7}}>Energy Level</div>
          <div className="energy-row">
            {['Low','Moderate','High'].map(e=><button key={e} className={`energy-btn${energy===e?' on':''}`} onClick={()=>setEnergy(e)}>{e}</button>)}
          </div>
          <input placeholder="Today's intention…" value={intention} onChange={e=>setIntention(e.target.value)}
            style={{width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'9px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
        </div>
        {/* Weekly Wellness Goals */}
      <div className="card" style={{padding:0,boxSizing:'border-box',flex:1}}>
        <div style={{padding:'14px 16px 10px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <span className="card-title">Weekly Wellness Goals</span>
          <button onClick={()=>setGoalsOpen(o=>!o)} style={{background:'none',border:'none',cursor:'pointer',font:'500 14px/1 var(--font)',color:'var(--t-500)'}}>{goalsOpen?'∧':'∨'}</button>
        </div>
        {goalsOpen && <>
          {/* Current Goal Banner */}
          <div style={{margin:'0 12px 10px',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:10,padding:'10px 12px'}}>
            <div style={{font:'700 9px/1 var(--font)',color:'var(--t-500)',letterSpacing:1,textTransform:'uppercase',marginBottom:4}}>CURRENT GOAL</div>
            <div style={{font:'700 16px/1.2 var(--font)',color:'var(--ink)'}}>Lose 5 lbs</div>
            <div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginTop:2}}>AI-recommended habits below</div>
          </div>
          {/* Goal list */}
          <div style={{padding:'0 0 8px'}}>
            {goals.map((g,gi)=>{
              const done = g.days.filter(Boolean).length;
              const expanded = !!expandedGoals[g.id];
              return (
                <div key={g.id} style={{borderTop:'1px solid var(--line)'}}>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'11px 16px',cursor:'pointer'}} onClick={()=>setExpandedGoals(prev=>({...prev,[g.id]:!prev[g.id]}))}>
                    <span style={{font:'500 13px/1.3 var(--font)',color:'var(--ink)',flex:1}}>{g.label}</span>
                    <span style={{font:'700 12px/1 var(--font)',color:'var(--t-500)',marginRight:8}}>{done}/7</span>
                    <span style={{font:'500 12px/1 var(--font)',color:'var(--faint)'}}>{expanded?'∧':'∨'}</span>
                  </div>
                  {expanded && (
                    <div style={{padding:'0 16px 12px'}}>
                      <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4}}>
                        {['S','M','T','W','T','F','S'].map((d,di)=>(
                          <div key={di} style={{textAlign:'center'}}>
                            <div style={{font:'500 10px/1 var(--font)',color:'var(--faint)',marginBottom:4}}>{d}</div>
                            <button onClick={e=>{e.stopPropagation();const ng=[...goals];ng[gi]={...ng[gi],days:[...ng[gi].days]};ng[gi].days[di]=!ng[gi].days[di];setGoals(ng);}}
                              style={{width:'100%',maxWidth:28,height:28,borderRadius:7,border:'1.5px solid var(--line)',background:g.days[di]?'var(--t-100)':'var(--bg)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto'}}>
                              {g.days[di]&&<span style={{color:'var(--t-600)',fontSize:14}}>✓</span>}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {goals.length===0&&<div style={{padding:'12px 16px',font:'400 12px/1 var(--font)',color:'var(--faint)'}}>No goals yet.</div>}
          </div>
          {/* AI chip */}
          <div style={{padding:'8px 12px',borderTop:'1px solid var(--line)',display:'flex',alignItems:'center',gap:6}}>
            <button onClick={()=>setAiGoals(a=>!a)} style={{flex:1,background:'var(--t-50)',border:'1.5px solid var(--t-200)',borderRadius:10,padding:'8px 12px',font:'500 12px/1 var(--font)',color:'var(--t-600)',cursor:'pointer',textAlign:'left'}}>
              ✨ AI-recommended habits for → <strong>Lose 5 lbs</strong> ▾
            </button>
          </div>
          {aiGoals && (
            <div style={{padding:'0 12px 10px',display:'flex',flexDirection:'column',gap:4}}>
              {AI_SUGGESTED.map((s,i)=>{
                const already=goals.find(g=>g.label===s.label);
                return (
                  <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 10px',background:'var(--t-50)',borderRadius:8}}>
                    <div style={{flex:1}}>
                      <div style={{font:'500 12px/1.3 var(--font)',color:'var(--t-600)'}}>{s.label}</div>
                    </div>
                    {already
                      ? <span style={{font:'600 10px/1 var(--font)',color:'var(--t-600)',background:'var(--t-100)',borderRadius:999,padding:'4px 9px'}}>✓ Added</span>
                      : <button onClick={()=>setGoals(prev=>[...prev,{id:Date.now(),label:s.label,days:Array(7).fill(false)}])} style={{background:'var(--t-500)',border:'none',borderRadius:8,padding:'5px 10px',font:'600 10px/1 var(--font)',color:'#fff',cursor:'pointer'}}>+ Add</button>
                    }
                  </div>
                );
              })}
            </div>
          )}
          {/* Add habit button */}
          <div style={{padding:'0 12px 12px'}}>
            <button onClick={()=>setAddingGoal(a=>!a)} style={{width:'100%',border:'1.5px dashed var(--t-300)',borderRadius:10,padding:'10px',font:'500 12px/1 var(--font)',color:'var(--t-500)',background:'none',cursor:'pointer'}}>+ Add your own habit</button>
            {addingGoal && (
              <div style={{marginTop:8,display:'flex',gap:6}}>
                <input value={newGoalText} onChange={e=>setNewGoalText(e.target.value)} placeholder="e.g. Meditate 10 min daily" style={{flex:1,border:'1.5px solid var(--line)',borderRadius:8,padding:'8px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
                <button onClick={()=>{if(newGoalText.trim()){setGoals(prev=>[...prev,{id:Date.now(),label:newGoalText.trim(),days:Array(7).fill(false)}]);setNewGoalText('');setAddingGoal(false);}}} style={{background:'var(--t-500)',border:'none',borderRadius:8,padding:'8px 12px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Add</button>
              </div>
            )}
          </div>
        </>}
      </div>
        </div>
      </div>
    </div>
  );
}

/* ─── SCHEDULER TAB ─── */
function SchedulerTab() {
  const [calDay, setCalDay] = useState(9);
  const [selected, setSelected] = useState(null);
  const STATUS_COLOR = { confirmed:"#10b981", pending:"#f59e0b", reminder:"#3b82f6" };
  const STATUS_BG    = { confirmed:"#d1fae5", pending:"#fef3c7", reminder:"#dbeafe" };

  if (selected) return (
    <div className="card">
      <button style={{background:'none',border:'none',color:'var(--t-500)',font:'500 13px/1 var(--font)',cursor:'pointer',marginBottom:14,display:'flex',alignItems:'center',gap:4}} onClick={()=>setSelected(null)}>← Back to Scheduler</button>
      <div style={{display:'flex',gap:12,alignItems:'flex-start',marginBottom:14}}>
        <div className="appt-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--t-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
        <div><div style={{font:'700 18px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>{selected.type}</div><div style={{font:'400 13px/1 var(--font)',color:'var(--faint)'}}>{selected.provider}</div></div>
      </div>
      {[['Date',selected.date],['Time',selected.time],['Location',selected.location],['Status',selected.status]].map(([k,v])=>(
        <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'11px 0',borderTop:'1px solid var(--line)'}}>
          <span style={{font:'500 12px/1 var(--font)',color:'var(--faint)'}}>{k}</span>
          <span style={{font:'500 13px/1 var(--font)',color:'var(--ink)',textTransform:'capitalize'}}>{v}</span>
        </div>
      ))}
      <div style={{display:'flex',gap:8,marginTop:16}}>
        <button className="btn btn-teal" style={{flex:1}}>Confirm</button>
        <button className="btn btn-outline" style={{flex:1}}>Reschedule</button>
      </div>
    </div>
  );

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div className="two-col">
        {/* Mini Calendar */}
        <div className="card">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
            <span style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>July 2026</span>
            <div style={{display:'flex',gap:8}}>
              <button style={{background:'none',border:'none',color:'var(--faint)',cursor:'pointer',fontSize:18}}>‹</button>
              <button style={{background:'none',border:'none',color:'var(--faint)',cursor:'pointer',fontSize:18}}>›</button>
            </div>
          </div>
          <div className="cal-grid" style={{marginBottom:6}}>
            {CAL_DAYS.map(d=><div key={d} style={{textAlign:'center',font:'600 10px/1 var(--font)',color:'var(--faint)',padding:'4px 0'}}>{d}</div>)}
          </div>
          {CAL_DATES.map((week,wi)=>(
            <div key={wi} className="cal-grid">
              {week.map((day,di)=>(
                <button key={di} onClick={()=>day&&setCalDay(day)}
                  className={`cal-cell${day===9?' today':''}${day===calDay&&day!==9?' sel':''}${APPT_DATES[day]?' has-appt':''}`}>
                  {day||''}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Appointments */}
        <div className="card">
          <div className="card-hdr">
            <span className="card-title">Upcoming Appointments</span>
            <button className="btn btn-teal btn-sm">+ Add</button>
          </div>
          {APPOINTMENTS.map(a=>(
            <div key={a.id} className="appt-row" onClick={()=>setSelected(a)}>
              <div className="appt-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--t-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
              <div style={{flex:1}}>
                <div className="appt-title">{a.type}</div>
                <div className="appt-sub">{a.provider}</div>
                <div className="appt-time-txt">{a.date} · {a.time}</div>
              </div>
              <span className="status-pill" style={{background:STATUS_BG[a.status],color:STATUS_COLOR[a.status]}}>{a.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Medication Schedule */}
      <div className="card">
        <div className="card-hdr">
          <span className="card-title">Medication Schedule</span>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-teal btn-sm">+ Add Medication</button>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:0}}>
          {MED_SCHEDULE.map((slot,i)=>(
            <div key={i} className="med-slot" style={{paddingRight:i<2?16:0,borderRight:i<2?'1px solid var(--line)':'none',paddingLeft:i>0?16:0}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                <div style={{font:'600 13px/1 var(--font)',color:'var(--t-500)'}}>{slot.time}</div>
                <button onClick={()=>alert('Reminder set for '+slot.time)} style={{display:'flex',alignItems:'center',gap:5,background:'var(--t-50)',border:'1px solid var(--t-200)',borderRadius:999,padding:'5px 10px',font:'500 11px/1 var(--font)',color:'var(--t-600)',cursor:'pointer'}}>🔔 Reminder</button>
              </div>
              {slot.meds.map((m,j)=>(
                <div key={j} style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                  <div style={{width:7,height:7,borderRadius:'50%',background:'var(--t-400)',flexShrink:0}}/>
                  <span style={{font:'400 13px/1 var(--font)',color:'var(--ink)'}}>{m}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

/* ─── COMMUNITY TAB ─── */
function CommunityTab({mode, athId, fixedSrc}) {
  const [zip, setZip] = useState('');
  const [src, setSrc] = useState(fixedSrc||'both');
  useStore();
  const CATS = [
    { key:'all', label:'All' },
    { key:'coaching', label:'🏈 Coaching & Education' },
    { key:'youth', label:'🏃 Youth Sports Events' },
    { key:'athlete', label:'💪 Athlete Development' },
    { key:'health', label:'❤️ Health & Safety' },
    { key:'team', label:'🤝 Team & Community' },
    { key:'recruiting', label:'🎓 Recruiting & Growth' },
    { key:'league', label:'🏆 League Information' },
    { key:'research', label:'🔬 Research & Trials' },
    { key:'cycling', label:'🚴 Cycling & Endurance' },
  ];
  const ALL_EVENTS = [
    {id:1,cat:'coaching',title:'Coaching Certification Course',date:'Jul 22',time:'9:00 AM',loc:'Rec Center A',going:18,desc:'NFHS Level 1 certification — open to all coaches.'},
    {id:2,cat:'coaching',title:'CPR / First Aid Class',date:'Jul 25',time:'10:00 AM',loc:'Community Health Hub',going:24,desc:'Hands-on training for coaches and parents.'},
    {id:3,cat:'coaching',title:'Concussion Awareness Training',date:'Aug 1',time:'6:00 PM',loc:'Online (Zoom)',going:41,desc:'Mandatory for all youth sports coaches this season.'},
    {id:4,cat:'coaching',title:'Coaching Workshop & Seminar',date:'Aug 8',time:'8:30 AM',loc:'Sports Complex B',going:12,desc:'Practical strategies for motivating youth athletes.'},
    {id:5,cat:'youth',title:'Summer Skills Combine',date:'Jul 28',time:'8:00 AM',loc:'Bayfront Field',going:67,desc:'Open combine for athletes ages 10–18.'},
    {id:6,cat:'youth',title:'Youth League Registration Deadline',date:'Jul 30',time:'11:59 PM',loc:'Online',going:0,desc:'Register before the deadline to secure your spot.'},
    {id:7,cat:'youth',title:'Open Gym Session',date:'Aug 3',time:'3:00 PM',loc:'Central High Gym',going:22,desc:'Drop-in session, no registration required.'},
    {id:8,cat:'youth',title:'Summer Sports Camp',date:'Aug 5',time:'7:30 AM',loc:'Park District Fields',going:88,desc:'Week-long camp covering fundamentals and teamwork.'},
    {id:9,cat:'athlete',title:'Speed & Agility Clinic',date:'Jul 24',time:'4:00 PM',loc:'Track & Field Complex',going:30,desc:'Improve your 40-yard dash and lateral quickness.'},
    {id:10,cat:'athlete',title:'Strength & Conditioning Workshop',date:'Aug 2',time:'9:00 AM',loc:'Weight Room C',going:15,desc:'Periodization and off-season programming for athletes.'},
    {id:11,cat:'athlete',title:'Sports Performance Testing Day',date:'Aug 9',time:'8:00 AM',loc:'Athletic Center',going:44,desc:'Vertical jump, sprint, and strength benchmarks recorded.'},
    {id:12,cat:'health',title:'Free Sports Physicals',date:'Jul 26',time:'10:00 AM',loc:'Community Clinic',going:55,desc:'Required physicals provided at no cost for student athletes.'},
    {id:13,cat:'health',title:'Injury Prevention Workshop',date:'Aug 4',time:'5:30 PM',loc:'Sports Medicine Center',going:20,desc:'Learn proper warm-up, cool-down, and injury prevention.'},
    {id:14,cat:'health',title:'Hydration & Nutrition Session',date:'Aug 7',time:'6:00 PM',loc:'Rec Center B',going:33,desc:'Sports dietitian covers fueling for performance.'},
    {id:15,cat:'health',title:'Mental Wellness Presentation',date:'Aug 12',time:'6:30 PM',loc:'Community Hall',going:49,desc:'For athletes and parents — managing pressure and anxiety.'},
    {id:16,cat:'team',title:'Equipment Donation Drive',date:'Jul 21',time:'All day',loc:'Drop-off at Rec Center',going:0,desc:'Gently used gear accepted for youth programs.'},
    {id:17,cat:'team',title:'Team Fundraising Event',date:'Aug 10',time:'12:00 PM',loc:'Riverside Park',going:72,desc:'Annual cookout fundraiser — all proceeds go to travel fees.'},
    {id:18,cat:'team',title:'Parent Information Night',date:'Aug 15',time:'7:00 PM',loc:'Central High Auditorium',going:38,desc:'Season schedule, expectations, and volunteer sign-ups.'},
    {id:19,cat:'recruiting',title:'College Recruiting Showcase',date:'Aug 16',time:'9:00 AM',loc:'University Stadium',going:95,desc:'College coaches from 12 schools will be in attendance.'},
    {id:20,cat:'recruiting',title:'NCAA Eligibility Workshop',date:'Aug 18',time:'4:00 PM',loc:'Online (Zoom)',going:28,desc:'Understand GPA requirements, amateurism, and registration.'},
    {id:21,cat:'recruiting',title:'Scholarship Information Session',date:'Aug 20',time:'6:30 PM',loc:'Rec Center A',going:34,desc:'Athletic and academic scholarship options explained.'},
    {id:22,cat:'league',title:'Schedule Release — Fall Season',date:'Aug 1',time:'12:00 PM',loc:'Online',going:0,desc:'Fall season game schedule posted to the league portal.'},
    {id:23,cat:'league',title:'Coach Meeting — Rule Changes',date:'Aug 6',time:'6:00 PM',loc:'League HQ',going:14,desc:'New officiating rules and updated safety protocols.'},
    {id:24,cat:'league',title:'Tournament Bracket Release',date:'Aug 14',time:'9:00 AM',loc:'Online',going:0,desc:'Playoff brackets posted — check your team matchup.'},
    {id:25,cat:'research',title:'Youth Athlete Health Study — Enrollment',date:'Aug 11',time:'10:00 AM',loc:'University Research Center',going:19,desc:'Ongoing study on training load and recovery in youth athletes. Open enrollment for ages 12–18.'},
    {id:26,cat:'research',title:'Wearable Fitness Tracker Trial',date:'Aug 17',time:'2:00 PM',loc:'Online (Zoom)',going:26,desc:'Participate in a 6-week trial testing wearable trackers for activity and sleep monitoring.'},
    {id:28,cat:'cycling',title:'Weekly Community Group Ride',date:'Jul 23',time:'6:30 PM',loc:'Riverside Trailhead',going:34,desc:'No-drop social ride, 25 miles at 16 to 18 mph. All levels welcome.'},
    {id:29,cat:'cycling',title:'Bike Safety & Maintenance Clinic',date:'Jul 29',time:'10:00 AM',loc:'Community Bike Shop',going:21,desc:'Tire changes, brake checks and safe group riding.'},
    {id:30,cat:'cycling',title:'Criterium Race Series: Round 2',date:'Aug 1',time:'8:00 AM',loc:'Downtown Circuit',going:58,desc:'Category 3 to 5 races. Registration closes the day before.'},
    {id:31,cat:'cycling',title:'Endurance Fueling Workshop',date:'Aug 6',time:'6:00 PM',loc:'Rec Center B',going:27,desc:'Carbs, hydration and sodium plans for long rides and races.'},
    {id:32,cat:'cycling',title:'Time Trial Series: Round 3',date:'Aug 8',time:'7:30 AM',loc:'Lakeshore Loop',going:40,desc:'20K individual time trial. Timing chips provided.'},
    {id:33,cat:'cycling',title:'Gran Fondo: 62 Mile Ride',date:'Aug 15',time:'7:00 AM',loc:'City Hall Plaza',going:212,desc:'Closed-road charity ride with fully stocked rest stops.'},
    {id:27,cat:'research',title:'Sports Nutrition Research Survey',date:'Aug 21',time:'All day',loc:'Online',going:0,desc:'15-minute survey on nutrition habits — open to athletes and parents.'},
  ];
  const [selCat, setSelCat] = useState('all');
  const [detailEv, setDetailEv] = useState(null);
  const [organizing, setOrganizing] = useState(false);
  const [newEvent, setNewEvent] = useState({title:'',date:'',time:'',loc:'',cat:'coaching',desc:''});
  const filtEv = selCat==='all' ? ALL_EVENTS : ALL_EVENTS.filter(e=>e.cat===selCat);
  const CAT_COLORS = {coaching:'#0ea5e9',youth:'#10b981',athlete:'#f59e0b',health:'#ef4444',team:'#8b5cf6',recruiting:'#0891b2',league:'#f97316',research:'#6366f1',cycling:'#0d9488'};
  const [view, setView] = useState('month');
  const [cur, setCur] = useState(new Date(2026,6,1));
  const TODAY = new Date(2026,6,9);
  const MONNUM = {Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
  const evDate = ev => {const [m,d]=ev.date.split(' ');return new Date(2026,MONNUM[m],parseInt(d));};
  const sameDay = (a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
  const navCal = dir=>setCur(c=>view==='month'?new Date(c.getFullYear(),c.getMonth()+dir,1):new Date(c.getFullYear(),c.getMonth(),c.getDate()+dir*7));
  const goToday = ()=>setCur(view==='month'?new Date(2026,6,1):new Date(2026,6,9));
  let cells=[];
  if(view==='month'){const first=new Date(cur.getFullYear(),cur.getMonth(),1);const start=new Date(first);start.setDate(1-first.getDay());const last=new Date(cur.getFullYear(),cur.getMonth()+1,0);const total=Math.ceil((first.getDay()+last.getDate())/7)*7;for(let i=0;i<total;i++){const d=new Date(start);d.setDate(start.getDate()+i);cells.push(d);}}
  else{const start=new Date(cur);start.setDate(cur.getDate()-cur.getDay());for(let i=0;i<7;i++){const d=new Date(start);d.setDate(start.getDate()+i);cells.push(d);}}
  const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let myEvs=[];
  if(mode==='athletic'||mode==='athlete'){
    myEvs=((mode==='athlete'&&(C_ATH.find(a=>a.id===athId)||{}).sport==='Endurance')?C_SCHED_END:C_SCHED).map(s=>({id:'s'+s.id,kind:'mine',isGame:s.isGame,title:(s.isGame?'Game':s.type)+' · '+s.notes,date:s.date,time:s.time,loc:s.loc,desc:s.type+' at '+s.loc+'.'}));
    if(mode==='athlete') FloStore.events(athId).forEach(x=>{const [,m,d]=x.date.split('-').map(Number);myEvs.push({id:x.id,kind:'mine',title:x.title,date:MON3[m-1]+' '+d,time:x.time||'All day',loc:x.note||'Personal',desc:x.note||'Your own event.'});});
  } else myEvs=APPOINTMENTS.map(a=>({id:'a'+a.id,kind:'mine',title:a.type+' · '+a.provider,date:a.date.replace(', 2026',''),time:a.time,loc:a.location,desc:a.provider+' · '+a.status+'.'}));
  const shown=[...(src!=='mine'?filtEv.map(e=>({...e,kind:'comm'})):[]),...(src!=='comm'?myEvs:[])];
  const evColor=ev=>ev.kind==='mine'?(ev.isGame?'#f59e0b':'#3b82f6'):(CAT_COLORS[ev.cat]||'#999');
  const eventsOn = d=>shown.filter(e=>sameDay(evDate(e),d));
  const upcoming = [...filtEv].sort((a,b)=>evDate(a)-evDate(b));
  const shortTime = t=>t==='All day'?'':t.replace(':00','').replace(' AM','a').replace(' PM','p');
  const calTitle = view==='month' ? cur.toLocaleString('en-US',{month:'long',year:'numeric'}) : (()=>{const s=new Date(cur);s.setDate(cur.getDate()-cur.getDay());const e=new Date(s);e.setDate(s.getDate()+6);return s.toLocaleString('en-US',{month:'short',day:'numeric'})+' – '+e.toLocaleString('en-US',{month:'short',day:'numeric'})+', 2026';})();

  if (organizing) return (
    <div className="card">
      <button style={{background:'none',border:'none',color:'var(--t-500)',font:'500 13px/1 var(--font)',cursor:'pointer',marginBottom:16,display:'flex',alignItems:'center',gap:4}} onClick={()=>setOrganizing(false)}>← Back</button>
      <div style={{font:'700 20px/1.2 var(--font)',color:'var(--ink)',marginBottom:18}}>Organize an Event</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:14}}>
        {[{label:'Event Title',key:'title',placeholder:'e.g. Skills Clinic'},{label:'Date',key:'date',placeholder:'e.g. Aug 10, 2026'},{label:'Time',key:'time',placeholder:'e.g. 9:00 AM'},{label:'Location',key:'loc',placeholder:'e.g. Central Park Field'}].map(f=>(
          <div key={f.key}>
            <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>{f.label}</div>
            <input value={newEvent[f.key]} onChange={e=>setNewEvent(n=>({...n,[f.key]:e.target.value}))} placeholder={f.placeholder} style={{width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
          </div>
        ))}
      </div>
      <div style={{marginBottom:14}}>
        <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:8}}>Category</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:7}}>
          {CATS.filter(c=>c.key!=='all').map(c=>(
            <button key={c.key} onClick={()=>setNewEvent(n=>({...n,cat:c.key}))} className={newEvent.cat===c.key?'chip on':'chip'}>{c.label}</button>
          ))}
        </div>
      </div>
      <button className="btn btn-teal" style={{width:'100%'}} onClick={()=>setOrganizing(false)}>Submit Event</button>
    </div>
  );

  return (
    <>
    {detailEv && (
    <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setDetailEv(null)}>
      <div style={{background:'var(--surface)',borderRadius:18,padding:28,width:460,maxWidth:'90vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',position:'relative'}} onClick={e=>e.stopPropagation()}>
        <button onClick={()=>setDetailEv(null)} style={{position:'absolute',top:16,right:16,background:'none',border:'none',cursor:'pointer',font:'500 18px/1 var(--font)',color:'var(--faint)'}}>✕</button>
        <div style={{display:'flex',alignItems:'center',marginBottom:12}}>
          <span style={{fontSize:11,fontWeight:700,padding:'4px 10px',borderRadius:999,background:evColor(detailEv)+'22',color:evColor(detailEv),textTransform:'uppercase'}}>{detailEv.kind==='mine'?'My Schedule':CATS.find(c=>c.key===detailEv.cat)?.label}</span>
          {detailEv.going>0&&<span style={{font:'400 12px/1 var(--font)',color:'var(--faint)',marginLeft:'auto'}}>{detailEv.going} going</span>}
        </div>
        <div style={{font:'700 20px/1.3 var(--font)',color:'var(--ink)',marginBottom:6}}>{detailEv.title}</div>
        <div style={{font:'600 13px/1 var(--font)',color:'var(--t-500)',marginBottom:4}}>{detailEv.date} · {detailEv.time}</div>
        <div style={{font:'400 12px/1 var(--font)',color:'var(--faint)',marginBottom:14}}>📍 {detailEv.loc}</div>
        <div style={{height:1,background:'var(--line)',marginBottom:14}}/>
        <div style={{font:'400 13px/1.6 var(--font)',color:'var(--ink)',marginBottom:18}}>{detailEv.desc}</div>
        {detailEv.kind!=='mine'&&<div style={{display:'flex',gap:8}}>
          <button className="btn btn-teal" style={{flex:1}}>Join Event</button>
          <button className="btn btn-outline" style={{flex:1}}>Share Event</button>
        </div>}
      </div>
    </div>
    )}

    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'}}>
          <div style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',textTransform:'uppercase'}}>Calendar</div>
          {!fixedSrc&&<div style={{display:'flex',border:'1px solid var(--line)',borderRadius:8,overflow:'hidden'}}>{[['mine','My Schedule'],['comm','Community Events'],['both','Both']].map(([k,l])=><button key={k} onClick={()=>setSrc(k)} style={{font:'600 12px/1 var(--font)',padding:'8px 14px',border:'none',cursor:'pointer',whiteSpace:'nowrap',background:src===k?'var(--t-500)':'var(--surface)',color:src===k?'#fff':'var(--faint)'}}>{l}</button>)}</div>}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <input value={zip} onChange={e=>setZip(e.target.value.replace(/\D/g,'').slice(0,5))} placeholder="Enter ZIP" inputMode="numeric"
            style={{width:110,border:'1.5px solid var(--t-100)',borderRadius:9,padding:'8px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none'}}/>
          <button className="btn btn-teal btn-sm" onClick={()=>setOrganizing(true)}>+ Organize Event</button>
        </div>
      </div>
      {/* Calendar */}
      <div className="card">
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
            <button onClick={()=>navCal(-1)} style={{width:30,height:28,border:'1px solid var(--line)',borderRadius:7,background:'#fff',cursor:'pointer',font:'600 14px/1 var(--font)',color:'var(--ink)'}}>‹</button>
            <button onClick={()=>navCal(1)} style={{width:30,height:28,border:'1px solid var(--line)',borderRadius:7,background:'#fff',cursor:'pointer',font:'600 14px/1 var(--font)',color:'var(--ink)'}}>›</button>
            <button onClick={goToday} style={{height:28,padding:'0 12px',border:'1px solid var(--line)',borderRadius:7,background:'#fff',cursor:'pointer',font:'500 12px/1 var(--font)',color:'var(--ink)'}}>today</button>
            <div style={{flex:1,textAlign:'center',font:'600 19px/1 var(--font)',color:'var(--ink)'}}>{calTitle}</div>
            <div style={{display:'flex',border:'1px solid var(--line)',borderRadius:7,overflow:'hidden'}}>
              {['month','week'].map(v=>(
                <button key={v} onClick={()=>setView(v)} style={{font:'500 12px/1 var(--font)',padding:'7px 13px',border:'none',cursor:'pointer',background:view===v?'var(--t-500)':'#fff',color:view===v?'#fff':'var(--faint)'}}>{v}</button>
              ))}
            </div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',background:'var(--line)',gap:1,border:'1px solid var(--line)',borderRadius:8,overflow:'hidden'}}>
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d} style={{background:'var(--bg)',padding:'7px 0',textAlign:'center',font:'600 11px/1 var(--font)',color:'var(--faint)'}}>{d}</div>)}
            {cells.map((d,i)=>{const evs=eventsOn(d);const inMonth=view==='week'||d.getMonth()===cur.getMonth();const isToday=sameDay(d,TODAY);
              return (
                <div key={i} style={{background:isToday?'var(--t-50)':'#fff',minHeight:view==='month'?88:320,minWidth:0,padding:'4px 4px 6px',opacity:inMonth?1:.45}}>
                  <div style={{textAlign:'right',font:'500 11px/1 var(--font)',color:isToday?'var(--t-600)':'var(--faint)',marginBottom:4,paddingRight:2}}>{d.getDate()}</div>
                  <div style={{display:'flex',flexDirection:'column',gap:2}}>
                    {evs.map(ev=>(
                      <div key={ev.kind+ev.id} onClick={()=>setDetailEv(ev)} title={ev.title} style={{background:evColor(ev),color:'#fff',borderRadius:3,padding:'3px 5px',font:'500 10px/1.2 var(--font)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',cursor:'pointer'}}>{shortTime(ev.time)} {ev.title}</div>
                    ))}
                  </div>
                </div>
              );})}
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:12}}>
            {src!=='comm'&&<span style={{display:'flex',alignItems:'center',gap:5,font:'600 11px/1 var(--font)',color:'var(--ink)'}}><span style={{width:9,height:9,borderRadius:3,background:'#3b82f6',flexShrink:0}}></span>My schedule</span>}
            {src!=='mine'&&CATS.filter(c=>c.key!=='all').map(c=>(
              <span key={c.key} style={{display:'flex',alignItems:'center',gap:5,font:'500 11px/1 var(--font)',color:'var(--faint)'}}>
                <span style={{width:9,height:9,borderRadius:3,background:CAT_COLORS[c.key],flexShrink:0}}></span>{c.label.replace(/^\S+ /,'')}
              </span>
            ))}
          </div>
      </div>
    </div>
    </>
  );
}

function CoachCalendar({onNav,sportKey}){
  const [v,setV]=useState('mine');
  return <div style={{display:'flex',flexDirection:'column',gap:12}}>
    <div style={{display:'flex',border:'1px solid var(--line)',borderRadius:8,overflow:'hidden',alignSelf:'flex-start'}}>{[['mine','My Schedule'],['comm','Community Events']].map(([k,l])=><button key={k} onClick={()=>setV(k)} style={{font:'600 12px/1 var(--font)',padding:'9px 16px',border:'none',cursor:'pointer',whiteSpace:'nowrap',background:v===k?'var(--t-500)':'var(--surface)',color:v===k?'#fff':'var(--faint)'}}>{l}</button>)}</div>
    {v==='mine'?<CCal onNav={onNav} sportKey={sportKey}/>:<CommunityTab mode="athletic" fixedSrc="comm"/>}
  </div>;
}

/* ─── RECORDS TAB ─── */
function RecordsTab({mode, viewer}) {
  const RC0 = mode==='athlete'?REC_CATS_ATH:REC_CATS;
  // Lab results the user added from the Anatomy View organ explorer (localStorage flo_labs_v1) are listed with their lab records.
  const RC = React.useMemo(()=>{const FL=window.FloLabs,U=window.FloLabsUtil;if(!FL||!U)return RC0;let aid=4;try{aid=+(localStorage.getItem('flo_desktop_athlete')||4);}catch(e){}
    const pk=mode==='athlete'?'athlete:'+aid:'wellness',mine=FL.userResults(pk).slice().sort((a,b)=>(b.dateSort||'').localeCompare(a.dateSort||''));if(!mine.length)return RC0;
    const items=mine.map(r=>({title:(FL.biomarkers[r.key]||{name:r.key}).name,result:U.fmtVal(r),date:U.fmtDate(r),note:'Added by you · Lab range: '+U.rng(r)}));
    return RC0.map(c=>c.key!=='labs'?c:{...c,items:[...items,...c.items],count:c.count+items.length,last:items[0].date});},[mode,RC0]);
  const [expanded, setExpanded] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [upCat, setUpCat] = useState(RC[0].key);
  const [upFile, setUpFile] = useState(null);
  const [upObj, setUpObj] = useState(null),[labImp,setLabImp]=useState(null);
  const labPk = mode==='athlete'?'athlete:'+(()=>{try{return +(localStorage.getItem('flo_desktop_athlete')||4);}catch(e){return 4;}})():mode==='personal'?'wellness':null;
  const [recDetail, setRecDetail] = useState(null);
  const labGate = (()=>{const YT=window.FloYouth;if(mode!=='athlete'||!YT||!labPk)return null;const k=YT.get(labPk.split(':')[1]);if(!k)return null;
    if(!YT.allowed(k,'labs'))return 'Lab results are off for this profile. The permission “Laboratory results and health records” can be given under Family & permissions.';
    if(YT.band(YT.ageOf(k.dob))==='child'&&viewer!=='guardian')return 'Lab results for children under 13 are shown in the parent or guardian view.';return null;})();
  const labOn = !!(labPk&&window.LabResults);
  const goLabs = ()=>{const el=document.getElementById('lab-results-section');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});};
  return (
    <div style={{display:'flex',flexDirection:'column',gap:12}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <span style={{font:'600 14px/1 var(--font)',color:'var(--ink)'}}>Your Health Records</span>
        <button style={{background:'var(--t-500)',border:'none',borderRadius:9,padding:'9px 14px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer',display:'flex',alignItems:'center',gap:7}} onClick={()=>{setUpFile(null);setUploadOpen(true);}}>
          <span>⬆</span> Upload Record
        </button>
      </div>
      {uploadOpen && (
      <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setUploadOpen(false)}>
        <div style={{background:'var(--surface)',borderRadius:18,padding:24,width:400,maxWidth:'92vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',position:'relative'}} onClick={e=>e.stopPropagation()}>
          <button onClick={()=>setUploadOpen(false)} style={{position:'absolute',top:14,right:14,background:'none',border:'none',cursor:'pointer',font:'500 17px/1 var(--font)',color:'var(--faint)'}}>✕</button>
          <div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)',marginBottom:16}}>Upload Record</div>
          <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Document</div>
          <label style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,border:'2px dashed var(--t-300)',borderRadius:12,padding:'22px 12px',cursor:'pointer',background:'var(--t-50)',marginBottom:14}}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--t-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <span style={{font:'600 12.5px/1 var(--font)',color:'var(--t-600)'}}>{upFile?upFile:'Choose a file or drag it here'}</span>
            <span style={{font:'400 10.5px/1 var(--font)',color:'var(--faint)'}}>PDF, JPG, PNG · max 20 MB</span>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{display:'none'}} onChange={e=>{setUpFile(e.target.files[0]?e.target.files[0].name:null);setUpObj(e.target.files[0]||null);}}/>
          </label>
          <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Category</div>
          <select value={upCat} onChange={e=>setUpCat(e.target.value)} style={{width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'500 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',marginBottom:16}}>
            {RC.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          {upCat==='labs'&&labPk&&window.LabImport&&<div style={{font:'400 11.5px/1.45 var(--font)',color:'var(--faint)',margin:'-8px 0 14px'}}>Health Flo reads the results and the lab’s reference ranges from the file on this device, then shows them to you to check before saving.</div>}
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-outline" style={{flex:1}} onClick={()=>setUploadOpen(false)}>Cancel</button>
            <button className="btn btn-teal" style={{flex:1,opacity:upFile?1:.5}} disabled={!upFile} onClick={()=>{setUploadOpen(false);if(upCat==='labs'&&upObj&&labPk&&window.LabImport)setLabImp(upObj);}}>{upCat==='labs'&&labPk&&window.LabImport?'Read results':'Upload'}</button>
          </div>
        </div>
      </div>
      )}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
        {RC.map(cat=>(
          <button key={cat.key} onClick={()=>{if(cat.key==='labs'&&labOn){goLabs();return;}setExpanded(expanded===cat.key?null:cat.key);}} className="card"
            style={{minHeight:120,padding:14,display:'flex',flexDirection:'column',gap:8,cursor:'pointer',textAlign:'left',background:expanded===cat.key?'var(--t-50)':'var(--surface)',borderColor:expanded===cat.key?'var(--t-500)':'var(--t-300)',transition:'all .14s',overflow:'hidden'}}>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <div className="rec-icon" style={{width:32,height:32}}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--t-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
              <div style={{minWidth:0}}>
                <div className="rec-lbl" style={{fontSize:13}}>{cat.label}</div>
                <div className="rec-sub" style={{marginTop:2,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{cat.count} records · Last: {cat.last}</div>
              </div>
            </div>
            <div style={{flex:1,display:'flex',flexDirection:'column'}}>
              {cat.items.slice(0,2).map((item,i)=>(
                <div key={i} onClick={e=>{e.stopPropagation();if(cat.key==='labs'&&labOn){goLabs();return;}setRecDetail({...item,cat:cat.label});}} style={{display:'flex',justifyContent:'space-between',gap:8,padding:'5px 0',borderTop:i>0?'1px solid var(--line)':'none',minWidth:0,cursor:'pointer'}}>
                  <span style={{font:'500 11px/1.3 var(--font)',color:'var(--ink)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{item.title}</span>
                  <span style={{font:'700 10.5px/1.3 var(--font)',color:'var(--t-500)',flexShrink:0}}>{item.result}</span>
                </div>
              ))}
            </div>
          </button>
        ))}
      </div>
      {labOn&&<div id="lab-results-section" className="card" style={{padding:0,overflow:'hidden',scrollMarginTop:70}}>
        <div style={{padding:'13px 16px',borderBottom:'1px solid var(--line)',background:'var(--t-50)'}}><span style={{font:'700 14px/1 var(--font)',color:'var(--ink)'}}>Lab results and reference ranges</span></div>
        {labGate?<div style={{padding:'12px 16px',font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>{labGate}</div>:<LabResults.Table pk={labPk} mode={mode}/>}
      </div>}
      {expanded && (()=>{const cat=RC.find(c=>c.key===expanded);return (
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'13px 16px',borderBottom:'1px solid var(--line)',background:'var(--t-50)'}}>
            <span style={{font:'700 14px/1 var(--font)',color:'var(--ink)'}}>{cat.label}</span>
            <button onClick={()=>setExpanded(null)} style={{background:'none',border:'none',cursor:'pointer',font:'500 15px/1 var(--font)',color:'var(--faint)'}}>✕</button>
          </div>
          {cat.key==='labs'&&labGate ? <div style={{padding:'12px 16px',font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>{labGate}</div> : cat.key==='labs'&&labPk&&window.LabResults ? <LabResults.Table pk={labPk} mode={mode}/> : cat.items.length>0 ? cat.items.map((item,i)=>(
            <div key={i} style={{padding:'11px 16px',borderTop:i>0?'1px solid var(--line)':'none'}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}>
                <span style={{font:'600 13px/1 var(--font)',color:'var(--ink)'}}>{item.title}</span>
                <span style={{font:'700 12px/1 var(--font)',color:'var(--t-500)'}}>{item.result}</span>
              </div>
              <div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginBottom:3}}>{item.date}</div>
              <div style={{font:'400 12px/1.4 var(--font)',color:'var(--ink)'}}>{item.note}</div>
            </div>
          )) : <div style={{padding:'14px 16px',font:'400 13px/1 var(--font)',color:'var(--faint)',textAlign:'center'}}>No records to display</div>}
        </div>
      );})()}
      {labImp&&window.LabImport&&<LabImport.Dialog pk={labPk} file={labImp} onClose={()=>{setLabImp(null);setTimeout(goLabs,50);}}/>}
      {recDetail && (
      <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setRecDetail(null)}>
        <div style={{background:'var(--surface)',borderRadius:18,padding:24,width:400,maxWidth:'92vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',position:'relative'}} onClick={e=>e.stopPropagation()}>
          <button onClick={()=>setRecDetail(null)} style={{position:'absolute',top:14,right:14,background:'none',border:'none',cursor:'pointer',font:'500 17px/1 var(--font)',color:'var(--faint)'}}>✕</button>
          <div style={{font:'500 11px/1 var(--font)',color:'var(--t-500)',textTransform:'uppercase',letterSpacing:'.6px',marginBottom:6}}>{recDetail.cat}</div>
          <div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)',marginBottom:16}}>{recDetail.title}</div>
          <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:16}}>
            {[['Date',recDetail.date],['Result',recDetail.result],['Notes',recDetail.note]].map(([k,v])=>(
              <div key={k} style={{display:'flex',justifyContent:'space-between',gap:12,padding:'8px 0',borderBottom:'1px solid var(--line)'}}>
                <span style={{font:'600 12px/1 var(--font)',color:'var(--faint)',flexShrink:0}}>{k}</span>
                <span style={{font:'500 13px/1.4 var(--font)',color:k==='Result'?'var(--t-500)':'var(--ink)',textAlign:'right',fontWeight:k==='Result'?700:500}}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-outline" style={{flex:1}} onClick={()=>setRecDetail(null)}>Close</button>
            <button className="btn btn-teal" style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:7}} onClick={()=>setRecDetail(null)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

/* ─── COACH DATA & COMPONENTS ─── */
const C_ATH=[
  {id:1,init:'MR',name:'Marcus Rivera',pos:'Sprinter',sport:'Track',status:'Active',readiness:94,load:'High',recovery:'Good',risk:'Low',height:'5ft 11in',weight:'172 lbs',goal:'Sub-11s 100m',stats:{dash:'4.4s',vert:'38in',cone:'6.7s',bench:'225lb',squat:'315lb',fat:'7.8%'},checkins:[{date:'Jul 9',mood:'Great',soreness:'None',energy:'High',notes:'Felt strong in drills'}],tNotes:[{date:'Jul 9',type:'Speed Work',intensity:'High',notes:'PB — 11.2s 100m'}]},
  {id:2,init:'JL',name:'Jordan Lee',pos:'Midfielder',sport:'Soccer',status:'Active',readiness:88,load:'Medium',recovery:'Good',risk:'Low',height:'5ft 9in',weight:'165 lbs',goal:'Earn starting lineup',stats:{dash:'4.8s',vert:'32in',cone:'7.1s',bench:'185lb',squat:'265lb',fat:'9.2%'},checkins:[{date:'Jul 9',mood:'Good',soreness:'None',energy:'High',notes:'Ready to train'}],tNotes:[{date:'Jul 9',type:'Tactical',intensity:'Medium',notes:'98% pass accuracy'}]},
  {id:3,init:'SA',name:'Sofia Adams',pos:'Sprinter',sport:'Track',status:'Active',readiness:91,load:'High',recovery:'Good',risk:'Low',height:'5ft 6in',weight:'132 lbs',goal:'200m nationals qualifier',stats:{dash:'4.6s',vert:'29in',cone:'7.0s',bench:'140lb',squat:'195lb',fat:'14.2%'},checkins:[{date:'Jul 9',mood:'Great',soreness:'None',energy:'High',notes:'Personal best feeling'}],tNotes:[{date:'Jul 9',type:'Speed Endurance',intensity:'High',notes:'200m 22.4s'}]},
  {id:4,init:'KT',name:'Kai Thompson',pos:'Point Guard',sport:'Basketball',status:'Active',readiness:85,load:'Medium',recovery:'Fair',risk:'Medium',height:'6ft 1in',weight:'185 lbs',goal:'Improve assists per game',stats:{dash:'4.9s',vert:'36in',cone:'6.9s',bench:'195lb',squat:'275lb',fat:'10.1%'},checkins:[{date:'Jul 9',mood:'Good',soreness:'Mild knee',energy:'Medium',notes:'Knee stiff'}],tNotes:[{date:'Jul 8',type:'Skill Work',intensity:'Medium',notes:'Ball handling'}]},
  {id:5,init:'EN',name:'Emma Nguyen',pos:'Hurdler',sport:'Track',status:'Recovery',readiness:65,load:'Low',recovery:'Fair',risk:'Medium',height:'5ft 5in',weight:'128 lbs',goal:'Return from shin splints',stats:{dash:'4.7s',vert:'27in',cone:'7.2s',bench:'115lb',squat:'175lb',fat:'15.8%'},checkins:[{date:'Jul 9',mood:'Fair',soreness:'Shin 4/10',energy:'Medium',notes:'Physio cleared light jog'}],tNotes:[{date:'Jul 9',type:'Rehab',intensity:'Low',notes:'Aqua jog 20min'}]},
  {id:6,init:'DR',name:'David Ross',pos:'Defender',sport:'Soccer',status:'Injured',readiness:20,load:'None',recovery:'Poor',risk:'High',height:'6ft 0in',weight:'178 lbs',goal:'Recover from hamstring injury',stats:{dash:'4.7s',vert:'33in',cone:'6.8s',bench:'215lb',squat:'295lb',fat:'8.9%'},checkins:[{date:'Jul 9',mood:'Poor',soreness:'Hamstring 7/10',energy:'Low',notes:'Complete rest'}],tNotes:[{date:'Jul 8',type:'Rehab',intensity:'None',notes:'MRI pending'}]},
  {id:7,init:'AB',name:'Aisha Brooks',pos:'Wide Receiver',sport:'Football',status:'Active',readiness:89,load:'High',recovery:'Good',risk:'Low',height:'5ft 8in',weight:'150 lbs',goal:'Top 3 in receiving yards',stats:{dash:'4.5s',vert:'34in',cone:'6.8s',bench:'155lb',squat:'225lb',fat:'12.4%'},checkins:[{date:'Jul 9',mood:'Great',soreness:'None',energy:'High',notes:'Crisp routes today'}],tNotes:[{date:'Jul 9',type:'Route Work',intensity:'High',notes:'Clean breaks on comeback routes'}]},
  {id:8,init:'LC',name:'Luis Castillo',pos:'Pitcher',sport:'Baseball',status:'Active',readiness:82,load:'Medium',recovery:'Fair',risk:'Medium',height:'6ft 2in',weight:'190 lbs',goal:'Add 3 mph to fastball',stats:{dash:'5.0s',vert:'28in',cone:'7.3s',bench:'205lb',squat:'285lb',fat:'11.6%'},checkins:[{date:'Jul 9',mood:'Good',soreness:'Shoulder 2/10',energy:'Medium',notes:'Normal post-throw soreness'}],tNotes:[{date:'Jul 8',type:'Bullpen',intensity:'Medium',notes:'45 pitches, good command'}]},
  {id:9,init:'TW',name:'Tara Williams',pos:'Center',sport:'Basketball',status:'Active',readiness:93,load:'High',recovery:'Good',risk:'Low',height:'6ft 3in',weight:'195 lbs',goal:'Average a double-double',stats:{dash:'5.1s',vert:'30in',cone:'7.4s',bench:'175lb',squat:'255lb',fat:'13.8%'},checkins:[{date:'Jul 9',mood:'Great',soreness:'None',energy:'High',notes:'Dominated the glass in scrimmage'}],tNotes:[{date:'Jul 9',type:'Post Work',intensity:'High',notes:'Drop step and seal improving'}]},
  {id:11,init:'RC',name:'Riley Cooper',pos:'Cyclist',sport:'Endurance',status:'Active',readiness:90,load:'High',recovery:'Good',risk:'Low',height:'5ft 10in',weight:'158 lbs',goal:'Raise FTP to 250 W',stats:{dash:'4.8s',vert:'26in',cone:'7.2s',bench:'145lb',squat:'225lb',fat:'8.4%'},checkins:[{date:'Jul 9',mood:'Good',soreness:'None',energy:'High',notes:'Long ride went well'}],tNotes:[{date:'Jul 8',type:'Endurance',intensity:'Medium',notes:'Zone 2 base ride'}]},
  {id:10,init:'OP',name:'Omar Patel',pos:'Goalkeeper',sport:'Soccer',status:'Recovery',readiness:58,load:'Low',recovery:'Fair',risk:'Medium',height:'6ft 1in',weight:'182 lbs',goal:'Return from wrist sprain',stats:{dash:'4.9s',vert:'31in',cone:'7.1s',bench:'200lb',squat:'270lb',fat:'10.8%'},checkins:[{date:'Jul 9',mood:'Fair',soreness:'Wrist 3/10',energy:'Medium',notes:'Catching light volleys again'}],tNotes:[{date:'Jul 9',type:'Rehab',intensity:'Low',notes:'Grip strength at 80%'}]},
];
const C_SCHED_END=[{id:21,type:'Group Ride',date:'Jul 11',time:'7:00 AM',loc:'Lakeshore Loop',notes:'Zone 2, 40 mi',isGame:false},{id:22,type:'Test Day',date:'Jul 13',time:'8:00 AM',loc:'Training Center',notes:'FTP 20-min test',isGame:false},{id:23,type:'Training',date:'Jul 15',time:'6:30 AM',loc:'Hill Repeats Road',notes:'Threshold intervals',isGame:false},{id:24,type:'Recovery',date:'Jul 16',time:'All day',loc:'Home',notes:'Easy spin and mobility',isGame:false},{id:25,type:'Time Trial',date:'Jul 18',time:'7:30 AM',loc:'Lakeshore Loop',notes:'20K Time Trial',isGame:false},{id:26,type:'Group Ride',date:'Jul 22',time:'6:30 AM',loc:'River Road',notes:'Endurance, 60 mi',isGame:false},{id:27,type:'Race',date:'Jul 25',time:'9:00 AM',loc:'Downtown Circuit',notes:'Criterium Race',isGame:false}];
const C_SCHED=[{id:1,type:'Practice',date:'Jul 10',time:'7:00 AM',loc:'Training Complex',notes:'Speed work focus',isGame:false},{id:2,type:'Game',date:'Jul 12',time:'2:00 PM',loc:'Home Stadium',notes:'vs FC Rivals',isGame:true},{id:3,type:'Training',date:'Jul 14',time:'9:00 AM',loc:'Track & Field',notes:'Sprint drills',isGame:false},{id:4,type:'Recovery',date:'Jul 15',time:'All day',loc:'Training Complex',notes:'Active recovery',isGame:false},{id:5,type:'Tournament',date:'Jul 19',time:'8:00 AM',loc:'State University',notes:'Regional Championship',isGame:true}];
const C_NOTES=[{athlete:'Marcus Rivera',date:'Jul 9',note:'PB attempt — ready for championship.'},{athlete:'Emma Nguyen',date:'Jul 9',note:'Physio cleared light jogging.'},{athlete:'David Ross',date:'Jul 8',note:'MRI scheduled. 4-6 weeks.'}];
const STC_={Active:'#d1fae5',Injured:'#fee2e2',Recovery:'#fef3c7'};
const STT_={Active:'#065f46',Injured:'#991b1b',Recovery:'#92400e'};
const EVC_={Practice:'#dbeafe',Game:'#fce7f3',Training:'#ede9fe',Recovery:'#d1fae5',Tournament:'#fef3c7'};
const EVT_={Practice:'#1e40af',Game:'#9d174d',Training:'#5b21b6',Recovery:'#065f46',Tournament:'#92400e','Group Ride':'#0f766e','Time Trial':'#9a3412',Race:'#86198f','Test Day':'#155e75'};
const EVT_TEAM=['Practice','Game','Training','Recovery','Tournament'],EVT_END=['Group Ride','Time Trial','Race','Test Day','Training','Recovery'];




/* Common formation presets. Coach picks one and the unit snaps into place.
   Offense/home sits left of the LOS, defense/away to the right. */
const FORMATIONS={
  football:{
    off:{
      'I Formation':[{x:.38,y:.32,label:'LT'},{x:.38,y:.41,label:'LG'},{x:.38,y:.50,label:'C'},{x:.38,y:.59,label:'RG'},{x:.38,y:.68,label:'RT'},{x:.38,y:.77,label:'TE'},{x:.33,y:.50,label:'QB'},{x:.27,y:.50,label:'FB'},{x:.21,y:.50,label:'RB'},{x:.38,y:.12,label:'WR'},{x:.38,y:.90,label:'WR'}],
      'Shotgun':[{x:.38,y:.32,label:'LT'},{x:.38,y:.41,label:'LG'},{x:.38,y:.50,label:'C'},{x:.38,y:.59,label:'RG'},{x:.38,y:.68,label:'RT'},{x:.38,y:.78,label:'TE'},{x:.26,y:.50,label:'QB'},{x:.26,y:.61,label:'RB'},{x:.38,y:.10,label:'WR'},{x:.38,y:.20,label:'WR'},{x:.38,y:.90,label:'WR'}],
      'Singleback':[{x:.38,y:.32,label:'LT'},{x:.38,y:.41,label:'LG'},{x:.38,y:.50,label:'C'},{x:.38,y:.59,label:'RG'},{x:.38,y:.68,label:'RT'},{x:.38,y:.76,label:'TE'},{x:.38,y:.24,label:'TE'},{x:.33,y:.50,label:'QB'},{x:.25,y:.50,label:'RB'},{x:.38,y:.10,label:'WR'},{x:.38,y:.90,label:'WR'}],
      'Trips Right':[{x:.38,y:.32,label:'LT'},{x:.38,y:.41,label:'LG'},{x:.38,y:.50,label:'C'},{x:.38,y:.59,label:'RG'},{x:.38,y:.68,label:'RT'},{x:.38,y:.26,label:'TE'},{x:.27,y:.50,label:'QB'},{x:.24,y:.59,label:'RB'},{x:.38,y:.82,label:'WR'},{x:.36,y:.88,label:'WR'},{x:.34,y:.94,label:'WR'}],
      'Trips Left':[{x:.38,y:.32,label:'LT'},{x:.38,y:.41,label:'LG'},{x:.38,y:.50,label:'C'},{x:.38,y:.59,label:'RG'},{x:.38,y:.68,label:'RT'},{x:.38,y:.74,label:'TE'},{x:.27,y:.50,label:'QB'},{x:.24,y:.41,label:'RB'},{x:.38,y:.18,label:'WR'},{x:.36,y:.12,label:'WR'},{x:.34,y:.06,label:'WR'}],
      'Goal Line':[{x:.40,y:.36,label:'LT'},{x:.40,y:.43,label:'LG'},{x:.40,y:.50,label:'C'},{x:.40,y:.57,label:'RG'},{x:.40,y:.64,label:'RT'},{x:.40,y:.29,label:'TE'},{x:.40,y:.71,label:'TE'},{x:.35,y:.50,label:'QB'},{x:.30,y:.50,label:'FB'},{x:.25,y:.50,label:'RB'},{x:.40,y:.14,label:'WR'}],
    },
    def:{
      '4-3':[{x:.46,y:.34,label:'DE'},{x:.46,y:.44,label:'DT'},{x:.46,y:.56,label:'DT'},{x:.46,y:.66,label:'DE'},{x:.54,y:.30,label:'LB'},{x:.54,y:.50,label:'LB'},{x:.54,y:.70,label:'LB'},{x:.50,y:.10,label:'CB'},{x:.50,y:.90,label:'CB'},{x:.68,y:.36,label:'S'},{x:.68,y:.64,label:'S'}],
      '3-4':[{x:.46,y:.38,label:'DE'},{x:.46,y:.50,label:'NT'},{x:.46,y:.62,label:'DE'},{x:.55,y:.24,label:'OLB'},{x:.54,y:.42,label:'ILB'},{x:.54,y:.58,label:'ILB'},{x:.55,y:.76,label:'OLB'},{x:.50,y:.10,label:'CB'},{x:.50,y:.90,label:'CB'},{x:.68,y:.36,label:'S'},{x:.68,y:.64,label:'S'}],
      'Nickel':[{x:.46,y:.34,label:'DE'},{x:.46,y:.44,label:'DT'},{x:.46,y:.56,label:'DT'},{x:.46,y:.66,label:'DE'},{x:.54,y:.42,label:'LB'},{x:.54,y:.58,label:'LB'},{x:.50,y:.10,label:'CB'},{x:.50,y:.90,label:'CB'},{x:.52,y:.22,label:'NB'},{x:.68,y:.36,label:'S'},{x:.68,y:.64,label:'S'}],
      'Dime':[{x:.46,y:.34,label:'DE'},{x:.46,y:.44,label:'DT'},{x:.46,y:.56,label:'DT'},{x:.46,y:.66,label:'DE'},{x:.54,y:.50,label:'LB'},{x:.50,y:.08,label:'CB'},{x:.50,y:.92,label:'CB'},{x:.52,y:.22,label:'NB'},{x:.52,y:.78,label:'DB'},{x:.68,y:.36,label:'S'},{x:.68,y:.64,label:'S'}],
      'Goal Line Defense':[{x:.45,y:.28,label:'DE'},{x:.45,y:.38,label:'DT'},{x:.45,y:.46,label:'NT'},{x:.45,y:.54,label:'NT'},{x:.45,y:.62,label:'DT'},{x:.45,y:.72,label:'DE'},{x:.52,y:.36,label:'LB'},{x:.52,y:.50,label:'LB'},{x:.52,y:.64,label:'LB'},{x:.49,y:.12,label:'CB'},{x:.49,y:.88,label:'CB'}],
    },
  },
  court:{
    off:{
      '5-Out':[{x:.34,y:.50,label:'PG'},{x:.28,y:.16,label:'SG'},{x:.28,y:.84,label:'SF'},{x:.14,y:.28,label:'PF'},{x:.14,y:.72,label:'C'}],
      '4-Out 1-In':[{x:.32,y:.50,label:'PG'},{x:.26,y:.16,label:'SG'},{x:.26,y:.84,label:'SF'},{x:.14,y:.26,label:'PF'},{x:.11,y:.58,label:'C'}],
      '3-Out 2-In':[{x:.32,y:.50,label:'PG'},{x:.26,y:.18,label:'SG'},{x:.26,y:.82,label:'SF'},{x:.13,y:.38,label:'PF'},{x:.13,y:.62,label:'C'}],
      'Horns':[{x:.32,y:.50,label:'PG'},{x:.26,y:.14,label:'SG'},{x:.26,y:.86,label:'SF'},{x:.18,y:.38,label:'PF'},{x:.18,y:.62,label:'C'}],
      'Box':[{x:.32,y:.50,label:'PG'},{x:.20,y:.30,label:'SG'},{x:.20,y:.70,label:'SF'},{x:.10,y:.30,label:'PF'},{x:.10,y:.70,label:'C'}],
      'High Post':[{x:.32,y:.50,label:'PG'},{x:.26,y:.16,label:'SG'},{x:.26,y:.84,label:'SF'},{x:.20,y:.50,label:'C'},{x:.11,y:.62,label:'PF'}],
      'Low Post':[{x:.32,y:.50,label:'PG'},{x:.26,y:.18,label:'SG'},{x:.26,y:.82,label:'SF'},{x:.08,y:.60,label:'C'},{x:.14,y:.32,label:'PF'}],
      'Motion Offense':[{x:.30,y:.50,label:'PG'},{x:.24,y:.22,label:'SG'},{x:.24,y:.78,label:'SF'},{x:.16,y:.36,label:'PF'},{x:.14,y:.64,label:'C'}],
    },
    def:{
      'Man-to-Man':[{x:.70,y:.50,label:'PG'},{x:.78,y:.20,label:'SG'},{x:.78,y:.80,label:'SF'},{x:.87,y:.34,label:'PF'},{x:.88,y:.66,label:'C'}],
      '2-3 Zone':[{x:.72,y:.36,label:'G'},{x:.72,y:.64,label:'G'},{x:.86,y:.16,label:'F'},{x:.88,y:.50,label:'C'},{x:.86,y:.84,label:'F'}],
      '3-2 Zone':[{x:.74,y:.30,label:'G'},{x:.74,y:.50,label:'G'},{x:.74,y:.70,label:'G'},{x:.88,y:.24,label:'F'},{x:.88,y:.76,label:'F'}],
      '1-3-1 Zone':[{x:.70,y:.50,label:'G'},{x:.80,y:.20,label:'F'},{x:.80,y:.50,label:'C'},{x:.80,y:.80,label:'F'},{x:.90,y:.50,label:'F'}],
      '2-1-2 Zone':[{x:.72,y:.32,label:'G'},{x:.72,y:.68,label:'G'},{x:.81,y:.50,label:'C'},{x:.89,y:.28,label:'F'},{x:.89,y:.72,label:'F'}],
      'Full Court Press':[{x:.55,y:.30,label:'G'},{x:.55,y:.70,label:'G'},{x:.68,y:.50,label:'F'},{x:.82,y:.34,label:'F'},{x:.82,y:.66,label:'C'}],
      'Half Court Press':[{x:.62,y:.34,label:'G'},{x:.62,y:.66,label:'G'},{x:.74,y:.50,label:'F'},{x:.86,y:.32,label:'F'},{x:.86,y:.68,label:'C'}],
      'Matchup Zone':[{x:.71,y:.42,label:'G'},{x:.71,y:.58,label:'G'},{x:.82,y:.22,label:'F'},{x:.82,y:.78,label:'F'},{x:.89,y:.50,label:'C'}],
    },
  },
  field:{
    off:{
      '4-4-2':[{x:.06,y:.50,label:'GK'},{x:.18,y:.16,label:'LB'},{x:.15,y:.39,label:'CB'},{x:.15,y:.61,label:'CB'},{x:.18,y:.84,label:'RB'},{x:.32,y:.16,label:'LM'},{x:.30,y:.40,label:'CM'},{x:.30,y:.60,label:'CM'},{x:.32,y:.84,label:'RM'},{x:.44,y:.40,label:'ST'},{x:.44,y:.60,label:'ST'}],
      '4-3-3':[{x:.06,y:.50,label:'GK'},{x:.18,y:.16,label:'LB'},{x:.15,y:.39,label:'CB'},{x:.15,y:.61,label:'CB'},{x:.18,y:.84,label:'RB'},{x:.30,y:.28,label:'CM'},{x:.28,y:.50,label:'CM'},{x:.30,y:.72,label:'CM'},{x:.44,y:.18,label:'LW'},{x:.46,y:.50,label:'ST'},{x:.44,y:.82,label:'RW'}],
      '3-5-2':[{x:.06,y:.50,label:'GK'},{x:.15,y:.30,label:'CB'},{x:.14,y:.50,label:'CB'},{x:.15,y:.70,label:'CB'},{x:.30,y:.12,label:'LM'},{x:.28,y:.34,label:'CM'},{x:.26,y:.50,label:'CM'},{x:.28,y:.66,label:'CM'},{x:.30,y:.88,label:'RM'},{x:.44,y:.40,label:'ST'},{x:.44,y:.60,label:'ST'}],
      '4-2-3-1':[{x:.06,y:.50,label:'GK'},{x:.18,y:.16,label:'LB'},{x:.15,y:.39,label:'CB'},{x:.15,y:.61,label:'CB'},{x:.18,y:.84,label:'RB'},{x:.26,y:.40,label:'DM'},{x:.26,y:.60,label:'DM'},{x:.38,y:.18,label:'LW'},{x:.36,y:.50,label:'AM'},{x:.38,y:.82,label:'RW'},{x:.47,y:.50,label:'ST'}],
    },
  },
  baseball:{
    off:{
      'Standard Defensive Alignment':[{x:.5,y:.52,label:'P'},{x:.5,y:.88,label:'C'},{x:.35,y:.72,label:'1B'},{x:.5,y:.62,label:'2B'},{x:.65,y:.72,label:'SS'},{x:.65,y:.55,label:'3B'},{x:.2,y:.38,label:'LF'},{x:.5,y:.25,label:'CF'},{x:.8,y:.38,label:'RF'}],
      'Infield In':[{x:.5,y:.55,label:'P'},{x:.5,y:.88,label:'C'},{x:.38,y:.78,label:'1B'},{x:.5,y:.70,label:'2B'},{x:.62,y:.78,label:'SS'},{x:.62,y:.62,label:'3B'},{x:.2,y:.38,label:'LF'},{x:.5,y:.25,label:'CF'},{x:.8,y:.38,label:'RF'}],
      'Double Play Depth':[{x:.5,y:.52,label:'P'},{x:.5,y:.88,label:'C'},{x:.36,y:.73,label:'1B'},{x:.47,y:.66,label:'2B'},{x:.60,y:.68,label:'SS'},{x:.65,y:.56,label:'3B'},{x:.2,y:.38,label:'LF'},{x:.5,y:.25,label:'CF'},{x:.8,y:.38,label:'RF'}],
      'Shift Left':[{x:.5,y:.52,label:'P'},{x:.5,y:.88,label:'C'},{x:.40,y:.74,label:'1B'},{x:.56,y:.64,label:'2B'},{x:.69,y:.70,label:'SS'},{x:.74,y:.56,label:'3B'},{x:.28,y:.34,label:'LF'},{x:.56,y:.22,label:'CF'},{x:.84,y:.40,label:'RF'}],
      'Shift Right':[{x:.5,y:.52,label:'P'},{x:.5,y:.88,label:'C'},{x:.32,y:.74,label:'1B'},{x:.42,y:.66,label:'2B'},{x:.55,y:.70,label:'SS'},{x:.66,y:.58,label:'3B'},{x:.16,y:.40,label:'LF'},{x:.44,y:.24,label:'CF'},{x:.72,y:.34,label:'RF'}],
    },
  },
};
const UNIT_LABELS={
  football:{off:'Offense',def:'Defense'},
  court:{off:'Offense',def:'Defense'},
  field:{off:'Formation',def:null},
  baseball:{off:'Fielding',def:null},
};

function FieldDiagram({type,athletes}){
  const W=330,H=180;
  const dots=athletes?athletes.slice(0,11):[];
  const POSITIONS={
    football:[
      {x:.30,y:.5,label:'QB'},{x:.24,y:.5,label:'RB'},{x:.26,y:.62,label:'FB'},
      {x:.38,y:.32,label:'LT'},{x:.38,y:.41,label:'LG'},{x:.38,y:.5,label:'C'},{x:.38,y:.59,label:'RG'},{x:.38,y:.68,label:'RT'},
      {x:.38,y:.78,label:'TE'},{x:.38,y:.14,label:'WR'},{x:.38,y:.90,label:'WR'}
    ],
    baseball:[
      {x:.5,y:.52,label:'P'},{x:.5,y:.88,label:'C'},{x:.35,y:.72,label:'1B'},{x:.5,y:.62,label:'2B'},
      {x:.65,y:.72,label:'SS'},{x:.65,y:.55,label:'3B'},{x:.2,y:.38,label:'LF'},{x:.5,y:.25,label:'CF'},{x:.8,y:.38,label:'RF'}
    ],
    field:[
      {x:.06,y:.5,label:'GK'},{x:.18,y:.18,label:'LB'},{x:.15,y:.4,label:'CB'},{x:.15,y:.6,label:'CB'},{x:.18,y:.82,label:'RB'},
      {x:.32,y:.2,label:'LM'},{x:.3,y:.42,label:'CM'},{x:.3,y:.58,label:'CM'},{x:.32,y:.8,label:'RM'},
      {x:.44,y:.38,label:'ST'},{x:.44,y:.62,label:'ST'}
    ],
    court:[
      {x:.30,y:.5,label:'PG'},{x:.22,y:.20,label:'SG'},{x:.22,y:.80,label:'SF'},
      {x:.13,y:.34,label:'PF'},{x:.12,y:.66,label:'C'}
    ],
    rink:[
      {x:.5,y:.08,label:'G'},{x:.25,y:.3,label:'LD'},{x:.75,y:.3,label:'RD'},
      {x:.3,y:.6,label:'LW'},{x:.5,y:.65,label:'C'},{x:.7,y:.6,label:'RW'}
    ],
    track:[
      {x:.15,y:.5,label:'1'},{x:.3,y:.5,label:'2'},{x:.45,y:.5,label:'3'},
      {x:.6,y:.5,label:'4'},{x:.75,y:.5,label:'5'},{x:.9,y:.5,label:'6'}
    ],
    pool:[
      {x:.12,y:.5,label:'L1'},{x:.25,y:.5,label:'L2'},{x:.38,y:.5,label:'L3'},
      {x:.5,y:.5,label:'L4'},{x:.62,y:.5,label:'L5'},{x:.75,y:.5,label:'L6'},{x:.88,y:.5,label:'L7'}
    ],
  };

  /* Opponent formations. Soccer ('field') mirrors the home shape; the others get
     sport-correct opposing units — football defense across the LOS, baseball's
     batting team, basketball defenders in the far half. */
  const AWAY={
    football:[
      {x:.46,y:.35,label:'DE'},{x:.46,y:.44,label:'DT'},{x:.46,y:.56,label:'DT'},{x:.46,y:.65,label:'DE'},
      {x:.55,y:.30,label:'LB'},{x:.55,y:.5,label:'LB'},{x:.55,y:.70,label:'LB'},
      {x:.50,y:.12,label:'CB'},{x:.50,y:.90,label:'CB'},
      {x:.68,y:.34,label:'S'},{x:.68,y:.66,label:'S'}
    ],
    baseball:[
      {x:.44,y:.92,label:'B'},{x:.31,y:.75,label:'R1'},{x:.47,y:.59,label:'R2'},{x:.68,y:.75,label:'R3'}
    ],
    court:[
      {x:.70,y:.5,label:'PG'},{x:.78,y:.20,label:'SG'},{x:.78,y:.80,label:'SF'},
      {x:.87,y:.34,label:'PF'},{x:.88,y:.66,label:'C'}
    ],
  };

  const BG={field:'#2d5a27',court:'#c17f3b',rink:'#bcd8f1',track:'#c8956c',pool:'#1a7ab5'};
  const LINE={field:'#ffffff',court:'#ffffff',rink:'#cc0000',track:'#ffffff',pool:'#ffffff'};
  const bg=BG[type]||'#2d5a27', lc=LINE[type]||'#fff';
  const pos=POSITIONS[type]||POSITIONS.field;

  const FieldShape=()=>{
    if(type==='field') return <>
      <rect x={1} y={1} width={W-2} height={H-2} rx={4} fill={bg} stroke={lc} strokeWidth={1.5}/>
      <line x1={W/2} y1={1} x2={W/2} y2={H-1} stroke={lc} strokeWidth={1} strokeDasharray="4 4"/>
      <circle cx={W/2} cy={H/2} r={22} fill="none" stroke={lc} strokeWidth={1}/>
      <rect x={1} y={H/2-18} width={28} height={36} fill="none" stroke={lc} strokeWidth={1}/>
      <rect x={W-29} y={H/2-18} width={28} height={36} fill="none" stroke={lc} strokeWidth={1}/>
    </>;
    if(type==='court') return <>
      <rect x={1} y={1} width={W-2} height={H-2} rx={4} fill={bg} stroke={lc} strokeWidth={1.5}/>
      <line x1={W/2} y1={1} x2={W/2} y2={H-1} stroke={lc} strokeWidth={1}/>
      <circle cx={W/2} cy={H/2} r={18} fill="none" stroke={lc} strokeWidth={1}/>
      <rect x={1} y={H/2-22} width={50} height={44} fill="none" stroke={lc} strokeWidth={1}/>
      <rect x={W-51} y={H/2-22} width={50} height={44} fill="none" stroke={lc} strokeWidth={1}/>
      <path d={`M ${51} ${H/2-22} A 22 22 0 0 1 51 ${H/2+22}`} fill="none" stroke={lc} strokeWidth={1}/>
      <path d={`M ${W-51} ${H/2-22} A 22 22 0 0 0 ${W-51} ${H/2+22}`} fill="none" stroke={lc} strokeWidth={1}/>
    </>;
    if(type==='football') return <>
      <rect x={1} y={1} width={W-2} height={H-2} rx={4} fill="#2d5a27" stroke="#fff" strokeWidth={1.5}/>
      <rect x={1} y={1} width={(W-2)/10} height={H-2} fill="rgba(255,255,100,.15)"/>
      <rect x={W-1-(W-2)/10} y={1} width={(W-2)/10} height={H-2} fill="rgba(255,255,100,.15)"/>
      {[1,2,3,4,5,6,7,8,9].map(i=><line key={i} x1={1+i*(W-2)/10} y1={8} x2={1+i*(W-2)/10} y2={H-8} stroke="rgba(255,255,255,.35)" strokeWidth={.8}/>)}
      <line x1={(W-2)/10+1} y1={1} x2={(W-2)/10+1} y2={H-1} stroke="rgba(255,255,255,.6)" strokeWidth={1}/>
      <line x1={W-1-(W-2)/10} y1={1} x2={W-1-(W-2)/10} y2={H-1} stroke="rgba(255,255,255,.6)" strokeWidth={1}/>
      <text x={(W-2)/20+1} y={H/2+4} textAnchor="middle" fill="rgba(255,255,255,.5)" fontSize={7} fontFamily="system-ui" fontWeight="700">END</text>
      <text x={W-1-(W-2)/20} y={H/2+4} textAnchor="middle" fill="rgba(255,255,255,.5)" fontSize={7} fontFamily="system-ui" fontWeight="700">END</text>
    </>;
    if(type==='baseball') return <>
      <rect x={1} y={1} width={W-2} height={H-2} rx={4} fill="#4a7c3f" stroke="#fff" strokeWidth={1.5}/>
      <path d={`M ${W*0.15} ${H-10} L ${W/2} ${H*0.12} L ${W*0.85} ${H-10} Z`} fill="#b5824a" stroke="#fff" strokeWidth={1}/>
      <circle cx={W/2} cy={H*0.52} r={5} fill="#fff"/>
      <circle cx={W*0.35} cy={H*0.72} r={5} fill="#fff"/>
      <circle cx={W*0.65} cy={H*0.72} r={5} fill="#fff"/>
      <circle cx={W/2} cy={H*0.12} r={5} fill="#fff"/>
      <path d={`M ${W*0.12} ${H-8} A ${W*0.76} ${H*0.76} 0 0 1 ${W*0.88} ${H-8}`} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth={1}/>
    </>; return <>
      <rect x={1} y={1} width={W-2} height={H-2} rx={28} fill={bg} stroke={lc} strokeWidth={1.5}/>
      <line x1={W/2} y1={8} x2={W/2} y2={H-8} stroke={lc} strokeWidth={2}/>
      <circle cx={W/2} cy={H/2} r={16} fill="none" stroke={lc} strokeWidth={1}/>
      <circle cx={80} cy={H/2} r={16} fill="none" stroke={lc} strokeWidth={1}/>
      <circle cx={W-80} cy={H/2} r={16} fill="none" stroke={lc} strokeWidth={1}/>
      <line x1={W*0.22} y1={8} x2={W*0.22} y2={H-8} stroke={'#0000cc'} strokeWidth={1} strokeDasharray="3 3"/>
      <line x1={W*0.78} y1={8} x2={W*0.78} y2={H-8} stroke={'#0000cc'} strokeWidth={1} strokeDasharray="3 3"/>
    </>;
    if(type==='track') return <>
      <ellipse cx={W/2} cy={H/2} rx={W/2-2} ry={H/2-2} fill={bg} stroke={lc} strokeWidth={1.5}/>
      <ellipse cx={W/2} cy={H/2} rx={W/2-24} ry={H/2-24} fill="#8a6040" stroke={lc} strokeWidth={1}/>
      {[1,2,3,4,5,6,7].map(i=><ellipse key={i} cx={W/2} cy={H/2} rx={W/2-2-i*11} ry={H/2-2-i*11} fill="none" stroke={lc} strokeWidth={.5} strokeDasharray="4 4"/>)}
    </>;
    if(type==='pool') return <>
      <rect x={1} y={1} width={W-2} height={H-2} rx={4} fill={bg} stroke={lc} strokeWidth={1.5}/>
      {[1,2,3,4,5,6].map(i=><line key={i} x1={1+i*(W-2)/7} y1={8} x2={1+i*(W-2)/7} y2={H-8} stroke={'rgba(255,255,255,.4)'} strokeWidth={1}/>)}
      <line x1={1} y1={14} x2={W-1} y2={14} stroke={lc} strokeWidth={1}/>
      <line x1={1} y1={H-14} x2={W-1} y2={H-14} stroke={lc} strokeWidth={1}/>
    </>;
    return null;
  };

  const showAway=['field','football','baseball','court'].includes(type);
  const homeForm=pos, awayForm=AWAY[type]||pos.map(p=>({...p,x:1-p.x}));
  const buildNodes=()=>{
    const home=homeForm.map((p,i)=>({x:p.x,y:p.y,team:'home',pos:p.label,init:(dots[i]&&dots[i].init)||p.label}));
    if(!showAway) return home;
    const away=awayForm.map(p=>({x:p.x,y:p.y,team:'away',pos:p.label,init:p.label}));
    return [...home,...away];
  };
  const [nodes,setNodes]=React.useState(buildNodes);
  const [dragIdx,setDragIdx]=React.useState(null);
  const [editIdx,setEditIdx]=React.useState(null);
  const SWATCHES=['#159385','#2563eb','#d1495b','#e08a1e','#7c3aed','#475569'];
  const [homeColor,setHomeColor]=React.useState('#159385');
  const [awayColor,setAwayColor]=React.useState('#d1495b');
  /* Formation presets — selecting one snaps that unit into place, keeping any
     athlete initials the coach already assigned. 'Custom' leaves dots as-is. */
  const FSETS=FORMATIONS[type]||{};
  const FLABELS=UNIT_LABELS[type]||{};
  const [offForm,setOffForm]=React.useState('');
  const [defForm,setDefForm]=React.useState('');
  const applyForm=(unit,name)=>{
    if(unit==='off') setOffForm(name); else setDefForm(name);
    if(!name||name==='Custom') return;
    const arr=(FSETS[unit]||{})[name];
    if(!arr) return;
    const team=unit==='off'?'home':'away';
    setNodes(prev=>{
      const others=prev.filter(n=>n.team!==team);
      const mine=prev.filter(n=>n.team===team);
      const next=arr.map((p,i)=>({
        x:p.x,y:p.y,team,pos:p.label,
        init:(mine[i]&&mine[i].init&&mine[i].init!==mine[i].pos)?mine[i].init:p.label
      }));
      return team==='home'?[...next,...others]:[...others,...next];
    });
    setEditIdx(null);
  };
  React.useEffect(()=>{setOffForm('');setDefForm('');},[type]);
  /* Recorded plays — the exact player/position layout captured at a game
     timestamp. Scoring stats live on the score sheet; this records WHO was
     WHERE and WHEN, which is what Coach AI correlates for insights. */
  const PLAY_KEY='flo_plays_'+type;
  const PER={
    football:['Q1','Q2','Q3','Q4','OT'],
    court:['Q1','Q2','Q3','Q4','OT'],
    baseball:['Inn 1','Inn 2','Inn 3','Inn 4','Inn 5','Inn 6','Inn 7','Inn 8','Inn 9'],
    field:['1st Half','2nd Half','Extra Time'],
  };
  const RESULT=['—','Scored','Stopped','Turnover','Penalty','Big Gain'];
  const perList=PER[type]||['P1','P2','P3'];
  const [plays,setPlays]=React.useState([]);
  const [saveOpen,setSaveOpen]=React.useState(false);
  const [listOpen,setListOpen]=React.useState(false);
  const [expanded,setExpanded]=React.useState(null);
  const [period,setPeriod]=React.useState(perList[0]);
  const [clock,setClock]=React.useState('');
  const [result,setResult]=React.useState(RESULT[0]);
  React.useEffect(()=>{
    try{setPlays(JSON.parse(localStorage.getItem(PLAY_KEY)||'[]'));}catch(e){setPlays([]);}
    setPeriod((PER[type]||['P1'])[0]);
    setSaveOpen(false); setClock(''); setResult(RESULT[0]); setExpanded(null);
  },[type]);
  const onClock=(v)=>{const d=v.replace(/[^0-9]/g,'').slice(0,4);setClock(d.length>2?d.slice(0,d.length-2)+':'+d.slice(-2):d);};
  const persistPlays=(list)=>{setPlays(list);try{localStorage.setItem(PLAY_KEY,JSON.stringify(list));}catch(e){}};
  const savePlay=()=>{
    const rec={id:Date.now(),
      period,clock:clock.trim(),result:result===RESULT[0]?'':result,off:offForm,def:defForm,
      ts:new Date().toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),
      nodes:nodes.map(n=>({...n})),homeColor,awayColor};
    persistPlays([rec,...plays].slice(0,30));
    setClock(''); setResult(RESULT[0]); setSaveOpen(false); setListOpen(true);
  };
  const loadPlay=(p)=>{setNodes(p.nodes.map(n=>({...n})));if(p.homeColor)setHomeColor(p.homeColor);if(p.awayColor)setAwayColor(p.awayColor);setEditIdx(null);};
  const svgRef=React.useRef(null);
  const movedRef=React.useRef(false);
  React.useEffect(()=>{ setNodes(buildNodes()); setEditIdx(null); },[type]);

  const getSVGCoords=(e)=>{
    const svg=svgRef.current;
    if(!svg) return {x:0,y:0};
    const rect=svg.getBoundingClientRect();
    const clientX=e.touches?e.touches[0].clientX:e.clientX;
    const clientY=e.touches?e.touches[0].clientY:e.clientY;
    return{
      x:Math.max(8,Math.min(W-8,(clientX-rect.left)/rect.width*W)),
      y:Math.max(8,Math.min(H-8,(clientY-rect.top)/rect.height*H))
    };
  };

  const onPointerDown=(i,e)=>{
    e.preventDefault();
    setDragIdx(i);
    movedRef.current=false;
    const start=getSVGCoords(e);
    const move=(ev)=>{
      const {x,y}=getSVGCoords(ev);
      if(Math.abs(x-start.x)>3||Math.abs(y-start.y)>3) movedRef.current=true;
      setNodes(d=>{const n=[...d];n[i]={...n[i],x:x/W,y:y/H};return n;});
    };
    const up=()=>{ setDragIdx(null); if(!movedRef.current) setEditIdx(i); window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',up); window.removeEventListener('touchmove',move); window.removeEventListener('touchend',up); };
    window.addEventListener('pointermove',move,{passive:false});
    window.addEventListener('pointerup',up);
    window.addEventListener('touchmove',move,{passive:false});
    window.addEventListener('touchend',up);
  };

  const ColorRow=({label,val,set})=>(
    <div style={{display:'flex',alignItems:'center',gap:6}}>
      <span style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',width:38,textTransform:'uppercase'}}>{label}</span>
      <div style={{display:'flex',gap:4}}>{SWATCHES.map(c=>(
        <button key={c} onClick={()=>set(c)} style={{width:16,height:16,borderRadius:'50%',background:c,border:val===c?'2px solid var(--ink)':'2px solid #fff',boxShadow:'0 0 0 1px var(--line)',cursor:'pointer',padding:0}}/>
      ))}</div>
    </div>
  );

  return(
    <div>
      <div style={{display:'flex',flexDirection:'column',gap:5,marginBottom:6}}>
        <ColorRow label="Home" val={homeColor} set={setHomeColor}/>
        {showAway&&<ColorRow label="Away" val={awayColor} set={setAwayColor}/>}
      </div>
      {FSETS.off&&<div style={{display:'grid',gridTemplateColumns:FSETS.def?'1fr 1fr':'1fr',gap:6,marginBottom:7}}>
        <div>
          <label style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:3}}>{FLABELS.off||'Formation'}</label>
          <select value={offForm} onChange={e=>applyForm('off',e.target.value)} style={{width:'100%',font:'600 10px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--t-400)',borderRadius:7,padding:'7px 5px',background:'var(--surface)',outline:'none',boxSizing:'border-box'}}>
            <option value="">Select…</option>
            {Object.keys(FSETS.off).map(o=><option key={o} value={o}>{o}</option>)}
            <option value="Custom">Custom</option>
          </select>
        </div>
        {FSETS.def&&<div>
          <label style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:3}}>{FLABELS.def||'Defense'}</label>
          <select value={defForm} onChange={e=>applyForm('def',e.target.value)} style={{width:'100%',font:'600 10px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--t-400)',borderRadius:7,padding:'7px 5px',background:'var(--surface)',outline:'none',boxSizing:'border-box'}}>
            <option value="">Select…</option>
            {Object.keys(FSETS.def).map(o=><option key={o} value={o}>{o}</option>)}
            <option value="Custom">Custom</option>
          </select>
        </div>}
      </div>}
      <div style={{position:'relative'}}>
        <svg ref={svgRef} width="100%" viewBox={`0 0 ${W} ${H}`} style={{borderRadius:8,display:'block',touchAction:'none'}}>
          <FieldShape/>
          {nodes.map((p,i)=>{
            const cx=p.x*W, cy=p.y*H;
            const col=p.team==='away'?awayColor:homeColor;
            return(
              <g key={i} onPointerDown={e=>onPointerDown(i,e)} style={{cursor:'grab'}}>
                <circle cx={cx} cy={cy} r={10} fill={col} stroke="#fff" strokeWidth={dragIdx===i?2.5:1.5} opacity={dragIdx===i?0.85:1}/>
                <text x={cx} y={cy+4} textAnchor="middle" fill="#fff" fontSize={7} fontWeight="700" fontFamily="system-ui" style={{pointerEvents:'none',userSelect:'none'}}>
                  {p.init}
                </text>
                {p.pos&&p.pos!==p.init&&<text x={cx} y={cy+18} textAnchor="middle" fill="#fff" fontSize={5.5} fontWeight="700" fontFamily="system-ui" style={{pointerEvents:'none',userSelect:'none',paintOrder:'stroke'}} stroke="rgba(0,0,0,.55)" strokeWidth={1.6}>
                  {p.pos}
                </text>}
              </g>
            );
          })}
        </svg>
        {editIdx!=null&&nodes[editIdx]&&(<>
          <div onPointerDown={()=>setEditIdx(null)} style={{position:'absolute',inset:0,zIndex:1}}/>
          <div style={{position:'absolute',zIndex:2,left:`${Math.max(20,Math.min(80,nodes[editIdx].x*100))}%`,top:nodes[editIdx].y>.55?'auto':`${nodes[editIdx].y*100+9}%`,bottom:nodes[editIdx].y>.55?`${(1-nodes[editIdx].y)*100+9}%`:'auto',transform:'translateX(-50%)',width:150,background:'var(--surface)',border:'1px solid var(--line)',borderRadius:10,padding:'9px 10px',boxShadow:'0 6px 20px rgba(0,0,0,.28)'}}>
            <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:7}}>
              <span style={{width:8,height:8,borderRadius:'50%',background:nodes[editIdx].team==='away'?awayColor:homeColor,flexShrink:0}}/>
              <span style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.5px',textTransform:'uppercase'}}>{nodes[editIdx].team==='away'?'Opponent':'My Team'}</span>
            </div>
            <label style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:3}}>Initials</label>
            <input autoFocus value={nodes[editIdx].init} maxLength={4}
              onChange={e=>{const v=e.target.value.toUpperCase();setNodes(d=>{const n=[...d];n[editIdx]={...n[editIdx],init:v};return n;});}}
              onKeyDown={e=>{if(e.key==='Enter')setEditIdx(null);}}
              style={{width:'100%',textAlign:'center',font:'700 12px/1 var(--font)',color:'var(--ink)',border:'1.5px solid var(--t-400)',borderRadius:6,padding:'5px 4px',background:'var(--bg)',outline:'none',marginBottom:7,boxSizing:'border-box'}}/>
            <label style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:3}}>Position</label>
            <input value={nodes[editIdx].pos||''} maxLength={5}
              onChange={e=>{const v=e.target.value.toUpperCase();setNodes(d=>{const n=[...d];n[editIdx]={...n[editIdx],pos:v};return n;});}}
              onKeyDown={e=>{if(e.key==='Enter')setEditIdx(null);}}
              style={{width:'100%',textAlign:'center',font:'700 11px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--line)',borderRadius:6,padding:'5px 4px',background:'var(--bg)',outline:'none',marginBottom:8,boxSizing:'border-box'}}/>
            <button onClick={()=>setEditIdx(null)} style={{width:'100%',background:'var(--t-500)',border:'none',borderRadius:7,padding:'7px',font:'700 10px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Confirm Position</button>
          </div>
        </>)}
      </div>
      <div style={{font:'500 9px/1.3 var(--font)',color:'var(--faint)',marginTop:5,textAlign:'center'}}>Drag to reposition · Tap a player to set initials &amp; position</div>
      <div style={{display:'flex',gap:6,marginTop:8}}>
        <button onClick={()=>setSaveOpen(true)} style={{flex:1,background:'var(--t-500)',border:'none',borderRadius:8,padding:'9px',font:'700 11px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Record Play</button>
        <button onClick={()=>setListOpen(!listOpen)} style={{flex:1,background:'none',border:'1.5px solid var(--t-400)',borderRadius:8,padding:'9px',font:'700 11px/1 var(--font)',color:'var(--t-600)',cursor:'pointer'}}>Play Log ({plays.length})</button>
      </div>
      {saveOpen&&<div style={{marginTop:8,background:'var(--t-50)',border:'1px solid var(--t-400)',borderRadius:10,padding:'10px 11px'}}>
        <div style={{font:'700 10px/1 var(--font)',color:'var(--t-600)',marginBottom:8}}>Capture every position at this moment</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6,marginBottom:8}}>
          <div>
            <label style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:3}}>Period</label>
            <select value={period} onChange={e=>setPeriod(e.target.value)} style={{width:'100%',font:'600 10px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--line)',borderRadius:7,padding:'7px 4px',background:'var(--surface)',outline:'none',boxSizing:'border-box'}}>
              {perList.map(o=><option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:3}}>Clock</label>
            <input autoFocus value={clock} onChange={e=>onClock(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')savePlay();}} placeholder="7:45" inputMode="numeric" style={{width:'100%',textAlign:'center',font:'700 11px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--line)',borderRadius:7,padding:'7px 4px',background:'var(--surface)',outline:'none',boxSizing:'border-box'}}/>
          </div>
          <div>
            <label style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:3}}>Result</label>
            <select value={result} onChange={e=>setResult(e.target.value)} style={{width:'100%',font:'600 10px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--line)',borderRadius:7,padding:'7px 4px',background:'var(--surface)',outline:'none',boxSizing:'border-box'}}>
              {RESULT.map(o=><option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <div style={{display:'flex',gap:6}}>
          <button onClick={savePlay} style={{flex:1,background:'var(--t-500)',border:'none',borderRadius:7,padding:'8px',font:'700 10px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Save Positions</button>
          <button onClick={()=>setSaveOpen(false)} style={{flex:1,background:'none',border:'1px solid var(--line)',borderRadius:7,padding:'8px',font:'700 10px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>Cancel</button>
        </div>
      </div>}
      {listOpen&&<div style={{marginTop:8,paddingBottom:56,display:'flex',flexDirection:'column',gap:6}}>
        {plays.length===0
          ? <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',textAlign:'center',padding:'12px 8px',background:'var(--bg)',border:'1px dashed var(--line)',borderRadius:8}}>No plays recorded yet. Set the players where they lined up, then tap Record Play — each entry stores every athlete’s position at that timestamp.</div>
          : plays.map(p=>(
            <div key={p.id} style={{background:'var(--surface)',border:'1px solid var(--line)',borderRadius:8,overflow:'hidden'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,padding:'9px 10px'}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:5,flexWrap:'wrap'}}>
                    <span style={{font:'700 11px/1.2 var(--font)',color:'var(--ink)'}}>{p.period}{p.clock?' · '+p.clock:''}</span>
                    {p.result&&<span style={{flexShrink:0,font:'700 8px/1 var(--font)',color:'var(--t-600)',background:'var(--t-50)',borderRadius:4,padding:'3px 5px'}}>{p.result}</span>}
                  </div>
                  <div style={{font:'400 9px/1.2 var(--font)',color:'var(--faint)',marginTop:3}}>{p.ts} · {p.nodes.length} positions</div>
                </div>
                <button onClick={()=>loadPlay(p)} style={{flexShrink:0,background:'var(--t-50)',border:'1px solid var(--t-400)',borderRadius:6,padding:'6px 9px',font:'700 9px/1 var(--font)',color:'var(--t-600)',cursor:'pointer'}}>Replay</button>
                <button onClick={()=>persistPlays(plays.filter(x=>x.id!==p.id))} aria-label="Delete play" style={{flexShrink:0,background:'none',border:'none',font:'700 13px/1 var(--font)',color:'var(--faint)',cursor:'pointer',padding:'4px 2px'}}>×</button>
              </div>
              <button onClick={()=>setExpanded(expanded===p.id?null:p.id)} style={{width:'100%',textAlign:'left',background:'var(--bg)',border:'none',borderTop:'1px solid var(--line)',padding:'7px 10px',font:'700 9px/1 var(--font)',color:'var(--t-600)',cursor:'pointer',display:'flex',alignItems:'center',gap:5}}>
                <span style={{display:'inline-block',transform:expanded===p.id?'rotate(90deg)':'none',transition:'transform .18s'}}>▶</span>
                {expanded===p.id?'Hide Lineup':'View Lineup'}
              </button>
              {expanded===p.id&&<div style={{padding:'8px 10px 10px'}}>
                {['home','away'].map(tm=>{
                  const list=p.nodes.filter(n=>n.team===tm);
                  if(!list.length) return null;
                  return(
                    <div key={tm} style={{marginBottom:tm==='home'?8:0}}>
                      <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:5}}>
                        <span style={{width:7,height:7,borderRadius:'50%',background:tm==='away'?(p.awayColor||'#d1495b'):(p.homeColor||'#159385')}}/>
                        <span style={{font:'700 8px/1 var(--font)',color:'var(--faint)',letterSpacing:'.5px',textTransform:'uppercase'}}>{tm==='away'?'Opponent':'My Team'}</span>
                      </div>
                      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:4}}>
                        {list.map((n,i)=>(
                          <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:6,background:'var(--bg)',border:'1px solid var(--line)',borderRadius:5,padding:'4px 6px'}}>
                            <span style={{font:'700 9px/1.2 var(--font)',color:n.init===n.pos?'var(--faint)':'var(--ink)'}}>{n.init===n.pos?'—':n.init}</span>
                            <span style={{font:'500 9px/1.2 var(--font)',color:'var(--faint)'}}>{n.pos}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>}
            </div>
          ))}
      </div>}
    </div>
  );
}

function TodaySchedule(){
  const [open,setOpen]=useState(false);
  const [done,setDone]=useState({});
  const toggle=(i)=>setDone(d=>({...d,[i]:!d[i]}));
  const DRILLS=[
    {name:'Warm-up Jog',detail:'2 laps around the field'},
    {name:'Dynamic Stretching',detail:'10 min — leg swings, arm circles, high knees'},
    {name:'Ladder Drills',detail:'4 sets — quick feet, in-out, lateral shuffle'},
    {name:'Route Running',detail:'WRs & TEs — 6 routes each, focus on breaks'},
    {name:'7-on-7',detail:'3 series, no contact, QB reads coverage'},
    {name:'Red Zone Offense',detail:'5 plays from the 10-yard line'},
    {name:'Special Teams',detail:'Field goal unit — 5 attempts from 30 yds'},
    {name:'Conditioning Sprints',detail:'6×40-yard dashes, timed'},
    {name:'Cool Down & Film Review',detail:'15 min stretching + 10 min quick review'},
  ];
  return(
    <div style={{padding:'0 12px 12px'}}>
      <div style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',textTransform:'uppercase',marginBottom:8}}>TODAY'S SCHEDULE</div>
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <div onClick={()=>setOpen(!open)} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 16px',cursor:'pointer'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:36,height:36,borderRadius:10,background:'var(--t-50)',border:'1px solid var(--t-100)',display:'flex',alignItems:'center',justifyContent:'center',font:'600 18px/1 var(--font)'}}>🏈</div>
            <div>
              <div style={{font:'700 14px/1 var(--font)',color:'var(--ink)'}}>Practice</div>
              <div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginTop:2}}>4:00 PM · Main Field · {DRILLS.length} drills</div>
            </div>
          </div>
          <span style={{font:'600 18px/1 var(--font)',color:'var(--t-500)',transform:open?'rotate(90deg)':'none',transition:'transform .2s'}}>›</span>
        </div>
        {open&&<div style={{borderTop:'1px solid var(--line)',padding:'8px 16px 14px'}}>
          {DRILLS.map((d,i)=>(
            <div key={i} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'8px 0',borderTop:i>0?'1px solid var(--line)':'none'}}>
              <div style={{width:22,height:22,borderRadius:6,background:'var(--t-500)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 10px/1 var(--font)',color:'#fff',flexShrink:0,marginTop:1}}>{i+1}</div>
              <div style={{flex:1}}>
                <div style={{font:'600 13px/1 var(--font)',color:done[i]?'var(--faint)':'var(--ink)',textDecoration:done[i]?'line-through':'none'}}>{d.name}</div>
                <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginTop:2}}>{d.detail}</div>
              </div>
              <div onClick={()=>toggle(i)} style={{width:20,height:20,borderRadius:5,border:`2px solid ${done[i]?'var(--t-500)':'var(--line)'}`,background:done[i]?'var(--t-500)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0,marginTop:1}}>
                {done[i]&&<svg width="11" height="9" viewBox="0 0 11 9" fill="none"><path d="M1 4l3 3 6-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </div>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}

/* ── Sport Scoresheets ─────────────────────────────── */
const SS={fontSize:'9px',padding:'3px 4px',border:'1px solid var(--line)',whiteSpace:'nowrap',textAlign:'center'};
const SH={...SS,background:'var(--t-600)',color:'#fff',fontWeight:700};
const SD={...SS,background:'var(--surface)'};
const SAlt={...SS,background:'var(--t-50)'};

function FootballScoresheet(){
  const [qtr,setQtr]=React.useState(1);
  const [rows,setRows]=React.useState(()=>Array.from({length:20},()=>({ballOn:'',dn:'',plyr:'',rushYds:'',passFrom:'',passTo:'',passYds:'',notes:''})));
  const upd=(i,k,v)=>setRows(r=>{const n=[...r];n[i]={...n[i],[k]:v};return n;});
  return(
    <div style={{overflowX:'auto',padding:8}}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
        <span style={{font:'700 11px/1 var(--font)',color:'var(--ink)'}}>FOOTBALL SCORESHEET</span>
        <div style={{display:'flex',gap:4,marginLeft:'auto'}}>
          {[1,2,3,4].map(q=><button key={q} onClick={()=>setQtr(q)} style={{padding:'3px 7px',border:'1px solid var(--t-400)',borderRadius:6,font:'600 9px/1 var(--font)',background:qtr===q?'var(--t-500)':'var(--t-50)',color:qtr===q?'#fff':'var(--t-600)',cursor:'pointer'}}>Q{q}</button>)}
        </div>
      </div>
      <table style={{borderCollapse:'collapse',width:'100%'}}>
        <thead>
          <tr>
            <th style={SH}>#</th>
            <th style={SH} colSpan={2}>PLAY SITUATION</th>
            <th style={SH} colSpan={2}>RUSH</th>
            <th style={SH} colSpan={3}>PASS</th>
            <th style={SH}>NOTES</th>
          </tr>
          <tr>
            <th style={SH}>PLAY</th>
            <th style={SH}>BALL ON</th>
            <th style={SH}>DN-DIST</th>
            <th style={SH}>PLYR</th>
            <th style={SH}>YDS</th>
            <th style={SH}>FROM</th>
            <th style={SH}>TO</th>
            <th style={SH}>YDS</th>
            <th style={SH}>NOTES</th>
          </tr>
        </thead>
        <tbody>{rows.map((r,i)=>{
          const s=i%2===0?SD:SAlt;
          return(<tr key={i}>
            <td style={{...s,fontWeight:700,color:'var(--faint)'}}>{i+1}</td>
            {['ballOn','dn','plyr','rushYds','passFrom','passTo','passYds','notes'].map(k=>(
              <td key={k} style={s}><input value={r[k]} onChange={e=>upd(i,k,e.target.value)} style={{width:k==='notes'?60:28,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',textAlign:'center'}}/></td>
            ))}
          </tr>);
        })}</tbody>
        <tfoot><tr><td colSpan={9} style={{...SH,textAlign:'left',paddingLeft:6}}>TOTALS THIS QTR</td></tr></tfoot>
      </table>
      <div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>
        <table style={{borderCollapse:'collapse'}}>
          <thead><tr><th style={SH}>1ST DOWNS</th>{[1,2,3,4,5,6,7].map(n=><th key={n} style={SH}>{n}</th>)}</tr></thead>
          <tbody>{['BY PASS','BY RUSH','BY PENALTY'].map(row=>(<tr key={row}><td style={SD}>{row}</td>{[1,2,3,4,5,6,7].map(n=><td key={n} style={SD}></td>)}</tr>))}</tbody>
        </table>
        <table style={{borderCollapse:'collapse'}}>
          <thead><tr><th style={SH} colSpan={2}>TIMEOUTS</th></tr></thead>
          <tbody>{[1,2,3].map(n=><tr key={n}><td style={SD}>{n}</td><td style={{...SD,width:40}}></td></tr>)}</tbody>
        </table>
      </div>
      <div style={{marginTop:8}}>
        <div style={{font:'700 9px/1 var(--font)',color:'var(--faint)',marginBottom:4,letterSpacing:.6}}>TURNOVERS &amp; RETURNS</div>
        <table style={{borderCollapse:'collapse',width:'100%'}}>
          <thead><tr>{['PLAY/CLOCK','F/INT BY #','REC/INT BY #','FROM YD','TO YD','TOTAL YDS'].map(h=><th key={h} style={SH}>{h}</th>)}</tr></thead>
          <tbody>{[0,1,2,3,4,5,6,7].map(i=><tr key={i}>{[0,1,2,3,4,5].map(j=><td key={j} style={i%2===0?SD:SAlt}><input style={{width:j===0?50:32,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',textAlign:'center'}}/></td>)}</tr>)}</tbody>
        </table>
      </div>
      <div style={{marginTop:8}}>
        <div style={{font:'700 9px/1 var(--font)',color:'var(--faint)',marginBottom:4,letterSpacing:.6}}>PENALTIES</div>
        <table style={{borderCollapse:'collapse',width:'100%'}}>
          <thead><tr>{['PLAY','TEAM','PLYR','YDS','TYPE'].map(h=><th key={h} style={SH}>{h}</th>)}</tr></thead>
          <tbody>{[0,1,2,3,4].map(i=><tr key={i}>{[0,1,2,3,4].map(j=><td key={j} style={i%2===0?SD:SAlt}><input style={{width:j===4?60:32,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',textAlign:'center'}}/></td>)}</tr>)}</tbody>
        </table>
      </div>
      <div style={{marginTop:8}}>
        <div style={{font:'700 9px/1 var(--font)',color:'var(--faint)',marginBottom:4,letterSpacing:.6}}>KICKING GAME</div>
        <table style={{borderCollapse:'collapse',width:'100%'}}>
          <thead>
            <tr>
              <th style={SH} colSpan={7}>KICK</th>
              <th style={SH} colSpan={5}>RETURN</th>
            </tr>
            <tr>{['PLAY/CLOCK','TYPE','KICK TEAM','KICKER #','FROM YD','TO YD','RESULT','TEAM','PLYR #','FROM YD','TO YD','RESULT'].map(h=><th key={h} style={SH}>{h}</th>)}</tr>
          </thead>
          <tbody>{[0,1,2,3,4,5,6,7].map(i=><tr key={i}>{Array(12).fill(0).map((_,j)=><td key={j} style={i%2===0?SD:SAlt}><input style={{width:j===0?48:30,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',textAlign:'center'}}/></td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function BaseballScoresheet(){
  const innings=Array.from({length:9},(_,i)=>i+1);
  const [rows,setRows]=React.useState(()=>Array.from({length:9},(_,i)=>({num:i+1,pos:'',ab:'',r:'',h:'',rbi:'',bb:'',so:'',e:'',innings:Array(9).fill('')})));
  const upd=(ri,k,v)=>setRows(r=>{const n=[...r];n[ri]={...n[ri],[k]:v};return n;});
  const updIn=(ri,ii,v)=>setRows(r=>{const n=[...r];n[ri]={...n[ri],innings:n[ri].innings.map((x,j)=>j===ii?v:x)};return n;});
  return(
    <div style={{overflowX:'auto',padding:8}}>
      <div style={{font:'700 11px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>BASEBALL SCORESHEET</div>
      <table style={{borderCollapse:'collapse'}}>
        <thead>
          <tr>
            <th style={SH}>#</th>
            <th style={SH}>POS</th>
            {innings.map(i=><th key={i} style={SH}>{i}</th>)}
            {['AB','R','H','RBI','BB','SO','E'].map(h=><th key={h} style={SH}>{h}</th>)}
          </tr>
        </thead>
        <tbody>{rows.map((r,ri)=>{
          const s=ri%2===0?SD:SAlt;
          return(<tr key={ri}>
            <td style={{...s,fontWeight:700}}>{r.num}</td>
            <td style={s}><input value={r.pos} onChange={e=>upd(ri,'pos',e.target.value)} style={{width:24,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',textAlign:'center'}}/></td>
            {r.innings.map((v,ii)=><td key={ii} style={s}><input value={v} onChange={e=>updIn(ri,ii,e.target.value)} style={{width:18,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',textAlign:'center'}}/></td>)}
            {['ab','r','h','rbi','bb','so','e'].map(k=><td key={k} style={s}><input value={r[k]} onChange={e=>upd(ri,k,e.target.value)} style={{width:18,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',textAlign:'center'}}/></td>)}
          </tr>);
        })}</tbody>
        <tfoot><tr><td colSpan={2} style={{...SH,textAlign:'left',paddingLeft:4}}>TOTALS</td>{innings.map(i=><td key={i} style={SD}></td>)}{[0,1,2,3,4,5,6].map(i=><td key={i} style={SD}></td>)}</tr></tfoot>
      </table>
    </div>
  );
}

function BasketballScoresheet(){
  const inp=(w,ph='')=><input placeholder={ph} style={{width:w,border:'none',background:'transparent',font:'500 9px/1 var(--font)',outline:'none',borderBottom:'1px solid var(--line)',padding:'1px 2px'}}/>;
  const rows=12;
  return(
    <div style={{padding:8,font:'500 9px/1 var(--font)',color:'var(--ink)'}}>
      <div style={{font:'700 12px/1.2 var(--font)',color:'var(--ink)',marginBottom:6}}>BASKETBALL SCORESHEET</div>
      {/* Header info */}
      <table style={{borderCollapse:'collapse',width:'100%',marginBottom:6}}>
        <tbody>
          <tr>
            <td style={SD}><b>HOME TEAM:</b> {inp(70)}</td>
            <td style={SD}><b>COLOR:</b> {inp(40)}</td>
            <td style={SD}><b>DATE:</b> {inp(50)}</td>
          </tr>
          <tr>
            <td style={SD}><b>AWAY TEAM:</b> {inp(70)}</td>
            <td style={SD}><b>COLOR:</b> {inp(40)}</td>
            <td style={SD}><b>TIME:</b> {inp(50)}</td>
          </tr>
          <tr>
            <td style={SD} colSpan={2}><b>VENUE:</b> {inp(80)}</td>
            <td style={SD}><b>GAME:</b> {inp(50)}</td>
          </tr>
        </tbody>
      </table>
      {/* Quarter fouls */}
      <table style={{borderCollapse:'collapse',width:'100%',marginBottom:6}}>
        <thead>
          <tr>
            <th style={SH}>QUARTER</th>
            <th style={{...SH}} colSpan={5}>HOME FOUL</th>
            <th style={{...SH}} colSpan={5}>AWAY FOUL</th>
            <th style={{...SH}} colSpan={2}>BONUS</th>
          </tr>
        </thead>
        <tbody>{['Q1','Q2','Q3','Q4'].map((q,i)=>(
          <tr key={q}>
            <td style={i%2===0?SD:SAlt}><b>{q}</b></td>
            {[0,1,2,3,4].map(j=><td key={j} style={i%2===0?SD:SAlt}>{inp(16)}</td>)}
            {[0,1,2,3,4].map(j=><td key={j} style={i%2===0?SD:SAlt}>{inp(16)}</td>)}
            <td style={i%2===0?SD:SAlt}>H:{inp(22)}</td>
            <td style={i%2===0?SD:SAlt}>A:{inp(22)}</td>
          </tr>
        ))}</tbody>
      </table>
      {/* Player rosters */}
      <div style={{display:'flex',gap:6,marginBottom:6}}>
        {[{label:'TEAM 1 (HOME)'},{label:'TEAM 2 (AWAY)'}].map(({label},ti)=>(
          <table key={ti} style={{borderCollapse:'collapse',flex:1}}>
            <thead>
              <tr><th style={{...SH}} colSpan={8}>{label}</th></tr>
              <tr>
                <th style={SH}>NO</th>
                <th style={SH}>PLAYER NAME</th>
                <th style={SH} colSpan={5}>FOULS</th>
                <th style={SH}>PTS</th>
              </tr>
              <tr>
                <th style={SH}></th><th style={SH}></th>
                {[1,2,3,4,5].map(n=><th key={n} style={SH}>{n}</th>)}
                <th style={SH}></th>
              </tr>
            </thead>
            <tbody>{Array.from({length:rows},(_,i)=>(
              <tr key={i}>
                <td style={i%2===0?SD:SAlt}>{inp(16)}</td>
                <td style={i%2===0?SD:SAlt}>{inp(50)}</td>
                {[0,1,2,3,4].map(j=><td key={j} style={i%2===0?SD:SAlt}>{inp(10)}</td>)}
                <td style={i%2===0?SD:SAlt}>{inp(16)}</td>
              </tr>
            ))}</tbody>
          </table>
        ))}
      </div>
      {/* Scores + Officials */}
      <div style={{display:'flex',gap:6,marginBottom:6}}>
        <table style={{borderCollapse:'collapse'}}>
          <thead><tr><th style={SH}>QUARTER</th><th style={SH}>H-SCORE</th><th style={SH}>A-SCORE</th></tr></thead>
          <tbody>{['QUARTER 1','QUARTER 2','QUARTER 3','QUARTER 4','TOTAL'].map((q,i)=>(
            <tr key={q}><td style={i%2===0?SD:SAlt}>{q}</td><td style={i%2===0?SD:SAlt}>{inp(30)}</td><td style={i%2===0?SD:SAlt}>{inp(30)}</td></tr>
          ))}</tbody>
        </table>
        <table style={{borderCollapse:'collapse',flex:1}}>
          <tbody>{['REFEREE NAME','SCOREKEEPER NAME','REFEREE SIGN','SCOREKEEPER SIGN','TIME KEEPER','24-SEC OP'].map((lbl,i)=>(
            <tr key={lbl}><td style={i%2===0?SD:SAlt}><b style={{fontSize:8}}>{lbl}:</b> {inp(80)}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <table style={{borderCollapse:'collapse',width:'100%'}}>
        <tbody><tr><td style={SD}><b>WINNING TEAM NAME:</b> {inp(120)}</td></tr></tbody>
      </table>
    </div>
  );
}

function SportScoresheet({sport}){
  if(sport==='football') return <FootballScoresheet/>;
  if(sport==='baseball') return <BaseballScoresheet/>;
  if(sport==='basketball') return <BasketballScoresheet/>;
  return <FootballScoresheet/>;
}

const ATT_STATUSES=['Active','Absent','Recovery','Injured'];
const ATT_COLORS={Active:'var(--t-500)',Absent:'#888',Recovery:'#e09b2d',Injured:'#d94f4f'};
function TodayAttendance({athletes,open,onClose,attStatus,setAttStatus,anchorRef}){
  if(!open) return null;
  const present=athletes.filter(a=>(attStatus[a.id]||a.status||'Active')==='Active').length;
  // Position popover near anchor button
  const [pos,setPos]=React.useState({top:0,left:0});
  React.useEffect(()=>{
    if(anchorRef&&anchorRef.current){
      const r=anchorRef.current.getBoundingClientRect();
      setPos({top:r.bottom+6,left:Math.min(r.left,window.innerWidth-320)});
    }
  },[open]);
  return(
    <div style={{position:'fixed',inset:0,zIndex:999}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{position:'absolute',top:pos.top,left:pos.left,width:300,background:'var(--surface)',borderRadius:16,boxShadow:'0 8px 32px rgba(0,0,0,.22)',border:'1px solid var(--line)',maxHeight:420,display:'flex',flexDirection:'column'}}>
        <div style={{padding:'12px 14px 8px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:'1px solid var(--line)'}}>
          <div>
            <div style={{font:'700 13px/1 var(--font)',color:'var(--ink)'}}>Today's Attendance</div>
            <div style={{font:'400 10px/1 var(--font)',color:'var(--faint)',marginTop:3}}>{present} of {(athletes||[]).length} active</div>
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'600 14px/1 var(--font)',padding:4}}>✕</button>
        </div>
        <div style={{overflowY:'auto',flex:1,padding:'0 12px'}}>{(athletes||[]).map((a,i)=>{
          const cur=attStatus[a.id]||'Active';
          return(
            <div key={a.id} style={{padding:'8px 0',borderBottom:'1px solid var(--line)'}}>
              <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:6}}>
                <div style={{width:22,height:22,borderRadius:'50%',background:'var(--t-500)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 8px/1 var(--font)',color:'#fff',flexShrink:0}}>{a.init}</div>
                <span style={{font:'600 12px/1 var(--font)',color:'var(--ink)',flex:1}}>{a.name}</span>
                <span style={{font:'400 9px/1 var(--font)',color:'var(--faint)'}}>{a.pos}</span>
              </div>
              <div style={{display:'flex',gap:4}}>{ATT_STATUSES.map(s=>(
                <button key={s} onClick={()=>setAttStatus(p=>({...p,[a.id]:s}))} style={{flex:1,padding:'4px 0',border:`1.5px solid ${cur===s?ATT_COLORS[s]:'var(--line)'}`,borderRadius:6,background:cur===s?ATT_COLORS[s]:'transparent',color:cur===s?'#fff':'var(--faint)',font:`${cur===s?'700':'500'} 8px/1 var(--font)`,cursor:'pointer',transition:'all .15s'}}>{s}</button>
              ))}</div>
            </div>
          );
        })}</div>
        <div style={{padding:10,borderTop:'1px solid var(--line)'}}><button style={{width:'100%',background:'var(--t-500)',color:'#fff',border:'none',borderRadius:8,padding:'9px 0',font:'600 12px/1 var(--font)',cursor:'pointer'}} onClick={onClose}>Save</button></div>
      </div>
    </div>
  );
}

function CDash(props){
  const {onNav,onSwitch,onOpenMenu}=props;
  const [attOpen,setAttOpen]=React.useState(false);
  const attBtnRef=React.useRef(null);
  const [attStatus,setAttStatus]=React.useState(()=>Object.fromEntries(C_ATH.map(a=>[a.id,a.status||'Active'])));
  const [showQA,setShowQA]=useState(false);
  const [qaType,setQaType]=useState('Note');
  const [qaAth,setQaAth]=useState(C_ATH[0].name);
  const [qaText,setQaText]=useState('');
  const [showCreateTeam,setShowCreateTeam]=useState(false);
  const [fieldView,setFieldView]=useState(null);
  React.useEffect(()=>{ setFieldView(null); setFieldOpen(false); setSheetOpen(false); },[selTeam]);
  const [fieldOpen,setFieldOpen]=useState(false);
  const [sheetOpen,setSheetOpen]=useState(false);
  const [athleteListOpen,setAthleteListOpen]=useState(true);
  const SPORT_VIEW={football:'football',baseball:'baseball',basketball:'court'};
  const SPORT_SHEETS={
    football:['Scoresheet','Game 1 - Jul 5 (W 28-14)','Game 2 - Jul 8 (L 10-21)','Game 3 - Jul 12 (W 35-7)'],
    baseball:['Scoresheet','Game 1 - Jul 5 (W 5-2)','Game 2 - Jul 8 (W 3-1)','Game 3 - Jul 12 (L 4-7)'],
    basketball:['Scoresheet','Game 1 - Jul 5 (W 88-72)','Game 2 - Jul 8 (W 95-80)','Game 3 - Jul 12 (L 64-78)'],
  };
  const handleTeamChange=(val)=>{
    if(val==='create'){setShowCreateTeam(true);return;}
    setSelTeam(val);
    if(SPORT_VIEW[val]) setFieldView(SPORT_VIEW[val]);
  };
  const [newTeamName,setNewTeamName]=useState('');
  const [newTeamSport,setNewTeamSport]=useState('Basketball');
  const [selTeam,setSelTeam]=useState(props.selTeamProp||'football');
  React.useEffect(()=>{if(props.selTeamProp)setSelTeam(props.selTeamProp);},[props.selTeamProp]);
  const TEAM_ATH=C_ATH.filter(a=>a.sport!=='Endurance');
  const TEAMS={endurance:{name:'Endurance',athletes:C_ATH.filter(a=>a.sport==='Endurance')},football:{name:'Football',athletes:TEAM_ATH},baseball:{name:'Baseball',athletes:TEAM_ATH.map((a,i)=>({...a,pos:['Pitcher','Catcher','Shortstop','First Base','Center Field','Relief Pitcher'][i],sport:'Baseball'}))},basketball:{name:'Basketball',athletes:TEAM_ATH.map((a,i)=>({...a,pos:['PG','SG','SF','PF','C','6th Man','Backup PG','Backup SG','Backup SF','Backup PF','Backup C'][i],sport:'Basketball'}))}};
  const athletes=TEAMS[selTeam]?.athletes||C_ATH;
  const isEnd=selTeam==='endurance';
  React.useEffect(()=>{if(athletes[0])setQaAth(athletes[0].name);},[selTeam]);
  const [endDrills,setEndDrills]=useState([{id:1,label:'Warm-up spin: 15 min Z1',done:false},{id:2,label:'Main set: 3 x 12 min at threshold',done:false},{id:3,label:'Cadence drills: 5 x 1 min at 100+ rpm',done:false},{id:4,label:'Fueling: 60 g carbs per hour',done:false},{id:5,label:'Cool-down spin: 10 min',done:false}]);
  const NOTES_END=[{id:'e1',ath:'Riley Cooper',text:'Held 238 W for 20 min. Cadence steady at 90 rpm.',date:'Jul 14'},{id:'e2',ath:'Riley Cooper',text:'Z2 ride felt easy. Bring more carbs on long rides.',date:'Jul 12'}];
  const tStat=athletes.map(a=>attStatus[a.id]||a.status||'Active');
  const counts={Active:tStat.filter(s=>s==='Active').length,Recovery:tStat.filter(s=>s==='Recovery').length,Injured:tStat.filter(s=>s==='Injured').length};
  const NOTES = [
    {id:1,ath:'Marcus R.',text:'Strong sprint work today. PB on 40-yard.',date:'Jul 14'},
    {id:2,ath:'Jordan L.',text:'Soreness in left hamstring — light load.',date:'Jul 13'},
    {id:3,ath:'Taylor M.',text:'Great energy, on track for tryouts.',date:'Jul 12'},
  ];
  const [notes,setNotes]=useState(NOTES);
  const shownNotes=isEnd?[...notes.filter(n=>athletes.some(x=>x.name===n.ath)),...NOTES_END]:notes.filter(n=>!C_ATH.some(x=>x.sport==='Endurance'&&x.name===n.ath));
  const [trackers,setTrackers]=useState([]);
  const [newTracker,setNewTracker]=useState('');
  const addTracker=()=>{const n=newTracker.trim();if(!n)return;setTrackers(ts=>[...ts,{name:n,val:0}]);setNewTracker('');};
  const [noteText,setNoteText]=useState('');
  const [showNoteInput,setShowNoteInput]=useState(false);
  const DRILLS=[
    {id:1,label:'Warm-up: 2 laps',done:false},{id:2,label:'Agility ladder — 3 sets',done:false},
    {id:3,label:'40-yard dash — timed',done:false},{id:4,label:'Position drills — 20 min',done:false},
    {id:5,label:'Scrimmage — 2 quarters',done:false},{id:6,label:'Cool-down stretch',done:false},
  ];
  const [drills,setDrills]=useState(DRILLS);
  const toggleDrill=(id)=>setDrills(prev=>prev.map(d=>d.id===id?{...d,done:!d.done}:d));

  const MetricCard=({label,value,sub,color})=>(
    <div style={{background:'var(--surface)',border:'1px solid var(--line)',borderRadius:12,padding:'14px 12px',minHeight:90,display:'flex',flexDirection:'column',justifyContent:'space-between',flex:1,minWidth:0}}>
      <div style={{font:'400 10px/1 var(--font)',color:'var(--faint)',textTransform:'uppercase',letterSpacing:'.5px'}}>{label}</div>
      <div style={{font:'700 22px/1 var(--font)',color:color||'var(--ink)',margin:'8px 0 2px'}}>{value||'—'}</div>
      {sub&&<div style={{font:'400 10px/1 var(--font)',color:'var(--faint)'}}>{sub}</div>}
    </div>
  );

  return (
    <div style={{display:'flex',flexDirection:'column',gap:0,height:'100%'}}>
      {/* QA Modal */}
      {showQA&&<div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setShowQA(false)}>
        <div style={{background:'var(--surface)',borderRadius:16,padding:24,width:360,boxShadow:'0 20px 50px rgba(0,0,0,.2)'}} onClick={e=>e.stopPropagation()}>
          <div style={{font:'700 16px/1 var(--font)',color:'var(--ink)',marginBottom:14}}>+ {qaType}</div>
          <select value={qaAth} onChange={e=>setQaAth(e.target.value)} style={{width:'100%',border:'1px solid var(--line)',borderRadius:8,padding:'8px 10px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',marginBottom:10}}>
            {athletes.map(a=><option key={a.id}>{a.name}</option>)}
          </select>
          <textarea value={qaText} onChange={e=>setQaText(e.target.value)} placeholder="Enter notes..." rows={4} style={{width:'100%',border:'1px solid var(--line)',borderRadius:8,padding:'8px 10px',font:'400 13px/1.5 var(--font)',color:'var(--ink)',background:'var(--bg)',resize:'none',marginBottom:12}}/>
          <div style={{display:'flex',gap:8}}>
            <button onClick={()=>{if(qaText.trim()){setNotes(prev=>[{id:Date.now(),ath:qaAth,text:qaText,date:'Today'},...prev]);setQaText('');setShowQA(false);}}} style={{flex:1,background:'var(--t-500)',border:'none',borderRadius:8,padding:'10px',font:'600 13px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Save</button>
            <button onClick={()=>setShowQA(false)} style={{flex:1,background:'var(--bg)',border:'1px solid var(--line)',borderRadius:8,padding:'10px',font:'600 13px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>Cancel</button>
          </div>
        </div>
      </div>}
      <TodayAttendance athletes={athletes} open={attOpen} onClose={()=>setAttOpen(false)} attStatus={attStatus} setAttStatus={setAttStatus} btnRef={attBtnRef}/>

      {/* ── Dashboard grid: main column + rail ── */}
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,2.2fr) minmax(0,1fr)',gap:16,alignItems:'stretch'}}>
        {/* MAIN COLUMN */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>

          {/* 1 · TEAM OVERVIEW */}
          <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'16px 18px'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
              <span style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase'}}>Team Overview</span>
              <button ref={attBtnRef} onClick={()=>setAttOpen(o=>!o)} style={{background:'var(--t-50)',border:'1.5px solid var(--t-300)',borderRadius:8,padding:'6px 12px',font:'600 11px/1 var(--font)',color:'var(--t-600)',cursor:'pointer'}}>Take Attendance ▾</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
              {[
                {label:'Active',val:counts.Active,sub:'athletes',color:'var(--t-600)',bg:'var(--t-50)'},
                {label:'Recovery',val:counts.Recovery,sub:'athletes',color:'#b45309',bg:'#fef3c7'},
                {label:'Injured',val:counts.Injured,sub:'athletes',color:'#b91c1c',bg:'#fee2e2'},
                {label:'Availability',val:Math.round(counts.Active/athletes.length*100)+'%',sub:counts.Active+' of '+athletes.length+' ready',color:'var(--ink)',bg:'var(--bg)'},
              ].map(s=>(
                <div key={s.label} style={{background:s.bg,borderRadius:12,padding:'14px 14px 12px'}}>
                  <div style={{font:'600 10px/1 var(--font)',color:'var(--faint)',textTransform:'uppercase',letterSpacing:'.5px',marginBottom:8}}>{s.label}</div>
                  <div style={{font:'700 26px/1 var(--font)',color:s.color}}>{s.val}</div>
                  <div style={{font:'400 10px/1 var(--font)',color:'var(--faint)',marginTop:5}}>{s.sub}</div>
                </div>
              ))}
            </div>
            {isEnd?<EnduranceKpis athletes={athletes}/>:<div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:8,marginTop:14,paddingTop:12,borderTop:'1px solid var(--line)'}}>
              {[['Avg Readiness','84%'],['Avg Performance','78%'],['Avg Recovery','91%'],['Attendance Wk','4/5'],['Month Avg','92%'],['Streak','3 wks']].map(([k,v])=>(
                <div key={k} style={{minWidth:0}}>
                  <div style={{font:'400 9.5px/1.2 var(--font)',color:'var(--faint)',marginBottom:3}}>{k}</div>
                  <div style={{font:'700 14px/1 var(--font)',color:'var(--ink)'}}>{v}</div>
                </div>
              ))}
            </div>}
          </div>

          {isEnd?<EnduranceNextEvent onNav={onNav}/>:<React.Fragment>
          <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'16px 18px'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
              <span style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase'}}>Upcoming Game</span>
              <button onClick={()=>onNav('ath-calendar')} style={{background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-500)'}}>Open calendar →</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,alignItems:'start'}}>
              <div>
                <div style={{font:'700 20px/1.1 var(--font)',color:'var(--ink)',marginBottom:8}}>vs FC Rivals</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                  {[['📅','Jul 12, 2026 · in 3 days'],['🕑','2:00 PM'],['📍','Home Stadium']].map(([ic,t])=>(
                    <span key={t} style={{display:'inline-flex',alignItems:'center',gap:5,font:'500 11.5px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',border:'1px solid var(--line)',borderRadius:999,padding:'6px 11px'}}><span>{ic}</span>{t}</span>
                  ))}
                </div>
                <div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',marginTop:10}}><b style={{color:'var(--ink)',fontWeight:600}}>Objective:</b> Win to secure top 3 in league standings.</div>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:6}}>
                {[['Game plan','Set','#059669'],['Starting lineup','Pending','#b45309'],['Travel','Home — none','var(--faint)']].map(([k,v,c])=>(
                  <div key={k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',background:'var(--bg)',borderRadius:9,padding:'8px 11px'}}>
                    <span style={{font:'500 12px/1 var(--font)',color:'var(--ink)'}}>{k}</span>
                    <span style={{font:'600 11px/1 var(--font)',color:c}}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          </React.Fragment>}
          {isEnd&&<EnduranceLoadCard athletes={athletes}/>}
          <CoachCheckinsCard athletes={athletes}/>

          {/* 4 · RECENT TRAINING / ACTIVITY */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,alignItems:'stretch'}}>
            <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'14px 16px'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
                <span style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase'}}>Recent Notes</span>
                <button onClick={()=>{setQaType('Note');setShowQA(true);}} style={{background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-500)'}}>+ Note</button>
              </div>
              {shownNotes.slice(0,4).map(n=>(
                <div key={n.id} style={{paddingBottom:10,marginBottom:10,borderBottom:'1px solid var(--line)'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}>
                    <span style={{font:'600 11.5px/1 var(--font)',color:'var(--ink)'}}>{n.ath}</span>
                    <span style={{font:'400 10px/1 var(--font)',color:'var(--faint)'}}>{n.date}</span>
                  </div>
                  <div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)'}}>{n.text}</div>
                </div>
              ))}
              {shownNotes.length===0&&<div style={{font:'400 12px/1 var(--font)',color:'var(--faint)'}}>No notes yet.</div>}
            </div>
            <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'14px 16px',display:'flex',flexDirection:'column',flex:1}}>
              <div style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase',marginBottom:10}}>Custom Tracking</div>
              <div style={{flex:1}}>
              {trackers.length===0&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginBottom:8}}>Track anything for this team — counters update with a tap.</div>}
              {trackers.map((t,i)=>(
                <div key={t.name+i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,padding:'6px 0',borderBottom:'1px solid var(--line)'}}>
                  <span style={{flex:1,font:'500 11.5px/1.3 var(--font)',color:'var(--ink)'}}>{t.name}</span>
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    <button onClick={()=>setTrackers(ts=>ts.map((x,j)=>j===i?{...x,val:Math.max(0,x.val-1)}:x))} style={{background:'var(--line)',border:'none',borderRadius:6,width:22,height:22,cursor:'pointer',font:'700 13px/1 var(--font)',color:'var(--ink)'}}>−</button>
                    <span style={{font:'600 12px/1 var(--font)',color:'var(--ink)',width:26,textAlign:'center'}}>{t.val}</span>
                    <button onClick={()=>setTrackers(ts=>ts.map((x,j)=>j===i?{...x,val:x.val+1}:x))} style={{background:'var(--t-500)',border:'none',borderRadius:6,width:22,height:22,cursor:'pointer',font:'700 13px/1 var(--font)',color:'#fff'}}>+</button>
                    <button onClick={()=>setTrackers(ts=>ts.filter((_,j)=>j!==i))} style={{background:'none',border:'none',cursor:'pointer',font:'400 12px/1 var(--font)',color:'var(--faint)',padding:'0 2px'}}>×</button>
                  </div>
                </div>
              ))}
              </div>
              <div style={{display:'flex',gap:6,marginTop:8}}>
                <input value={newTracker} onChange={e=>setNewTracker(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTracker()} placeholder="Track something, e.g. Water breaks"
                  style={{flex:1,minWidth:0,border:'1.5px solid var(--t-100)',borderRadius:9,padding:'8px 10px',font:'400 11.5px/1 var(--font)',color:'var(--ink)',background:'#fff',outline:'none'}}/>
                <button onClick={addTracker} style={{font:'600 11.5px/1 var(--font)',color:'#fff',background:'var(--t-500)',border:'none',borderRadius:9,padding:'0 12px',cursor:'pointer'}}>Add</button>
              </div>
            </div>
            </div>
            <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'14px 16px'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
                <span style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase'}}>{isEnd?"Today's Session":"Today's Practice"}</span>
                <button onClick={()=>onNav('ath-calendar')} style={{background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-500)'}}>+ Create</button>
              </div>
              <div style={{font:'600 11.5px/1.3 var(--font)',color:'var(--ink)',marginBottom:10,padding:'7px 9px',background:'var(--t-50)',borderRadius:8}}>📅 Today · 4:00 PM — Practice · {drills.filter(d=>d.done).length}/{drills.length} drills</div>
              {(isEnd?endDrills:drills).map(d=>(
                <div key={d.id} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 0',borderBottom:'1px solid var(--line)'}}>
                  <input type="checkbox" checked={d.done} onChange={()=>isEnd?setEndDrills(p=>p.map(x=>x.id===d.id?{...x,done:!x.done}:x)):toggleDrill(d.id)} style={{accentColor:'var(--t-500)',width:14,height:14,flexShrink:0}}/>
                  <span style={{font:'400 11.5px/1.3 var(--font)',color:d.done?'var(--faint)':'var(--ink)',textDecoration:d.done?'line-through':'none'}}>{d.label}</span>
                </div>
              ))}
              <div style={{font:'700 9.5px/1 var(--font)',color:'var(--faint)',letterSpacing:'.7px',textTransform:'uppercase',margin:'12px 0 6px'}}>Upcoming Training</div>
              {(isEnd?C_SCHED_END:C_SCHED).filter(e=>!e.isGame).slice(0,2).map(e=>(
                <div key={e.id} style={{display:'flex',justifyContent:'space-between',gap:8,padding:'6px 0',borderTop:'1px solid var(--line)'}}>
                  <span style={{font:'500 11.5px/1.3 var(--font)',color:'var(--ink)'}}>{e.type} — {e.notes}</span>
                  <span style={{font:'400 10.5px/1.3 var(--font)',color:'var(--faint)',flexShrink:0}}>{e.date} · {e.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT RAIL */}
        <div style={{display:'flex',flexDirection:'column',gap:16,height:'100%'}}>

          {/* 3 · ATHLETE ATTENTION */}
          <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'14px 16px'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
              <span style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase'}}>Athlete Attention</span>
              <button onClick={()=>onNav('ath-athletes')} style={{background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-500)'}}>All →</button>
            </div>
            <FloFlagRows athletes={athletes}/>
            {athletes.filter(a=>(attStatus[a.id]||a.status)!=='Active'||a.risk==='Medium'||a.risk==='High').slice(0,4).map(a=>{
              const st=attStatus[a.id]||a.status;
              return (
                <div key={a.id} style={{padding:'9px 0',borderBottom:'1px solid var(--line)'}}>
                  <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:3}}>
                    <span style={{width:7,height:7,borderRadius:'50%',background:st==='Injured'?'#ef4444':st==='Recovery'?'#f59e0b':'#f97316',flexShrink:0}}></span>
                    <span style={{flex:1,font:'600 12px/1 var(--font)',color:'var(--ink)'}}>{a.name}</span>
                    <span style={{font:'600 9.5px/1 var(--font)',padding:'3px 7px',borderRadius:999,background:STC_[st]||'#ffedd5',color:STT_[st]||'#9a3412'}}>{st==='Active'?a.risk+' risk':st}</span>
                  </div>
                  <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',paddingLeft:14}}>{(a.checkins[0]&&a.checkins[0].notes)||a.goal}</div>
                </div>
              );
            })}
            {athletes.filter(a=>(attStatus[a.id]||a.status)!=='Active').length===0&&<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)'}}>Everyone is active — no flags today.</div>}
          </div>

          {/* Team Readiness Today */}
          <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'14px 16px',flex:1}}>
            <div style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase',marginBottom:10}}>Team Readiness Today</div>
            {athletes.slice(0,8).map(a=>{
              const st=attStatus[a.id]||'Active';
              const score={Active:Math.floor(75+Math.random()*20),Recovery:Math.floor(45+Math.random()*25),Injured:Math.floor(20+Math.random()*20),Absent:0}[st]||80;
              const dot={Active:'#10b981',Recovery:'#f59e0b',Injured:'#ef4444',Absent:'#94a3b8'}[st]||'#10b981';
              const bar={Active:'var(--t-400)',Recovery:'#f59e0b',Injured:'#ef4444',Absent:'#94a3b8'}[st]||'var(--t-400)';
              return (
                <div key={a.id} style={{display:'flex',alignItems:'center',gap:8,padding:'7px 0',borderBottom:'1px solid var(--line)'}}>
                  <div style={{width:7,height:7,borderRadius:'50%',background:dot,flexShrink:0}}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{font:'500 11px/1 var(--font)',color:'var(--ink)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{a.name}</div>
                    <div style={{font:'400 9px/1 var(--font)',color:'var(--faint)',marginTop:2}}>{st}</div>
                  </div>
                  <div style={{width:50,textAlign:'right'}}>
                    {st!=='Absent'&&<>
                      <div style={{font:'700 12px/1 var(--font)',color:'var(--ink)'}}>{score}</div>
                      <div style={{height:3,background:'var(--line)',borderRadius:2,marginTop:3,width:50}}>
                        <div style={{height:'100%',width:`${score}%`,background:bar,borderRadius:2}}/>
                      </div>
                    </>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Readiness Trend */}
          <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'14px 16px'}}>
            <div style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase',marginBottom:12}}>Readiness Trend · 4 Wks</div>
            <div style={{display:'flex',alignItems:'flex-end',gap:10,height:64}}>
              {[['W1',88],['W2',82],['W3',79],['W4',84]].map(([w,v])=>(
                <div key={w} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4,height:'100%',justifyContent:'flex-end'}}>
                  <span style={{font:'600 10px/1 var(--font)',color:'var(--ink)'}}>{v}%</span>
                  <div style={{width:'100%',height:(v-60)/40*100+'%',minHeight:6,background:'var(--t-400)',borderRadius:4}}></div>
                  <span style={{font:'400 9px/1 var(--font)',color:'var(--faint)'}}>{w}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function fmtSW(ms){const min=Math.floor(ms/60000),sec=Math.floor((ms%60000)/1000),cs=Math.floor((ms%1000)/10);return(min>0?String(min).padStart(2,'0')+':':'')+String(sec).padStart(2,'0')+'.'+String(cs).padStart(2,'0');}

function StopwatchModal({onClose,athleteName,running,elapsed,laps,onStart,onStop,onReset,onLap}){
  return(
    <div style={{position:'fixed',inset:0,zIndex:800,background:'rgba(0,0,0,.55)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:360,background:'var(--surface)',borderRadius:20,padding:'20px 20px 24px',border:'2px solid var(--t-300)',boxShadow:'0 8px 32px rgba(0,0,0,.2)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
          <div><div style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>Stopwatch</div><div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginTop:2}}>{athleteName}</div></div>
          <button onClick={onClose} style={{background:'none',border:'none',font:'500 13px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>✕ Close</button>
        </div>
        <div style={{textAlign:'center',padding:'20px 0 24px',font:'700 52px/1 var(--font)',color:'var(--ink)',letterSpacing:'-2px',fontVariantNumeric:'tabular-nums'}}>{fmtSW(elapsed)}</div>
        <div style={{display:'flex',gap:10,marginBottom:16}}>
          {!running
            ? <button onClick={onStart} style={{flex:2,background:'var(--t-500)',border:'none',borderRadius:12,padding:'14px',font:'700 15px/1 var(--font)',color:'#fff',cursor:'pointer'}}>{elapsed>0?'Resume':'Start'}</button>
            : <button onClick={onStop} style={{flex:2,background:'#ef4444',border:'none',borderRadius:12,padding:'14px',font:'700 15px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Stop</button>}
          <button onClick={running?onLap:onReset} style={{flex:1,background:'var(--line)',border:'none',borderRadius:12,padding:'14px',font:'600 13px/1 var(--font)',color:'var(--ink)',cursor:'pointer'}}>{running?'Lap':'Reset'}</button>
        </div>
        {laps.length>0&&<div style={{maxHeight:140,overflowY:'auto'}}>{laps.map((l,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',padding:'7px 0',borderTop:'1px solid var(--line)'}}><span style={{font:'500 12px/1 var(--font)',color:'var(--faint)'}}>Lap {i+1}</span><span style={{font:'700 13px/1 var(--font)',color:'var(--ink)',fontVariantNumeric:'tabular-nums'}}>{fmtSW(l)}</span></div>)}</div>}
      </div>
    </div>
  );
}

function CheckInStatCard({c,a}){
  const [statsOpen,setStatsOpen]=React.useState(false);
  const s=a.stats||{};
  return (<div className="card">
    <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><span style={{font:'700 13px/1 var(--font)',color:'var(--ink)'}}>{c.date}</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>Check-in</span></div>
    <button onClick={()=>setStatsOpen(o=>!o)} style={{display:'flex',alignItems:'center',justifyContent:'space-between',width:'100%',background:'var(--bg)',border:'none',borderRadius:8,padding:'8px 10px',font:'600 11px/1 var(--font)',color:'var(--ink)',cursor:'pointer',marginBottom:statsOpen?8:0}}>
      <span>📊 Performance Stats</span>
      <span style={{font:'11px/1 sans-serif',color:'var(--faint)',display:'inline-block',transform:statsOpen?'rotate(180deg)':'none',transition:'transform .2s'}}>▼</span>
    </button>
    {statsOpen&&(<div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:5,marginBottom:8}}>
      {[['40-YD',s.dash||'—'],['VERT',s.vert||'—'],['3-CONE',s.cone||'—'],['BENCH',s.bench||'—'],['SQUAT',s.squat||'—'],['BODY FAT',s.fat||'—']].map(([k,v])=>(
        <div key={k} style={{background:'var(--bg)',borderRadius:8,padding:'7px',textAlign:'center'}}>
          <div style={{font:'600 8px/1 var(--font)',color:'var(--faint)',textTransform:'uppercase',letterSpacing:.4,marginBottom:3}}>{k}</div>
          <div style={{font:'700 13px/1 var(--font)',color:'var(--ink)'}}>{v}</div>
        </div>
      ))}
    </div>)}
    <div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)'}}>{c.notes}</div>
  </div>);
}

function AddAthleteModal({onClose}){
  const [f,setF]=useState({sport:'Football',status:'Active',disc:'Road'});
  const set=(k,v)=>setF(o=>({...o,[k]:v}));
  const endu=f.sport==='Endurance / Cycling';
  const lbl={font:'600 11px/1 var(--font)',color:'var(--faint)',marginBottom:5,textTransform:'uppercase',letterSpacing:.5};
  const inp={width:'100%',border:'1px solid var(--line)',borderRadius:8,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',boxSizing:'border-box'};
  const F=(label,k,ph,type)=>(<div key={k} style={{minWidth:0}}><div style={lbl}>{label}</div><input type={type||'text'} value={f[k]||''} onChange={e=>set(k,e.target.value)} placeholder={ph||''} style={inp}/></div>);
  const S=(label,k,opts)=>(<div key={k} style={{minWidth:0}}><div style={lbl}>{label}</div><select value={f[k]} onChange={e=>set(k,e.target.value)} style={inp}>{opts.map(o=><option key={o}>{o}</option>)}</select></div>);
  const row=(...c)=><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>{c}</div>;
  const sec=t=><div style={{font:'700 10.5px/1 var(--font)',color:'var(--t-600)',letterSpacing:.8,textTransform:'uppercase',margin:'16px 0 10px',paddingTop:12,borderTop:'1px solid var(--line)'}}>{t}</div>;
  const ok=f.first&&f.last&&f.email;
  return(
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:700,display:'flex',alignItems:'center',justifyContent:'center'}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:'var(--surface)',borderRadius:20,padding:20,width:460,maxWidth:'94vw',maxHeight:'86vh',overflowY:'auto',border:'2px solid var(--t-300)',boxShadow:'0 8px 32px rgba(0,0,0,.2)'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
          <span style={{font:'700 16px/1 var(--font)',color:'var(--ink)'}}>Add Athlete</span>
          <button onClick={onClose} style={{background:'none',border:'none',font:'600 18px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>×</button>
        </div>
        {row(S('Sport','sport',['Football','Baseball','Basketball','Soccer','Track','Endurance / Cycling']),S('Status','status',['Active','Injured','Recovery','Inactive']))}
        {row(F('First Name *','first'),F('Last Name *','last'))}
        {row(F('Date of Birth','dob','MM/DD/YYYY'),F('Athlete Email *','email','name@email.com','email'))}
        {row(F('Height','height','e.g. 5 ft 10 in'),F('Weight','weight',endu?'e.g. 158 lb (for W/kg)':'e.g. 172 lb'))}
        <div style={{marginBottom:4}}>{F('Primary Goal','goal',endu?'e.g. Raise FTP to 250 W':'e.g. Earn starting lineup')}</div>
        {!endu&&<>{sec('Team details')}{row(F('Jersey #','jersey','e.g. 12'),F('Position','pos','e.g. Quarterback'))}</>}
        {endu&&<>{sec('Endurance / cycling')}
          {row(S('Discipline','disc',['Road','Gravel','Track','Mountain bike','Triathlon','Running']),F('Weekly hours target','wk','e.g. 10','number'))}
          {row(F('Main event','event','e.g. 20K Time Trial'),F('Event date','evdate','MM/DD/YYYY'))}
          <div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',margin:'0 0 8px'}}>Starting numbers are optional. A first test or ride can fill them in later.</div>
          {row(F('FTP (W)','ftp','e.g. 225','number'),F('Max heart rate (bpm)','mhr','e.g. 191','number'))}
          {row(F('Resting heart rate (bpm)','rhr','e.g. 48','number'),F('Bikes','bikes','e.g. Road bike, 2,100 mi'))}
        </>}
        {sec('Safety (optional)')}
        {row(F('Emergency Contact','ec','Name and phone'),F('Medical Notes','med','Allergies, conditions'))}
        <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginBottom:16}}>The athlete gets an invite at this email to set up their own login. Fields marked * are required.</div>
        <div style={{display:'flex',gap:10}}>
          <button onClick={onClose} style={{flex:1,background:'none',border:'1.5px solid var(--t-400)',borderRadius:10,padding:'12px',font:'700 13px/1 var(--font)',color:'var(--t-500)',cursor:'pointer'}}>Cancel</button>
          <button onClick={ok?onClose:undefined} disabled={!ok} style={{flex:1,background:'var(--t-500)',border:'none',borderRadius:10,padding:'12px',font:'700 13px/1 var(--font)',color:'#fff',cursor:ok?'pointer':'default',opacity:ok?1:.5}}>Add Athlete</button>
        </div>
      </div>
    </div>
  );
}
function CAths({selId,setSelId,sportKey}){
  const ATHS=sportKey==='endurance'?C_ATH.filter(a=>a.sport==='Endurance'):C_ATH.filter(a=>a.sport!=='Endurance');
  const [sel,setSel]=useState(selId||null);
  const [showAdd,setShowAdd]=useState(false);
  useEffect(()=>{if(selId!==undefined)setSel(selId);},[selId]);
  const [ptab,setPtab]=useState('checkins');
  const [swOpen,setSwOpen]=useState(false);
  const [swAth,setSwAth]=useState(null);
  const [ciAth,setCiAth]=useState(null);
  const [noteAth,setNoteAth]=useState(null);
  const [swRunning,setSwRunning]=useState(false);
  const [swElapsed,setSwElapsed]=useState(0);
  const [swLaps,setSwLaps]=useState([]);
  useStore();
  const [logLabel,setLogLabel]=useState('');
  const [logMsg,setLogMsg]=useState(null);
  const [addCheckIn,setAddCheckIn]=useState(false);
  const [addNote,setAddNote]=useState(false);
  const [noteForm,setNoteForm]=useState({type:'Practice',obs:'',adj:'',focus:'',coach:'Coach Jordan'});
  const [tNotesX,setTNotesX]=useState({});
  const notesFor=a=>(tNotesX[a.id]||[]).concat(a.tNotes||[]);
  const saveNote=(a)=>{
    if(!noteForm.obs.trim()&&!noteForm.adj.trim()&&!noteForm.focus.trim()) return;
    const today=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'});
    const full=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    setTNotesX(m=>({...m,[a.id]:[{date:today,type:noteForm.type,obs:noteForm.obs.trim(),adj:noteForm.adj.trim(),focus:noteForm.focus.trim(),coach:noteForm.coach.trim()||'Coach Jordan',full},...(m[a.id]||[])]}));
    setNoteForm({type:'Practice',obs:'',adj:'',focus:'',coach:noteForm.coach});
    setAddNote(false);
  };
  const [ciForm,setCiForm]=useState({date:'',energy:3,notes:''});
  const swIRef=React.useRef(null);
  const swSRef=React.useRef(0);
  const swStart=()=>{swSRef.current=Date.now()-swElapsed;swIRef.current=setInterval(()=>setSwElapsed(Date.now()-swSRef.current),50);setSwRunning(true);setSwOpen(false);};
  const swStop=()=>{clearInterval(swIRef.current);setSwRunning(false);};
  const swReset=()=>{clearInterval(swIRef.current);setSwRunning(false);setSwElapsed(0);setSwLaps([]);};
  const swLapFn=()=>setSwLaps(l=>[...l,swElapsed]);
  React.useEffect(()=>()=>clearInterval(swIRef.current),[]);
  return (<div>
    <div className="app-header"><div className="app-header-top"><span className="app-eyebrow">HEALTH FLO ATHLETICS</span></div><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}><div className="app-greeting">Athletes</div><button onClick={()=>setShowAdd(true)} className="btn btn-teal btn-sm">+ Add Athlete</button></div><div className="app-date">{C_ATH.length} athletes</div></div>
    {showAdd&&<AddAthleteModal onClose={()=>setShowAdd(false)}/>}
    {addCheckIn&&ciAth&&<AthleteDetail a={ciAth} onClose={()=>setAddCheckIn(false)}/>}
    {noteAth&&!addNote&&<div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:900,display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setNoteAth(null)}><div style={{background:'var(--bg)',borderRadius:18,padding:20,width:540,maxWidth:'94vw',maxHeight:'86vh',overflowY:'auto'}} onClick={e=>e.stopPropagation()}><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><span style={{font:'700 16px/1 var(--font)',color:'var(--ink)'}}>Training Notes — {noteAth.name}</span><div style={{display:'flex',gap:8,alignItems:'center'}}><button onClick={()=>setAddNote(true)} style={{background:'#159385',border:'none',borderRadius:9,padding:'8px 14px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer'}}>+ Note</button><button onClick={()=>setNoteAth(null)} style={{background:'none',border:'none',font:'500 16px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>✕</button></div></div>{notesFor(noteAth).length===0&&<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)',textAlign:'center',padding:'18px 0'}}>No training notes yet.</div>}{notesFor(noteAth).map((n,i)=>(<div key={i} className="card"><div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><span style={{font:'700 13px/1 var(--font)',color:'var(--ink)'}}>{n.date} — {n.type}</span>{n.intensity&&<span style={{font:'600 11px/1 var(--font)',padding:'3px 8px',borderRadius:999,background:'var(--t-50)',color:'var(--t-600)',border:'1px solid var(--t-100)'}}>{n.intensity}</span>}</div>{n.obs||n.adj||n.focus?(<><div style={{display:'flex',flexDirection:'column',gap:10}}>{[['Observation',n.obs],['Adjustment',n.adj],['Focus Next Session',n.focus]].filter(([,v])=>v).map(([k,v])=>(<div key={k}><div style={{font:'700 10px/1 var(--font)',color:'var(--t-600)',letterSpacing:.6,textTransform:'uppercase',marginBottom:3}}>{k}</div><div style={{font:'400 13px/1.4 var(--font)',color:'var(--ink)'}}>{v}</div></div>))}</div><div style={{display:'flex',gap:14,marginTop:10,paddingTop:8,borderTop:'1px solid var(--line)'}}><span style={{font:'500 11px/1 var(--font)',color:'var(--faint)'}}>Coach: {n.coach||'Coach Jordan'}</span><span style={{font:'500 11px/1 var(--font)',color:'var(--faint)'}}>Date: {n.full||n.date+', 2026'}</span></div></>):(<div style={{font:'400 13px/1.4 var(--font)',color:'var(--ink)'}}>{n.notes}</div>)}</div>))}</div></div>}
    {addNote&&<div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:900,display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setAddNote(false)}><div style={{background:'var(--surface)',borderRadius:18,padding:22,width:420,maxWidth:'92vw',maxHeight:'88vh',overflowY:'auto'}} onClick={e=>e.stopPropagation()}><div style={{font:'700 16px/1 var(--font)',color:'var(--ink)',marginBottom:14}}>Add Training Note</div><label style={{font:'700 10px/1 var(--font)',color:'var(--faint)',letterSpacing:.6,textTransform:'uppercase',display:'block',marginBottom:4}}>Session</label><select value={noteForm.type} onChange={e=>setNoteForm(f=>({...f,type:e.target.value}))} style={{width:'100%',border:'1px solid var(--line)',borderRadius:8,padding:'9px',font:'500 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',marginBottom:12,outline:'none'}}><option>Practice</option><option>Game</option><option>Conditioning</option><option>Recovery</option></select>{[['obs','Observation','e.g. Strong improvement in sprint technique. Needs to maintain form during final 20m.'],['adj','Adjustment','e.g. Reduced sprint repetitions from 6 → 4 due to fatigue.'],['focus','Focus Next Session','e.g. Acceleration + maintaining form under fatigue.']].map(([k,l,ph])=>(<div key={k}><label style={{font:'700 10px/1 var(--font)',color:'var(--faint)',letterSpacing:.6,textTransform:'uppercase',display:'block',marginBottom:4}}>{l}</label><textarea value={noteForm[k]} onChange={e=>setNoteForm(f=>({...f,[k]:e.target.value}))} placeholder={ph} rows={2} style={{width:'100%',boxSizing:'border-box',border:'1px solid var(--line)',borderRadius:8,padding:'8px',font:'400 13px/1.4 var(--font)',color:'var(--ink)',background:'var(--bg)',resize:'none',outline:'none',marginBottom:12}}/></div>))}<label style={{font:'700 10px/1 var(--font)',color:'var(--faint)',letterSpacing:.6,textTransform:'uppercase',display:'block',marginBottom:4}}>Coach</label><input value={noteForm.coach} onChange={e=>setNoteForm(f=>({...f,coach:e.target.value}))} style={{width:'100%',boxSizing:'border-box',border:'1px solid var(--line)',borderRadius:8,padding:'9px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',marginBottom:14}}/><div style={{display:'flex',gap:8}}><button onClick={()=>setAddNote(false)} style={{flex:1,background:'none',border:'1px solid var(--line)',borderRadius:10,padding:'11px',font:'600 13px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>Cancel</button><button onClick={()=>saveNote(noteAth)} style={{flex:1,background:'#159385',border:'none',borderRadius:10,padding:'11px',font:'700 13px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Save Note</button></div></div></div>}
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:10,padding:'0 12px 16px'}}>
    {ATHS.map((a,i)=>(<div key={i} onClick={()=>setNoteAth(a)} style={{background:'var(--surface)',border:'1px solid var(--line)',borderRadius:14,padding:'16px 13px 13px',textAlign:'center',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:8}}><div style={{width:48,height:48,borderRadius:'50%',background:'var(--t-500)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 15px/1 var(--font)',color:'#fff'}}>{a.init}</div><div><div style={{font:'600 14px/1.2 var(--font)',color:'var(--ink)'}}>{a.name}</div><div style={{font:'400 12px/1 var(--font)',color:'var(--faint)',marginTop:3}}>{a.pos} · {a.sport}</div></div><div style={{display:'flex',alignItems:'center',gap:8}}><span style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>{a.readiness}</span><span style={{font:'600 10px/1 var(--font)',padding:'3px 8px',borderRadius:999,background:STC_[a.status]||'#f3f4f6',color:STT_[a.status]||'var(--ink)'}}>{a.status}</span></div><div style={{width:'100%',display:'grid',gridTemplateColumns:'1fr 1fr',gap:4,marginTop:2}}>{[['Load',a.load],['Recovery',a.recovery],['Risk',a.risk],['Height',a.height],['Weight',a.weight]].map(([k,v])=>(<div key={k} style={{background:'var(--bg)',borderRadius:7,padding:'6px 7px',display:'flex',justifyContent:'space-between',gap:6}}><span style={{font:'500 10px/1.2 var(--font)',color:'var(--faint)'}}>{k}</span><span style={{font:'600 10px/1.2 var(--font)',color:'var(--ink)'}}>{v}</span></div>))}</div><div style={{width:'100%',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:7,padding:'6px 8px',textAlign:'left'}}><span style={{font:'700 9px/1.2 var(--font)',color:'var(--t-600)',letterSpacing:.5,textTransform:'uppercase'}}>Goal</span><div style={{font:'500 11px/1.3 var(--font)',color:'var(--ink)',marginTop:2}}>{a.goal}</div></div><div style={{width:'100%',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:7,padding:'6px 8px',textAlign:'left'}}><span style={{font:'700 9px/1.2 var(--font)',color:'var(--t-600)',letterSpacing:.5,textTransform:'uppercase'}}>AI Summary</span><div style={{font:'400 11px/1.35 var(--font)',color:'var(--ink)',marginTop:2}}>{a.status==='Active'?a.name.split(' ')[0]+' performing well — readiness '+a.readiness+'/100.':a.status==='Injured'?a.name.split(' ')[0]+' is injured. Do not rush return.':a.name.split(' ')[0]+' in recovery — monitor load.'}</div></div><div style={{width:'100%',display:'flex',gap:6,marginTop:2}}><button onClick={e=>{e.stopPropagation();if(swAth&&swAth.id===a.id){clearInterval(swIRef.current);setSwRunning(false);setSwAth(null);}else{setSwAth(a);clearInterval(swIRef.current);setSwRunning(false);setSwElapsed(0);setSwLaps([]);}}} style={{flex:1,background:'none',border:'1.5px solid var(--t-400)',borderRadius:8,padding:'8px 4px',font:'600 11px/1 var(--font)',color:'var(--t-600)',cursor:'pointer'}}>⏱ Stopwatch</button><button onClick={e=>{e.stopPropagation();setCiAth(a);setAddCheckIn(true);}} style={{flex:1,background:'var(--t-500)',border:'none',borderRadius:8,padding:'8px 4px',font:'600 11px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Check-ins</button><button onClick={e=>{e.stopPropagation();setNoteAth(a);setAddNote(false);}} style={{flex:1,background:'none',border:'1.5px solid var(--line)',borderRadius:8,padding:'8px 4px',font:'600 11px/1 var(--font)',color:'var(--ink)',cursor:'pointer'}}>📝 Notes</button></div>{swAth&&swAth.id===a.id&&<div onClick={e=>e.stopPropagation()} style={{width:'100%',background:'var(--bg)',border:'1.5px solid var(--t-300)',borderRadius:10,padding:'10px 10px 12px',marginTop:2,cursor:'default'}}><div style={{font:'700 22px/1 var(--font)',color:'var(--ink)',fontVariantNumeric:'tabular-nums',textAlign:'center',marginBottom:8}}>{fmtSW(swElapsed)}</div><div style={{display:'flex',gap:6,justifyContent:'center'}}>{swRunning?<React.Fragment><button onClick={()=>{clearInterval(swIRef.current);setSwRunning(false);}} style={{flex:1,background:'#ef4444',border:'none',borderRadius:8,padding:'8px 0',font:'600 11px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Stop</button><button onClick={()=>setSwLaps(l=>[...l,swElapsed])} style={{flex:1,background:'none',border:'1.5px solid var(--t-400)',borderRadius:8,padding:'8px 0',font:'600 11px/1 var(--font)',color:'var(--t-600)',cursor:'pointer'}}>Lap</button></React.Fragment>:<React.Fragment><button onClick={()=>{swSRef.current=Date.now()-swElapsed;swIRef.current=setInterval(()=>setSwElapsed(Date.now()-swSRef.current),50);setSwRunning(true);}} style={{flex:1,background:'var(--t-500)',border:'none',borderRadius:8,padding:'8px 0',font:'600 11px/1 var(--font)',color:'#fff',cursor:'pointer'}}>{swElapsed>0?'Resume':'Start'}</button><button onClick={()=>{clearInterval(swIRef.current);setSwRunning(false);setSwElapsed(0);setSwLaps([]);}} style={{flex:1,background:'none',border:'1.5px solid var(--line)',borderRadius:8,padding:'8px 0',font:'600 11px/1 var(--font)',color:'var(--ink)',cursor:'pointer'}}>Reset</button></React.Fragment>}</div>{swLaps.length>0&&<div style={{marginTop:8,maxHeight:76,overflowY:'auto'}}>{swLaps.map((l,li)=>(<div key={li} style={{display:'flex',justifyContent:'space-between',font:'500 10.5px/1.6 var(--font)',color:'var(--faint)'}}><span>Lap {li+1}</span><span style={{fontVariantNumeric:'tabular-nums',color:'var(--ink)'}}>{fmtSW(l)}</span></div>))}</div>}{!swRunning&&swElapsed>0&&<div style={{marginTop:8,display:'flex',gap:6}}><input value={logLabel} onChange={e=>setLogLabel(e.target.value)} placeholder="What was timed? e.g. 40-yd dash" style={{flex:1,minWidth:0,border:'1px solid var(--line)',borderRadius:8,padding:'7px 9px',font:'400 11.5px/1 var(--font)',color:'var(--ink)',background:'var(--surface)',outline:'none'}}/><button onClick={()=>{FloStore.addResult(a.id,{label:logLabel.trim()||'Timed effort',ms:swElapsed,laps:swLaps,date:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})});setLogLabel('');clearInterval(swIRef.current);setSwRunning(false);setSwElapsed(0);setSwLaps([]);setLogMsg(a.id);}} style={{background:'var(--t-500)',border:'none',borderRadius:8,padding:'0 12px',font:'600 11px/1 var(--font)',color:'#fff',cursor:'pointer',whiteSpace:'nowrap'}}>Log result</button></div>}{logMsg===a.id&&swElapsed===0&&<div style={{marginTop:8,font:'600 11px/1 var(--font)',color:'#059669'}}>Result logged</div>}{FloStore.results(a.id).length>0&&<div style={{marginTop:8,borderTop:'1px solid var(--line)',paddingTop:6}}><div style={{font:'700 9px/1 var(--font)',color:'var(--t-600)',letterSpacing:.5,textTransform:'uppercase',marginBottom:4}}>Logged results</div>{FloStore.results(a.id).slice(-3).reverse().map(r=>(<div key={r.id} style={{display:'flex',justifyContent:'space-between',gap:8,font:'500 10.5px/1.6 var(--font)',color:'var(--faint)'}}><span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.label} · {r.date}</span><span style={{fontVariantNumeric:'tabular-nums',color:'var(--ink)',flexShrink:0}}>{fmtSW(r.ms)}{r.laps&&r.laps.length>0?' · '+r.laps.length+' laps':''}</span></div>))}</div>}</div>}</div>))}
    </div>
  </div>);
}

function CCal({sportKey}){
  const endu=sportKey==='endurance',SCHED=endu?C_SCHED_END:C_SCHED,ETYPES=endu?EVT_END:EVT_TEAM;
  const [sel,setSel]=useState(null);
  const [cur,setCur]=useState(new Date(2026,6,1));
  const [evModal,setEvModal]=useState(false);
  const [evForm,setEvForm]=useState({type:'Practice',date:'',time:'',loc:'',notes:''});
  const [added,setAdded]=useState([]);
  const saveEv=()=>{ if(!evForm.date) return; const d=new Date(evForm.date+'T00:00'); const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; setAdded(ev=>[...ev,{id:'new'+Date.now(),type:evForm.type,date:MON[d.getMonth()]+' '+d.getDate(),time:evForm.time||'4:00 PM',loc:evForm.loc,notes:evForm.notes,isGame:evForm.type==='Game'}]); setEvModal(false); setEvForm({type:'Practice',date:'',time:'',loc:'',notes:''}); };
  const TODAY=new Date(2026,6,9);
  const MONNUM={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
  const evDate=ev=>{const [m,d]=ev.date.split(' ');return new Date(2026,MONNUM[m],parseInt(d));};
  const sameDay=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
  const first=new Date(cur.getFullYear(),cur.getMonth(),1);
  const start=new Date(first);start.setDate(1-first.getDay());
  const last=new Date(cur.getFullYear(),cur.getMonth()+1,0);
  const total=Math.ceil((first.getDay()+last.getDate())/7)*7;
  const cells=[];for(let i=0;i<total;i++){const d=new Date(start);d.setDate(start.getDate()+i);cells.push(d);}
  const eventsOn=d=>[...SCHED,...added].filter(e=>sameDay(evDate(e),d));
  if(sel&&sel.isGame) return (<div>
    <div className="app-header"><button onClick={()=>setSel(null)} style={{background:'none',border:'none',color:'var(--t-500)',font:'500 13px/1 var(--font)',cursor:'pointer',display:'flex',alignItems:'center',gap:4,padding:0,marginBottom:8}}>← Back</button><div style={{font:'600 10px/1 var(--font)',color:'var(--t-500)',letterSpacing:.8,textTransform:'uppercase',marginBottom:4}}>GAME MANAGEMENT</div><div style={{font:'700 18px/1.2 var(--font)',color:'var(--ink)'}}>vs FC Rivals</div><div style={{font:'400 12px/1 var(--font)',color:'var(--faint)',marginTop:2}}>{sel.date} · {sel.time} · {sel.loc}</div></div>
    {[['Offensive Focus','High press, quick transitions.'],['Defensive Focus','Compact back line. Press #8 early.'],['Key Matchup','Jordan Lee vs their #8.'],['Objective','Win — secure top 3.']].map(([k,v])=>(<div key={k} className="card" style={{marginBottom:10}}><div style={{font:'600 11px/1 var(--font)',color:'var(--t-500)',letterSpacing:.8,textTransform:'uppercase',marginBottom:6}}>{k}</div><div style={{font:'400 13px/1.5 var(--font)',color:'var(--ink)'}}>{v}</div></div>))}
    <div className="card"><div style={{font:'600 11px/1 var(--font)',color:'var(--faint)',textTransform:'uppercase',letterSpacing:.8,marginBottom:8}}>COACH NOTES</div><textarea placeholder="Halftime notes, post-game review…" rows={4} style={{width:'100%',border:'1px solid var(--line)',borderRadius:10,padding:'10px',font:'400 13px/1.5 var(--font)',color:'var(--ink)',background:'var(--bg)',resize:'none',outline:'none',marginBottom:10}}/><button style={{width:'100%',background:'var(--t-500)',border:'none',borderRadius:10,padding:'11px',font:'600 13px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Save Notes</button></div>
  </div>);
  return (<div>
    <div className="app-header"><div className="app-header-top"><span className="app-eyebrow">HEALTH FLO ATHLETICS</span></div><div className="app-greeting">Team Calendar</div><div className="app-date">July 2026</div></div>
    <div style={{padding:'0 12px 16px'}}>
      <div className="card" style={{marginBottom:0}}>
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
          <button onClick={()=>setCur(c=>new Date(c.getFullYear(),c.getMonth()-1,1))} style={{width:30,height:28,border:'1px solid var(--line)',borderRadius:7,background:'#fff',cursor:'pointer',font:'600 14px/1 var(--font)',color:'var(--ink)'}}>‹</button>
          <button onClick={()=>setCur(c=>new Date(c.getFullYear(),c.getMonth()+1,1))} style={{width:30,height:28,border:'1px solid var(--line)',borderRadius:7,background:'#fff',cursor:'pointer',font:'600 14px/1 var(--font)',color:'var(--ink)'}}>›</button>
          <button onClick={()=>setCur(new Date(2026,6,1))} style={{height:28,padding:'0 12px',border:'1px solid var(--line)',borderRadius:7,background:'#fff',cursor:'pointer',font:'500 12px/1 var(--font)',color:'var(--ink)'}}>today</button>
          <div style={{flex:1,textAlign:'center',font:'600 19px/1 var(--font)',color:'var(--ink)'}}>{cur.toLocaleString('en-US',{month:'long',year:'numeric'})}</div>
          <button onClick={()=>{setEvForm(f=>({...f,type:ETYPES[0]}));setEvModal(true);}} style={{background:'var(--t-500)',border:'none',borderRadius:8,padding:'8px 14px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer'}}>+ Add Event</button>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',background:'var(--line)',gap:1,border:'1px solid var(--line)',borderRadius:8,overflow:'hidden'}}>
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d} style={{background:'var(--bg)',padding:'7px 0',textAlign:'center',font:'600 11px/1 var(--font)',color:'var(--faint)'}}>{d}</div>)}
          {cells.map((d,i)=>{const evs=eventsOn(d);const inMonth=d.getMonth()===cur.getMonth();const isToday=sameDay(d,TODAY);
            return (
              <div key={i} style={{background:isToday?'var(--t-50)':'#fff',minHeight:88,minWidth:0,padding:'4px 4px 6px',opacity:inMonth?1:.45}}>
                <div style={{textAlign:'right',font:'500 11px/1 var(--font)',color:isToday?'var(--t-600)':'var(--faint)',marginBottom:4,paddingRight:2}}>{d.getDate()}</div>
                <div style={{display:'flex',flexDirection:'column',gap:2}}>
                  {evs.map(ev=>(
                    <div key={ev.id} onClick={()=>ev.isGame&&setSel(ev)} title={ev.type+': '+ev.notes} style={{background:EVT_[ev.type]||'#999',color:'#fff',borderRadius:3,padding:'3px 5px',font:'500 10px/1.2 var(--font)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',cursor:ev.isGame?'pointer':'default'}}>{ev.time?ev.time.replace(':00','').replace(' AM','a').replace(' PM','p')+' ':''}{ev.type}{ev.notes?' — '+ev.notes:''}</div>
                  ))}
                </div>
              </div>
            );})}
        </div>
        <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:12}}>
          {ETYPES.map(t=>(
            <span key={t} style={{display:'flex',alignItems:'center',gap:5,font:'500 11px/1 var(--font)',color:'var(--faint)'}}>
              <span style={{width:9,height:9,borderRadius:3,background:EVT_[t],flexShrink:0}}></span>{t}
            </span>
          ))}
        </div>
      </div>
    </div>
    {evModal&&<div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setEvModal(false)}>
      <div style={{background:'var(--surface)',borderRadius:18,padding:24,width:400,maxWidth:'92vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',position:'relative'}} onClick={e=>e.stopPropagation()}>
        <button onClick={()=>setEvModal(false)} style={{position:'absolute',top:14,right:14,background:'none',border:'none',cursor:'pointer',font:'500 17px/1 var(--font)',color:'var(--faint)'}}>✕</button>
        <div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)',marginBottom:16}}>Add Event</div>
        <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Event Type</div>
        <select value={evForm.type} onChange={e=>setEvForm(f=>({...f,type:e.target.value}))} style={{width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'500 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',marginBottom:12}}>
          {ETYPES.map(t=><option key={t}>{t}</option>)}
        </select>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:12}}>
          <div><div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Date</div>
            <input type="date" value={evForm.date} onChange={e=>setEvForm(f=>({...f,date:e.target.value}))} style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--line)',borderRadius:10,padding:'9px 10px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/></div>
          <div><div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Time</div>
            <input value={evForm.time} onChange={e=>setEvForm(f=>({...f,time:e.target.value}))} placeholder="e.g. 4:00 PM" style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--line)',borderRadius:10,padding:'9px 10px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/></div>
        </div>
        <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Location</div>
        <input value={evForm.loc} onChange={e=>setEvForm(f=>({...f,loc:e.target.value}))} placeholder="e.g. Main Field" style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',marginBottom:12}}/>
        <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Notes</div>
        <input value={evForm.notes} onChange={e=>setEvForm(f=>({...f,notes:e.target.value}))} placeholder="e.g. Conditioning + drills" style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',marginBottom:16}}/>
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-outline" style={{flex:1}} onClick={()=>setEvModal(false)}>Cancel</button>
          <button className="btn btn-teal" style={{flex:1,opacity:evForm.date?1:.5}} disabled={!evForm.date} onClick={saveEv}>Add Event</button>
        </div>
      </div>
    </div>}
  </div>);
}

function CStats(){
  const [team,setTeam]=useState('football');
  const [selAth,setSelAth]=useState('all');
  const INSIGHT_LIB={
    football:{
      form:['Shotgun formation has resulted in positive plays 72% of the time.','Goal Line offense converted on 8 of 10 attempts inside the 5.'],
      posit:['Your wide receiver lines up wider on your most successful passing plays.','Plays where the running back offsets right average 1.8 more yards.'],
      opp:['Opponent blitzed from the left side on 7 of 10 third-down plays.','This defense shifts to Nickel whenever you show three receivers.'],
      move:['Player DR tends to drift too deep on defensive possessions.','Your tight end releases late on 4 of the last 6 recorded plays.'],
      lineup:['This offensive line combination averages 6.8 yards per carry.','Your team performs best with Marcus and Kai on the field together.'],
      rec:['Against teams using a 4-3 defense, your Trips Right formation has the highest success rate.','When trailing in the fourth quarter, Shotgun generates your most positive plays.'],
      prac:['Receivers frequently line up too close together.','Players often lose their defensive assignments after substitutions.'],
    },
    basketball:{
      form:['Your 2-3 Zone has allowed only 18 points over the last four games.','5-Out sets produced a scoring play on 64% of recorded possessions.'],
      posit:['When your point guard starts higher above the three-point line, your offense averages more open shots.','Corner spacing is 3 ft tighter on possessions that ended in a miss.'],
      opp:['This team consistently presses after made free throws.','Opponent collapses to the paint whenever you enter the post.'],
      move:['Player DR tends to drift too deep on defensive possessions.','Your center vacates the weak-side block early on 6 of 9 plays.'],
      lineup:['Your team performs best when Sofia and Emma are on the court together.','This five-player group outscored opponents in 7 of 8 recorded stretches.'],
      rec:['Against a 2-3 Zone, your Horns set has the highest success rate.','When trailing in the fourth quarter, your 5-Out offense generates the most open three-point opportunities.'],
      prac:['Defensive spacing is inconsistent on the weak side.','Players often lose their defensive assignments after substitutions.'],
    },
    soccer:{
      form:['Your 4-3-3 produced a shot on 68% of recorded attacking plays.','Switching to 3-5-2 in the second half reduced conceded chances.'],
      posit:['Your fullbacks push 8 yds higher on your most successful build-ups.','Goals come more often when both central midfielders stay inside the width of the box.'],
      opp:['Opponent presses high immediately after losing possession in 7 of 10 plays.','This team drops both banks deep after conceding.'],
      move:['Your striker spends 65% of attacking plays outside the penalty area.','Player DR tends to drift too deep on defensive possessions.'],
      lineup:['Your attack is most productive with Sofia and Kai paired up front.','This back four kept a clean sheet in 3 of the last 4 recorded halves.'],
      rec:['Against a 4-4-2, your 4-2-3-1 creates the most central overloads.','When chasing a goal late, 3-5-2 generates the most box entries.'],
      prac:['Defensive spacing is inconsistent on the weak side.','Wingers frequently occupy the same channel.'],
    },
    baseball:{
      form:['Double Play Depth turned 5 of 7 recorded opportunities.','Infield In held the runner at third on 4 of 5 plays.'],
      posit:['Outfield positioning was 12 ft shallow on hits that dropped in.','Your shortstop starts wider on successful double-play turns.'],
      opp:['This lineup pulls to the left side in 7 of 10 recorded at-bats.','Opponent attempts a steal on the first pitch after a walk.'],
      move:['Player DR tends to drift too deep on defensive possessions.','Your second baseman breaks late toward the bag on steal attempts.'],
      lineup:['Your defense is strongest with Emma at shortstop and David at second.','This infield combination committed no errors across 6 recorded innings.'],
      rec:['Against pull-heavy hitters, Shift Right has limited extra-base hits.','With a runner on first and one out, Double Play Depth is your highest-percentage alignment.'],
      prac:['Infield spacing is inconsistent with runners on base.','Relay throws break down when the cutoff man drifts.'],
    },
  };
  const INSIGHT_CATS=[
    {k:'form',icon:'📐',label:'Formation Effectiveness'},
    {k:'posit',icon:'📍',label:'Positioning Trends'},
    {k:'opp',icon:'🔍',label:'Opponent Tendencies'},
    {k:'move',icon:'🏃',label:'Player Movement'},
    {k:'lineup',icon:'🤝',label:'Successful Lineups'},
    {k:'rec',icon:'💡',label:'Formation Recommendations'},
    {k:'prac',icon:'🎯',label:'Practice Recommendations'},
  ];
  const TEAM_OPTS=[
    {k:'football',t:'football',label:'🏈 Football'},
    {k:'baseball',t:'baseball',label:'⚾ Baseball'},
    {k:'basketball',t:'court',label:'🏀 Basketball'},
    {k:'soccer',t:'field',label:'⚽ Soccer'},
  ];
  const CATS=[
    {key:'avg',label:'Team Averages',icon:'📊',desc:'Aggregate performance scores across all athletes this week.',items:[
      {label:'Avg Readiness',val:'87%'},{label:'Avg Performance',val:'82%'},{label:'Avg Recovery',val:'79%'},{label:'Top Performer',val:'Marcus R.'},
    ]},
    {key:'attendance',label:'Attendance',icon:'✅',desc:'Practice and session attendance rates.',items:[
      {label:'This Week',val:'92%'},{label:'Last Week',val:'88%'},{label:'Month Avg',val:'90%'},{label:'Perfect Attendance',val:'4 athletes'},
    ]},
    {key:'injury',label:'Injury Trends',icon:'🩹',desc:'Active injuries and recovery status across the roster.',items:[
      {label:'Active Injuries',val:'2'},{label:'In Recovery',val:'1'},{label:'Cleared This Week',val:'1'},{label:'Avg Recovery Time',val:'6 days'},
    ]},
  ];
  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase'}}>{selAth==='all'?'Athlete Insights · Team Overview':'Athlete Insights'}</div>
        {selAth==='all'&&<div style={{display:'flex',alignItems:'center',gap:8}}>
          <span style={{font:'700 9px/1 var(--font)',color:'var(--faint)',letterSpacing:'.6px',textTransform:'uppercase'}}>Team</span>
          <select value={team} onChange={e=>setTeam(e.target.value)} style={{font:'600 12px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--t-400)',borderRadius:8,padding:'8px 10px',background:'var(--surface)',outline:'none'}}>
            {TEAM_OPTS.map(o=><option key={o.k} value={o.k}>{o.label}</option>)}
          </select>
        </div>}
      </div>
      <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
        {[{id:'all',name:'All athletes',init:''},...C_ATH].map(x=>{const on=selAth===x.id;return <button key={x.id} onClick={()=>setSelAth(x.id)} style={{display:'inline-flex',alignItems:'center',gap:6,font:'600 12px/1 var(--font)',padding:x.init?'5px 12px 5px 5px':'8px 14px',borderRadius:99,cursor:'pointer',whiteSpace:'nowrap',border:'1.5px solid '+(on?'var(--t-500)':'var(--line)'),background:on?'var(--t-500)':'var(--surface)',color:on?'#fff':'var(--ink)'}}>{x.init&&<span style={{width:22,height:22,borderRadius:'50%',background:on?'rgba(255,255,255,.25)':'var(--t-50)',color:on?'#fff':'var(--t-600)',display:'inline-flex',alignItems:'center',justifyContent:'center',font:'700 9px/1 var(--font)'}}>{x.init}</span>}{x.name}</button>;})}
      </div>
      {selAth!=='all'?<AthleteInsights a={C_ATH.find(x=>x.id===selAth)||C_ATH[0]}/>:<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,alignItems:'start'}}>
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <PlayAnalytics team={team} TEAM_OPTS={TEAM_OPTS}/>
          <PositionalInsights team={team} TEAM_OPTS={TEAM_OPTS} INSIGHT_LIB={INSIGHT_LIB} INSIGHT_CATS={INSIGHT_CATS}/>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
        {CATS.map(c=>(
          <div key={c.key} style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:16}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
              <span style={{fontSize:20}}>{c.icon}</span>
              <span style={{font:'700 14px/1 var(--font)',color:'var(--ink)'}}>{c.label}</span>
            </div>
            <p style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',margin:'0 0 12px'}}>{c.desc}</p>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {c.items.map((it,i)=>(
                <div key={i} style={{background:'var(--t-50)',borderRadius:10,padding:'10px 12px'}}>
                  <div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginBottom:4}}>{it.label}</div>
                  <div style={{font:'700 15px/1 var(--font)',color:'var(--t-600)'}}>{it.val}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        </div>
      </div>}
    </div>
  );
}

function PositionalInsights({team,TEAM_OPTS,INSIGHT_LIB,INSIGHT_CATS}){
  const [session,setSession]=useState('Game');
  const [range,setRange]=useState('Last 4 Games');
  const [from,setFrom]=useState('');
  const [to,setTo]=useState('');
  const [busy,setBusy]=useState(false);
  const [out,setOut]=useState(null);
  const RANGES=['Last Game','Last 4 Games','Last 7 Days','Last 30 Days','Full Season','Custom Range'];
  useEffect(()=>{setOut(null);},[team]);
  const ins={width:'100%',font:'600 11px/1 var(--font)',color:'var(--ink)',border:'1px solid var(--line)',borderRadius:7,padding:'8px 8px',background:'var(--surface)',outline:'none',boxSizing:'border-box'};
  const lbl={font:'700 9px/1 var(--font)',color:'var(--faint)',letterSpacing:'.4px',textTransform:'uppercase',display:'block',marginBottom:4};
  const generate=()=>{
    setBusy(true);
    const opt=TEAM_OPTS.find(o=>o.k===team);
    let plays=[];
    try{plays=JSON.parse(localStorage.getItem('flo_plays_'+opt.t)||'[]');}catch(e){}
    if(range==='Custom Range'&&(from||to)){
      const f=from?new Date(from).getTime():0;
      const t=to?new Date(to).getTime()+86400000:Infinity;
      plays=plays.filter(p=>p.id>=f&&p.id<=t);
    } else if(range==='Last Game') plays=plays.slice(0,12);
    else if(range==='Last 7 Days') plays=plays.filter(p=>p.id>=Date.now()-6048e5);
    else if(range==='Last 30 Days') plays=plays.filter(p=>p.id>=Date.now()-2592e6);
    const tally={};
    plays.forEach(p=>{if(!p.off||p.off==='Custom')return;
      tally[p.off]=tally[p.off]||{n:0,pos:0};
      tally[p.off].n++;
      if(p.result==='Scored'||p.result==='Big Gain') tally[p.off].pos++;});
    const measured=Object.entries(tally).sort((a,b)=>b[1].n-a[1].n).slice(0,3)
      .map(([k,v])=>`${k} produced a positive result on ${Math.round(v.pos/v.n*100)}% of ${v.n} recorded play${v.n===1?'':'s'}.`);
    setTimeout(()=>{setOut({count:plays.length,measured,lib:INSIGHT_LIB[team]||INSIGHT_LIB.football,session,range});setBusy(false);},550);
  };
  return(
    <div className="card" style={{border:'1.5px solid var(--t-300)'}}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
        <span style={{fontSize:22}}>🧠</span>
        <span style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>Positional Insights</span>
      </div>
      <p style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',marginBottom:12}}>Patterns from your saved field positions and play context — not box-score stats.</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:8}}>
        <div><label style={lbl}>Session</label><select value={session} onChange={e=>setSession(e.target.value)} style={ins}>{['Game','Practice','Both'].map(o=><option key={o} value={o}>{o}</option>)}</select></div>
        <div><label style={lbl}>Time Frame</label><select value={range} onChange={e=>setRange(e.target.value)} style={ins}>{RANGES.map(o=><option key={o} value={o}>{o}</option>)}</select></div>
      </div>
      {range==='Custom Range'&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:8}}>
        <div><label style={lbl}>From</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={ins}/></div>
        <div><label style={lbl}>To</label><input type="date" value={to} onChange={e=>setTo(e.target.value)} style={ins}/></div>
      </div>}
      <button onClick={generate} disabled={busy} style={{width:'100%',background:busy?'var(--t-400)':'var(--t-500)',border:'none',borderRadius:10,padding:'11px',font:'700 12px/1 var(--font)',color:'#fff',cursor:busy?'default':'pointer'}}>{busy?'Analyzing positions…':'Generate Insights'}</button>
      {out&&<div style={{marginTop:12}}>
        <div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap',marginBottom:10,paddingBottom:10,borderBottom:'1px solid var(--line)'}}>
          <span style={{font:'700 9px/1 var(--font)',color:'var(--t-600)',background:'var(--t-50)',borderRadius:4,padding:'4px 6px'}}>{out.session}</span>
          <span style={{font:'700 9px/1 var(--font)',color:'var(--t-600)',background:'var(--t-50)',borderRadius:4,padding:'4px 6px'}}>{out.range}</span>
          <span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>{out.count} recorded play{out.count===1?'':'s'} analyzed</span>
        </div>
        {out.count===0&&<div style={{font:'400 11px/1.5 var(--font)',color:'var(--faint)',background:'var(--bg)',border:'1px dashed var(--line)',borderRadius:8,padding:'10px 11px',marginBottom:10}}>No plays recorded for this range yet. Insights below are illustrative — record plays from the field view to ground them in your own data.</div>}
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {INSIGHT_CATS.map(c=>{
            const lines=(c.k==='form'&&out.measured.length)?out.measured:(out.lib[c.k]||[]);
            return(
              <div key={c.k} style={{background:'var(--t-50)',border:'1px solid var(--t-200)',borderRadius:10,padding:'10px 11px'}}>
                <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:6}}>
                  <span style={{fontSize:14}}>{c.icon}</span>
                  <span style={{font:'700 11px/1 var(--font)',color:'var(--t-600)'}}>{c.label}</span>
                  {c.k==='form'&&out.measured.length>0&&<span style={{font:'700 7px/1 var(--font)',color:'#fff',background:'var(--t-500)',borderRadius:3,padding:'3px 4px',letterSpacing:'.3px'}}>FROM YOUR DATA</span>}
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:5}}>
                  {lines.map((s,i)=>(
                    <div key={i} style={{display:'flex',gap:6}}>
                      <span style={{color:'var(--t-500)',font:'700 11px/1.45 var(--font)',flexShrink:0}}>•</span>
                      <span style={{font:'400 11px/1.45 var(--font)',color:'var(--ink)'}}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>}
    </div>
  );
}

function PlayAnalytics({team,TEAM_OPTS}){
  const opt=TEAM_OPTS.find(o=>o.k===team)||TEAM_OPTS[0];
  const [plays,setPlays]=useState([]);
  useEffect(()=>{try{setPlays(JSON.parse(localStorage.getItem('flo_plays_'+opt.t)||'[]'));}catch(e){setPlays([]);}},[team]);
  const isPos=p=>p.result==='Scored'||p.result==='Big Gain';
  const offT={},comboT={},lineupT={};
  plays.forEach(p=>{
    if(p.off&&p.off!=='Custom'){offT[p.off]=offT[p.off]||{n:0,pos:0};offT[p.off].n++;if(isPos(p))offT[p.off].pos++;}
    if(p.off||p.def){const c=(p.off||'—')+' vs '+(p.def||'—');comboT[c]=comboT[c]||{n:0,pos:0};comboT[c].n++;if(isPos(p))comboT[c].pos++;}
    const lu=(p.nodes||[]).filter(n=>n.team==='home'&&n.init&&n.init!==n.pos).map(n=>n.init).sort().join(' · ');
    if(lu){lineupT[lu]=lineupT[lu]||{n:0,pos:0};lineupT[lu].n++;if(isPos(p))lineupT[lu].pos++;}
  });
  const byUse=t=>Object.entries(t).sort((a,b)=>b[1].n-a[1].n);
  const byRate=t=>Object.entries(t).sort((a,b)=>(b[1].pos/b[1].n)-(a[1].pos/a[1].n)||b[1].n-a[1].n);
  const mostUsed=byUse(offT)[0], best=byRate(offT)[0], mostPlay=byUse(comboT)[0];
  const timeline=[...plays].reverse();
  const heat=plays.flatMap(p=>(p.nodes||[]).filter(n=>n.team==='home'));
  const HW=300,HH=140;
  const STAT=[
    {label:'Most Used Formation',val:mostUsed?mostUsed[0]:'—',sub:mostUsed?mostUsed[1].n+' plays':'no data'},
    {label:'Most Successful Formation',val:best?best[0]:'—',sub:best?Math.round(best[1].pos/best[1].n*100)+'% positive':'no data'},
    {label:'Most Used Play',val:mostPlay?mostPlay[0]:'—',sub:mostPlay?mostPlay[1].n+'× called':'no data'},
    {label:'Plays Recorded',val:String(plays.length),sub:opt.label.replace(/^\S+\s/,'')},
  ];
  const Sec=({title,children})=>(
    <div style={{marginTop:12,paddingTop:11,borderTop:'1px solid var(--line)'}}>
      <div style={{font:'700 9px/1 var(--font)',color:'var(--faint)',letterSpacing:'.6px',textTransform:'uppercase',marginBottom:8}}>{title}</div>
      {children}
    </div>
  );
  return(
    <div className="card" style={{border:'1.5px solid var(--t-300)'}}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
        <span style={{fontSize:22}}>📈</span>
        <span style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>Play Analytics</span>
      </div>
      <p style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',marginBottom:12}}>Counted straight from your recorded plays — no prediction involved.</p>
      {plays.length===0
        ? <div style={{font:'400 11px/1.5 var(--font)',color:'var(--faint)',background:'var(--bg)',border:'1px dashed var(--line)',borderRadius:8,padding:'12px'}}>Nothing recorded for this team yet. Open the field view, pick a formation, and tap Record Play — these numbers fill in as you go.</div>
        : <>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {STAT.map(s=>(
              <div key={s.label} style={{background:'var(--t-50)',borderRadius:10,padding:'10px 11px'}}>
                <div style={{font:'400 10px/1.2 var(--font)',color:'var(--faint)',marginBottom:4}}>{s.label}</div>
                <div style={{font:'700 13px/1.25 var(--font)',color:'var(--t-600)'}}>{s.val}</div>
                <div style={{font:'400 10px/1.2 var(--font)',color:'var(--faint)',marginTop:3}}>{s.sub}</div>
              </div>
            ))}
          </div>
          {byUse(offT).length>0&&<Sec title="Success Rate by Formation">
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {byUse(offT).map(([k,v])=>{const pct=Math.round(v.pos/v.n*100);return(
                <div key={k}>
                  <div style={{display:'flex',justifyContent:'space-between',gap:8,marginBottom:3}}>
                    <span style={{font:'600 11px/1.2 var(--font)',color:'var(--ink)'}}>{k}</span>
                    <span style={{font:'700 11px/1.2 var(--font)',color:'var(--t-600)',flexShrink:0}}>{pct}% <span style={{color:'var(--faint)',fontWeight:400}}>({v.n})</span></span>
                  </div>
                  <div style={{height:5,background:'var(--line)',borderRadius:3,overflow:'hidden'}}><div style={{width:pct+'%',height:'100%',background:'var(--t-500)'}}/></div>
                </div>
              );})}
            </div>
          </Sec>}
          {byUse(lineupT).length>0&&<Sec title="Frequently Used Lineups">
            <div style={{display:'flex',flexDirection:'column',gap:5}}>
              {byUse(lineupT).slice(0,3).map(([k,v])=>(
                <div key={k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,background:'var(--bg)',border:'1px solid var(--line)',borderRadius:7,padding:'7px 9px'}}>
                  <span style={{font:'600 11px/1.3 var(--font)',color:'var(--ink)'}}>{k}</span>
                  <span style={{flexShrink:0,font:'700 10px/1 var(--font)',color:'var(--t-600)'}}>{v.n}× · {Math.round(v.pos/v.n*100)}%</span>
                </div>
              ))}
            </div>
          </Sec>}
          {byUse(comboT).length>0&&<Sec title="Favorite Plays (by coach usage)">
            <div style={{display:'flex',flexDirection:'column',gap:5}}>
              {byUse(comboT).slice(0,3).map(([k,v],i)=>(
                <div key={k} style={{display:'flex',alignItems:'center',gap:8}}>
                  <span style={{font:'700 10px/1 var(--font)',color:'#fff',background:'var(--t-500)',borderRadius:4,width:16,height:16,display:'grid',placeItems:'center',flexShrink:0}}>{i+1}</span>
                  <span style={{flex:1,font:'500 11px/1.3 var(--font)',color:'var(--ink)'}}>{k}</span>
                  <span style={{flexShrink:0,font:'700 10px/1 var(--font)',color:'var(--faint)'}}>{v.n}×</span>
                </div>
              ))}
            </div>
          </Sec>}
        </>}
    </div>
  );
}

function ProfilePanel({open, onClose, mode, who}){
  if(!open) return null;
  const isAth = mode==='athletic';
  return (
    <div style={{position:'fixed',inset:0,zIndex:950,background:'rgba(0,0,0,.4)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={onClose}>
      <div style={{background:'var(--surface)',borderRadius:18,padding:28,width:400,maxWidth:'90vw',boxShadow:'0 20px 60px rgba(0,0,0,.25)',border:'2px solid var(--t-400)',position:'relative'}} onClick={e=>e.stopPropagation()}>
        <button onClick={onClose} style={{position:'absolute',top:14,right:16,background:'none',border:'none',cursor:'pointer',font:'500 18px/1 var(--font)',color:'var(--faint)'}}>✕</button>
        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20}}>
          <div style={{width:48,height:48,borderRadius:'50%',background:'var(--t-100)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 18px/1 var(--font)',color:'var(--t-600)'}}>{who?who.init:isAth?'CJ':'CL'}</div>
          <div>
            <div style={{font:'700 16px/1.2 var(--font)',color:'var(--ink)'}}>{who?who.name:isAth?'Coach Jordan':'Claudia Lopez'}</div>
            <div style={{font:'400 12px/1 var(--font)',color:'var(--faint)'}}>{who?who.sub:isAth?'Head Coach':'Patient ID: FL-20481'}</div>
          </div>
        </div>
        {[
          {title:'Personal',rows:[['Full Name',who?who.name:isAth?'Coach Jordan':'Claudia Lopez'],['Date of Birth','March 14, 1990'],['Address','123 Wellness Ave, Miami FL 33101']]},
          {title:'Emergency Contact',rows:[['Name','Maria Lopez'],['Relation','Sister'],['Phone','(305) 555-0192']]},
          {title:'Primary Care',rows:[['Provider','Dr. Sarah Kim'],['Practice','Family Medicine Associates'],['Phone','(305) 555-0847']]},
        ].map(sec=>(
          <div key={sec.title} style={{marginBottom:16}}>
            <div style={{font:'700 10px/1 var(--font)',color:'var(--t-500)',letterSpacing:'1px',textTransform:'uppercase',marginBottom:8}}>{sec.title}</div>
            {sec.rows.map(([k,v])=>(
              <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--line)'}}>
                <span style={{font:'400 12px/1 var(--font)',color:'var(--faint)'}}>{k}</span>
                <span style={{font:'500 12px/1 var(--font)',color:'var(--ink)',textAlign:'right'}}>{v}</span>
              </div>
            ))}
          </div>
        ))}
        <button style={{width:'100%',background:'var(--t-500)',border:'none',borderRadius:10,padding:'11px',font:'600 13px/1 var(--font)',color:'#fff',cursor:'pointer',marginTop:4}}>Edit Profile</button>
      </div>
    </div>
  );
}

function Sidebar({ active, onNav, mode, onSwitchMode, team, onTeam, teams, onAddTeam, onProfileOpen, who, onChangeRole, youth }) {
  const athleteItems = [
    { key:'at-dash', label:'My Dashboard' },
    { key:'at-checkin', label:'Daily Check-in' },
    { key:'at-progress', label:'My Progress' },
    { key:'at-team', label:'My Team' },
    { key:'records', label:'Health Records' },
    { key:'anatomy', label:'Anatomy View' },
    { key:'community', label:'Calendar' },
    ...(youth?[{ key:'family', label:'Family & permissions' }]:[]),
  ];
  const personalItems = [
    { key:'home', icon:'🏠', label:'Home' },
    { key:'community', icon:'📅', label:'Calendar' },
    { key:'anatomy', icon:'🦴', label:'Anatomy View' },
    { key:'records', icon:'📄', label:'Records' },
  ];
  const athleticItems = [
    { key:'ath-dashboard', icon:'📊', label:'Dashboard' },
    { key:'ath-athletes', icon:'👤', label:'Athletes' },
    ...(window.CoachYouth?[{ key:'ath-youth', icon:'🧒', label:'Youth Athletes' }]:[]),
    { key:'ath-calendar', icon:'📅', label:'Calendar' },
    { key:'ath-analytics', icon:'👥', label:'Athlete Insights' },
    { key:'anatomy', icon:'🦴', label:'Anatomy View' },
    { key:'ath-field', icon:'🏟️', label:'Field & Scoresheet' },
  ];
  const isAt = mode === 'athlete';
  const items = isAt ? athleteItems : mode === 'athletic' ? athleticItems : personalItems;
  const isAth = mode === 'athletic';
  return (
    <div className="t-sidebar">
      <div className="t-sidebar-logo">
        <div className="t-logo-icon"><img src="assets/flobrain-hand.png" alt="Health Flo" style={{width:22,height:24,objectFit:'contain'}}/></div>
        <div className="t-logo-text"><strong>Health Flo</strong><span>{isAth?'Coaching':isAt?'Athletics':'Wellness'}</span></div>
      </div>
      <button className="t-user-btn" onClick={()=>onProfileOpen&&onProfileOpen()}>
        <div className="t-avatar">{isAt&&who?who.init:isAth?'CJ':'CL'}</div>
        <div><div className="t-uname">{isAt&&who?who.name:isAth?'Coach Jordan':'Claudia'}</div><div className="t-urole">{isAt&&who?who.sub:isAth?'Athletic Coach':'Personal Health'}</div></div>
      </button>
      {isAth && (
        <div style={{margin:'4px 10px 8px'}}>
          <span style={{font:'600 9px/1 var(--font)',letterSpacing:1,textTransform:'uppercase',color:'rgba(255,255,255,.3)',display:'block',padding:'2px 4px 5px'}}>Team</span>
          <select value={team} onChange={e=>onTeam(e.target.value)}
            style={{width:'100%',padding:'9px 10px',border:'1px solid rgba(255,255,255,.2)',borderRadius:9,
              background:'rgba(255,255,255,.1)',color:'#fff',font:'600 12px/1 var(--font)',
              cursor:'pointer',outline:'none',appearance:'auto'}}>
            {teams.map(t=><option key={t.key} value={t.key}>{t.icon} {t.name}</option>)}
            <option value="__create">➕ Create Team</option>
          </select>
        </div>
      )}
      <span className="t-nav-lbl">Menu</span>
      {items.map(item=>(
        <button key={item.key} className={`t-nav-item${active===item.key?' on':''}`} onClick={()=>onNav(item.key)}>
          {item.label}
        </button>
      ))}
      <div className="t-sidebar-footer">
        <button onClick={onChangeRole} style={{display:'flex',alignItems:'center',gap:9,width:'100%',background:'rgba(255,255,255,.08)',border:'1.5px solid rgba(255,255,255,.15)',borderRadius:10,padding:'10px 12px',cursor:'pointer',marginBottom:10,transition:'all .15s'}}
          onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,.14)'}
          onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,.08)'}>
          <span style={{fontSize:16}}>👤</span>
          <div style={{textAlign:'left'}}>
            <div style={{font:'600 11px/1 var(--font)',color:'#fff'}}>Change role</div>
            <div style={{font:'400 10px/1 var(--font)',color:'rgba(255,255,255,.5)',marginTop:2}}>{isAt&&who?who.name:isAth?'Coach View':'Personal Wellness'}</div>
          </div>
          <span style={{marginLeft:'auto',color:'rgba(255,255,255,.4)',fontSize:12}}>↔</span>
        </button>
        <div className="t-footer-note">FLOBRAIN // HEALTH<br/>Version 1.0 MVP</div>
      </div>
    </div>
  );
}

const TITLES = {
  home:"Claudia's Wellness", scheduler:'Scheduler', community:'Calendar', records:'Records',
  'ath-dashboard':'Coach Dashboard', 'ath-athletes':'Athlete Management', 'ath-calendar':'Team Calendar', 'ath-analytics':'Athlete Insights', 'ath-youth':'Youth Athletes', family:'Family & Permissions',
  'at-dash':'My Training Dashboard', 'at-checkin':'Daily Check-in', 'at-progress':'My Progress', 'at-team':'My Team', 'at-nutrition':'Nutrition', anatomy:'Anatomy View',
};

/* ─── ROOT APP ─── */
function RoleSplash({ onContinue, onRegister }) {
  const [sel, setSel] = useState(null);
  const [aid, setAid] = useState(4);
  const YT=window.FloYouth,kids=YT?YT.list():[];
  const [kid, setKid] = useState(kids.length?kids[kids.length-1].id:null);
  const OPTS = [
    { key:'personal', title:'Health Flo Wellness', desc:'Manage medications, wellness, appointments, and daily health.' },
    { key:'coach',    title:'Health Flo Coach', desc:'Manage athletes, attendance, training sessions, and team insights.' },
    { key:'athlete',  title:'Health Flo Athlete', desc:'Daily check-ins, nutrition, progress, and your team schedule.' },
    ...(YT?[{ key:'guardian', title:'Health Flo Parent / Guardian', desc:'Register a young athlete under 18, manage permissions and the coach connection.' }]:[]),
  ];
  return (
    <div style={{position:'fixed',inset:0,zIndex:1000,background:'var(--bg)',display:'flex',alignItems:'flex-start',justifyContent:'center',overflowY:'auto',padding:24}}>
      <div style={{width:'100%',maxWidth:420,textAlign:'center',margin:'auto'}}>
        <div style={{width:56,height:56,borderRadius:16,background:'var(--t-500)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 18px',boxShadow:'0 6px 20px rgba(21,147,133,.3)'}}>
          <img src="assets/flobrain-hand.png" alt="FloLabs" style={{width:32,height:36,objectFit:'contain'}}/>
        </div>
        <div style={{font:'800 23px/1.1 var(--font)',color:'var(--ink)',letterSpacing:'-.02em',marginBottom:8}}>Health Flo</div>
        <div style={{font:'700 15px/1.2 var(--font)',color:'var(--t-500)',marginBottom:8}}>Welcome!</div>
        <div style={{font:'400 13px/1.5 var(--font)',color:'var(--faint)',maxWidth:300,margin:'0 auto 22px'}}>Choose the dashboard you'd like to open by default. You can switch anytime in Settings.</div>
        <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:20}}>
          {OPTS.map(o=>{
            const on=sel===o.key;
            return (
              <button key={o.key} onClick={()=>setSel(o.key)} style={{display:'flex',alignItems:'flex-start',gap:12,textAlign:'left',cursor:'pointer',background:on?'var(--t-50)':'var(--surface)',border:on?'2px solid var(--t-400)':'2px solid var(--line)',borderRadius:16,padding:'16px 18px',transition:'all .15s'}}>
                <span style={{flexShrink:0,width:20,height:20,borderRadius:'50%',border:on?'6px solid var(--t-500)':'2px solid var(--line)',marginTop:1,transition:'all .15s',boxSizing:'border-box'}}></span>
                <span><strong style={{display:'block',font:'700 15px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>{o.title}</strong><em style={{font:'400 12px/1.5 var(--font)',fontStyle:'normal',color:'var(--faint)'}}>{o.desc}</em></span>
              </button>
            );
          })}
        </div>
        {sel==='athlete'&&<div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',marginBottom:20}}>
          {[...C_ATH.slice(0,4),...kids.filter(k=>YT.ageOf(k.dob)>=13).map(k=>YT.athlete(k.id))].map(a=>(<button key={a.id} onClick={()=>setAid(a.id)} style={{font:'600 12px/1 var(--font)',padding:'9px 14px',borderRadius:999,cursor:'pointer',border:'1.5px solid '+(aid===a.id?'var(--t-500)':'var(--line)'),background:aid===a.id?'var(--t-50)':'var(--surface)',color:aid===a.id?'var(--t-600)':'var(--ink)'}}>{a.name}</button>))}
        </div>}
        {sel==='guardian'&&<div style={{marginBottom:20}}>
          {kids.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',marginBottom:12}}>{kids.map(k=>(<button key={k.id} onClick={()=>setKid(k.id)} style={{font:'600 12px/1 var(--font)',padding:'9px 14px',borderRadius:999,cursor:'pointer',border:'1.5px solid '+(kid===k.id?'var(--t-500)':'var(--line)'),background:kid===k.id?'var(--t-50)':'var(--surface)',color:kid===k.id?'var(--t-600)':'var(--ink)'}}>{k.name} · {YT.ageOf(k.dob)}</button>))}</div>}
          <button onClick={onRegister} style={{width:'100%',height:42,borderRadius:12,font:'700 13px/1 var(--font)',cursor:'pointer',background:'var(--surface)',color:'var(--t-600)',border:'1.5px solid var(--t-400)'}}>+ Register a young athlete</button>
        </div>}
        {(()=>{const can=sel&&(sel!=='guardian'||kid!=null&&kids.length>0);return <button disabled={!can} onClick={()=>onContinue(sel,sel==='guardian'?kid:aid)} style={{width:'100%',height:44,border:'none',borderRadius:12,font:'700 14px/1 var(--font)',cursor:can?'pointer':'default',background:can?'var(--t-500)':'var(--line)',color:can?'#fff':'var(--faint)',boxShadow:can?'0 4px 14px rgba(21,147,133,.3)':'none',transition:'all .15s'}}>Continue</button>;})()}
      </div>
    </div>
  );
}

function App() {
  const [tab, setTab] = useState('home');
  const [mode, setMode] = useState('personal');
  const [showSplash, setShowSplash] = useState(()=>{try{return !localStorage.getItem('flo_desktop_role');}catch(e){return true;}});
  const [athId, setAthId] = useState(()=>{try{return +(localStorage.getItem('flo_desktop_athlete')||4);}catch(e){return 4;}});
  const applyRole = (role,aid)=>{
    try{localStorage.setItem('flo_desktop_role',role);if(role==='athlete'||role==='guardian')localStorage.setItem('flo_desktop_athlete',String(aid||1));}catch(e){}
    setViewer(role==='guardian'?'guardian':'athlete');
    if(role==='coach'){setMode('athletic');setTab('ath-dashboard');}else if(role==='athlete'||role==='guardian'){setAthId(aid||1);setMode('athlete');setTab(role==='guardian'?'family':'at-dash');}else{setMode('personal');setTab('home');}
    setShowSplash(false);
  };
  const [viewer, setViewer] = useState(()=>{try{return localStorage.getItem('flo_desktop_role')==='guardian'?'guardian':'athlete';}catch(e){return 'athlete';}});
  const [registering, setRegistering] = useState(false);
  React.useEffect(()=>{try{const r=localStorage.getItem('flo_desktop_role');if(r==='coach'){setMode('athletic');setTab('ath-dashboard');}else if(r==='athlete'){setMode('athlete');setTab('at-dash');}else if(r==='guardian'){setMode('athlete');setTab('family');}}catch(e){}},[]);
  const [team, setTeam] = useState('football');
  const [teams, setTeams] = useState([{key:'football',name:'Football',icon:'🏈',sport:'football'},{key:'baseball',name:'Baseball',icon:'⚾',sport:'baseball'},{key:'basketball',name:'Basketball',icon:'🏀',sport:'basketball'},{key:'endurance',name:'Endurance',icon:'🚴',sport:'endurance'}]);
  const [addingTeam, setAddingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamIcon, setNewTeamIcon] = useState('🏆');
  const [newTeamSport, setNewTeamSport] = useState('football');
  const curSport = (teams.find(t=>t.key===team)||{}).sport||'football';
  const [aiOpen, setAiOpen] = useState(false);
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [fieldPanelOpen, setFieldPanelOpen] = useState(false);
  const [fieldTab, setFieldTab] = useState('field');
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const today = new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const isYouth = !!(window.FloYouth&&FloYouth.isYouth(athId));
  const athObj = C_ATH.find(a=>a.id===athId)||(isYouth&&FloYouth.athlete(athId))||C_ATH[0];
  const whoAt = {init:athObj.init,name:athObj.name,sub:(isYouth&&viewer==='guardian'?'Guardian view · ':'Athlete · ')+athObj.pos};
  const screens = {
    'at-dash':<AthleteDash ath={athObj} sched={athObj.sport==='Endurance'?C_SCHED_END:C_SCHED} onNav={setTab} onAI={()=>setAiOpen(true)}/>, 'at-checkin':<AthleteCheckin ath={athObj} onAI={()=>setAiOpen(true)}/>, 'at-progress':<AthleteProgress ath={athObj} onAI={()=>setAiOpen('progress')}/>, 'at-team':<AthleteTeam ath={athObj} roster={C_ATH} sched={athObj.sport==='Endurance'?C_SCHED_END:C_SCHED}/>, 'at-nutrition':<AthleteNutrition ath={athObj}/>,
    anatomy:mode==='athletic'&&window.CoachAnatomy?<CoachAnatomy key={mode} athletes={C_ATH} onNav={setTab}/>:<AnatomyView key={mode+athId} mode={mode} athletes={C_ATH} ath={athObj} onNav={setTab}/>,
    home:<HomeTab onNav={setTab}/>, scheduler:<SchedulerTab/>, community:<CommunityTab mode={mode} athId={athId}/>, records:<RecordsTab mode={mode} viewer={viewer}/>, family:isYouth&&window.YouthPermissions?<YouthPermissions athId={athId} viewer={viewer}/>:null, 'ath-youth':window.CoachYouth?<CoachYouth/>:null,
    'ath-dashboard':<CDash onNav={setTab} onSwitch={()=>{}} onOpenMenu={()=>setMenuOpen(true)} selTeamProp={team}/>, 'ath-athletes':<CAths selId={null} setSelId={()=>{}} sportKey={curSport}/>, 'ath-calendar':<CoachCalendar onNav={setTab} sportKey={curSport}/>, 'ath-analytics':<CStats/>,
  };
  const switchMode = () => {
    const next = mode==='personal'?'athletic':'personal';
    setMode(next);
    setTab(next==='athletic'?'ath-dashboard':'home');
  };

  const addTeam = () => {
    if (!newTeamName.trim()) return;
    const key = newTeamName.toLowerCase().replace(/\s+/g,'-')+'-'+Date.now();
    setTeams(ts=>[...ts,{key,name:newTeamName.trim(),icon:newTeamIcon,sport:newTeamSport}]);
    setTeam(key);
    setNewTeamName('');
    setAddingTeam(false);
  };

  return (
    <div className={'t-shell'+(navOpen?' nav-open':'')}>
      <div className="t-nav-scrim" onClick={()=>setNavOpen(false)}/>
      {showSplash && !registering && <RoleSplash onContinue={applyRole} onRegister={()=>setRegistering(true)}/>}
      {registering && window.YouthRegister && <YouthRegister onCancel={()=>setRegistering(false)} onAdult={()=>setRegistering(false)} onDone={id=>{setRegistering(false);applyRole('guardian',id);}}/>}
      {aiOpen && <HealthAIPanel key={String(aiOpen)} onClose={()=>setAiOpen(false)} mode={mode} athId={athId} ctx={aiOpen}/>}
      {readinessOpen && (
        <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.4)'}} onClick={()=>setReadinessOpen(false)}>
          <div onClick={e=>e.stopPropagation()} style={{position:'absolute',top:0,right:0,bottom:0,width:340,background:'var(--surface)',boxShadow:'-4px 0 24px rgba(0,0,0,.18)',border:'1px solid var(--t-300)',display:'flex',flexDirection:'column'}}>
            <div style={{padding:'16px 18px 12px',borderBottom:'1px solid var(--line)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>Team Readiness</div>
                <div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginTop:2}}>Today's athlete status</div>
              </div>
              <button onClick={()=>setReadinessOpen(false)} style={{background:'none',border:'none',font:'600 16px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>✕</button>
            </div>
            <div style={{overflowY:'auto',flex:1,padding:'8px 12px'}}>{C_ATH.map((a,i)=>(
              <div key={a.id} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 0',borderBottom:'1px solid var(--line)'}}>
                <div style={{width:32,height:32,borderRadius:'50%',background:'var(--t-500)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 11px/1 var(--font)',color:'#fff',flexShrink:0}}>{a.init}</div>
                <div style={{flex:1}}>
                  <div style={{font:'600 13px/1 var(--font)',color:'var(--ink)'}}>{a.name}</div>
                  <div style={{font:'400 10px/1 var(--font)',color:'var(--faint)',marginTop:2}}>{a.pos}</div>
                </div>
                <span style={{font:'600 11px/1 var(--font)',padding:'3px 8px',borderRadius:20,background:a.status==='Active'?'#dcfce7':a.status==='Injured'?'#fee2e2':'#fef3c7',color:a.status==='Active'?'#166534':a.status==='Injured'?'#991b1b':'#92400e'}}>{a.status||'Active'}</span>
              </div>
            ))}</div>
          </div>
        </div>
      )}
      {fieldPanelOpen && (
        <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.5)'}} onClick={()=>setFieldPanelOpen(false)}>
          <div onClick={e=>e.stopPropagation()} style={{position:'absolute',top:'4%',left:'50%',transform:'translateX(-50%)',width:'min(640px,92vw)',maxHeight:'90vh',background:'var(--surface)',borderRadius:16,boxShadow:'0 8px 40px rgba(0,0,0,.25)',border:'1px solid var(--t-300)',overflow:'hidden',display:'flex',flexDirection:'column'}}>
            <div style={{padding:'14px 18px 10px',borderBottom:'1px solid var(--line)',display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexShrink:0}}>
              <div style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>Field / Court &amp; Scoresheet</div>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <div style={{display:'flex',border:'1px solid var(--line)',borderRadius:8,overflow:'hidden'}}>
                  {[['field','Field / Court'],['sheet','Scoresheet']].map(([k,l])=>(
                    <button key={k} onClick={()=>setFieldTab(k)} style={{font:'600 12px/1 var(--font)',padding:'8px 14px',border:'none',cursor:'pointer',background:fieldTab===k?'var(--t-500)':'#fff',color:fieldTab===k?'#fff':'var(--faint)'}}>{l}</button>
                  ))}
                </div>
                <button onClick={()=>setFieldPanelOpen(false)} style={{background:'none',border:'none',font:'600 16px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>✕</button>
              </div>
            </div>
            <div style={{overflowY:'auto',flex:1}}>
              {curSport==='endurance'
                ? <div style={{padding:'48px 24px',textAlign:'center',font:'400 13px/1.6 var(--font)',color:'var(--faint)'}}><div style={{font:'700 15px/1.3 var(--font)',color:'var(--ink)',marginBottom:6}}>Not used for endurance teams</div>Field and scoresheet are for team sports. Log sessions, tests and weekly load under Athletes, then Check-ins.</div>
                : fieldTab==='field'
                ? <div style={{padding:16}}><FieldDiagram type={curSport==='baseball'?'baseball':curSport==='basketball'?'court':curSport==='soccer'?'field':'football'} athletes={C_ATH}/></div>
                : <SportScoresheet sport={curSport}/>}
            </div>
          </div>
        </div>
      )}
      {menuOpen && <div style={{position:'fixed',inset:0,zIndex:300}} onClick={()=>setMenuOpen(false)}/>}
      <ProfilePanel open={profileOpen} onClose={()=>setProfileOpen(false)} mode={mode} who={mode==='athlete'?whoAt:null}/>

      {addingTeam && (        <div style={{position:'fixed',inset:0,zIndex:600,background:'rgba(0,0,0,.4)',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={()=>setAddingTeam(false)}>
          <div style={{background:'#fff',borderRadius:18,padding:24,width:340,boxShadow:'0 20px 60px rgba(0,0,0,.25)'}} onClick={e=>e.stopPropagation()}>
            <div style={{font:'700 17px/1 var(--font)',color:'var(--ink)',marginBottom:16}}>Add New Team</div>
            <div style={{font:'600 11px/1 var(--font)',color:'var(--faint)',textTransform:'uppercase',letterSpacing:.6,marginBottom:6}}>Sport</div>
            <select value={newTeamSport} onChange={e=>setNewTeamSport(e.target.value)} style={{width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'500 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',marginBottom:14}}>
              <option value="football">🏈 Football</option>
              <option value="baseball">⚾ Baseball</option>
              <option value="basketball">🏀 Basketball</option>
              <option value="soccer">⚽ Soccer</option>
              <option value="endurance">🚴 Endurance / Cycling</option>
            </select>
            <div style={{font:'600 11px/1 var(--font)',color:'var(--faint)',textTransform:'uppercase',letterSpacing:.6,marginBottom:6}}>Team Icon</div>
            <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
              {['🏈','⚾','🏀','⚽','🚴','🎾','🏐','🏊','🏃','🤸','🥊'].map(ic=>(
                <button key={ic} onClick={()=>setNewTeamIcon(ic)} style={{width:36,height:36,borderRadius:9,border:'2px solid',borderColor:newTeamIcon===ic?'var(--t-400)':'var(--line)',background:newTeamIcon===ic?'var(--t-50)':'none',font:'20px/1 sans-serif',cursor:'pointer'}}>{ic}</button>
              ))}
            </div>
            <div style={{font:'600 11px/1 var(--font)',color:'var(--faint)',textTransform:'uppercase',letterSpacing:.6,marginBottom:6}}>Team Name</div>
            <input value={newTeamName} onChange={e=>setNewTeamName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTeam()}
              placeholder="e.g. Varsity Soccer"
              style={{width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 14px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',marginBottom:14}}/>
            <div style={{display:'flex',gap:8}}>
              <button onClick={addTeam} style={{flex:1,background:'var(--t-500)',border:'none',borderRadius:10,padding:'11px',font:'600 13px/1 var(--font)',color:'#fff',cursor:'pointer'}}>Add Team</button>
              <button onClick={()=>setAddingTeam(false)} style={{background:'none',border:'1px solid var(--line)',borderRadius:10,padding:'11px 16px',font:'500 13px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <Sidebar active={fieldPanelOpen?'ath-field':tab} onNav={k=>{ setNavOpen(false); if(k==='ath-readiness'){setReadinessOpen(true);}else if(k==='ath-field'){setFieldTab('field');setFieldPanelOpen(true);}else if(k==='ath-sheet'){setFieldTab('sheet');setFieldPanelOpen(true);}else{setTab(k);} }} mode={mode} onSwitchMode={switchMode} team={team} onTeam={v=>v==='__create'?setAddingTeam(true):setTeam(v)} teams={teams} onAddTeam={()=>setAddingTeam(true)} onProfileOpen={()=>setProfileOpen(true)} who={mode==='athlete'?whoAt:null} onChangeRole={()=>{setNavOpen(false);setShowSplash(true);}} youth={mode==='athlete'&&isYouth}/>
      <div className="t-main">
        {/* Top bar */}
        <div className="t-topbar">
          <button className="t-burger" aria-label="Open menu" onClick={()=>setNavOpen(true)}><i></i><i></i><i></i></button>
          {tab==='ath-dashboard' ? (<>
            <div>
              <div className="t-topbar-title">Coach's Athletic Performance</div>
              <div style={{font:'400 11px/1 var(--font)',color:'var(--t-500)',marginTop:3}}>Health Flo Athletics</div>
            </div>
            <span className="t-topbar-date">{today}</span>
            <div className="t-spacer"/>
            <button className="t-menu-btn" onClick={()=>setMenuOpen(o=>!o)}>
              <span className="t-menu-dot"/><span className="t-menu-dot"/><span className="t-menu-dot"/>
            </button>
          </>) : (<>
            <div>
              <div className="t-topbar-title">{TITLES[tab]}</div>
            </div>
            <span className="t-topbar-date">{today}</span>
            <div className="t-spacer"/>
            <button className="t-menu-btn" onClick={()=>setMenuOpen(o=>!o)}>
              <span className="t-menu-dot"/><span className="t-menu-dot"/><span className="t-menu-dot"/>
            </button>
          </>)}
          {menuOpen && <DeviceMenu onClose={()=>setMenuOpen(false)}/>}
        </div>
        {/* Content */}
        <div className="t-content">
          {screens[tab]}
        </div>
      </div>
      {/* AI FAB — context-aware */}
      <button className="ai-fab" onClick={()=>setAiOpen(mode==='athlete'&&tab==='at-progress'?'progress':true)}>
        🤖 {mode==='athletic'?'Coach AI':'Health AI'}
      </button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
