// Curated "Picks" layer: topic rules + a short hand-picked list.
// Topic labels only — matched against event titles and tags (the paper's NeurIPS topic) at load time.
// Edit freely; nothing here is scraped.
const TOPICS = [
 {id:'robot', label:'Robot learning & VLA', color:'#e0a458',
  re:/robot|manipulat|vision-language-action|\bVLAs?\b|humanoid|dexter|loco-?manip|locomot|whole-?body|teleop|grasp|imitation learning|diffusion polic|action chunk|embodied|sim-to-real|sim2real/i,
  not:/driving|advertising manipulation|model manipulation|manipulating routing|robots\.txt/i},
 {id:'wm', label:'World models', color:'#5ad1c8',
  re:/world[- ]?model|world modeling|\bjepa\b|world generation|world action|zero-shot simulators/i,
  not:/driving/i},
 {id:'video', label:'Video generation & physics', color:'#b39ddb',
  re:/(?<!image and )video (generation|diffusion|model)|text-to-video|video world|autoregressive video|camera-controlled|physically[- ]plausible|physics-grounded|physical plausibility|understand physics|hand of physics|physical parameters|rigid dynamics/i,
  not:/driving/i},
 {id:'3d', label:'3D / 4D & spatial', color:'#90caf9',
  re:/\b3d\b|\b4d\b|gaussian splat|spatial (reasoning|memory|intelligence|understanding)|spatially-aware|scene (reconstruction|generation|flow|layout)|egocentric|point trajector|vggt/i,
  not:/driving|mri|molecul|protein|medical|brain|cardiac|colonoscopy|morphogenesis|subsurface|mammograph/i},
 {id:'sim', label:'Simulation', color:'#81c784',
  re:/simulat|sim-to-real|sim2real|real2sim|digital twin|differentiable physics|physics engine/i,
  not:/driving|quantum|opinion|simulated user|human behavior|enterprise|snapshot-based|llm simulations|wavefunction|embryo|clinical|analog circuit|finance|social|tomography|tool-use|llm agents|millimeter/i},
];

// Top picks: title prefixes (case-insensitive). Every entry should match at least one event.
const TOP_PICKS = [
 // talks and workshops
 'Invited Talk · Ayanna Howard', 'Physical World Model',
 'Workshop on Towards Test-Time Continual Learning Agents', 'World Models for High-Stakes Health',
 // Wed am · Poster Session 1
 "Who Moved the Robot? Humanoid Datasets Remem", "The Missing Pieces of Action Chunking:", "Counterfactual Debugging the World Model Tra", "DynaTokens:",
 // Wed pm · Poster Session 2
 "SyncWorld:", "Back to Parsimonious Latents:", "K-PWM:", "Action Images:", "World Action Verifier:", "ActWorld:", "ROCKET:", "Continual Robot Learning via Language-Guided",
 // Thu am · Poster Session 3
 "PRISM: Primitive Routing", "Hide-and-Seek in Trajectories:", "Event-Grounded Sparse Autoencoders for Visio", "Prompt Driven Exploration:", "Hallucination in World Models is Predictable", "When and How Much to Imagine:", "PanoWorld:", "Trimming the Long-Tail of Visual World Model",
 // Thu pm · Poster Session 4
 "JEPAGeneralist:", "RecoverBench:", "Vision to Geometry:", "The Invisible Hand of Physics:", "From Zero to Hero:", "Say the Same, Act Differently:", "Learning from Trials and Errors:",
 // Fri am · Poster Session 5
 "Language-Conditioned World Modeling for Visu", "Learning Visual Feature-Based World Models v", "DOCI:", "VLA-REPLICA:", "ThinkJEPA:", "OptiWorld:", "MolmoMotion:", "LIBERO-PeRM:",
 // Fri pm · Poster Session 6
 "SCOUT:", "Synthesizing Whole-Body Loco-Manipulation wi", "Whole-Body Compliant Control via Learned For", "Predictive 4D Generation with Latent State M", "Benchmarking Fine-Grained Spatio-Temporal Aw", "RedPhys:",
];

// Our own posters: title prefixes (case-insensitive). Shown in pink with an "OURS" tag.
const MY_POSTERS = ['VICO:', 'AnaDiffusion:', 'VeriWorld:'];
