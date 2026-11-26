import aeroImage from '../assets/cartunez/aero.webp'
import audioImage from '../assets/cartunez/audio.webp'
import amberCabinImage from '../assets/cartunez/cabin-amber.webp'
import cocoaCabinImage from '../assets/cartunez/cabin-cocoa.webp'
import interiorImage from '../assets/cartunez/interior.webp'
import utilityImage from '../assets/cartunez/utility.webp'

interface ServiceSection {
  heading: string
  body: string
}

interface ServiceQuestion {
  question: string
  answer: string
}

export interface Service {
  slug: string
  title: string
  description: string
  name: string
  heading: string
  eyebrow: string
  intro: string
  image: string
  imageAlt: string
  homeAnchor: string
  checklistHeading: string
  checklist: string[]
  sections: ServiceSection[]
  faqs: ServiceQuestion[]
}

export const servicesMetadata = {
  title: 'Car Accessories & Customisation Services in Hyderabad | CARTUNEZ',
  description: 'Explore interiors, body kits, Pioneer audio, floor mats, ambient lighting and utility upgrades at Cartunez in Secunderabad.',
  heading: 'Car customisation in Hyderabad',
  intro: 'Explore upgrades for your specific car, then talk through materials, compatibility and installation with our Secunderabad workshop.',
  steps: [
    {
      heading: 'Share your vehicle details',
      body: 'Send your make, model, year, variant and relevant photographs.',
    },
    {
      heading: 'Compare the options',
      body: 'Discuss available products and materials, the installation required and the budget you have in mind.',
    },
    {
      heading: 'Confirm the work',
      body: 'Agree on the quote, availability, installation scope and applicable warranty terms before work begins.',
    },
  ] satisfies ServiceSection[],
}

