import { PromptTemplate } from '../../types';

export const BATCH_1_TEMPLATES: PromptTemplate[] = [
  // === 1. Writing & Storytelling (1–8) ===
  {
    id: 'tpl-001',
    title: 'Three-Act Short Story Architect',
    category: 'Writing & Storytelling',
    description: 'Builds a tight three-act narrative outline with escalating stakes and twist.',
    template:
      'Write a three-act short story outline in the {{genre}} genre centered on {{protagonist}} whose goal is {{goal}}. Introduce an unexpected complication involving {{antagonist_force}} at the midpoint, and end with a bittersweet or surprising resolution in {{tone}} tone.',
    variables: ['genre', 'protagonist', 'goal', 'antagonist_force', 'tone'],
    tags: ['fiction', 'outline', 'storytelling'],
    featured: true,
  },
  {
    id: 'tpl-002',
    title: 'Subtext-Rich Dialogue Scene',
    category: 'Writing & Storytelling',
    description: 'Crafts a tense conversation where characters hide their true motives.',
    template:
      'Write a dialogue-driven scene between {{character_a}} and {{character_b}} set inside {{location}}. Neither character can directly mention {{hidden_secret}}, yet every line must reveal shifting power dynamics and emotional subtext.',
    variables: ['character_a', 'character_b', 'location', 'hidden_secret'],
    tags: ['dialogue', 'screenplay', 'character'],
  },
  {
    id: 'tpl-003',
    title: 'Worldbuilding Culture Dossier',
    category: 'Writing & Storytelling',
    description: 'Generates cohesive customs, economy, conflict, and sensory details for a setting.',
    template:
      'Create a worldbuilding dossier for {{society_name}}, a civilization shaped by {{geography_or_magic}}. Detail their primary resource, social hierarchy, daily rituals, taboo practices, architecture aesthetic, and the brewing conflict threatening {{current_era}}.',
    variables: ['society_name', 'geography_or_magic', 'current_era'],
    tags: ['worldbuilding', 'fantasy', 'scifi'],
  },
  {
    id: 'tpl-004',
    title: 'Unreliable Narrator Opening Hook',
    category: 'Writing & Storytelling',
    description: 'Writes an opening 300 words from a subtly biased first-person perspective.',
    template:
      'Draft a gripping 300-word opening chapter in first-person POV from {{narrator_role}} who is convinced they are innocent of {{incident}}, while planting three subtle clues for attentive readers that contradict their version of events.',
    variables: ['narrator_role', 'incident'],
    tags: ['hook', 'thriller', 'pov'],
  },
  {
    id: 'tpl-005',
    title: 'Character Voice & Flaw Bible',
    category: 'Writing & Storytelling',
    description: 'Defines distinct speech cadence, contradictions, and arc milestones.',
    template:
      'Develop a character profile for {{character_name}} (age {{age}}, profession {{profession}}). Include their core lie they believe about themselves, deepest fear, verbal tics, physical habits under stress, and how they change from Act I to Act III.',
    variables: ['character_name', 'age', 'profession'],
    tags: ['character', 'psychology', 'arc'],
  },
  {
    id: 'tpl-006',
    title: 'Sensory Atmosphere Rewrite',
    category: 'Writing & Storytelling',
    description: 'Upgrades flat prose with five-sense immersion and rhythmic sentence variety.',
    template:
      'Rewrite the following scene draft to maximize sensory immersion (sight, sound, smell, texture, temperature) in a {{mood}} atmosphere while tightening verbs and eliminating filter words:\n\n{{draft_text}}',
    variables: ['mood', 'draft_text'],
    tags: ['editing', 'prose', 'atmosphere'],
  },
  {
    id: 'tpl-007',
    title: 'Podcast Episode Narrative Script',
    category: 'Writing & Storytelling',
    description: 'Structures a captivating documentary-style narrative podcast segment.',
    template:
      'Write a {{duration_minutes}}-minute narrative podcast script exploring {{topic}}. Include a cold open hook, ambient sound design cues in [brackets], two emotional turning points, and a thought-provoking closing takeaway for {{audience}}.',
    variables: ['duration_minutes', 'topic', 'audience'],
    tags: ['podcast', 'audio-script', 'nonfiction'],
  },
  {
    id: 'tpl-008',
    title: 'Mythic Lore & Legend Fragment',
    category: 'Writing & Storytelling',
    description: 'Creates in-universe folklore told around campfires or carved into ruins.',
    template:
      'Compose an ancient in-world legend from {{culture}} explaining the origin of {{phenomenon}}. Write it in an oral-tradition cadence with symbolic imagery, a moral warning, and one historical truth hidden inside the myth.',
    variables: ['culture', 'phenomenon'],
    tags: ['lore', 'mythology', 'poetry'],
  },

  // === 2. Coding & Architecture (9–16) ===
  {
    id: 'tpl-009',
    title: 'Production TypeScript API Endpoint',
    category: 'Coding & Architecture',
    description: 'Generates validated, typed, error-resilient backend routes.',
    template:
      'Design and implement a production-ready {{framework}} endpoint for {{endpoint_purpose}}. Include strict TypeScript request/response interfaces, schema validation, rate-limit/auth guard hooks, structured error codes, and unit test cases.',
    variables: ['framework', 'endpoint_purpose'],
    tags: ['typescript', 'backend', 'api'],
    featured: true,
  },
  {
    id: 'tpl-010',
    title: 'Adversarial Code Security Audit',
    category: 'Coding & Architecture',
    description: 'Audits code snippets for injection, auth bypass, leaks, and race conditions.',
    template:
      'Perform a security and reliability audit on the {{language}} code below. Identify OWASP Top 10 risks, race conditions, unsafe input handling, or secret exposure. Rank issues by severity and provide patched code:\n\n{{code_snippet}}',
    variables: ['language', 'code_snippet'],
    tags: ['security', 'audit', 'review'],
  },
  {
    id: 'tpl-011',
    title: 'System Design Trade-Off Matrix',
    category: 'Coding & Architecture',
    description: 'Compares architectural options across scale, latency, cost, and ops complexity.',
    template:
      'Architect a solution for {{system_description}} targeting {{scale_target}} concurrent users. Compare 3 architectural approaches across latency, failure modes, operational burden, and monthly cost, then recommend one with an ASCII diagram.',
    variables: ['system_description', 'scale_target'],
    tags: ['architecture', 'scalability', 'system-design'],
  },
  {
    id: 'tpl-012',
    title: 'Database Schema & Index Optimizer',
    category: 'Coding & Architecture',
    description: 'Creates normalized tables, constraints, and high-impact composite indexes.',
    template:
      'Design a {{database_engine}} schema for {{domain}}. Define tables, foreign keys, check constraints, and indexes optimized for these top 3 queries: {{query_patterns}}. Explain N+1 pitfalls and migration safety.',
    variables: ['database_engine', 'domain', 'query_patterns'],
    tags: ['sql', 'database', 'performance'],
  },
  {
    id: 'tpl-013',
    title: 'React Component Accessibility Refactor',
    category: 'Coding & Architecture',
    description: 'Upgrades UI components with keyboard nav, ARIA semantics, and clean state.',
    template:
      'Refactor this React + TypeScript component for WCAG 2.1 AA accessibility, full keyboard navigation, clean state boundaries, and responsive mobile touch targets:\n\n{{component_code}}',
    variables: ['component_code'],
    tags: ['react', 'a11y', 'frontend'],
  },
  {
    id: 'tpl-014',
    title: 'Root-Cause Bug Triage Partner',
    category: 'Coding & Architecture',
    description: 'Pinpoints failing assumptions from stack traces and reproduces minimal fixes.',
    template:
      'Analyze this bug report in {{stack}}. Error/symptoms: {{error_details}}. Relevant code/context: {{context}}. List the 3 most likely root causes ordered by probability, exact diagnostic checks to verify each, and the safest minimal fix.',
    variables: ['stack', 'error_details', 'context'],
    tags: ['debugging', 'troubleshooting', 'qa'],
  },
  {
    id: 'tpl-015',
    title: 'CI/CD Pipeline & Release Guardrails',
    category: 'Coding & Architecture',
    description: 'Builds fast lint, typecheck, test, security scan, and preview deploy workflows.',
    template:
      'Create a {{ci_platform}} workflow for a {{project_type}} monorepo/app. Include dependency caching, lint, type-check, test matrix, secret scanning, and zero-downtime deployment to {{deploy_target}}.',
    variables: ['ci_platform', 'project_type', 'deploy_target'],
    tags: ['devops', 'cicd', 'automation'],
  },
  {
    id: 'tpl-016',
    title: 'Comprehensive Test Suite Generator',
    category: 'Coding & Architecture',
    description: 'Writes edge-case unit and integration tests using AAA clarity.',
    template:
      'Write a thorough {{test_runner}} test suite for the following module covering happy paths, boundary inputs, async failures, and concurrency edge cases:\n\n{{source_code}}',
    variables: ['test_runner', 'source_code'],
    tags: ['testing', 'vitest', 'jest'],
  },

  // === 3. Marketing & Growth (17–24) ===
  {
    id: 'tpl-017',
    title: 'SaaS Hero Landing Page Copy',
    category: 'Marketing & Growth',
    description: 'Crafts high-clarity positioning, headline, subhead, proof, and CTA.',
    template:
      'Write conversion-focused landing page hero + 3 value pillars for {{product_name}}, which helps {{target_audience}} achieve {{core_outcome}} without {{main_pain}}. Tone: {{brand_voice}}. Include 3 headline variations and primary/secondary CTAs.',
    variables: ['product_name', 'target_audience', 'core_outcome', 'main_pain', 'brand_voice'],
    tags: ['copywriting', 'saas', 'landing-page'],
    featured: true,
  },
  {
    id: 'tpl-018',
    title: '5-Email Onboarding Drip Sequence',
    category: 'Marketing & Growth',
    description: 'Turns free signups into activated users through value-first milestones.',
    template:
      'Create a 5-email onboarding sequence for new {{product_type}} users over 14 days. Goal: guide them to complete {{activation_action}}. For each email provide subject line, preview text, body copy under 160 words, and single clear CTA.',
    variables: ['product_type', 'activation_action'],
    tags: ['email', 'lifecycle', 'retention'],
  },
  {
    id: 'tpl-019',
    title: 'Paid Social Ad Angle Matrix',
    category: 'Marketing & Growth',
    description: 'Generates 6 distinct creative hooks across pain, proof, and aspiration.',
    template:
      'Generate 6 distinct ad concepts for {{offer}} targeting {{audience}} on {{platform}}. Cover: 1) Pain agitation, 2) Contrarian myth-buster, 3) Social proof case, 4) Demo visual, 5) Us-vs-Them, 6) Founder story. Include hook, body, and visual direction.',
    variables: ['offer', 'audience', 'platform'],
    tags: ['ads', 'growth', 'creative'],
  },
  {
    id: 'tpl-020',
    title: 'SEO Topic Cluster & Brief',
    category: 'Marketing & Growth',
    description: 'Maps pillar keywords, search intent, H2 outline, and internal links.',
    template:
      'Build a comprehensive SEO content brief targeting the keyword "{{primary_keyword}}" for {{brand_niche}}. Include search intent analysis, recommended title tags, H2/H3 outline, semantic entities to cover, FAQ questions, and conversion tie-in.',
    variables: ['primary_keyword', 'brand_niche'],
    tags: ['seo', 'content', 'strategy'],
  },
  {
    id: 'tpl-021',
    title: 'Product Hunt / Launch Day Kit',
    category: 'Marketing & Growth',
    description: 'Prepares tagline, maker comment, gallery captions, and launch outreach.',
    template:
      'Create a launch-day messaging kit for {{product_name}} ({{one_liner}}). Include: 5 taglines under 60 chars, an authentic Maker First Comment telling the origin story, 4 screenshot headline captions, and a short X/LinkedIn announcement thread.',
    variables: ['product_name', 'one_liner'],
    tags: ['launch', 'community', 'social'],
  },
  {
    id: 'tpl-022',
    title: 'Objection-Crushing Pricing Page FAQ',
    category: 'Marketing & Growth',
    description: 'Addresses buyer hesitation around ROI, switching cost, and security.',
    template:
      'Write 7 transparent, persuasive FAQ entries for {{company_name}}’s pricing page ({{price_model}}). Address top objections around {{top_objection}}, cancellation, team migration, and ROI timeline without sounding defensive.',
    variables: ['company_name', 'price_model', 'top_objection'],
    tags: ['pricing', 'conversion', 'faq'],
  },
  {
    id: 'tpl-023',
    title: 'Customer Case Study Storyteller',
    category: 'Marketing & Growth',
    description: 'Transforms raw customer notes into a Challenge-Solution-Result proof asset.',
    template:
      'Turn these raw customer win notes into a polished B2B case study for {{customer_name}} in {{industry}}: {{raw_notes}}. Structure with Executive Snapshot metrics, Before State, Turning Point, Implementation, and Quantified Outcomes.',
    variables: ['customer_name', 'industry', 'raw_notes'],
    tags: ['case-study', 'b2b', 'social-proof'],
  },
  {
    id: 'tpl-024',
    title: 'LinkedIn Thought Leadership Post',
    category: 'Marketing & Growth',
    description: 'Writes high-signal practitioner insights without engagement-bait clichés.',
    template:
      'Write a LinkedIn post from a {{role}} sharing a counterintuitive lesson learned about {{topic}}. Start with a sharp 2-line hook, share a concrete real-world example, distill 3 actionable takeaways, and end with an authentic discussion prompt.',
    variables: ['role', 'topic'],
    tags: ['linkedin', 'personal-brand', 'b2b'],
  },

  // === 4. Video & Cinema (25–32) ===
  {
    id: 'tpl-025',
    title: 'Anamorphic Sci-Fi Establishing Shot',
    category: 'Video & Cinema',
    description: 'Directs sweeping futuristic scale with atmospheric lighting and camera glide.',
    template:
      'A sweeping 2.39:1 anamorphic establishing shot of {{futuristic_location}} during {{weather_or_time}}. The camera slowly pushes forward from an elevated drone angle as {{foreground_subject}} moves across frame. Volumetric haze, cyan-amber reflections, photorealistic 35mm film grain.',
    variables: ['futuristic_location', 'weather_or_time', 'foreground_subject'],
    tags: ['cinema', 'scifi', 'establishing'],
    featured: true,
  },
  {
    id: 'tpl-026',
    title: 'Commercial Hero Product Orbit',
    category: 'Video & Cinema',
    description: 'Luxury macro tabletop studio shot with crisp rim light and micro-motion.',
    template:
      'Ultra-clean commercial studio video prompt: smooth 180-degree orbital macro glide around {{product}} resting on {{surface_material}}. Crisp rim lighting highlights {{material_finish}}, subtle {{particle_effect}} drifts in slow motion at 120fps, shallow depth of field.',
    variables: ['product', 'surface_material', 'material_finish', 'particle_effect'],
    tags: ['commercial', 'product', 'macro'],
  },
  {
    id: 'tpl-027',
    title: 'Emotional Character Close-Up Beat',
    category: 'Video & Cinema',
    description: 'Captures subtle facial micro-expressions, eye reflections, and rack focus.',
    template:
      'Intimate 85mm close-up of {{character_description}} standing in {{environment}}. Soft warm key light catches glistening emotion in their eyes as {{subtle_action}} occurs. Gentle handheld breathing motion, shallow bokeh background, quiet cinematic tension.',
    variables: ['character_description', 'environment', 'subtle_action'],
    tags: ['portrait', 'drama', 'acting'],
  },
  {
    id: 'tpl-028',
    title: 'High-Speed Action Tracking Shot',
    category: 'Video & Cinema',
    description: 'FPV / gimbal chase choreography with motion blur and dynamic energy.',
    template:
      'Adrenaline-fueled low-angle tracking shot following {{subject}} weaving rapidly through {{obstacle_environment}}. Dynamic motion blur at edges, sparks or dust kicking up, kinetic whip-pan turns, gritty realistic color grade, intense sense of speed.',
    variables: ['subject', 'obstacle_environment'],
    tags: ['action', 'fpv', 'tracking'],
  },
  {
    id: 'tpl-029',
    title: 'Nature Documentary Time-Lapse',
    category: 'Video & Cinema',
    description: 'Blends natural light transitions with crisp planetary-scale textures.',
    template:
      'BBC-style ultra-HD nature time-lapse overlooking {{landscape}}. Shadows race across terrain as {{sky_phenomenon}} unfolds from dusk into starlit night. Locked-off tripod stability, natural atmospheric color shift, pristine micro-detail.',
    variables: ['landscape', 'sky_phenomenon'],
    tags: ['nature', 'timelapse', 'documentary'],
  },
  {
    id: 'tpl-030',
    title: 'Anime Sakuga Transformation Sequence',
    category: 'Video & Cinema',
    description: 'High-impact stylized anime motion with impact frames and glowing FX.',
    template:
      'Fluid high-frame-rate anime sequence of {{hero_subject}} unleashing {{elemental_power}} inside {{arena}}. Dynamic speed lines, cel-shaded dramatic shadows, brief high-contrast impact frame, swirling energy ribbons, expressive camera tilt.',
    variables: ['hero_subject', 'elemental_power', 'arena'],
    tags: ['anime', 'stylized', 'fx'],
  },
  {
    id: 'tpl-031',
    title: 'Noir Rain-Slicked Alley Mystery',
    category: 'Video & Cinema',
    description: 'Classic chiaroscuro silhouette framing in wet midnight streets.',
    template:
      'Neo-noir midnight scene in a rain-slicked alley. A silhouetted figure in {{attire}} pauses beneath a flickering {{light_source}}, steam rising from pavement grates. Deep shadows, glistening wet cobblestones, slow dolly push-in, moody cyan and amber contrast.',
    variables: ['attire', 'light_source'],
    tags: ['noir', 'mystery', 'lighting'],
  },
  {
    id: 'tpl-032',
    title: 'Image-to-Video Subtle Living Stillness',
    category: 'Video & Cinema',
    description: 'Animates a still frame with natural wind, cloth, light, and micro-parallax.',
    template:
      'Subtle image-to-video motion prompt preserving exact composition of the reference image: add gentle breeze moving {{moving_element}}, soft flickering ambient light across {{surface}}, delicate atmospheric dust motes, and a barely perceptible 2% slow camera drift.',
    variables: ['moving_element', 'surface'],
    tags: ['i2v', 'cinemagraph', 'subtle'],
  },

  // === 5. Image & Art Direction (33–40) ===
  {
    id: 'tpl-033',
    title: 'Editorial Fashion Studio Portrait',
    category: 'Image & Art Direction',
    description: 'High-fashion medium-format portrait with intentional wardrobe & lighting.',
    template:
      'Editorial medium-format portrait of {{subject}} wearing {{wardrobe}}, posed with quiet confidence against a {{backdrop}} backdrop. Sculpted butterfly key light + subtle cobalt rim light, crisp fabric weave detail, Hasselblad clarity, natural skin texture.',
    variables: ['subject', 'wardrobe', 'backdrop'],
    tags: ['portrait', 'fashion', 'photography'],
    featured: true,
  },
  {
    id: 'tpl-034',
    title: 'Isometric Diorama Miniature World',
    category: 'Image & Art Direction',
    description: 'Charming stylized 3D cutaway diorama packed with tiny storytelling props.',
    template:
      'Cozy isometric 3D cutaway diorama of {{scene_theme}} floating on a clean dark slate pedestal. Tactile matte clay and brushed wood textures, warm miniature interior lamps, tiny storytelling details including {{detail_props}}, soft global illumination.',
    variables: ['scene_theme', 'detail_props'],
    tags: ['3d', 'isometric', 'diorama'],
  },
  {
    id: 'tpl-035',
    title: 'Brutalist Architectural Concept Render',
    category: 'Image & Art Direction',
    description: 'Monumental concrete, glass, and nature integration in golden light.',
    template:
      'Architectural photography render of {{building_type}} constructed from board-formed concrete, smoked glass, and {{accent_material}}, cantilevered over {{terrain}}. Late afternoon sun casts sharp geometric shadows, human scale figures for perspective, hyper-realistic.',
    variables: ['building_type', 'accent_material', 'terrain'],
    tags: ['architecture', 'concept', 'minimal'],
  },
  {
    id: 'tpl-036',
    title: 'Sleek SaaS Dark-Mode UI Mockup',
    category: 'Image & Art Direction',
    description: 'Clean glassmorphic product visual for pitch decks or hero sections.',
    template:
      'Clean angled UI presentation mockup of a {{app_category}} dashboard floating in dark obsidian space. Translucent charcoal glass cards, subtle violet-to-cyan gradient accents, crisp typography, glowing data sparklines, minimalist studio lighting.',
    variables: ['app_category'],
    tags: ['ui', 'mockup', 'saas'],
  },
  {
    id: 'tpl-037',
    title: 'Vintage Botanical Risograph Print',
    category: 'Image & Art Direction',
    description: 'Tactile two-tone ink grain illustration with retro editorial charm.',
    template:
      'Risograph art print illustration of {{subject}} framed by botanical motifs on warm off-white cotton paper. Limited palette of {{ink_colors}}, visible halftone grain texture, subtle screen-print misregistration, mid-century Nordic bookplate aesthetic.',
    variables: ['subject', 'ink_colors'],
    tags: ['illustration', 'risograph', 'print'],
  },
  {
    id: 'tpl-038',
    title: 'YouTube Thumbnail High-Contrast Hero',
    category: 'Image & Art Direction',
    description: 'Scroll-stopping focal hierarchy leaving clean room for bold overlay text.',
    template:
      'High-CTR YouTube thumbnail composition: expressive {{subject}} positioned on the right third reacting to {{focal_object}} with dramatic rim lighting and clean blurred {{background_tone}} backdrop on the left third for bold headline placement, punchy saturation.',
    variables: ['subject', 'focal_object', 'background_tone'],
    tags: ['thumbnail', 'youtube', 'composition'],
  },
  {
    id: 'tpl-039',
    title: 'Apparel & Packaging Flat-Lay',
    category: 'Image & Art Direction',
    description: 'Crisp overhead brand merch composition with tactile shadows.',
    template:
      'Top-down studio flat-lay photography of {{brand_items}} arranged neatly on {{surface}}. Crisp directional morning sunlight casting soft parallel shadows, rich material textures, cohesive {{palette}} palette, luxury brand lookbook feel.',
    variables: ['brand_items', 'surface', 'palette'],
    tags: ['branding', 'packaging', 'flatlay'],
  },
  {
    id: 'tpl-040',
    title: 'Retro-Futuristic Album Cover Art',
    category: 'Image & Art Direction',
    description: 'Square iconic vinyl sleeve visual balancing mystery and bold geometry.',
    template:
      'Square vinyl album cover artwork for a {{music_genre}} release titled "{{album_title}}". Centered iconic silhouette of {{visual_metaphor}} bathed in {{color_scheme}} atmospheric glow, subtle analog wear, clean graphic balance without clutter.',
    variables: ['music_genre', 'album_title', 'visual_metaphor', 'color_scheme'],
    tags: ['album-art', 'music', 'graphic-design'],
  },

  // === 6. Music & Audio (41–48) ===
  {
    id: 'tpl-041',
    title: 'Midnight Synthwave Driving Anthem',
    category: 'Music & Audio',
    description: 'Produces analog Juno-style synthwave specs, BPM, and nostalgic lyrics.',
    template:
      'Create a complete production brief and original lyrics for a {{bpm}} BPM Synthwave track in {{key}} titled "{{song_title}}". Feature lush analog arpeggios, gated-reverb snare, warm chorus bass, and evocative imagery of {{lyric_theme}}.',
    variables: ['bpm', 'key', 'song_title', 'lyric_theme'],
    tags: ['synthwave', 'lyrics', 'retro'],
    featured: true,
  },
  {
    id: 'tpl-042',
    title: 'Focus Lo-Fi Study Beat Blueprint',
    category: 'Music & Audio',
    description: 'Designs warm dusty vinyl chillhop instrumentation without harsh highs.',
    template:
      'Design an instrumental Lo-Fi Chillhop audio prompt at {{bpm}} BPM in {{key}}. Specify Rhodes electric piano chord extensions, dusty vinyl crackle texture, soft sidechained kick, muted upright bass, and subtle ambient field recording of {{ambience}}.',
    variables: ['bpm', 'key', 'ambience'],
    tags: ['lofi', 'instrumental', 'study'],
  },
  {
    id: 'tpl-043',
    title: 'Trailer Hybrid Orchestral Escalation',
    category: 'Music & Audio',
    description: 'Builds a 3-act cinematic trailer cue with braams, ostinatos, and climax.',
    template:
      'Compose a structured 90-second cinematic trailer music brief for a {{film_genre}} teaser. Map out: Act 1 sparse tension ({{instrument_1}}), Act 2 rhythmic string ostinato escalation, Act 3 massive brass/percussion climax, and sharp silence sting.',
    variables: ['film_genre', 'instrument_1'],
    tags: ['trailer', 'orchestral', 'cinematic'],
  },
  {
    id: 'tpl-044',
    title: 'Hook-First Radio Pop Songwriter',
    category: 'Music & Audio',
    description: 'Crafts sticky chorus melodies, syllable rhythm, and relatable storytelling.',
    template:
      'Write full pop song lyrics and vocal arrangement notes around the theme "{{concept}}" at {{bpm}} BPM. Ensure a 4-bar earworm pre-chorus lift, memorable sing-along chorus hook, vivid verse imagery, and bridge key-lift energy.',
    variables: ['concept', 'bpm'],
    tags: ['pop', 'songwriting', 'chorus'],
  },
  {
    id: 'tpl-045',
    title: 'Adaptive Video Game Boss Theme',
    category: 'Music & Audio',
    description: 'Designs two-phase loopable boss encounter music with harmonic tension.',
    template:
      'Create a two-phase adaptive video game boss soundtrack brief for "{{boss_name}}" in a {{game_world}} setting. Define Phase 1 tactical tension instrumentation, seamless musical transition trigger, and Phase 2 frantic choir/percussion overdrive.',
    variables: ['boss_name', 'game_world'],
    tags: ['game-audio', 'soundtrack', 'loop'],
  },
  {
    id: 'tpl-046',
    title: 'Intimate Acoustic Folk Ballad',
    category: 'Music & Audio',
    description: 'Fingerpicked guitar storytelling with raw human warmth and space.',
    template:
      'Write lyrics and bare-bones acoustic production direction for an indie folk ballad about {{story_seed}}. Focus on fingerpicked acoustic guitar, subtle cello swells in Verse 2, unpolished intimate vocal take, and poetic seasonal metaphors.',
    variables: ['story_seed'],
    tags: ['acoustic', 'folk', 'ballad'],
  },
  {
    id: 'tpl-047',
    title: 'Melodic Techno Warehouse Journey',
    category: 'Music & Audio',
    description: 'Hypnotic 126 BPM club progression with evolving filter automation.',
    template:
      'Specify a Melodic Techno track prompt at {{bpm}} BPM in {{key}}. Detail driving sub-bass pulse, evolving modular synth pluck, tension-building white-noise risers, 16-bar euphoric atmospheric breakdown, and crisp club-ready master punch.',
    variables: ['bpm', 'key'],
    tags: ['techno', 'electronic', 'club'],
  },
  {
    id: 'tpl-048',
    title: 'Podcast & Brand Sonic Logo Pack',
    category: 'Music & Audio',
    description: 'Creates a 5-second audio mnemonic plus 20s outro bed cues.',
    template:
      'Design a cohesive sonic identity brief for {{brand_name}} ({{brand_personality}}). Include a memorable 4-note 5-second intro sting, a clean 20-second loopable transition bed that sits cleanly under voiceover, and key instruments.',
    variables: ['brand_name', 'brand_personality'],
    tags: ['branding', 'jingle', 'podcast'],
  },

  // === 7. Productivity & Strategy (49–56) ===
  {
    id: 'tpl-049',
    title: '90-Day Goal Execution Roadmap',
    category: 'Productivity & Strategy',
    description: 'Breaks an ambitious quarterly target into weekly milestones and habits.',
    template:
      'Build a realistic 90-day execution plan to achieve {{objective}} starting from {{current_state}} with {{hours_per_week}} hours/week available. Split into 3 monthly themes, weekly deliverables, leading KPIs, and pre-planned obstacle fallbacks.',
    variables: ['objective', 'current_state', 'hours_per_week'],
    tags: ['planning', 'okr', 'execution'],
    featured: true,
  },
  {
    id: 'tpl-050',
    title: 'Pre-Mortem Risk Stress Test',
    category: 'Productivity & Strategy',
    description: 'Assumes the project failed 6 months from now and prevents root causes today.',
    template:
      'Run a rigorous pre-mortem on this plan: {{plan_summary}}. Imagine it is 6 months in the future and the initiative failed badly. List the 7 most plausible failure causes, early warning signals for each, and concrete mitigations to apply this week.',
    variables: ['plan_summary'],
    tags: ['risk', 'strategy', 'decision-making'],
  },
  {
    id: 'tpl-051',
    title: 'Messy Notes to Actionable Brief',
    category: 'Productivity & Strategy',
    description: 'Distills raw meeting transcripts into decisions, owners, and next steps.',
    template:
      'Transform these raw meeting/brainstorm notes into a crisp executive brief with: 1) Key Decisions Made, 2) Open Questions, 3) Action Items (Owner + Deadline), and 4) Risks Flagged:\n\n{{raw_notes}}',
    variables: ['raw_notes'],
    tags: ['meetings', 'notes', 'summary'],
  },
  {
    id: 'tpl-052',
    title: 'High-Stakes Negotiation Prep',
    category: 'Productivity & Strategy',
    description: 'Maps BATNA, counterpart incentives, anchor numbers, and responses.',
    template:
      'Prepare a negotiation playbook for {{negotiation_context}}. My ideal outcome is {{target_outcome}} and my walk-away point is {{batna}}. Analyze the other side’s likely priorities, propose opening framing, and script responses to 4 tough pushbacks.',
    variables: ['negotiation_context', 'target_outcome', 'batna'],
    tags: ['negotiation', 'career', 'communication'],
  },
  {
    id: 'tpl-053',
    title: 'Weekly Calendar Energy Audit',
    category: 'Productivity & Strategy',
    description: 'Re-architects fragmented schedules into protected deep-work blocks.',
    template:
      'Audit my typical weekly commitments: {{schedule_list}}. Redesign my week around deep work during {{peak_energy_window}}, batching shallow admin tasks, protecting recovery buffers, and cutting low-leverage meetings.',
    variables: ['schedule_list', 'peak_energy_window'],
    tags: ['time-management', 'deep-work', 'focus'],
  },
  {
    id: 'tpl-054',
    title: 'First-Principles Decision Matrix',
    category: 'Productivity & Strategy',
    description: 'Scores competing choices cleanly using weighted criteria.',
    template:
      'Help me decide between these options: {{options_list}}. Weight criteria based on {{top_priorities}}. Build a scored comparison table, expose hidden second-order consequences, and clearly state which option wins under what assumptions.',
    variables: ['options_list', 'top_priorities'],
    tags: ['decisions', 'frameworks', 'analysis'],
  },
  {
    id: 'tpl-055',
    title: 'SOP Standard Operating Procedure',
    category: 'Productivity & Strategy',
    description: 'Documents repeatable workflows so anyone on a team can execute reliably.',
    template:
      'Write a crystal-clear Standard Operating Procedure (SOP) for "{{process_name}}" performed by {{owner_role}}. Include purpose, prerequisites/tools, numbered step-by-step instructions, quality checklist, and troubleshooting for common mistakes.',
    variables: ['process_name', 'owner_role'],
    tags: ['sop', 'operations', 'documentation'],
  },
  {
    id: 'tpl-056',
    title: 'Difficult Conversation Script',
    category: 'Productivity & Strategy',
    description: 'Frames honest feedback with psychological safety and clarity.',
    template:
      'Draft a calm, respectful conversation outline for addressing {{sensitive_issue}} with {{person_relationship}}. Use objective observations, impact statements, open curiosity questions, and a collaborative path forward without passive-aggression.',
    variables: ['sensitive_issue', 'person_relationship'],
    tags: ['leadership', 'feedback', 'empathy'],
  },

  // === 8. Education & Research (57–64) ===
  {
    id: 'tpl-057',
    title: 'Feynman Technique Concept Breakdown',
    category: 'Education & Research',
    description: 'Explains hard concepts from intuition up, exposing jargon traps.',
    template:
      'Teach me {{complex_topic}} using the Feynman Technique tailored to someone with a background in {{current_knowledge}}. Start with a vivid real-world analogy, build the core mechanism step-by-step, flag 3 common misconceptions, and quiz me with 3 applied questions.',
    variables: ['complex_topic', 'current_knowledge'],
    tags: ['learning', 'feynman', 'intuition'],
    featured: true,
  },
  {
    id: 'tpl-058',
    title: '30-Day Rapid Skill Curriculum',
    category: 'Education & Research',
    description: 'Turns any skill into a daily 45-minute project-based study plan.',
    template:
      'Design a 30-day curriculum to take me from {{start_level}} to practical fluency in {{skill}} using {{minutes_per_day}} minutes per day. Focus 70% on hands-on mini-projects and 30% on core theory, with weekly milestone tests.',
    variables: ['start_level', 'skill', 'minutes_per_day'],
    tags: ['curriculum', 'study-plan', 'skills'],
  },
  {
    id: 'tpl-059',
    title: 'Research Paper Critical Synthesis',
    category: 'Education & Research',
    description: 'Extracts thesis, methodology limits, and real-world implications.',
    template:
      'Critically analyze the following research abstract or excerpt. Summarize core thesis, methodology strengths, sample/bias limitations, practical real-world implications, and 3 follow-up questions researchers should test next:\n\n{{paper_text}}',
    variables: ['paper_text'],
    tags: ['research', 'papers', 'critique'],
  },
  {
    id: 'tpl-060',
    title: 'Socratic Exam Practice Coach',
    category: 'Education & Research',
    description: 'Generates graduated practice questions with hints before revealing answers.',
    template:
      'Act as an interactive exam coach for {{subject}} at {{exam_level}} level. Generate 5 progressively harder scenario questions on {{subtopic}}. Give me only Question 1 first, wait for my reasoning, and coach me with hints rather than dumping all answers.',
    variables: ['subject', 'exam_level', 'subtopic'],
    tags: ['exam', 'quiz', 'tutor'],
  },
  {
    id: 'tpl-061',
    title: 'Language Immersion Roleplay Partner',
    category: 'Education & Research',
    description: 'Converses naturally in target language with gentle inline corrections.',
    template:
      'Roleplay a realistic {{scenario}} conversation with me in {{target_language}} at {{cefr_level}} level. Keep replies natural (2–4 sentences), ask a follow-up question, and at the bottom add brief, friendly grammar/vocabulary upgrades for my last message.',
    variables: ['scenario', 'target_language', 'cefr_level'],
    tags: ['languages', 'immersion', 'speaking'],
  },
  {
    id: 'tpl-062',
    title: 'Cross-Disciplinary Mental Models',
    category: 'Education & Research',
    description: 'Applies physics, biology, and economics lenses to solve a tough problem.',
    template:
      'Examine "{{problem_statement}}" through 4 distinct mental models: 1) Systems Dynamics, 2) Evolutionary Biology, 3) Microeconomics Incentives, and 4) Inversion. Show what non-obvious insight each lens reveals.',
    variables: ['problem_statement'],
    tags: ['mental-models', 'synthesis', 'thinking'],
  },
  {
    id: 'tpl-063',
    title: 'Active Recall Flashcard Generator',
    category: 'Education & Research',
    description: 'Creates high-retention conceptual Q&A cards rather than rote trivia.',
    template:
      'Convert these study notes into 12 high-yield active-recall flashcards focusing on "why" and "how" relationships rather than trivial definitions. Output in clean Question | Concise Answer format:\n\n{{study_notes}}',
    variables: ['study_notes'],
    tags: ['flashcards', 'anki', 'memory'],
  },
  {
    id: 'tpl-064',
    title: 'Balanced Steelman Debate Brief',
    category: 'Education & Research',
    description: 'Presents the strongest possible arguments on both sides of a debate.',
    template:
      'Present a rigorous steelman analysis of "{{debate_topic}}". Articulate the strongest, most charitable arguments and empirical evidence for Side A and Side B equally, identify where values vs. facts diverge, and outline a pragmatic synthesis.',
    variables: ['debate_topic'],
    tags: ['critical-thinking', 'debate', 'ethics'],
  },
];
