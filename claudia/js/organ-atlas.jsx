/* Organ Atlas: organ, hormone and biomarker reference content plus the user's lab results.
   Loaded before anatomy-view.jsx. Exposes window.OrganAtlas, window.FloLabs and window.OrganPanel.
   Content is general education, not medical advice. Lab values come only from the user's own
   Health Records or from results the user adds; nothing here invents a value or a reference range. */
(function(){
const {useState,useEffect}=React;

/* ── Hormones ─────────────────────────────────────────────────────────────
   src = organ ids where the hormone is made. fn = main function.
   proc = processes it regulates. links = organs or systems it acts on. */
const H={
  TRH:{name:'TRH (thyrotropin-releasing hormone)',src:['hypothalamus'],fn:'Signals the pituitary to release TSH.',proc:'Thyroid hormone output, and through it metabolic rate.',links:['pituitary','thyroid']},
  CRH:{name:'CRH (corticotropin-releasing hormone)',src:['hypothalamus'],fn:'Signals the pituitary to release ACTH.',proc:'The stress response and daily cortisol rhythm.',links:['pituitary','adrenals']},
  GnRH:{name:'GnRH (gonadotropin-releasing hormone)',src:['hypothalamus'],fn:'Released in pulses; signals the pituitary to release LH and FSH.',proc:'Puberty, fertility and sex-hormone production.',links:['pituitary','testes','ovaries']},
  GHRH:{name:'GHRH (growth hormone-releasing hormone)',src:['hypothalamus'],fn:'Signals the pituitary to release growth hormone.',proc:'Growth, and muscle and bone maintenance.',links:['pituitary','liver']},
  SST:{name:'Somatostatin',src:['hypothalamus','pancreas','stomach','intestines'],fn:'A brake hormone: from the hypothalamus it slows growth hormone and TSH release; in the gut and pancreas it slows the release of other digestive and pancreatic hormones.',proc:'Growth signalling, digestion and the balance of insulin and glucagon.',links:['pituitary','pancreas','stomach']},
  DA:{name:'Dopamine (as a hormone)',src:['hypothalamus'],fn:'Released from the hypothalamus to the pituitary, where it holds prolactin release down.',proc:'Prolactin levels.',links:['pituitary']},
  ADH:{name:'ADH (antidiuretic hormone, vasopressin)',src:['hypothalamus'],fn:'Makes the kidneys keep water, so urine becomes more concentrated.',proc:'Body water balance, blood sodium concentration and blood pressure.',links:['kidneys','heart']},
  OXT:{name:'Oxytocin',src:['hypothalamus'],fn:'Triggers uterine contractions in labour and milk let-down in breastfeeding; also involved in social bonding.',proc:'Birth, breastfeeding and social behaviour.',links:['ovaries']},
  GH:{name:'Growth hormone (GH)',src:['pituitary'],fn:'Promotes growth in childhood and helps maintain muscle, bone and fat balance in adults, mostly by making the liver release IGF-1.',proc:'Growth, body composition, recovery and fuel use.',links:['liver']},
  ACTH:{name:'ACTH (adrenocorticotropic hormone)',src:['pituitary'],fn:'Tells the adrenal cortex to make cortisol.',proc:'Stress response, blood sugar and the daily cortisol rhythm.',links:['adrenals','hypothalamus']},
  TSH:{name:'TSH (thyroid-stimulating hormone)',src:['pituitary'],fn:'Tells the thyroid to make and release T4 and T3.',proc:'Metabolic rate, energy and body temperature.',links:['thyroid','hypothalamus']},
  LH:{name:'LH (luteinizing hormone)',src:['pituitary'],fn:'In men, tells the testes to make testosterone; in women, triggers ovulation and supports progesterone production.',proc:'Fertility and sex-hormone production.',links:['testes','ovaries']},
  FSH:{name:'FSH (follicle-stimulating hormone)',src:['pituitary'],fn:'In women, helps ovarian follicles grow; in men, supports sperm production.',proc:'Fertility.',links:['testes','ovaries']},
  PRL:{name:'Prolactin',src:['pituitary'],fn:'Stimulates breast milk production.',proc:'Breastfeeding; high levels can suppress reproductive hormones.',links:['ovaries','testes','hypothalamus']},
  MEL:{name:'Melatonin',src:['pineal'],fn:'Rises in darkness and signals night-time to the body.',proc:'Sleep-wake timing (circadian rhythm).',links:['hypothalamus']},
  T4:{name:'T4 (thyroxine)',src:['thyroid'],fn:'The main hormone released by the thyroid; it is converted in body tissues to the more active T3.',proc:'Metabolic rate, heart rate, temperature and growth.',links:['liver','kidneys','heart','pituitary']},
  T3:{name:'T3 (triiodothyronine)',src:['thyroid'],fn:'The most active thyroid hormone. A smaller share comes directly from the thyroid; most is made from T4 in tissues such as the liver and kidneys.',proc:'Energy use in almost every cell, heart rate and temperature.',links:['heart','liver','pituitary']},
  CT:{name:'Calcitonin',src:['thyroid'],fn:'Made by the thyroid’s C cells; it can lower blood calcium by slowing bone breakdown. Its role in adults is minor.',proc:'Calcium balance (small effect).',links:['parathyroid','kidneys']},
  PTH:{name:'Parathyroid hormone (PTH)',src:['parathyroid'],fn:'Raises blood calcium when it falls: releases calcium from bone, keeps calcium in the kidneys, and makes the kidneys activate vitamin D.',proc:'Blood calcium and phosphate, bone turnover.',links:['kidneys','intestines','thyroid']},
  THY:{name:'Thymic hormones (thymosins, thymulin)',src:['thymus'],fn:'Help immature immune cells mature into T cells. The thymus is most active in childhood and shrinks with age.',proc:'Immune system development.',links:['spleen']},
  ANP:{name:'ANP (atrial natriuretic peptide)',src:['heart'],fn:'Released by stretched heart atria; makes the kidneys release more sodium and water and relaxes blood vessels.',proc:'Blood volume and blood pressure.',links:['kidneys','adrenals']},
  BNP:{name:'BNP (B-type natriuretic peptide)',src:['heart'],fn:'Released mainly by the heart’s ventricles when they are under strain; works like ANP.',proc:'Blood volume and blood pressure.',links:['kidneys']},
  IGF1:{name:'IGF-1 (insulin-like growth factor 1)',src:['liver'],fn:'Made mainly by the liver in response to growth hormone; carries many of growth hormone’s effects on muscle and bone.',proc:'Growth, muscle repair and bone health.',links:['pituitary']},
  HEP:{name:'Hepcidin',src:['liver'],fn:'Controls how much iron the gut absorbs and how much iron is released from stores.',proc:'Iron balance.',links:['intestines','spleen']},
  AGT:{name:'Angiotensinogen',src:['liver'],fn:'The starting molecule that renin (from the kidneys) converts on the way to angiotensin II.',proc:'Blood pressure and salt balance.',links:['kidneys','lungs','adrenals']},
  ANGII:{name:'Angiotensin II',src:[],fn:'Formed in the blood from angiotensinogen (liver) by renin (kidneys) and ACE (largely in the lungs’ blood vessels). Narrows blood vessels and tells the adrenals to release aldosterone.',proc:'Blood pressure and salt balance.',links:['liver','kidneys','lungs','adrenals']},
  GAS:{name:'Gastrin',src:['stomach'],fn:'Stimulates stomach acid release after eating.',proc:'Digestion.',links:['pancreas']},
  GHR:{name:'Ghrelin',src:['stomach'],fn:'Rises before meals and increases hunger; also stimulates growth hormone release.',proc:'Appetite and energy balance.',links:['hypothalamus','pituitary']},
  INS:{name:'Insulin',src:['pancreas'],fn:'Lowers blood sugar by helping muscle, fat and liver cells take up and store glucose.',proc:'Blood sugar, fat storage and muscle fuel.',links:['liver']},
  GLU:{name:'Glucagon',src:['pancreas'],fn:'Raises blood sugar between meals and during exercise by making the liver release stored glucose.',proc:'Blood sugar and fuel availability.',links:['liver']},
  SEC:{name:'Secretin',src:['intestines'],fn:'Released by the duodenum when acidic food arrives; tells the pancreas to release bicarbonate.',proc:'Digestion (neutralising stomach acid).',links:['pancreas','stomach']},
  CCK:{name:'CCK (cholecystokinin)',src:['intestines'],fn:'Released by the duodenum after fatty or protein-rich food; makes the gallbladder contract and the pancreas release enzymes, and helps you feel full.',proc:'Fat and protein digestion, fullness.',links:['gallbladder','pancreas']},
  GIP:{name:'GIP (glucose-dependent insulinotropic polypeptide)',src:['intestines'],fn:'Released after eating; boosts insulin release from the pancreas.',proc:'Blood sugar after meals.',links:['pancreas']},
  GLP1:{name:'GLP-1 (glucagon-like peptide 1)',src:['intestines'],fn:'Released by the lower small intestine and colon after eating; boosts insulin, lowers glucagon, slows stomach emptying and reduces appetite.',proc:'Blood sugar and appetite.',links:['pancreas','stomach','hypothalamus']},
  PYY:{name:'PYY (peptide YY)',src:['intestines'],fn:'Released after meals by the lower gut; reduces appetite.',proc:'Appetite.',links:['hypothalamus']},
  EPO:{name:'Erythropoietin (EPO)',src:['kidneys'],fn:'Made when the kidneys sense low oxygen; tells the bone marrow to make more red blood cells.',proc:'Red blood cell production and oxygen delivery.',links:['spleen']},
  REN:{name:'Renin',src:['kidneys'],fn:'An enzyme-hormone released when blood pressure or salt falls; starts the chain that forms angiotensin II.',proc:'Blood pressure and salt balance.',links:['liver','lungs','adrenals']},
  CALC:{name:'Calcitriol (active vitamin D)',src:['kidneys'],fn:'The kidneys perform the final step that turns vitamin D into its active hormone form. It raises calcium and phosphate absorption from the gut.',proc:'Calcium balance, bone health and muscle function.',links:['intestines','parathyroid','liver']},
  CORT:{name:'Cortisol',src:['adrenals'],fn:'The main stress hormone: raises blood sugar, shapes the immune response and follows a daily rhythm (highest in the morning).',proc:'Stress response, energy, inflammation and recovery.',links:['pituitary','hypothalamus','liver']},
  ALDO:{name:'Aldosterone',src:['adrenals'],fn:'Makes the kidneys keep sodium and release potassium.',proc:'Blood pressure, sodium and potassium.',links:['kidneys','heart']},
  DHEA:{name:'DHEA and adrenal androgens',src:['adrenals'],fn:'Weak male-type hormones that tissues can convert to testosterone or estrogen.',proc:'Puberty changes and a share of sex hormones, especially in women.',links:['testes','ovaries']},
  ADR:{name:'Adrenaline (epinephrine)',src:['adrenals'],fn:'The fight-or-flight hormone from the adrenal medulla: raises heart rate, opens airways and releases fuel.',proc:'Acute stress and exercise response.',links:['heart','lungs','liver']},
  NOR:{name:'Noradrenaline (norepinephrine)',src:['adrenals'],fn:'Released by the adrenal medulla and by nerves; tightens blood vessels and raises blood pressure.',proc:'Blood pressure and alertness.',links:['heart']},
  TEST:{name:'Testosterone',src:['testes'],fn:'Main male sex hormone, made by Leydig cells under LH; ovaries and adrenals make smaller amounts.',proc:'Muscle and bone mass, red blood cell production, sperm production, libido.',links:['pituitary','hypothalamus','kidneys']},
  INHB:{name:'Inhibin B',src:['testes','ovaries'],fn:'Made by Sertoli cells (testes) and developing follicles (ovaries); tells the pituitary to release less FSH.',proc:'Fertility feedback.',links:['pituitary']},
  AMH:{name:'AMH (anti-Müllerian hormone)',src:['testes','ovaries'],fn:'In women, made by small ovarian follicles and used as a marker of ovarian reserve; in males, guides early development.',proc:'Reproductive development and ovarian reserve.',links:['pituitary']},
  E2:{name:'Estradiol (estrogen)',src:['ovaries'],fn:'Main female sex hormone; builds the uterine lining and supports bone health. Also made in smaller amounts from testosterone in other tissues, including in men.',proc:'Menstrual cycle, bone density, cardiovascular and brain health.',links:['pituitary','hypothalamus','liver']},
  PROG:{name:'Progesterone',src:['ovaries'],fn:'Made mainly after ovulation by the corpus luteum; prepares and maintains the uterine lining.',proc:'Menstrual cycle and pregnancy.',links:['pituitary','hypothalamus']},
  INHA:{name:'Inhibin A',src:['ovaries'],fn:'Made mainly by the corpus luteum; reduces FSH release.',proc:'Menstrual cycle feedback.',links:['pituitary']},
};

/* ── Biomarkers ───────────────────────────────────────────────────────────
   unit = the unit commonly used (suggestion only, user can change it).
   organs = organs this marker relates to; hormones = hormone ids it reflects. */
const B={
  tsh:{name:'TSH',unit:'mIU/L',what:'The pituitary hormone that drives the thyroid. It usually rises when thyroid hormone is low and falls when it is high, so it is the most common first thyroid test.',organs:['thyroid','pituitary','hypothalamus'],hormones:['TSH']},
  ft4:{name:'Free T4',unit:'ng/dL',what:'The unbound, available part of thyroxine (T4) in the blood.',organs:['thyroid','pituitary'],hormones:['T4']},
  ft3:{name:'Free T3',unit:'pg/mL',what:'The unbound, available part of T3, the most active thyroid hormone.',organs:['thyroid','liver'],hormones:['T3']},
  tpo:{name:'Thyroid peroxidase antibodies (TPO Ab)',unit:'IU/mL',what:'Antibodies against a thyroid enzyme; their presence suggests the immune system is targeting the thyroid.',organs:['thyroid'],hormones:[]},
  acth:{name:'ACTH',unit:'pg/mL',what:'The pituitary hormone that drives cortisol release; read together with cortisol.',organs:['pituitary','adrenals'],hormones:['ACTH']},
  lh:{name:'LH',unit:'IU/L',what:'Pituitary hormone that drives testosterone production and ovulation.',organs:['pituitary','testes','ovaries'],hormones:['LH']},
  fsh:{name:'FSH',unit:'IU/L',what:'Pituitary hormone that supports sperm production and follicle growth.',organs:['pituitary','testes','ovaries'],hormones:['FSH']},
  prl:{name:'Prolactin',unit:'ng/mL',what:'Pituitary hormone for milk production; levels also respond to stress, sleep and some medicines.',organs:['pituitary','hypothalamus'],hormones:['PRL','DA']},
  igf1:{name:'IGF-1',unit:'ng/mL',what:'Made by the liver in response to growth hormone; used as a steadier marker of growth hormone activity than GH itself.',organs:['liver','pituitary'],hormones:['IGF1','GH']},
  sodium:{name:'Sodium',unit:'mmol/L',what:'The main salt in blood fluid; reflects water balance, which ADH, aldosterone and the kidneys control.',organs:['brain','kidneys','adrenals','hypothalamus'],hormones:['ADH','ALDO']},
  potassium:{name:'Potassium',unit:'mmol/L',what:'A salt essential for heart rhythm and muscle function; the kidneys and aldosterone keep it in a narrow range.',organs:['kidneys','adrenals','heart'],hormones:['ALDO']},
  pth:{name:'PTH',unit:'pg/mL',what:'Parathyroid hormone itself; interpreted together with calcium and vitamin D.',organs:['parathyroid'],hormones:['PTH']},
  calcium:{name:'Calcium',unit:'mg/dL',what:'Blood calcium, kept in a tight range by PTH, active vitamin D and, to a small degree, calcitonin.',organs:['parathyroid','kidneys','intestines','thyroid'],hormones:['PTH','CALC','CT']},
  vitd:{name:'Vitamin D (25-hydroxy)',unit:'ng/mL',what:'The storage form of vitamin D, made in the liver from vitamin D from skin and food. The kidneys then convert it to the active hormone, calcitriol. This is the usual test of vitamin D status.',organs:['liver','kidneys','parathyroid','intestines'],hormones:['CALC']},
  bnp:{name:'BNP or NT-proBNP',unit:'pg/mL',what:'Released when the heart muscle is under strain; used by clinicians in assessing heart function.',organs:['heart','kidneys'],hormones:['BNP']},
  troponin:{name:'Troponin',unit:'ng/L',what:'A heart-muscle protein that appears in blood when heart muscle is damaged.',organs:['heart'],hormones:[]},
  ldl:{name:'LDL cholesterol',unit:'mg/dL',what:'Cholesterol carried in LDL particles. The liver makes and clears LDL; higher levels over time raise cardiovascular risk.',organs:['heart','liver'],hormones:[]},
  hdl:{name:'HDL cholesterol',unit:'mg/dL',what:'Cholesterol carried back toward the liver; part of a lipid panel.',organs:['heart','liver'],hormones:[]},
  tg:{name:'Triglycerides',unit:'mg/dL',what:'Blood fats from food and the liver; affected by meals, alcohol and insulin.',organs:['heart','liver','pancreas'],hormones:['INS']},
  alt:{name:'ALT',unit:'U/L',what:'A liver enzyme; raised levels in blood suggest liver cell stress. Hard exercise can raise it too.',organs:['liver'],hormones:[]},
  ast:{name:'AST',unit:'U/L',what:'An enzyme found in liver and muscle; read with ALT. Heavy training can raise AST from muscle.',organs:['liver','heart'],hormones:[]},
  alp:{name:'ALP',unit:'U/L',what:'An enzyme from the liver, bile ducts and bone; growing teenagers have higher levels.',organs:['liver','gallbladder'],hormones:[]},
  ggt:{name:'GGT',unit:'U/L',what:'A liver and bile-duct enzyme; sensitive to alcohol and some medicines.',organs:['liver','gallbladder'],hormones:[]},
  bili:{name:'Bilirubin',unit:'mg/dL',what:'A yellow breakdown product of old red blood cells (partly recycled by the spleen), cleared by the liver into bile.',organs:['liver','gallbladder','spleen'],hormones:[]},
  albumin:{name:'Albumin',unit:'g/dL',what:'The main blood protein, made by the liver.',organs:['liver','kidneys'],hormones:[]},
  ferritin:{name:'Ferritin',unit:'ng/mL',what:'The iron-storage protein; the usual test of iron stores. It also rises with inflammation, so it is read in context.',organs:['liver','spleen','intestines'],hormones:['HEP']},
  b12:{name:'Vitamin B12',unit:'pg/mL',what:'Needs a factor from the stomach to be absorbed in the last part of the small intestine.',organs:['brain','stomach','intestines'],hormones:[]},
  glucose:{name:'Fasting glucose',unit:'mg/dL',what:'Blood sugar after an overnight fast; set by insulin and glucagon.',organs:['brain','pancreas','liver'],hormones:['INS','GLU']},
  hba1c:{name:'HbA1c',unit:'%',what:'The share of haemoglobin with glucose attached; reflects average blood sugar over about 2 to 3 months.',organs:['pancreas'],hormones:['INS','GLU']},
  insulin:{name:'Insulin (fasting)',unit:'µIU/mL',what:'Insulin level after fasting; read with glucose.',organs:['pancreas'],hormones:['INS']},
  cpep:{name:'C-peptide',unit:'ng/mL',what:'Released in equal amounts with insulin; shows how much insulin the pancreas itself is making.',organs:['pancreas'],hormones:['INS']},
  lipase:{name:'Lipase',unit:'U/L',what:'A digestive enzyme from the pancreas; raised in pancreatic inflammation.',organs:['pancreas'],hormones:[]},
  creatinine:{name:'Creatinine',unit:'mg/dL',what:'A waste product from muscle, cleared by the kidneys. Muscular athletes and recent hard training can have higher values.',organs:['kidneys'],hormones:[]},
  egfr:{name:'eGFR',unit:'mL/min/1.73m²',what:'An estimate of how well the kidneys filter, calculated from creatinine, age and sex.',organs:['kidneys'],hormones:[]},
  bun:{name:'BUN (urea nitrogen)',unit:'mg/dL',what:'A protein waste product cleared by the kidneys; affected by hydration and protein intake.',organs:['kidneys','liver'],hormones:['ADH']},
  hgb:{name:'Hemoglobin',unit:'g/dL',what:'The oxygen-carrying protein in red blood cells. Red cell production is driven by EPO from the kidneys.',organs:['kidneys','spleen'],hormones:['EPO','TEST']},
  cbc:{name:'Complete blood count (CBC)',unit:'',what:'Counts red cells, white cells and platelets. Red cell production depends on EPO from the kidneys; the spleen removes old red cells.',organs:['spleen','kidneys','thymus'],hormones:['EPO']},
  cortisol:{name:'Cortisol (morning)',unit:'µg/dL',what:'Cortisol follows a daily rhythm, so the time of the test matters; morning samples are standard.',organs:['adrenals','pituitary','hypothalamus'],hormones:['CORT','ACTH','CRH']},
  aldo:{name:'Aldosterone',unit:'ng/dL',what:'Adrenal salt-balance hormone; usually tested with renin.',organs:['adrenals','kidneys'],hormones:['ALDO']},
  renin:{name:'Renin',unit:'ng/mL/h',what:'Kidney hormone-enzyme that starts the angiotensin chain; tested with aldosterone.',organs:['kidneys','adrenals'],hormones:['REN']},
  dheas:{name:'DHEA-S',unit:'µg/dL',what:'Stable form of the adrenal androgen DHEA.',organs:['adrenals'],hormones:['DHEA']},
  ttest:{name:'Total testosterone',unit:'ng/dL',what:'All testosterone in blood, bound and free; levels are highest in the morning.',organs:['testes','pituitary','adrenals','ovaries'],hormones:['TEST','LH']},
  ftest:{name:'Free testosterone',unit:'pg/mL',what:'The part of testosterone not bound to carrier proteins.',organs:['testes'],hormones:['TEST']},
  shbg:{name:'SHBG',unit:'nmol/L',what:'Carrier protein for sex hormones, made by the liver; it changes how much testosterone and estradiol are free.',organs:['liver','testes','ovaries'],hormones:['TEST','E2']},
  e2:{name:'Estradiol',unit:'pg/mL',what:'Main estrogen; levels change across the menstrual cycle, so the cycle day matters.',organs:['ovaries','testes'],hormones:['E2']},
  prog:{name:'Progesterone',unit:'ng/mL',what:'Rises after ovulation; often tested in the second half of the cycle.',organs:['ovaries'],hormones:['PROG']},
  amh:{name:'AMH',unit:'ng/mL',what:'Marker of ovarian reserve (the remaining egg supply).',organs:['ovaries'],hormones:['AMH']},
  ua:{name:'Urinalysis',unit:'',what:'A urine test for protein, sugar, blood and infection signs.',organs:['bladder','kidneys'],hormones:[]},
};

/* ── Organs ───────────────────────────────────────────────────────────────
   produces: made and released here. stores: kept and released here but made elsewhere.
   regulates: made elsewhere, but this organ controls or responds to it. */
const O={
  brain:{name:'Brain',sys:'Nervous',loc:'Inside the skull. The 3D model shows the cerebrum, cerebellum and brainstem; the hypothalamus, pituitary and pineal gland are shown as their own organs.',fn:'Controls thought, memory, emotion, movement and the senses. The brainstem runs automatic functions such as breathing, heart rate and blood pressure, and the cerebellum coordinates movement and balance.',reg:'Links the nervous system and the hormone system through the hypothalamus, and with it sets sleep, appetite, thirst, body temperature and the stress response.',inter:'Many hormones act on the brain, including cortisol, thyroid hormones, sex hormones, ghrelin and melatonin. At rest it uses roughly a fifth of the body\u2019s energy, mostly from glucose.',produces:[],stores:[],regulates:[],influencedBy:['CORT','T3','GHR','MEL','TEST','E2'],hormoneNote:'The brain\u2019s hormone-making parts, the hypothalamus, pituitary gland and pineal gland, are listed as their own organs. Open them to see the hormones they make.',labs:['sodium','glucose','b12'],labNote:'No routine blood test measures the brain itself; brain health is assessed with neurological exams and imaging. These tests are listed because levels that are too low or too high can affect how the brain works.'},
  hypothalamus:{name:'Hypothalamus',sys:'Endocrine and nervous',loc:'Base of the brain, just above the pituitary gland, behind the eyes.',fn:'The link between the nervous system and the hormone system. It reads body temperature, hunger, thirst, stress and light, and answers by sending releasing hormones to the pituitary.',reg:'Sets the level of most other hormone systems: thyroid, stress (adrenal), growth and reproduction. It also controls thirst and body temperature.',inter:'Works as a pair with the pituitary. Thyroid hormones, cortisol and sex hormones feed back to it and turn its signals down when levels are high enough.',produces:['TRH','CRH','GnRH','GHRH','SST','DA'],producesNote:'ADH and oxytocin are also made here, then carried to the posterior pituitary, which stores and releases them.',madeHereReleasedElsewhere:['ADH','OXT'],stores:[],regulates:['TSH','ACTH','LH','FSH','GH','PRL'],labs:['tsh','acth','prl','sodium']},
  pituitary:{name:'Pituitary gland',sys:'Endocrine',loc:'A pea-sized gland under the brain, sitting in a bony pocket behind the nose.',fn:'Often called the master gland. Its front part (anterior pituitary) releases hormones that direct the thyroid, adrenals, testes or ovaries, and growth. Its back part (posterior pituitary) stores and releases two hormones made by the hypothalamus.',reg:'Turns hypothalamic signals into instructions for glands across the body.',inter:'Receives orders from the hypothalamus and feedback from the thyroid, adrenals and sex glands.',produces:['GH','ACTH','TSH','LH','FSH','PRL'],stores:['ADH','OXT'],regulates:['T4','T3','CORT','TEST','E2','PROG','IGF1'],labs:['tsh','acth','lh','fsh','prl','igf1']},
  pineal:{name:'Pineal gland',sys:'Endocrine',loc:'Deep in the centre of the brain, behind the third ventricle.',fn:'Produces melatonin at night in response to darkness signals passed on from the eyes.',reg:'Helps time the body clock, which shapes sleep, alertness and the daily rhythm of other hormones such as cortisol.',inter:'Light information reaches it from the eyes through the hypothalamus.',produces:['MEL'],stores:[],regulates:[],labs:[],labNote:'There is no routine blood test for the pineal gland.'},
  thyroid:{name:'Thyroid gland',sys:'Endocrine',loc:'Front of the neck, below the Adam’s apple, wrapped around the windpipe. Butterfly-shaped.',fn:'Makes thyroid hormones (T4 and T3) from iodine, which set how fast cells use energy. Its C cells make calcitonin.',reg:'Influences heart rate, body temperature, weight, energy, digestion and, in children, growth and brain development.',inter:'Controlled by TSH from the pituitary. T4 is converted to the more active T3 in the liver, kidneys and other tissues. The four parathyroid glands sit on its back surface.',produces:['T4','T3','CT'],stores:[],storesNote:'The thyroid stores its hormones in a protein form (thyroglobulin) inside its follicles and releases them as needed.',regulates:[],labs:['tsh','ft4','ft3','tpo']},
  parathyroid:{name:'Parathyroid glands',sys:'Endocrine',loc:'Usually four rice-grain-sized glands on the back of the thyroid.',fn:'Sense blood calcium and release parathyroid hormone (PTH) when it falls.',reg:'Keep blood calcium in the narrow range that nerves, muscles and the heart need.',inter:'Act on bone, the kidneys and, through activated vitamin D, the intestines.',produces:['PTH'],stores:[],regulates:['CALC'],labs:['pth','calcium','vitd']},
  thymus:{name:'Thymus',sys:'Immune and endocrine',loc:'Upper chest, behind the breastbone and in front of the heart.',fn:'Trains T cells, a type of white blood cell, to recognise threats without attacking the body.',reg:'Shapes the immune system, mostly in childhood and adolescence; it gradually shrinks and is replaced by fat in adults.',inter:'Sends mature T cells to the spleen, lymph nodes and blood.',produces:['THY'],stores:[],regulates:[],labs:['cbc'],labNote:'There is no routine test specific to the thymus.'},
  heart:{name:'Heart',sys:'Cardiovascular',loc:'Centre of the chest, between the lungs, tilted to the left.',fn:'A muscular pump with four chambers that moves blood through the lungs and then the whole body.',reg:'Also acts as a hormone gland: when its chambers are stretched by too much blood volume it releases natriuretic peptides that lower blood pressure.',inter:'Driven faster by adrenaline and thyroid hormones; its peptides act on the kidneys and adrenals.',produces:['ANP','BNP'],stores:[],regulates:[],influencedBy:['ADR','NOR','T3','ALDO'],labs:['bnp','troponin','ldl','hdl','tg','potassium']},
  lungs:{name:'Lungs',sys:'Respiratory',loc:'Both sides of the chest, inside the rib cage. The right lung has three lobes, the left has two.',fn:'Bring oxygen into the blood and remove carbon dioxide.',reg:'Help control blood acidity through breathing. The lungs’ blood vessels carry much of the body’s ACE enzyme, which forms angiotensin II.',inter:'Work with the heart for oxygen delivery and with the kidneys and liver in the blood-pressure (renin-angiotensin) system.',produces:[],stores:[],regulates:['ANGII'],regulatesNote:'The lungs do not make a hormone of their own; their blood vessels activate angiotensin II.',labs:[],labNote:'Lung function is measured with breathing tests (spirometry), not routine blood tests.'},
  liver:{name:'Liver',sys:'Digestive',loc:'Upper right abdomen, under the ribs and diaphragm.',fn:'Processes nutrients, stores glucose as glycogen, makes proteins and cholesterol, produces bile, and breaks down medicines, alcohol and old hormones.',reg:'Central to energy supply during exercise and fasting, iron balance, and the first step of vitamin D activation. It also converts T4 into active T3.',inter:'Responds to insulin and glucagon from the pancreas, growth hormone from the pituitary and cortisol from the adrenals. Sends bile to the gallbladder.',produces:['IGF1','HEP','AGT'],stores:[],storesNote:'The liver also stores glycogen, iron, vitamin B12 and vitamin A (nutrients, not hormones).',regulates:['T3'],regulatesNote:'Converts T4 to T3, makes the storage form of vitamin D, and clears many hormones from the blood.',labs:['alt','ast','alp','ggt','bili','albumin','ferritin','ldl','vitd','igf1']},
  gallbladder:{name:'Gallbladder',sys:'Digestive',loc:'Under the liver, upper right abdomen.',fn:'Stores and concentrates bile from the liver, then squeezes it into the intestine to help digest fat.',reg:'Supports fat and fat-soluble vitamin absorption.',inter:'Contracts in response to CCK from the duodenum.',produces:[],stores:[],regulates:[],influencedBy:['CCK'],labs:['bili','alp','ggt']},
  stomach:{name:'Stomach',sys:'Digestive',loc:'Upper left abdomen, below the diaphragm.',fn:'Mixes food with acid and enzymes and starts protein digestion. Releases intrinsic factor, needed to absorb vitamin B12.',reg:'Its hormones control acid release and signal hunger to the brain.',inter:'Ghrelin acts on the hypothalamus and pituitary; GLP-1 from the gut slows stomach emptying.',produces:['GAS','GHR','SST'],stores:[],regulates:[],labs:['b12']},
  pancreas:{name:'Pancreas',sys:'Digestive and endocrine',loc:'Behind the stomach, across the back of the upper abdomen.',fn:'Has two jobs: it releases digestive enzymes into the intestine, and its islet cells release hormones into the blood.',reg:'Keeps blood sugar steady: insulin after meals, glucagon between meals and during exercise.',inter:'Insulin and glucagon act mainly on the liver, muscle and fat. Gut hormones (GIP, GLP-1) boost insulin after eating; secretin and CCK trigger enzyme release.',produces:['INS','GLU','SST'],stores:[],regulates:[],influencedBy:['GIP','GLP1','SEC','CCK'],labs:['glucose','hba1c','insulin','cpep','lipase','tg']},
  spleen:{name:'Spleen',sys:'Immune and blood',loc:'Upper left abdomen, behind the stomach, under the ribs.',fn:'Filters the blood, removes old red blood cells and recycles their iron, and helps fight some infections.',reg:'Part of iron recycling and immune defence.',inter:'Returns iron to the bone marrow under the control of hepcidin from the liver.',produces:[],stores:[],regulates:[],influencedBy:['HEP'],labs:['cbc','ferritin','bili']},
  intestines:{name:'Intestines',sys:'Digestive and endocrine',loc:'Lower abdomen. This model shows the duodenum and the large intestine; the rest of the small intestine is not included.',fn:'Digest food and absorb nutrients and water. The gut lining is the body’s largest hormone-producing tissue by cell number.',reg:'Gut hormones tell the pancreas, gallbladder, stomach and brain how much food has arrived.',inter:'Iron absorption is controlled by hepcidin from the liver; calcium absorption by active vitamin D from the kidneys.',produces:['SEC','CCK','GIP','GLP1','PYY','SST'],stores:[],regulates:[],influencedBy:['CALC','HEP'],labs:['ferritin','b12','vitd'],labNote:'Gut hormones are not measured in routine tests.'},
  kidneys:{name:'Kidneys',sys:'Urinary and endocrine',loc:'Back of the upper abdomen, either side of the spine, at the level of the lowest ribs.',fn:'Filter the blood, remove waste and excess water, and keep salts and acidity in balance.',reg:'Also hormone glands: they make EPO for red blood cells and renin for blood pressure, and they complete vitamin D activation.',inter:'Respond to ADH (hypothalamus), aldosterone (adrenals), PTH (parathyroids) and ANP/BNP (heart).',produces:['EPO','REN','CALC'],stores:[],regulates:[],influencedBy:['ADH','ALDO','PTH','ANP'],labs:['creatinine','egfr','bun','sodium','potassium','hgb','vitd','ua']},
  adrenals:{name:'Adrenal glands',sys:'Endocrine',loc:'On top of each kidney.',fn:'Two glands in one: the outer cortex makes cortisol, aldosterone and adrenal androgens; the inner medulla makes adrenaline and noradrenaline.',reg:'Drive the stress response, blood pressure, salt balance and fuel release during exercise.',inter:'Cortisol is controlled by ACTH from the pituitary; aldosterone by angiotensin II and potassium; the medulla by the nervous system.',produces:['CORT','ALDO','DHEA','ADR','NOR'],stores:[],regulates:[],influencedBy:['ACTH','ANGII'],labs:['cortisol','acth','aldo','renin','dheas','sodium','potassium']},
  bladder:{name:'Urinary bladder',sys:'Urinary',loc:'Lower pelvis, behind the pubic bone.',fn:'Stores urine from the kidneys until it is released.',reg:'Does not make hormones. The amount of urine it receives depends on ADH and aldosterone acting on the kidneys.',inter:'Receives urine from the kidneys through the ureters.',produces:[],stores:[],regulates:[],labs:['ua']},
  testes:{name:'Testes',sys:'Reproductive and endocrine',loc:'In the scrotum, outside the body cavity.',fn:'Make sperm and the male sex hormone testosterone.',reg:'Testosterone supports muscle and bone mass, red blood cell production and male characteristics.',inter:'Controlled by LH and FSH from the pituitary; testosterone and inhibin B feed back to the hypothalamus and pituitary.',produces:['TEST','INHB','AMH'],stores:[],regulates:[],influencedBy:['LH','FSH'],labs:['ttest','ftest','shbg','lh','fsh']},
  ovaries:{name:'Ovaries',sys:'Reproductive and endocrine',loc:'In the pelvis, one each side of the uterus.',fn:'Release eggs and make estrogen and progesterone across the menstrual cycle.',reg:'Estrogen and progesterone drive the menstrual cycle and support bone, heart and brain health.',inter:'Controlled by LH and FSH from the pituitary; their hormones feed back to the hypothalamus and pituitary.',produces:['E2','PROG','INHA','INHB','AMH'],stores:[],regulates:[],influencedBy:['LH','FSH'],labs:['e2','prog','lh','fsh','amh'],notInModel:true},
};
const ORDER=[['Brain and head',['brain','hypothalamus','pituitary','pineal']],['Neck and chest',['thyroid','parathyroid','thymus','heart','lungs']],['Abdomen',['liver','gallbladder','stomach','pancreas','spleen','intestines','kidneys','adrenals']],['Pelvis',['bladder','testes','ovaries']]];

/* ── Lab results: the user's own records only ─────────────────────────────
   Built-in Health Records items are mapped by title. A record only counts for a biomarker
   when its title (or, for panels, its note) names that biomarker. */
const LKEY='flo_labs_v1';
const profileKey=(mode,athId)=>mode==='athlete'?'athlete:'+athId:mode==='personal'?'wellness':null;
/* Young athletes: lab results follow the guardian's permission; children under 13 see them only in the guardian view. */
const youthLabBlock=(mode,athId)=>{const Y=window.FloYouth;if(mode!=='athlete'||!Y)return null;const k=Y.get(athId);if(!k)return null;
  if(!Y.allowed(k,'labs'))return 'Lab results are off for this profile. They can be turned on under Family & permissions.';
  let g=false;try{g=localStorage.getItem('flo_desktop_role')==='guardian';}catch(e){}
  return Y.band(Y.ageOf(k.dob))==='child'&&!g?'Lab results for children under 13 are shown in the parent or guardian view.':null;};
const lsLabs=()=>{try{return JSON.parse(localStorage.getItem(LKEY))||{};}catch(e){return {};}};
const parseVal=s=>{const m=String(s).trim().match(/^([<>]?\d+(?:[.,]\d+)?)\s*(.*)$/);return m?{num:parseFloat(m[1].replace(',','.').replace(/[<>]/,'')),unit:m[2]||''}:null;};
const RECMAP=[[/^a1c\b|hba1c/i,['hba1c']],[/ldl/i,['ldl']],[/vitamin d/i,['vitd']],[/^cbc\b|complete blood count/i,['cbc']],[/kidney panel/i,['creatinine','egfr']],[/ferritin/i,['ferritin']],[/hemoglobin|haemoglobin/i,['hgb']],[/electrolyte/i,['sodium','potassium']],[/^tsh\b/i,['tsh']],[/testosterone/i,['ttest']],[/cortisol/i,['cortisol']]];
function builtInLabs(mode){
  const cats=mode==='athlete'?(typeof REC_CATS_ATH!=='undefined'?REC_CATS_ATH:[]):(typeof REC_CATS!=='undefined'?REC_CATS:[]);
  const labs=(cats.find(c=>c.key==='labs')||{items:[]}).items,out=[];
  labs.forEach(it=>RECMAP.forEach(([re,keys])=>{if(!re.test(it.title))return;keys.forEach(k=>{
    if(keys.length>1&&!new RegExp(B[k].name.split(' ')[0],'i').test(it.note||''))return; /* panels: only markers the note names */
    const pv=parseVal(it.result);
    out.push({id:'rec:'+it.title+':'+k,key:k,source:'Health Records · '+it.title,date:it.date,dateSort:null,
      value:pv?pv.num:null,unit:pv?pv.unit:'',text:pv?null:(keys.length>1?'Within range (as reported in '+it.title+')':it.result),
      reported:pv?null:'in',low:null,high:null,note:it.note,builtin:true});});}));
  return out;
}
const FloLabs={
  forProfile(pk,mode){if(!pk)return [];const user=(lsLabs()[pk]||[]).map(r=>({...r,pk,builtin:false,source:r.source||'Added by you'}));return [...builtInLabs(mode).map(r=>({...r,pk})),...user];},
  update(pk,id,patch){const all=lsLabs();all[pk]=(all[pk]||[]).map(r=>r.id===id?{...r,...patch}:r);try{localStorage.setItem(LKEY,JSON.stringify(all));}catch(e){}window.dispatchEvent(new Event('flo-labs-change'));},
  add(pk,r){const all=lsLabs();all[pk]=[...(all[pk]||[]),{...r,id:'u'+Date.now()+Math.random().toString(36).slice(2,6)}];try{localStorage.setItem(LKEY,JSON.stringify(all));}catch(e){}window.dispatchEvent(new Event('flo-labs-change'));},
  remove(pk,id){const all=lsLabs();all[pk]=(all[pk]||[]).filter(r=>r.id!==id);try{localStorage.setItem(LKEY,JSON.stringify(all));}catch(e){}window.dispatchEvent(new Event('flo-labs-change'));},
  userResults(pk){return (lsLabs()[pk]||[]);},
  biomarkers:B,
};
const sortRes=l=>l.slice().sort((a,b)=>(b.dateSort||'').localeCompare(a.dateSort||''));
function status(r){
  if(window.LabRef){const e=LabRef.evaluate(r,LabRef.getCtx(r.pk));return [e.label,e.color,e.bg,e];}
  if(r.value!=null&&r.low!=null&&r.high!=null){if(r.value<r.low)return ['Below lab range','#b45309','#fef3c7'];if(r.value>r.high)return ['Above lab range','#b91c1c','#fee2e2'];return ['Within lab range','#065f46','#d1fae5'];}
  if(r.value!=null&&(r.low!=null||r.high!=null)){if(r.low!=null&&r.value<r.low)return ['Below lab range','#b45309','#fef3c7'];if(r.high!=null&&r.value>r.high)return ['Above lab range','#b91c1c','#fee2e2'];return ['Within lab range','#065f46','#d1fae5'];}
  if(r.reported==='in'&&/normal|within/i.test(r.text||''))return ['Reported normal','#065f46','#d1fae5'];
  return ['Range not on file','#475569','#f1f5f9'];
}
/* Lab map: one state per organ from the latest saved result of each linked biomarker.
   out = a latest result is outside the lab range the user entered; in = every latest result is within range or reported normal;
   unknown = results exist but no range is on file; none = no saved result. Never uses invented ranges. */
const LABCOL={out:'#e11d48',in:'#10b981',unknown:'#94a3b8'};
const LABTXT={out:'Linked result outside range',in:'Within range',unknown:'Not evaluated',none:'No lab result'};
function organLabState(organId,mode,athId){
  const o=O[organId],pk=profileKey(mode,athId);if(!o||!pk||youthLabBlock(mode,athId))return null;
  if(!(o.labs||[]).length)return {state:'none',results:[],linked:0};
  const all=sortRes(FloLabs.forProfile(pk,mode)),res=[];
  o.labs.forEach(k=>{const r=all.find(x=>x.key===k);if(r)res.push({key:k,name:(B[k]||{}).name||k,r,st:status(r)[0]});});
  const out=res.filter(x=>/Above|Below/.test(x.st)),ok=res.filter(x=>/Within|normal/i.test(x.st));
  return {state:!res.length?'none':out.length?'out':ok.length===res.length?'in':'unknown',results:res,out,linked:o.labs.length};
}
function LabMapSummary({mode,athId,onOrgan}){
  const [,setT]=useState(0);useEffect(()=>{const f=()=>setT(t=>t+1);window.addEventListener('flo-labs-change',f);return()=>window.removeEventListener('flo-labs-change',f);},[]);
  if(!profileKey(mode,athId)||youthLabBlock(mode,athId))return null;
  const st=Object.keys(O).map(id=>[id,organLabState(id,mode,athId)]).filter(([,x])=>x);
  const n=k=>st.filter(([,x])=>x.state===k).length,outs=st.filter(([,x])=>x.state==='out');
  return <div style={{background:'var(--bg)',borderRadius:12,padding:'10px 12px',marginBottom:12}}>
    <div style={{...lbl,marginBottom:8}}>Your lab map</div>
    <div style={{display:'flex',flexWrap:'wrap',gap:'6px 14px',font:'500 12px/1.3 var(--font)',color:'var(--ink)'}}>{[['out',n('out')],['in',n('in')],['unknown',n('unknown')]].map(([k,c])=><span key={k} style={{display:'flex',alignItems:'center',gap:6}}><span style={{width:9,height:9,borderRadius:99,background:LABCOL[k]}}/>{c} {c===1?'organ':'organs'}: {LABTXT[k].toLowerCase()}</span>)}<span style={{display:'flex',alignItems:'center',gap:6,color:'var(--faint)'}}><span style={{width:9,height:9,borderRadius:99,border:'1.5px solid var(--line)'}}/>{n('none')} with no result yet</span></div>
    {outs.length>0&&<div style={{marginTop:8,font:'400 12px/1.5 var(--font)',color:'var(--ink)'}}>{outs.map(([id,x])=><div key={id}><button onClick={()=>onOrgan(id)} style={{background:'none',border:'none',padding:0,font:'600 12px/1.5 var(--font)',color:LABCOL.out,cursor:'pointer'}}>{O[id].name}</button>: {x.out.map(y=>y.name+' '+fmtVal(y.r)+' ('+y.st.toLowerCase()+')').join(', ')}</div>)}</div>}
    {window.LabImport&&<div style={{marginTop:10}}><LabImport.Button pk={profileKey(mode,athId)}/></div>}
    <div style={{marginTop:8,font:'400 10.5px/1.4 var(--font)',color:'var(--faint)'}}>Colours use only results you saved, compared with the reference range printed on your lab report. Grey means a result could not be evaluated. A colour is not a diagnosis; talk to a clinician about results.</div>
  </div>;
}
const fmtDate=r=>r.dateSort?new Date(r.dateSort+'T00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):r.date||'Date not recorded';
const shownVal=r=>r.raw&&/^\s*[<>≤≥]/.test(r.raw)?r.raw.replace(',','.').trim():r.value;
const fmtVal=r=>r.value!=null?(shownVal(r)+(r.unit?' '+r.unit:'')):(r.text||'');
const rng=r=>r.low!=null||r.high!=null?((r.low!=null?r.low:'')+(r.low!=null&&r.high!=null?' – ':r.low!=null?' or more':'up to ')+(r.high!=null?r.high:'')+(r.unit?' '+r.unit:'')):'Not provided';

/* ── UI ── */
const lbl={font:'700 9.5px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',textTransform:'uppercase'};
const chip=(on)=>({font:'600 11.5px/1 var(--font)',padding:'7px 10px',borderRadius:99,border:'1.5px solid '+(on?'var(--t-500)':'var(--t-100)'),background:on?'var(--t-500)':'var(--t-50)',color:on?'#fff':'var(--t-600)',cursor:'pointer',whiteSpace:'nowrap'});
const btn={background:'var(--t-500)',border:'none',borderRadius:10,padding:'9px 14px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer',whiteSpace:'nowrap'};
const ghost={...btn,background:'var(--surface)',color:'var(--t-600)',border:'1px solid var(--t-100)'};
const Pill=({s})=><span style={{font:'600 10.5px/1 var(--font)',padding:'4px 8px',borderRadius:99,background:s[2],color:s[1],whiteSpace:'nowrap'}}>{s[0]}</span>;

function OrganLink({id,onOrgan}){const o=O[id];if(!o)return null;return <button onClick={()=>onOrgan(id)} style={{...chip(false),padding:'4px 8px',fontSize:11}}>{o.name}</button>;}

function HormoneCard({hid,rel,organId,onOrgan}){
  const [open,setOpen]=useState(false);const h=H[hid];if(!h)return null;
  const srcNames=h.src.length?h.src.map(s=>O[s]?O[s].name:s).join(', '):'Formed in the blood (see below)';
  return <div style={{border:'1px solid var(--t-100)',borderRadius:12,background:'var(--surface)',overflow:'hidden'}}>
    <button onClick={()=>setOpen(x=>!x)} aria-expanded={open} style={{width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,background:open?'var(--t-50)':'none',border:'none',padding:'10px 12px',cursor:'pointer',textAlign:'left'}}>
      <span style={{font:'700 12.5px/1.3 var(--font)',color:'var(--ink)'}}>{h.name}</span>
      <span style={{font:'400 12px/1 var(--font)',color:'var(--faint)'}}>{open?'▴':'▾'}</span>
    </button>
    <div style={{padding:open?'4px 12px 12px':'0 12px 10px',font:'400 12px/1.5 var(--font)',color:'var(--ink)'}}>
      <div>{h.fn}</div>
      {open&&<div style={{display:'grid',gap:6,marginTop:8}}>
        <div><span style={lbl}>Produced by</span><div style={{marginTop:3}}>{srcNames}{rel==='stores'?' (stored and released by the '+O[organId].name.toLowerCase()+')':''}</div></div>
        <div><span style={lbl}>Regulates</span><div style={{marginTop:3}}>{h.proc}</div></div>
        {h.links.length>0&&<div><span style={lbl}>Interacts with</span><div style={{display:'flex',flexWrap:'wrap',gap:5,marginTop:5}}>{h.links.filter(l=>l!==organId).map(l=><OrganLink key={l} id={l} onOrgan={onOrgan}/>)}</div></div>}
      </div>}
    </div>
  </div>;
}

function HormoneGroup({title,sub,ids,rel,organId,onOrgan}){
  if(!ids||!ids.length)return null;
  return <div style={{marginBottom:12}}>
    <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:6}}><span style={{...lbl,color:'var(--t-600)'}}>{title}</span>{sub&&<span style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)'}}>{sub}</span>}</div>
    <div style={{display:'grid',gap:6}}>{ids.map(h=><HormoneCard key={h} hid={h} rel={rel} organId={organId} onOrgan={onOrgan}/>)}</div>
  </div>;
}

function AddResult({pk,keys,init,onDone}){
  const [f,setF]=useState({key:init||keys[0],value:'',unit:B[init||keys[0]].unit,low:'',high:'',date:new Date().toISOString().slice(0,10),text:''});
  const set=(k,v)=>setF(o=>k==='key'?{...o,key:v,unit:B[v].unit}:{...o,[k]:v});
  const num=v=>v===''?null:parseFloat(String(v).replace(',','.'));
  const ok=(f.value!==''&&!isNaN(num(f.value)))||(B[f.key].unit===''&&f.text.trim());
  const save=()=>{FloLabs.add(pk,{key:f.key,value:f.value===''?null:num(f.value),unit:f.unit.trim(),low:num(f.low),high:num(f.high),dateSort:f.date,date:null,text:f.text.trim()||null,reported:f.text.trim()?'in':null});onDone();};
  const inp={width:'100%',border:'1.5px solid var(--line)',borderRadius:9,padding:'8px 10px',font:'400 12.5px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)',outline:'none',boxSizing:'border-box'};
  const L=({t,children})=><label style={{display:'block'}}><span style={{display:'block',font:'600 11px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>{t}</span>{children}</label>;
  return <div style={{border:'1.5px solid var(--t-300)',borderRadius:12,padding:12,background:'var(--t-50)',marginTop:8}}>
    <div style={{font:'700 12.5px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>Add a lab result</div>
    <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginBottom:10}}>Copy the value, unit and reference range exactly as printed on your lab report. It is saved on this device and listed under Health Records, Lab Results.</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))',gap:8}}>
      {L({t:'Biomarker',children:<select value={f.key} onChange={e=>set('key',e.target.value)} style={inp}>{keys.map(k=><option key={k} value={k}>{B[k].name}</option>)}</select>})}
      {B[f.key].unit===''?L({t:'Result as reported',children:<input value={f.text} onChange={e=>set('text',e.target.value)} placeholder="e.g. Normal" style={inp}/>}):L({t:'Result',children:<input inputMode="decimal" value={f.value} onChange={e=>set('value',e.target.value)} placeholder="e.g. 2.1" style={inp}/>})}
      {L({t:'Unit',children:<input value={f.unit} onChange={e=>set('unit',e.target.value)} style={inp}/>})}
      {L({t:'Lab range, low',children:<input inputMode="decimal" value={f.low} onChange={e=>set('low',e.target.value)} placeholder="optional" style={inp}/>})}
      {L({t:'Lab range, high',children:<input inputMode="decimal" value={f.high} onChange={e=>set('high',e.target.value)} placeholder="optional" style={inp}/>})}
      {L({t:'Test date',children:<input type="date" value={f.date} max={new Date().toISOString().slice(0,10)} onChange={e=>set('date',e.target.value)} style={inp}/>})}
    </div>
    <div style={{display:'flex',gap:8,marginTop:10}}><button onClick={save} disabled={!ok} style={{...btn,opacity:ok?1:.5}}>Save result</button><button onClick={onDone} style={ghost}>Cancel</button></div>
  </div>;
}

function Spark({rs}){
  const pts=rs.filter(r=>r.value!=null).slice().reverse();if(pts.length<2)return null;
  const vs=pts.map(r=>r.value),mn=Math.min(...vs),mx=Math.max(...vs),W=220,Hh=44,x=i=>8+i*(W-16)/(pts.length-1),y=v=>mx===mn?Hh/2:Hh-6-(v-mn)/(mx-mn)*(Hh-12);
  return <svg width={W} height={Hh} role="img" aria-label="Result history" style={{display:'block',marginTop:6}}><polyline fill="none" stroke="var(--t-500)" strokeWidth="2" points={pts.map((r,i)=>x(i)+','+y(r.value)).join(' ')}/>{pts.map((r,i)=><circle key={i} cx={x(i)} cy={y(r.value)} r="3" fill="var(--t-500)"/>)}</svg>;
}

function BiomarkerDetail({k,organId,results,onOrgan,onClose,pk,onChange}){
  const b=B[k],rs=results.filter(r=>r.key===k);
  return <div style={{border:'1.5px solid var(--t-300)',borderRadius:12,padding:12,marginTop:8,background:'var(--surface)'}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'baseline'}}><span style={{font:'700 13px/1.3 var(--font)',color:'var(--ink)'}}>{b.name}</span><button onClick={onClose} aria-label="Close biomarker details" style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 15px/1 var(--font)'}}>✕</button></div>
    <div style={{font:'400 12px/1.5 var(--font)',color:'var(--ink)',marginTop:6}}>{b.what}</div>
    <div style={{marginTop:8}}><span style={lbl}>Related organs</span><div style={{display:'flex',flexWrap:'wrap',gap:5,marginTop:5}}>{b.organs.map(o=>o===organId?<span key={o} style={{...chip(true),padding:'4px 8px',fontSize:11,cursor:'default'}}>{O[o].name}</span>:<OrganLink key={o} id={o} onOrgan={onOrgan}/>)}</div></div>
    {b.hormones.length>0&&<div style={{marginTop:8}}><span style={lbl}>Reflects</span><div style={{font:'400 12px/1.4 var(--font)',color:'var(--ink)',marginTop:4}}>{b.hormones.map(h=>H[h]?H[h].name:h).join(', ')}</div></div>}
    <div style={{marginTop:10}}><span style={lbl}>Your history</span>
      {rs.length?<><Spark rs={rs}/>{rs.map(r=><div key={r.id} style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',padding:'6px 0',borderTop:'1px solid var(--line)',font:'400 12px/1.3 var(--font)'}}>
        <span>{fmtDate(r)}</span><span style={{fontWeight:600}}>{fmtVal(r)}</span><Pill s={status(r)}/>
        {!r.builtin&&pk&&<button onClick={()=>{FloLabs.remove(pk,r.id);onChange();}} aria-label="Delete this result" style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 13px/1 var(--font)'}}>✕</button>}
      </div>)}</>:<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)',marginTop:4}}>No lab result available.</div>}
    </div>
  </div>;
}

function LabSection({organ,organId,mode,athId,onOrgan,onNav}){
  const [tick,setTick]=useState(0),[adding,setAdding]=useState(false),[openK,setOpenK]=useState(null);
  useEffect(()=>{setAdding(false);setOpenK(null);},[organId]);
  useEffect(()=>{const f=()=>setTick(t=>t+1);window.addEventListener('flo-labs-change',f);return()=>window.removeEventListener('flo-labs-change',f);},[]);
  const pk=profileKey(mode,athId);
  const yb=youthLabBlock(mode,athId);if(yb)return <div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',background:'var(--bg)',borderRadius:10,padding:'10px 12px'}}>{yb}</div>;
  if(mode==='athletic')return <div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',background:'var(--bg)',borderRadius:10,padding:'10px 12px'}}>Lab results are private to each athlete and are not shown in the coach view.</div>;
  const keys=organ.labs||[];
  if(!keys.length)return <div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>{organ.labNote||'No routine lab tests are linked to this organ.'}</div>;
  const all=sortRes(FloLabs.forProfile(pk,mode));void tick;
  const by=k=>all.filter(r=>r.key===k);
  const th={font:'700 9.5px/1.2 var(--font)',color:'var(--faint)',letterSpacing:'.5px',textTransform:'uppercase',textAlign:'left',padding:'6px 6px',borderBottom:'1px solid var(--line)',whiteSpace:'nowrap'};
  const td={font:'400 12px/1.35 var(--font)',color:'var(--ink)',padding:'8px 6px',borderBottom:'1px solid var(--line)',verticalAlign:'top'};
  return <div>
    {organ.labNote&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginBottom:6}}>{organ.labNote}</div>}
    <div role="table" aria-label="Related lab results" style={{borderTop:'1px solid var(--line)'}}>{keys.map(k=>{const rs=by(k),l=rs[0],p=rs[1],cell=(t,v,x)=><div role="cell" style={{minWidth:0}}><div style={{...th,padding:0,border:'none',marginBottom:3}}>{t}</div><div style={{...td,padding:0,border:'none',...x}}>{v}</div></div>;
      return <div role="row" key={k} onClick={()=>setOpenK(openK===k?null:k)} style={{cursor:'pointer',background:openK===k?'var(--t-50)':'none',borderBottom:'1px solid var(--line)',padding:'10px 6px'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8}}>
          <div style={{minWidth:0}}><button aria-expanded={openK===k} onClick={e=>{e.stopPropagation();setOpenK(openK===k?null:k);}} style={{background:'none',border:'none',padding:0,font:'700 12.5px/1.35 var(--font)',color:'var(--t-600)',cursor:'pointer',textAlign:'left'}}>{B[k].name}</button>{B[k].organs.length>1&&<div style={{font:'400 10.5px/1.3 var(--font)',color:'var(--faint)',marginTop:2}}>Also linked to: {B[k].organs.filter(o=>o!==organId).map(o=>O[o].name).join(', ')}</div>}</div>
          {l?<Pill s={status(l)}/>:<span style={{font:'600 10.5px/1 var(--font)',padding:'4px 8px',borderRadius:99,background:'var(--bg)',color:'var(--faint)',whiteSpace:'nowrap'}}>No result</span>}
        </div>
        {l?<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(96px,1fr))',gap:'8px 12px',marginTop:8}}>
          {cell('Latest',<>{fmtVal(l)}<div style={{font:'400 10px/1.3 var(--font)',color:'var(--faint)',marginTop:2}}>{l.source}</div></>,{fontWeight:600})}
          {cell('Lab range',rng(l))}{cell('Test date',fmtDate(l))}{cell('Previous',p?fmtVal(p)+' · '+fmtDate(p):'None on file')}
        </div>:<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)',marginTop:4}}>No lab result available</div>}
      </div>;})}</div>
    {openK&&(window.LabResults?<div style={{marginTop:8}}><LabResults.Detail k={openK} organId={organId} results={all} onOrgan={onOrgan} onClose={()=>setOpenK(null)}/></div>:<BiomarkerDetail k={openK} organId={organId} results={all} onOrgan={onOrgan} onClose={()=>setOpenK(null)} pk={pk} onChange={()=>setTick(t=>t+1)}/>)}
    {adding?<AddResult pk={pk} keys={keys} init={openK&&keys.includes(openK)?openK:null} onDone={()=>{setAdding(false);setTick(t=>t+1);}}/>:
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}><button onClick={()=>setAdding(true)} style={btn}>+ Add a result</button>{window.LabImport&&<LabImport.Button pk={pk} label="Import report"/>}{onNav&&<button onClick={()=>onNav('records')} style={ghost}>Open Health Records</button>}</div>}
    <div style={{font:'400 11px/1.45 var(--font)',color:'var(--faint)',marginTop:10}}>Status compares a result only with the reference range your lab provided. A single result is not a diagnosis; lab results need clinical context and a professional’s interpretation.</div>
  </div>;
}