export const services: Service[] = [
  {
    slug: 'car-interiors-seat-covers',
    title: 'Car Interiors & Seat Covers in Hyderabad | CARTUNEZ',
    description: 'Plan seat covers, upholstery and other interior upgrades at Cartunez in Secunderabad. Compare finishes and discuss fitment for your vehicle.',
    name: 'Car interiors & seat covers',
    heading: 'Car interiors & seat covers in Hyderabad',
    eyebrow: 'Cabin & comfort',
    intro: 'Plan seat covers, upholstery and cabin upgrades around your car and how you use it. Share what you want to change and our Secunderabad team can help you compare materials and installation options.',
    image: interiorImage,
    imageAlt: 'Espresso upholstery with contrast stitching in a generated cabin design',
    homeAnchor: '#interiors',
    checklistHeading: 'What to share about your cabin',
    checklist: [
      'Make, model, year and trim',
      'Photos of the seats and cabin',
      'Preferred colour, upholstery and stitching',
      'Seat features and any existing wear or damage',
    ],
    sections: [
      {
        heading: 'Choose materials for daily use',
        body: 'Tell us whether easy cleaning, a softer seat or a coordinated cabin matters most. Photos and an overview of existing wear help the workshop suggest options for a family car, daily commute or weekend project.',
      },
      {
        heading: 'Compare samples in person',
        body: 'Ask to see samples of leather, leatherette, fabric and suede-like options. Compare the surface, backing, seams and care instructions alongside the door trim and floor mats.',
      },
      {
        heading: 'Confirm seat fitment',
        body: 'The seat shape, folding mechanism, headrests and other features affect the pattern. Mention seat-mounted airbags, ventilation and powered controls, and let the workshop assess the exact seat before confirming what can be installed.',
      },
    ],
    faqs: [
      {
        question: 'Can you match my cabin colours?',
        answer: 'Bring photos of the current cabin and compare physical samples with the team. Choose the final colours and materials during the consultation.',
      },
      {
        question: 'How are custom seat covers priced?',
        answer: 'Pricing depends on your vehicle, the materials and pattern you choose, and the installation required. Share the details of your car and your preferred finish for a quote.',
      },
      {
        question: 'Can I plan upholstery, mats and lighting together?',
        answer: 'Yes. The team can help you plan a coordinated cabin and check the fit, availability and installation requirements for each item.',
      },
    ],
  },
  {
    slug: 'body-kits-conversions',
    title: 'Car Body Kits & Conversions in Hyderabad | CARTUNEZ',
    description: 'Discuss body kits, front lips, side skirts and exterior conversions with Cartunez in Secunderabad. Plan fitment, paint and installation.',
    name: 'Body kits & conversions',
    heading: 'Body kits & conversions in Hyderabad',
    eyebrow: 'Form & stance',
    intro: 'Explore exterior changes with our Secunderabad workshop, from a front lip to a coordinated conversion. Bring photos of your car and the look you want so the team can discuss fitment, finish and installation.',
    image: aeroImage,
    imageAlt: 'Sculpted bodywork and aerodynamic detailing in a generated body kit design',
    homeAnchor: '#bodykits',
    checklistHeading: 'What to bring for an exterior consultation',
    checklist: [
      'Model year, trim and front and rear photos',
      'Reference images of the look you want',
      'Parking sensors, cameras and previous modifications',
      'Finish preferences and budget',
    ],
    sections: [
      {
        heading: 'Plan the overall look',
        body: 'A discreet front lip and a full bumper conversion create different effects. Use reference photos to show the workshop how you want the front, sides and rear to work together.',
      },
      {
        heading: 'Check the vehicle variant',
        body: 'Bumpers, sensor positions and mounting points can vary with model year and trim. Share photos of existing modifications and tell us about parking sensors and cameras so the team can check whether the part fits.',
      },
      {
        heading: 'Confirm the finishing and installation scope',
        body: 'Ask for separate details about parts, paint preparation, finish, hardware and fitting. Discuss panel alignment, colour matching and how the change will affect the ground clearance you need every day.',
      },
    ],
    faqs: [
      {
        question: 'How do I check whether a kit fits my car?',
        answer: 'Send the make, model, year and trim along with clear photos of the front and rear. The workshop can use those details to check which parts are available and suitable.',
      },
      {
        question: 'Can I order an individual front lip or spoiler?',
        answer: 'Yes, you can enquire about a single part or a complete conversion. The workshop checks the fitting method for the specific part and car.',
      },
      {
        question: 'Does the quote include paint?',
        answer: 'Ask the workshop to itemise parts, preparation, painting and installation. The work and finish required for your vehicle determine the final cost.',
      },
    ],
  },
  {
    slug: 'pioneer-infotainment-car-audio',
    title: 'Pioneer Car Audio & Infotainment in Hyderabad | CARTUNEZ',
    description: 'Explore Pioneer receivers, speakers, amplifiers and DSP in Secunderabad. Check phone connectivity, factory features and dashboard fitment with Cartunez.',
    name: 'Pioneer infotainment & car audio',
    heading: 'Pioneer infotainment & car audio in Hyderabad',
    eyebrow: 'Sound & technology',
    intro: 'Compare Pioneer receivers and audio upgrades with our team in Secunderabad. Tell us which phone you use, what is fitted in the dashboard and what you want to hear more clearly.',
    image: audioImage,
    imageAlt: 'Speaker and stitched door trim in a generated car audio design',
    homeAnchor: '#audio',
    checklistHeading: 'What to share about your audio setup',
    checklist: [
      'Make, model, year, trim and a dashboard photo',
      'Phone model and connectivity preferences',
      'Factory camera, controls and audio equipment',
      'Listening priorities and the receiver features you need',
    ],
    sections: [
      {
        heading: 'Check the exact receiver model',
        body: 'Compare the spec sheets for the Pioneer models you are considering. Bluetooth, wired or wireless phone projection, camera inputs and steering-wheel control support vary by receiver and installation.',
      },
      {
        heading: 'Listen for what you want to improve',
        body: 'Tell us whether you want clearer speech, stronger bass or a more balanced sound. Build the system around those goals when choosing speakers, amplification, a subwoofer or digital signal processing.',
      },
      {
        heading: 'Plan dashboard integration',
        body: 'Share a dashboard photo and the details of any factory screen, amplifier, camera and steering-wheel controls. Ask for a quote that lists the receiver model, fascia, wiring and other accessories, installation, and the original functions you can retain.',
      },
    ],
    faqs: [
      {
        question: 'Does a Pioneer touchscreen run Android apps?',
        answer: 'Check the exact model. A receiver can support phone projection without running the apps itself, and the available features vary by unit.',
      },
      {
        question: 'Can I keep my reverse camera and steering-wheel controls?',
        answer: 'That depends on your vehicle, receiver and integration accessories. Include both features in your enquiry so the team can assess what will be retained.',
      },
      {
        question: 'Where can I check the features of a receiver?',
        answer: 'Share the specific model number with the workshop so the team can confirm its interface, connectivity, audio features and the requirements for your car.',
      },
    ],
  },
  {
    slug: 'car-floor-mats',
    title: '3D & 7D Car Floor Mats in Hyderabad | CARTUNEZ',
    description: 'Compare 3D and 7D car mats at Cartunez in Secunderabad. Plan coverage, materials, cleaning and fitment for your vehicle.',
    name: 'Custom-fit car floor mats',
    heading: 'Custom-fit car floor mats in Hyderabad',
    eyebrow: 'Comfort from the ground up',
    intro: 'Compare 3D and 7D floor mat options based on your car’s floor shape, the areas you want covered and how you clean the cabin. Send your vehicle details so the Secunderabad workshop can confirm fitment.',
    image: cocoaCabinImage,
    imageAlt: 'Cocoa quilted mats in a generated cabin design',
    homeAnchor: '#cabin-studio',
    checklistHeading: 'What to share about your floor mats',
    checklist: [
      'Make, model, year and trim',
      'Coverage needed in the front, rear and boot',
      'Preferred colour and surface finish',
      'Cleaning needs and any existing floor treatment',
    ],
    sections: [
      {
        heading: 'Compare the materials and construction',
        body: 'Suppliers use 3D and 7D labels differently. Look at the surface material, height of the edges, backing and removable layers to judge how each mat will protect the floor and how you would clean it.',
      },
      {
        heading: 'Choose the coverage you use',
        body: 'Think about dust, wet footwear, rear passengers and how often you lift the mats out. Try both tray-style and layered mats and compare coverage in the front footwells, rear floor and centre area.',
      },
      {
        heading: 'Check retention and clearance',
        body: 'Share the model year and trim and tell us about existing floor treatment. Check that the mats stay in place and leave the pedals and seats free to move. Ask about boot coverage if you need it.',
      },
    ],
    faqs: [
      {
        question: 'How should I compare 3D and 7D mats?',
        answer: 'Compare the actual products by coverage, construction, edge design, removable layers, cleaning instructions and fit.',
      },
      {
        question: 'Can I see how a mat finish might look?',
        answer: 'Use the cabin comparison for a design preview. The workshop can confirm the actual colour, texture and availability with samples and your vehicle details.',
      },
      {
        question: 'How can I get a quote for floor mats?',
        answer: 'Send the make, model, year and trim and tell us the areas you want covered. The quote depends on the material, mat set, coverage and any fitting required.',
      },
    ],
  },
  {
    slug: 'ambient-car-lighting',
    title: 'Ambient Car Lighting in Hyderabad | CARTUNEZ',
    description: 'Plan ambient lighting for your dashboard, doors or footwells with Cartunez in Secunderabad. Compare colours, controls and installation options.',
    name: 'Ambient car lighting',
    heading: 'Ambient car lighting in Hyderabad',
    eyebrow: 'Set the atmosphere',
    intro: 'Plan dashboard, door and footwell lighting with our Secunderabad workshop. Share the effect you want and the controls you need so the team can assess the right options for your cabin.',
    image: amberCabinImage,
    imageAlt: 'Warm amber accent lighting in a generated cabin design',
    homeAnchor: '#cabin-studio',
    checklistHeading: 'What to share about your lighting plans',
    checklist: [
      'Vehicle details and cabin photos',
      'Dashboard, door or footwell areas to illuminate',
      'Preferred colours and brightness',
      'Control preferences and existing cabin accessories',
    ],
    sections: [
      {
        heading: 'Decide where the light should go',
        body: 'Compare a subtle line along the dashboard with lighting across the doors and footwells. A photo and a few examples of your preferred colour and brightness help the workshop plan where to place the lights.',
      },
      {
        heading: 'Confirm which controls come with the kit',
        body: 'Dimming, colour changes, presets and phone control depend on the product. Ask how the proposed kit works, which functions it supports and where you will access its controls.',
      },
      {
        heading: 'Ask about the fitting and finish',
        body: 'Discuss routing along the trim, visible light points, power connections and how the finish looks with the lights off. Check which work the quote covers and ask about the applicable product and installation warranties.',
      },
    ],
    faqs: [
      {
        question: 'Can I see an example of ambient lighting?',
        answer: 'The generated concept on this page shows one possible lighting effect. The workshop can discuss how the chosen product would look with your cabin trim and installation.',
      },
      {
        question: 'Can I change the lighting colour?',
        answer: 'Some products offer selectable colours and presets. Confirm the supported colours and controls for the model listed in your quote.',
      },
      {
        question: 'Can I pair lighting with new seat covers and mats?',
        answer: 'Yes. Ask the team to plan the finishes and lighting together and confirm the fitting scope and compatibility for each item.',
      },
    ],
  },
  {
    slug: 'performance-utility',
    title: 'Car Utility & Performance Accessories in Hyderabad | CARTUNEZ',
    description: 'Discuss roof systems, practical accessories, lighting, intake and exhaust options with Cartunez in Secunderabad. Check suitability and installation for your car.',
    name: 'Performance & utility accessories',
    heading: 'Performance & utility accessories in Hyderabad',
    eyebrow: 'Purpose & personality',
    intro: 'Tell us what you need your car to do. Our Secunderabad workshop can discuss roof systems, practical accessories, lighting, intake and exhaust options around your vehicle and intended use.',
    image: utilityImage,
    imageAlt: 'SUV with a roof basket and driving lights in a generated utility design',
    homeAnchor: '#performance',
    checklistHeading: 'What to share about the upgrade',
    checklist: [
      'Make, model, year, trim and current modifications',
      'How the accessory will be used',
      'Product references and measurements where available',
      'Questions about fitment, limits and warranty terms',
    ],
    sections: [
      {
        heading: 'Start with what you need to carry or use',
        body: 'Describe the equipment or luggage you want to carry, how frequently you use it and any accessories currently fitted. The workshop can suggest options for daily driving, weekend trips or additional storage.',
      },
      {
        heading: 'Verify the mounting arrangement',
        body: 'For roof systems, share details of the roof, mounting points, product dimensions and vehicle limits. For lighting and other electrical accessories, describe the existing setup before the workshop confirms installation.',
      },
      {
        heading: 'Assess performance changes for your car',
        body: 'Discuss the exact intake, exhaust or other proposed modification, the supporting work it requires and the evidence behind any claimed result. Confirm its suitability for your vehicle and intended use and discuss any applicable requirements.',
      },
    ],
    faqs: [
      {
        question: 'Can I fit a roof rack or basket to my car?',
        answer: 'The roof type, mounts, selected system and vehicle-specific limits determine what fits. Send your model, year, roof photos and the details of what you need to carry.',
      },
      {
        question: 'What performance change should I expect?',
        answer: 'Ask the team to explain the proposed modification and supporting evidence for your specific car. Expected results depend on the vehicle and product.',
      },
      {
        question: 'Can I buy the accessories shown in the illustration?',
        answer: 'The illustration shows a design direction. Ask the team to check the actual product, availability, suitability and price for your vehicle.',
      },
    ],
  },
]
