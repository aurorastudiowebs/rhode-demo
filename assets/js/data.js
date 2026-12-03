/* Catalog data for the unofficial Rhode redesign concept (EN / RO).
   Product names reference the public range for concept purposes only and stay
   in English in both languages, as brand product names usually do.
   Copy is original; prices are illustrative and nothing can be purchased. */
window.CATALOG = (function () {
  const categories = [
    { id: 'skin', label: { en: 'Skin', ro: 'Ten' }, blurb: { en: 'Barrier-first formulas for a glazed, well-rested finish.', ro: 'Formule care protejează bariera pielii, pentru un finish lucios și odihnit.' } },
    { id: 'lip', label: { en: 'Lip', ro: 'Buze' }, blurb: { en: 'Peptide-rich treatments and sheer tints you can reach for all day.', ro: 'Tratamente bogate în peptide și nuanțe transparente pe care le porți toată ziua.' } },
    { id: 'cheek', label: { en: 'Cheek', ro: 'Obraji' }, blurb: { en: 'Creamy colour that melts into skin like a natural flush.', ro: 'Culoare cremoasă care se topește în piele ca un rumen natural.' } },
    { id: 'sets', label: { en: 'Sets', ro: 'Seturi' }, blurb: { en: 'The routine, edited and boxed together.', ro: 'Rutina completă, selectată și ambalată împreună.' } },
    { id: 'accessories', label: { en: 'Accessories', ro: 'Accesorii' }, blurb: { en: 'Small objects that keep the essentials close.', ro: 'Obiecte mici care țin esențialele aproape.' } }
  ];

  const concerns = [
    { id: 'hydration', label: { en: 'Hydration', ro: 'Hidratare' } },
    { id: 'barrier', label: { en: 'Barrier Care', ro: 'Protecția barierei' } },
    { id: 'glow', label: { en: 'Glow', ro: 'Luminozitate' } },
    { id: 'colour', label: { en: 'Sheer Colour', ro: 'Culoare transparentă' } },
    { id: 'sensitive', label: { en: 'Sensitive Skin', ro: 'Piele sensibilă' } }
  ];

  const SET_ING = { en: 'See individual products for full ingredient lists.', ro: 'Consultă fiecare produs pentru lista completă de ingrediente.' };

  // pkg = packaging silhouette used by the renderer; body/cap/ink = default colours.
  const products = [
    {
      id: 'peptide-glazing-fluid',
      name: 'Peptide Glazing Fluid',
      kind: { en: 'Gel-Serum', ro: 'Ser-gel' },
      category: 'skin',
      concerns: ['hydration', 'glow', 'sensitive'],
      price: 32, size: '50 ml',
      tagline: { en: 'The glaze that started it all.', ro: 'Glazura cu care a început totul.' },
      description: {
        en: 'A weightless gel-serum that floods skin with a peptide and ceramide blend, then sets to a translucent, light-catching finish. Layer under cream or wear alone for that just-misted look.',
        ro: 'Un ser-gel ultraușor care inundă pielea cu un amestec de peptide și ceramide, apoi se fixează într-un finish translucid care captează lumina. Aplică-l sub cremă sau singur, pentru un aspect proaspăt pulverizat.'
      },
      benefits: {
        en: ['Plumps with a four-peptide complex', 'Supports the moisture barrier', 'Leaves a glassy, non-sticky finish'],
        ro: ['Repulpează cu un complex de patru peptide', 'Susține bariera de hidratare', 'Lasă un finish sticlos, fără senzație lipicioasă']
      },
      ingredients: 'Water, Glycerin, Propanediol, Niacinamide, Palmitoyl Tripeptide-1, Acetyl Hexapeptide-8, Ceramide NP, Sodium Hyaluronate, Panthenol, Allantoin.',
      howto: {
        en: 'Press two pumps into clean, damp skin morning and night. Follow with Barrier Restore Cream.',
        ro: 'Presează două pompări pe pielea curată și umedă, dimineața și seara. Continuă cu Barrier Restore Cream.'
      },
      pkg: 'pump', body: '#EAE4DC', cap: '#F6F2EC', ink: '#7C6F63', bg: '#EBD5CB',
      badge: { en: 'Icon', ro: 'Iconic' }, featured: 1
    },
    {
      id: 'barrier-restore-cream',
      name: 'Barrier Restore Cream',
      kind: { en: 'Daily Moisturiser', ro: 'Cremă hidratantă zilnică' },
      category: 'skin',
      concerns: ['barrier', 'hydration', 'sensitive'],
      price: 32, size: '50 ml',
      tagline: { en: 'A soft-focus cushion for tired skin.', ro: 'O pernă catifelată pentru pielea obosită.' },
      description: {
        en: 'A whipped, fast-absorbing cream built around a ceramide and fatty-acid ratio that mirrors skin\'s own. It locks in the glaze and leaves skin comfortable, never greasy.',
        ro: 'O cremă pufoasă, cu absorbție rapidă, construită în jurul unui raport de ceramide și acizi grași care reflectă compoziția naturală a pielii. Fixează glazura și lasă pielea confortabilă, niciodată grasă.'
      },
      benefits: {
        en: ['Replenishes lipids with ceramides', 'Calms visible redness', 'Locks in serum hydration'],
        ro: ['Reface lipidele cu ceramide', 'Calmează roșeața vizibilă', 'Fixează hidratarea serului']
      },
      ingredients: 'Water, Squalane, Glycerin, Caprylic/Capric Triglyceride, Ceramide NP, Ceramide AP, Cholesterol, Linoleic Acid, Beta-Glucan, Shea Butter.',
      howto: {
        en: 'Massage a pea-sized amount over face and neck as the last step of your routine.',
        ro: 'Masează o cantitate cât un bob de mazăre pe față și gât, ca ultim pas al rutinei.'
      },
      pkg: 'tube', body: '#EFEAE3', cap: '#E3DBD1', ink: '#7C6F63', bg: '#F1E1D7', featured: 2
    },
    {
      id: 'pineapple-refresh',
      name: 'Pineapple Refresh',
      kind: { en: 'Daily Cleanser', ro: 'Demachiant zilnic' },
      category: 'skin',
      concerns: ['glow', 'sensitive'],
      price: 28, size: '150 ml',
      tagline: { en: 'A bright, gentle start.', ro: 'Un început luminos și blând.' },
      description: {
        en: 'A cushiony gel-to-milk cleanser with pineapple enzymes that sweep away dullness without stripping. Skin feels clean, soft and ready to drink up serum.',
        ro: 'Un demachiant pufos, din gel în lapte, cu enzime de ananas care îndepărtează tenul tern fără să usuce. Pielea rămâne curată, fină și pregătită pentru ser.'
      },
      benefits: {
        en: ['Gently resurfaces with fruit enzymes', 'Non-stripping, pH-balanced', 'Removes sunscreen and light makeup'],
        ro: ['Exfoliază blând cu enzime din fructe', 'Nu usucă, pH echilibrat', 'Îndepărtează protecția solară și machiajul ușor']
      },
      ingredients: 'Water, Glycerin, Coco-Glucoside, Bromelain, Ananas Sativus Fruit Extract, Allantoin, Panthenol, Sodium PCA.',
      howto: {
        en: 'Massage onto damp skin for 30 seconds, then rinse with lukewarm water.',
        ro: 'Masează pe pielea umedă timp de 30 de secunde, apoi clătește cu apă călduță.'
      },
      pkg: 'tube', body: '#F1E4C9', cap: '#E9D6AD', ink: '#8A7148', bg: '#EEDAC6', featured: 5
    },
    {
      id: 'glazing-milk',
      name: 'Glazing Milk',
      kind: { en: 'Essence Toner', ro: 'Esență tonică' },
      category: 'skin',
      concerns: ['hydration', 'glow'],
      price: 29, size: '100 ml',
      tagline: { en: 'The prep step skin actually feels.', ro: 'Pasul de pregătire pe care pielea chiar îl simte.' },
      description: {
        en: 'A silky milk-essence that preps skin with a cocktail of minerals and hydrators, so every layer after it slips on smoother and sits better.',
        ro: 'O esență mătăsoasă, ca un lapte, care pregătește pielea cu un cocktail de minerale și agenți hidratanți, astfel încât fiecare strat următor alunecă mai ușor și se așază mai bine.'
      },
      benefits: {
        en: ['Instant bounce and softness', 'Preps for serum absorption', 'Milky texture, zero residue'],
        ro: ['Elasticitate și catifelare instantă', 'Pregătește pielea pentru absorbția serului', 'Textură lăptoasă, fără reziduuri']
      },
      ingredients: 'Water, Glycerin, Butylene Glycol, Magnesium PCA, Zinc PCA, Ectoin, Sodium Hyaluronate, Oat Kernel Extract.',
      howto: {
        en: 'Shake gently, pour into palms and pat into skin after cleansing.',
        ro: 'Agită ușor, toarnă în palme și aplică prin tapotare după curățare.'
      },
      pkg: 'bottle', body: '#F4F0EA', cap: '#E6DED3', ink: '#7C6F63', bg: '#F3E5DC', featured: 6
    },
    {
      id: 'glazing-mist',
      name: 'Glazing Mist',
      kind: { en: 'Hydrating Face Mist', ro: 'Spray hidratant pentru față' },
      category: 'skin',
      concerns: ['hydration', 'glow'],
      price: 30, size: '80 ml',
      tagline: { en: 'A fine veil of dew, any hour.', ro: 'Un văl fin de rouă, la orice oră.' },
      description: {
        en: 'An ultra-fine mist that resets makeup and refreshes skin with peptides and electrolytes. One spritz and you\'re back to glazed.',
        ro: 'O ceață ultrafină care fixează machiajul și reîmprospătează pielea cu peptide și electroliți. Un singur puf și revii la efectul glazed.'
      },
      benefits: {
        en: ['Microfine, even spray', 'Sets and refreshes makeup', 'Hydrates on the go'],
        ro: ['Pulverizare microfină și uniformă', 'Fixează și reîmprospătează machiajul', 'Hidratează oriunde te-ai afla']
      },
      ingredients: 'Water, Glycerin, Pentylene Glycol, Palmitoyl Tripeptide-1, Magnesium Sulfate, Potassium Chloride, Sodium Hyaluronate.',
      howto: {
        en: 'Hold 20 cm from face, close eyes and mist two to three times. Use over or under makeup.',
        ro: 'Ține flaconul la 20 cm de față, închide ochii și pulverizează de două-trei ori. Se folosește peste sau sub machiaj.'
      },
      pkg: 'mist', body: '#E6E2DC', cap: '#F4F1EC', ink: '#6F655C', bg: '#E7D3CE'
    },
    {
      id: 'peptide-lip-treatment',
      name: 'Peptide Lip Treatment',
      kind: { en: 'Lip Treatment', ro: 'Tratament pentru buze' },
      category: 'lip',
      concerns: ['hydration', 'barrier'],
      price: 20, size: '10 ml',
      tagline: { en: 'The cushion-glossy lip, in a tube.', ro: 'Buze pufoase și lucioase, într-un tub.' },
      description: {
        en: 'A cushiony, high-shine treatment that hydrates with peptides and shea, leaving lips smoother with a glazed, never-sticky finish.',
        ro: 'Un tratament pufos, cu luciu intens, care hidratează cu peptide și unt de shea, lăsând buzele mai fine, cu un finish glazed, niciodată lipicios.'
      },
      benefits: {
        en: ['Smooths with a peptide blend', 'Glossy, non-sticky cushion', 'Softens overnight'],
        ro: ['Netezește cu un amestec de peptide', 'Luciu pufos, fără senzație lipicioasă', 'Catifelează peste noapte']
      },
      ingredients: 'Polyisobutene, Shea Butter, Palmitoyl Tripeptide-1, Babassu Oil, Cupuacu Butter, Tocopherol.',
      howto: {
        en: 'Apply directly from the tube whenever lips need a glaze. Wear over tint for extra shine.',
        ro: 'Aplică direct din tub ori de câte ori buzele au nevoie de luciu. Poartă-l peste tint pentru strălucire suplimentară.'
      },
      pkg: 'liptube', bg: '#F0D4D0', featured: 3,
      shades: [
        { id: 'unscented', name: 'Unscented', hex: '#EADFD6', cap: '#E2D7CC' },
        { id: 'salted-caramel', name: 'Salted Caramel', hex: '#C8946D', cap: '#B9845E' },
        { id: 'watermelon-slice', name: 'Watermelon Slice', hex: '#E59A9E', cap: '#D9868B' },
        { id: 'espresso', name: 'Espresso', hex: '#7B5648', cap: '#6A4739' },
        { id: 'raspberry-jelly', name: 'Raspberry Jelly', hex: '#B4405C', cap: '#9F344E' }
      ]
    },
    {
      id: 'peptide-lip-tint',
      name: 'Peptide Lip Tint',
      kind: { en: 'Tinted Lip Treatment', ro: 'Tratament colorat pentru buze' },
      category: 'lip',
      concerns: ['colour', 'hydration'],
      price: 20, size: '10 ml',
      tagline: { en: 'A whisper of colour with the glaze built in.', ro: 'O șoaptă de culoare, cu glazura inclusă.' },
      description: {
        en: 'Everything you love about the treatment, now with a buildable veil of colour. Sheer on the first swipe, softly saturated by the third.',
        ro: 'Tot ce iubești la tratament, acum cu un văl de culoare modulabil. Transparent la prima aplicare, ușor saturat la a treia.'
      },
      benefits: {
        en: ['Buildable sheer colour', 'Hydrating peptide base', 'Glossy, comfortable wear'],
        ro: ['Culoare transparentă, modulabilă', 'Bază hidratantă cu peptide', 'Purtare lucioasă și confortabilă']
      },
      ingredients: 'Polyisobutene, Shea Butter, Palmitoyl Tripeptide-1, Babassu Oil, Iron Oxides, Tocopherol.',
      howto: {
        en: 'Swipe on bare lips. Build up for deeper colour or dab with a finger for a stained effect.',
        ro: 'Aplică pe buzele curate. Revino cu straturi pentru o culoare mai intensă sau tapotează cu degetul pentru un efect de tint.'
      },
      pkg: 'liptube', bg: '#EACAC4', featured: 4,
      shades: [
        { id: 'toast', name: 'Toast', hex: '#B47A66', cap: '#A46A57' },
        { id: 'ribbon', name: 'Ribbon', hex: '#E2A2A4', cap: '#D48F92' },
        { id: 'espresso-tint', name: 'Espresso', hex: '#6E473B', cap: '#5C3A2F' },
        { id: 'raspberry-tint', name: 'Raspberry Jelly', hex: '#A8354F', cap: '#922B43' }
      ]
    },
    {
      id: 'peptide-lip-shape',
      name: 'Peptide Lip Shape',
      kind: { en: 'Lip Contour Pencil', ro: 'Creion contur pentru buze' },
      category: 'lip',
      concerns: ['colour'],
      price: 18, size: '0.35 g',
      tagline: { en: 'A soft edge, never a hard line.', ro: 'Un contur fin, niciodată o linie dură.' },
      description: {
        en: 'A creamy, blurrable pencil that defines and shapes with peptides in the formula. Smudge it in, then glaze over the top.',
        ro: 'Un creion cremos, ușor de estompat, care definește și modelează, cu peptide în formulă. Estompează-l, apoi adaugă luciu deasupra.'
      },
      benefits: {
        en: ['Blurs for a diffused contour', 'Peptide-infused, never drying', 'Built-in sharpener cap'],
        ro: ['Se estompează pentru un contur difuz', 'Cu peptide, nu usucă', 'Capac cu ascuțitoare integrată']
      },
      ingredients: 'Hydrogenated Polyisobutene, Synthetic Wax, Palmitoyl Tripeptide-1, Jojoba Esters, Iron Oxides.',
      howto: {
        en: 'Trace and lightly fill lips, then blur the edge with a fingertip before adding treatment.',
        ro: 'Conturează și umple ușor buzele, apoi estompează marginea cu vârful degetului înainte de a aplica tratamentul.'
      },
      pkg: 'pencil', bg: '#E5CBBF',
      shades: [
        { id: 'soft-brown', name: 'Soft Brown', hex: '#9A6B58', cap: '#8B5E4C' },
        { id: 'rosewood', name: 'Rosewood', hex: '#A3605F', cap: '#925352' },
        { id: 'deep-cocoa', name: 'Deep Cocoa', hex: '#5E3D33', cap: '#4F332A' }
      ]
    },
    {
      id: 'pocket-blush',
      name: 'Pocket Blush',
      kind: { en: 'Cream Blush Stick', ro: 'Fard de obraz cremos, stick' },
      category: 'cheek',
      concerns: ['colour', 'glow'],
      price: 25, size: '5.3 g',
      tagline: { en: 'A flush that looks like yours.', ro: 'Un rumen care arată ca al tău.' },
      description: {
        en: 'A balmy, buttery stick that blends with a fingertip into a dewy wash of colour. Built for cheeks and lips, sized for every pocket.',
        ro: 'Un stick balsamic, onctuos, care se estompează cu degetul într-un val de culoare luminoasă. Creat pentru obraji și buze, de mărimea oricărui buzunar.'
      },
      benefits: {
        en: ['Melts in for a skin-like flush', 'Dewy, never powdery', 'Cheek and lip friendly'],
        ro: ['Se topește într-un rumen natural', 'Luminos, niciodată pudrat', 'Potrivit pentru obraji și buze']
      },
      ingredients: 'Caprylic/Capric Triglyceride, Polyethylene, Squalane, Jojoba Seed Oil, Tocopherol, Iron Oxides, Mica.',
      howto: {
        en: 'Swipe onto the apples of cheeks and blend upward with fingertips. Tap a little onto lips to match.',
        ro: 'Aplică pe pomeți și estompează în sus cu degetele. Tapotează puțin și pe buze, pentru un look coordonat.'
      },
      pkg: 'stick', bg: '#F2D3CF', featured: 7,
      shades: [
        { id: 'sleepy-girl', name: 'Sleepy Girl', hex: '#E7A8A1', cap: '#E8DED6' },
        { id: 'freckle', name: 'Freckle', hex: '#C98B74', cap: '#E8DED6' },
        { id: 'piggy', name: 'Piggy', hex: '#E58C97', cap: '#E8DED6' },
        { id: 'toasted-teddy', name: 'Toasted Teddy', hex: '#A8695A', cap: '#E8DED6' }
      ]
    },
    {
      id: 'the-glazing-edit',
      name: 'The Glazing Edit',
      kind: { en: 'Three-Step Set', ro: 'Set în trei pași' },
      category: 'sets',
      concerns: ['hydration', 'barrier', 'glow'],
      price: 84, compare: 92, size: { en: '3 pieces', ro: '3 produse' },
      tagline: { en: 'Cleanse, glaze, seal — boxed.', ro: 'Curăță, glazurează, sigilează — într-o cutie.' },
      description: {
        en: 'The full routine in one considered set: Pineapple Refresh, Peptide Glazing Fluid and Barrier Restore Cream. Everything skin needs for the glaze, nothing it doesn\'t.',
        ro: 'Rutina completă într-un singur set atent ales: Pineapple Refresh, Peptide Glazing Fluid și Barrier Restore Cream. Tot ce îi trebuie pielii pentru efectul glazed, nimic în plus.'
      },
      benefits: {
        en: ['Full-size routine', 'Save versus buying individually', 'Giftable recycled-board box'],
        ro: ['Rutină în format complet', 'Economisești față de produsele individuale', 'Cutie din carton reciclat, perfectă de oferit']
      },
      ingredients: SET_ING,
      howto: {
        en: 'Cleanse with Pineapple Refresh, press in Glazing Fluid, then seal with Barrier Restore Cream.',
        ro: 'Curăță cu Pineapple Refresh, aplică Glazing Fluid prin presare, apoi sigilează cu Barrier Restore Cream.'
      },
      pkg: 'set', bg: '#E9D4C9', set: ['pineapple-refresh', 'peptide-glazing-fluid', 'barrier-restore-cream'], featured: 8
    },
    {
      id: 'the-lip-wardrobe',
      name: 'The Lip Wardrobe',
      kind: { en: 'Lip Trio', ro: 'Trio pentru buze' },
      category: 'sets',
      concerns: ['colour', 'hydration'],
      price: 52, compare: 58, size: { en: '3 pieces', ro: '3 produse' },
      tagline: { en: 'A treatment, a tint and a shape.', ro: 'Un tratament, un tint și un contur.' },
      description: {
        en: 'A finishing trio for lips: Peptide Lip Shape to define, Lip Tint for colour and the treatment to glaze it all together.',
        ro: 'Un trio de finisare pentru buze: Peptide Lip Shape pentru definire, Lip Tint pentru culoare și tratamentul care le unește pe toate.'
      },
      benefits: {
        en: ['Complete lip look', 'Save versus buying individually', 'Travel-friendly pouch'],
        ro: ['Look complet pentru buze', 'Economisești față de produsele individuale', 'Săculeț potrivit pentru călătorii']
      },
      ingredients: SET_ING,
      howto: {
        en: 'Line with Lip Shape, blur, swipe on tint, then finish with treatment.',
        ro: 'Conturează cu Lip Shape, estompează, aplică tint-ul, apoi finalizează cu tratamentul.'
      },
      pkg: 'set', bg: '#ECCDC8', set: ['peptide-lip-shape', 'peptide-lip-tint', 'peptide-lip-treatment']
    },
    {
      id: 'lip-case',
      name: 'Lip Case',
      kind: { en: 'Phone Case', ro: 'Husă de telefon' },
      category: 'accessories',
      concerns: [],
      price: 36, size: { en: 'Fits most recent models', ro: 'Compatibilă cu majoritatea modelelor recente' },
      tagline: { en: 'Your treatment, always within reach.', ro: 'Tratamentul tău, mereu la îndemână.' },
      description: {
        en: 'A soft-touch phone case with a sculpted slot that holds a lip tube on the back. Small, functional and a little bit iconic.',
        ro: 'O husă de telefon cu finish catifelat și un locaș sculptat care ține un tub de luciu pe spate. Mică, funcțională și puțin iconică.'
      },
      benefits: {
        en: ['Soft-touch matte finish', 'Snug lip tube slot', 'Raised lip around camera'],
        ro: ['Finish mat, catifelat la atingere', 'Locaș fix pentru tubul de buze', 'Margine ridicată în jurul camerei']
      },
      ingredients: { en: 'Recycled thermoplastic polyurethane, soft-touch coating.', ro: 'Poliuretan termoplastic reciclat, strat soft-touch.' },
      howto: {
        en: 'Click your phone in, slot your treatment into the back, and go.',
        ro: 'Fixează telefonul, introdu tratamentul în locașul din spate și pornește.'
      },
      pkg: 'case', bg: '#E6D3C9',
      shades: [
        { id: 'milk', name: { en: 'Milk', ro: 'Lapte' }, hex: '#EFE8DF', cap: '#E2D9CD' },
        { id: 'mocha', name: { en: 'Mocha', ro: 'Mocha' }, hex: '#B59C88', cap: '#A38B77' },
        { id: 'jelly', name: { en: 'Jelly Pink', ro: 'Roz Jelly' }, hex: '#EBC3C2', cap: '#DFB0AF' }
      ]
    }
  ];

  return { categories, concerns, products };
})();