function OrganPanel({organId,mode,athId,onOrgan,onReset,onNav,inModel}){
  if(!organId){
    return <div>
      <div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)',marginBottom:12}}>Tap an organ on the body, or pick one below, to see what it does, the hormones involved and your related lab results.</div>
      <LabMapSummary mode={mode} athId={athId} onOrgan={onOrgan}/>
      {ORDER.map(([g,ids])=><div key={g} style={{marginBottom:12}}><div style={{...lbl,marginBottom:6}}>{g}</div><div style={{display:'flex',flexWrap:'wrap',gap:6}}>{ids.map(id=>{const ls=organLabState(id,mode,athId);return <button key={id} onClick={()=>onOrgan(id)} title={ls?LABTXT[ls.state]:undefined} style={{...chip(false),display:'inline-flex',alignItems:'center',gap:6}}>{ls&&<span aria-hidden="true" style={{width:8,height:8,borderRadius:99,flex:'none',background:LABCOL[ls.state]||'transparent',border:ls.state==='none'?'1.5px solid var(--t-100)':'none'}}/>}{O[id].name}{O[id].notInModel?' *':''}</button>;})}</div></div>)}
      <div style={{font:'400 10.5px/1.4 var(--font)',color:'var(--faint)'}}>* Not shown in the 3D model, which is based on a male reference body.</div>
    </div>;
  }
  const o=O[organId];
  const sec=(t,c)=><div style={{marginTop:14}}><div style={{...lbl,marginBottom:6}}>{t}</div>{c}</div>;
  const para={font:'400 12.5px/1.55 var(--font)',color:'var(--ink)',margin:0};
  return <div>
    <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',marginBottom:10}}>
      <button onClick={onReset} style={{...ghost,padding:'6px 10px',fontSize:11.5}}>← All organs</button>
      <select aria-label="Go to another organ" value={organId} onChange={e=>onOrgan(e.target.value)} style={{flex:1,minWidth:140,border:'1.5px solid var(--line)',borderRadius:9,padding:'6px 8px',font:'600 12px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)'}}>{ORDER.map(([g,ids])=><optgroup key={g} label={g}>{ids.map(id=><option key={id} value={id}>{O[id].name}</option>)}</optgroup>)}</select>
    </div>
    <div style={{font:'800 18px/1.2 var(--font)',color:'var(--ink)'}}>{o.name}</div>
    <div style={{font:'600 11px/1.3 var(--font)',color:'var(--t-600)',marginTop:3}}>{o.sys} system</div>
    {!inModel&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'#92400e',background:'#fef3c7',borderRadius:8,padding:'6px 9px',marginTop:8}}>Not shown in the 3D model, which is based on a male reference body.</div>}
    {sec('Location',<p style={para}>{o.loc}</p>)}
    {sec('What it does',<p style={para}>{o.fn}</p>)}
    {sec('Role in body regulation',<p style={para}>{o.reg}</p>)}
    {sec('Works with',<p style={para}>{o.inter}</p>)}
    {sec('Hormones',<div>
      {!o.produces.length&&!o.stores.length&&!(o.madeHereReleasedElsewhere||[]).length&&<p style={{...para,color:'var(--faint)',marginBottom:10}}>{o.hormoneNote||('The '+o.name.toLowerCase()+' does not produce hormones of its own.')}</p>}
      <HormoneGroup title="Produces and secretes" ids={o.produces} rel="produces" organId={organId} onOrgan={onOrgan}/>
      <HormoneGroup title="Made here, released by the pituitary" sub={o.producesNote} ids={o.madeHereReleasedElsewhere} rel="produces" organId={organId} onOrgan={onOrgan}/>
      <HormoneGroup title="Stores and releases" sub="Made by the hypothalamus" ids={o.stores} rel="stores" organId={organId} onOrgan={onOrgan}/>
      {o.storesNote&&<p style={{...para,font:'400 11.5px/1.45 var(--font)',color:'var(--faint)',marginBottom:10}}>{o.storesNote}</p>}
      <HormoneGroup title="Regulates (not produced here)" sub={o.regulatesNote} ids={o.regulates} rel="regulates" organId={organId} onOrgan={onOrgan}/>
      <HormoneGroup title="Responds to (made elsewhere)" ids={o.influencedBy} rel="responds" organId={organId} onOrgan={onOrgan}/>
    </div>)}
    {sec('Related lab results',<LabSection organ={o} organId={organId} mode={mode} athId={athId} onOrgan={onOrgan} onNav={onNav}/>)}
    <div style={{font:'400 10.5px/1.45 var(--font)',color:'var(--faint)',marginTop:14}}>General health education, not medical advice.</div>
  </div>;
}

const OrganAtlas={organs:O,hormones:H,biomarkers:B,order:ORDER};
Object.assign(window,{OrganAtlas,FloLabs,OrganPanel,FloLabsUtil:{fmtDate,fmtVal,status,rng,organLabState,LABCOL,LABTXT}});
})();
