export const SERVICES = {
  steel: {
    slug: 'steel',
    index: '01',
    name: 'Steel Structures',
    tagline: 'CNC-cut heavy structural framing fabricated to ±1.5 mm tolerance and erected on tight city footprints.',
    heroImage: '/assets/tower-raised.jpg',
    secondaryImage: '/assets/beam-web.jpg',
    badge: 'Structural Framing · High-Rise & Long-Span',
    metrics: [
      { label: 'Annual Shop Output', value: '48,000 T' },
      { label: 'Connection Tolerance', value: '±1.5 mm' },
      { label: 'Max Single Pick', value: '320 Tonnes' },
      { label: 'BIM / Tekla Sync', value: 'LOD 400' },
    ],
    capabilities: [
      {
        title: 'Multi-Storey Moment Frames',
        desc: 'Heavy W460–W920 wide-flange columns, composite floor beams, and seismic moment connections prefabricated for rapid crane sequencing.',
      },
      {
        title: 'Long-Span Roof Trusses',
        desc: '60 m to 110 m clear-span industrial halls, airport concourses, and logistics hubs engineered for minimal column interference.',
      },
      {
        title: 'Architectural Exposed Steel (AESS)',
        desc: 'Precision-ground welds, intumescent factory coatings, and concealed bolted splices ready for glazing handoff.',
      },
      {
        title: 'Just-in-Time Flatbed Sequencing',
        desc: 'Barcoded members arrive on site in exact hook-pick order—zero laydown congestion on constrained urban lots.',
      },
    ],
    workflow: [
      'Tekla / BIM LOD 400 clash-free detailing & mill certs',
      'Automated CNC plasma cutting, drilling & robotic submerged-arc welding',
      'Shot blasting, zinc-rich primer & ultrasonic weld inspection',
      'Sequenced heavy-haul dispatch & synchronized dual-crane erection',
    ],
  },
  concrete: {
    slug: 'concrete',
    index: '02',
    name: 'Concrete',
    tagline: 'High-strength slipform cores, post-tensioned slabs, and architectural cast-in-place foundations built for multi-decade loads.',
    heroImage: '/assets/tower-glazed.jpg',
    secondaryImage: '/assets/fitout-working.jpg',
    badge: 'Cores, Slabs & Deep Foundations',
    metrics: [
      { label: 'Mix Design Capacity', value: 'C80 / 11 ksi' },
      { label: 'Core Climb Rate', value: '3.2 m / day' },
      { label: 'Fleet Ready-Mix', value: '1,400 m³/day' },
      { label: 'Slab Flatness', value: 'FF 50 / FL 35' },
    ],
    capabilities: [
      {
        title: 'Hydraulic Slipform & Jumpform Cores',
        desc: 'Continuous elevator and stair shear-wall cores rising ahead of structural steel to lock in lateral stability early.',
      },
      {
        title: 'Post-Tensioned Floor Plates',
        desc: 'Thinner slab profiles with longer column-free bays, reducing dead load and maximizing floor-to-ceiling headroom.',
      },
      {
        title: 'Deep Mat & Pile Foundations',
        desc: 'Mass concrete pours with active thermal monitoring, rebar cages, and waterproof crystalline admixtures.',
      },
      {
        title: 'Architectural Fair-Faced Finishes',
        desc: 'Board-formed and smooth steel-troweled structural elements engineered to stay exposed in finished interiors.',
      },
    ],
    workflow: [
      'Geotechnical foundation verification & custom thermal mix design',
      'Laser-aligned formwork rigging & high-yield rebar assembly',
      'Synchronized boom-pump placement with live maturity sensors',
      'Controlled curing, tendon stressing & structural cylinder sign-off',
    ],
  },
  civil: {
    slug: 'civil',
    index: '03',
    name: 'Civil Works',
    tagline: 'Heavy infrastructure, viaduct spans, deep earthworks, and industrial site mobilization powered by our owned fleet.',
    heroImage: '/assets/fleet.jpg',
    secondaryImage: '/assets/telehandler.jpg',
    badge: 'Infrastructure, Bridges & Site Logistics',
    metrics: [
      { label: 'Owned Heavy Fleet', value: '310+ Units' },
      { label: 'Bridge Span Record', value: '420 m' },
      { label: 'On-Time Handover', value: '99.4%' },
      { label: 'Safety Incident Rate', value: '0.18 TRIR' },
    ],
    capabilities: [
      {
        title: 'Viaducts & Highway Bridges',
        desc: 'Precast segmental girders, composite steel-concrete decks, and heavy pier falsework executed over live corridors.',
      },
      {
        title: 'Deep Excavation & Shoring',
        desc: 'Secant pile walls, tieback anchors, dewatering networks, and bulk earthmoving for multi-level basements.',
      },
      {
        title: 'Port, Rail & Industrial Yards',
        desc: 'Heavy-duty roller-compacted pavements rated for container reach-stackers, gantry rails, and 180-tonne transporters.',
      },
      {
        title: 'Turnkey Utilities & Drainage',
        desc: 'High-capacity stormwater attenuation, substation duct banks, and roadworks coordinated under one field superintendent.',
      },
    ],
    workflow: [
      'LiDAR topographic survey, utility mapping & traffic management plan',
      'Heavy excavation, shoring installation & engineered subgrade compaction',
      'Structural abutments, drainage networks & heavy girder launching',
      'Load testing, asphalt/concrete surfacing & municipal handover dossier',
    ],
  },
};

export const SERVICE_LIST = Object.values(SERVICES);
